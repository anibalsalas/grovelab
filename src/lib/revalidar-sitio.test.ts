import { describe, expect, it } from "vitest";

import {
  alcanceDeCambio,
  cambioVisible,
  revalidarSitio,
  slugsNecesarios,
} from "./revalidar-sitio.ts";

describe("cambioVisible", () => {
  it("colecciones sin borradores: siempre refresca", () => {
    expect(cambioVisible({}, {})).toBe(true);
    expect(cambioVisible({}, undefined)).toBe(true);
  });

  it("publicar o editar algo publicado refresca", () => {
    expect(cambioVisible({ _status: "published" }, { _status: "draft" })).toBe(true);
    expect(cambioVisible({ _status: "published" }, { _status: "published" })).toBe(true);
    expect(cambioVisible({ _status: "published" }, undefined)).toBe(true);
  });

  it("despublicar refresca (estaba publicado y ya no)", () => {
    expect(cambioVisible({ _status: "draft" }, { _status: "published" })).toBe(true);
  });

  it("guardar un borrador que no estaba publicado no refresca", () => {
    expect(cambioVisible({ _status: "draft" }, { _status: "draft" })).toBe(false);
    expect(cambioVisible({ _status: "draft" }, undefined)).toBe(false);
  });
});

const publicado = { _status: "published", slug: "cuajado" } as const;
const borrador = { _status: "draft", slug: "cuajado" } as const;
const slugs = {
  productos: ["cuajado", "koala"],
  cultivos: ["palto", "uva"],
  noticias: ["feria"],
};

describe("slugsNecesarios", () => {
  it("pide solo las listas que cada colección necesita", () => {
    expect(slugsNecesarios("productos")).toEqual(["productos", "cultivos"]);
    expect(slugsNecesarios("categorias")).toEqual(["productos"]);
    expect(slugsNecesarios("noticias")).toEqual(["noticias"]);
    expect(slugsNecesarios("medios")).toEqual(["productos", "cultivos", "noticias"]);
    expect(slugsNecesarios("zonas-comerciales")).toEqual([]);
  });
});

describe("alcanceDeCambio", () => {
  it("un borrador que nunca se publicó no refresca nada", () => {
    expect(
      alcanceDeCambio({ coleccion: "productos", operacion: "update", doc: borrador, anterior: borrador, slugs }),
    ).toBeNull();
  });

  it("producto: inicio, catálogo, cada ficha, la lista de cultivos y cada cultivo y el sitemap, sin tocar el encabezado", () => {
    const alcance = alcanceDeCambio({
      coleccion: "productos",
      operacion: "update",
      doc: publicado,
      anterior: publicado,
      slugs,
    });
    expect(alcance?.sitioCompleto).toBe(false);
    expect(alcance?.etiquetas).toEqual([]);
    expect(alcance?.rutas).toEqual([
      "/",
      "/productos",
      "/productos/cuajado",
      "/productos/koala",
      "/cultivos",
      "/cultivos/palto",
      "/cultivos/uva",
      "/sitemap.xml",
    ]);
    expect(alcance?.calentar).toEqual(["/", "/productos", "/productos/cuajado"]);
  });

  it("nunca devuelve patrones: `/productos/[slug]` no invalida en esta versión de Next", () => {
    for (const coleccion of ["productos", "categorias", "plagas", "cultivos", "noticias", "medios"]) {
      const alcance = alcanceDeCambio({
        coleccion,
        operacion: "update",
        doc: publicado,
        anterior: publicado,
        slugs,
      });
      expect(alcance?.rutas.filter((ruta) => ruta.includes("["))).toEqual([]);
    }
  });

  it("un producto nuevo o con slug cambiado incluye su dirección aunque aún no esté en la lista", () => {
    const nuevo = alcanceDeCambio({
      coleccion: "productos",
      operacion: "create",
      doc: { _status: "published", slug: "nuevo" },
      slugs,
    });
    expect(nuevo?.rutas).toContain("/productos/nuevo");

    const renombrado = alcanceDeCambio({
      coleccion: "productos",
      operacion: "update",
      doc: { _status: "published", slug: "nuevo-nombre" },
      anterior: { _status: "published", slug: "viejo" },
      slugs,
    });
    expect(renombrado?.rutas).toEqual(expect.arrayContaining(["/productos/nuevo-nombre", "/productos/viejo"]));
  });

  it("despublicar un producto sí refresca (estaba publicado)", () => {
    const alcance = alcanceDeCambio({
      coleccion: "productos",
      operacion: "update",
      doc: borrador,
      anterior: publicado,
      slugs,
    });
    expect(alcance?.rutas).toContain("/productos/cuajado");
  });

  it("borrar un producto refresca igual", () => {
    const alcance = alcanceDeCambio({ coleccion: "productos", operacion: "delete", doc: publicado, slugs });
    expect(alcance?.rutas).toContain("/productos");
  });

  it("categorías y plagas: inicio, catálogo y todas las fichas", () => {
    for (const coleccion of ["categorias", "plagas"]) {
      const alcance = alcanceDeCambio({
        coleccion,
        operacion: "update",
        doc: publicado,
        anterior: publicado,
        slugs,
      });
      expect(alcance?.rutas).toEqual(["/", "/productos", "/productos/cuajado", "/productos/koala"]);
      expect(alcance?.sitioCompleto).toBe(false);
    }
  });

  it("cultivo ya publicado: sus páginas y las listas de /pedido, no el encabezado", () => {
    const alcance = alcanceDeCambio({
      coleccion: "cultivos",
      operacion: "update",
      doc: { _status: "published", slug: "palto" },
      anterior: { _status: "published", slug: "palto" },
      slugs,
    });
    expect(alcance?.sitioCompleto).toBe(false);
    // Solo las listas de /pedido: expirar la del encabezado equivaldría a refrescar todo el sitio.
    expect(alcance?.etiquetas).toEqual(["sitio-pedido"]);
    expect(alcance?.rutas).toEqual(expect.arrayContaining(["/cultivos", "/cultivos/palto", "/cultivos/uva", "/productos/koala"]));
    expect(alcance?.calentar).toContain("/cultivos/palto");
  });

  it("cultivo que se publica, se despublica, se crea o se borra: todo el sitio (el encabezado cambia)", () => {
    const casos = [
      { operacion: "update", doc: publicado, anterior: borrador },
      { operacion: "update", doc: borrador, anterior: publicado },
      { operacion: "create", doc: publicado, anterior: undefined },
      { operacion: "delete", doc: publicado, anterior: undefined },
    ] as const;
    for (const caso of casos) {
      const alcance = alcanceDeCambio({ coleccion: "cultivos", ...caso, slugs });
      expect(alcance?.sitioCompleto).toBe(true);
    }
  });

  it("noticia: inicio, cada noticia y el sitemap", () => {
    const alcance = alcanceDeCambio({
      coleccion: "noticias",
      operacion: "update",
      doc: { _status: "published", slug: "feria" },
      anterior: { _status: "published", slug: "feria" },
      slugs,
    });
    expect(alcance?.rutas).toEqual(["/", "/noticias/feria", "/sitemap.xml"]);
    expect(alcance?.calentar).toEqual(["/", "/noticias/feria"]);
  });

  it("medios: una imagen nueva no refresca nada; reemplazarla o borrarla sí", () => {
    expect(alcanceDeCambio({ coleccion: "medios", operacion: "create", doc: {}, slugs })).toBeNull();
    const reemplazo = alcanceDeCambio({ coleccion: "medios", operacion: "update", doc: {}, anterior: {}, slugs });
    expect(reemplazo?.rutas).toEqual(
      expect.arrayContaining(["/", "/productos", "/productos/koala", "/cultivos/palto", "/noticias/feria"]),
    );
    expect(alcanceDeCambio({ coleccion: "medios", operacion: "delete", doc: {}, slugs })?.sitioCompleto).toBe(false);
  });

  it("zonas y textos del sitio: todo el sitio y las listas guardadas", () => {
    for (const coleccion of ["zonas-comerciales", "textos-sitio"]) {
      const alcance = alcanceDeCambio({ coleccion, operacion: "update", doc: publicado, anterior: publicado });
      expect(alcance?.sitioCompleto).toBe(true);
      expect(alcance?.etiquetas).toEqual(["sitio-encabezado", "sitio-pedido"]);
    }
  });

  it("una colección que no conoce refresca todo (más lento, nunca contenido viejo)", () => {
    const alcance = alcanceDeCambio({ coleccion: "otra-nueva", operacion: "update", doc: {}, anterior: {} });
    expect(alcance?.sitioCompleto).toBe(true);
  });
});

describe("revalidarSitio", () => {
  it("fuera de Next no lanza error (semillas y CLI)", async () => {
    await expect(revalidarSitio()).resolves.toBeUndefined();
  });
});

import type { Access, CollectionConfig } from "payload";
import { describe, expect, it } from "vitest";

import { Categorias } from "../collections/categorias.ts";
import { Consultas } from "../collections/consultas.ts";
import { Cultivos } from "../collections/cultivos.ts";
import { Medios } from "../collections/medios.ts";
import { Noticias } from "../collections/noticias.ts";
import { Pedidos } from "../collections/pedidos.ts";
import { Plagas } from "../collections/plagas.ts";
import { Productos } from "../collections/productos.ts";
import { Users } from "../collections/users.ts";
import { ZonasComerciales } from "../collections/zonas-comerciales.ts";

/**
 * Matriz de permisos del panel, comprobada contra la configuración REAL de cada
 * colección (no contra helpers sueltos). La autorización la aplica Payload en el
 * servidor con estas funciones; si alguien cambia un `access`, esta prueba falla.
 *
 * Roles: administrador, editor, ventas y anónimo (sin sesión).
 */

type Operacion = "create" | "read" | "update" | "delete";
type Perfil = "administrador" | "editor" | "ventas" | "anonimo";

const PERFILES: Perfil[] = ["administrador", "editor", "ventas", "anonimo"];

function usuarioDe(perfil: Perfil) {
  return perfil === "anonimo" ? null : { id: 7, role: perfil };
}

/** Resultado de un `access` con el usuario dado: `true`, `false` o un filtro `where`. */
async function evaluar(
  coleccion: CollectionConfig,
  operacion: Operacion,
  perfil: Perfil,
  id: number = 99,
) {
  const regla = coleccion.access?.[operacion] as Access | undefined;
  expect(regla, `${coleccion.slug}.${operacion} debe tener regla explícita`).toBeTypeOf(
    "function",
  );
  return regla!({ req: { user: usuarioDe(perfil) }, id } as never);
}

const SOLO_PUBLICADOS = { _status: { equals: "published" } };

/** Catálogo y sitio: administrador y editor escriben; ventas y anónimo no. */
const CONTENIDO_EDITABLE: CollectionConfig[] = [
  Productos,
  Categorias,
  Cultivos,
  Plagas,
  Noticias,
  ZonasComerciales,
];

describe("permisos del catálogo y del sitio", () => {
  for (const coleccion of CONTENIDO_EDITABLE) {
    describe(coleccion.slug, () => {
      for (const operacion of ["create", "update", "delete"] as const) {
        it(`${operacion}: solo administrador y editor`, async () => {
          expect(await evaluar(coleccion, operacion, "administrador")).toBe(true);
          expect(await evaluar(coleccion, operacion, "editor")).toBe(true);
          expect(await evaluar(coleccion, operacion, "ventas")).toBe(false);
          expect(await evaluar(coleccion, operacion, "anonimo")).toBe(false);
        });
      }

      it("read: borradores solo para administrador y editor; el resto ve publicados", async () => {
        expect(await evaluar(coleccion, "read", "administrador")).toBe(true);
        expect(await evaluar(coleccion, "read", "editor")).toBe(true);
        expect(await evaluar(coleccion, "read", "ventas")).toEqual(SOLO_PUBLICADOS);
        expect(await evaluar(coleccion, "read", "anonimo")).toEqual(SOLO_PUBLICADOS);
      });
    });
  }
});

describe("permisos de Medios", () => {
  for (const operacion of ["create", "update", "delete"] as const) {
    it(`${operacion}: solo administrador y editor`, async () => {
      expect(await evaluar(Medios, operacion, "administrador")).toBe(true);
      expect(await evaluar(Medios, operacion, "editor")).toBe(true);
      expect(await evaluar(Medios, operacion, "ventas")).toBe(false);
      expect(await evaluar(Medios, operacion, "anonimo")).toBe(false);
    });
  }

  it("read: público (las fotos se ven en la web)", async () => {
    for (const perfil of PERFILES) {
      expect(await evaluar(Medios, "read", perfil)).toBe(true);
    }
  });
});

describe("permisos de Pedidos (llevan datos personales)", () => {
  it("nadie crea desde el panel: los pedidos entran por la web", async () => {
    for (const perfil of PERFILES) {
      expect(await evaluar(Pedidos, "create", perfil)).toBe(false);
    }
  });

  it("read y update: administrador y ventas; el editor no", async () => {
    for (const operacion of ["read", "update"] as const) {
      expect(await evaluar(Pedidos, operacion, "administrador")).toBe(true);
      expect(await evaluar(Pedidos, operacion, "ventas")).toBe(true);
      expect(await evaluar(Pedidos, operacion, "editor")).toBe(false);
      expect(await evaluar(Pedidos, operacion, "anonimo")).toBe(false);
    }
  });

  it("delete: solo administrador", async () => {
    expect(await evaluar(Pedidos, "delete", "administrador")).toBe(true);
    for (const perfil of ["editor", "ventas", "anonimo"] as const) {
      expect(await evaluar(Pedidos, "delete", perfil)).toBe(false);
    }
  });
});

describe("permisos de Consultas (llevan datos personales)", () => {
  it("nadie crea desde el panel", async () => {
    for (const perfil of PERFILES) {
      expect(await evaluar(Consultas, "create", perfil)).toBe(false);
    }
  });

  it("read, update y delete: administrador y editor; ventas y anónimo no", async () => {
    for (const operacion of ["read", "update", "delete"] as const) {
      expect(await evaluar(Consultas, operacion, "administrador")).toBe(true);
      expect(await evaluar(Consultas, operacion, "editor")).toBe(true);
      expect(await evaluar(Consultas, operacion, "ventas")).toBe(false);
      expect(await evaluar(Consultas, operacion, "anonimo")).toBe(false);
    }
  });
});

describe("permisos de Usuarios", () => {
  it("create y delete: solo administrador", async () => {
    for (const operacion of ["create", "delete"] as const) {
      expect(await evaluar(Users, operacion, "administrador")).toBe(true);
      for (const perfil of ["editor", "ventas", "anonimo"] as const) {
        expect(await evaluar(Users, operacion, perfil)).toBe(false);
      }
    }
  });

  it("read: el administrador ve a todos; los demás solo su propio usuario; anónimo nada", async () => {
    expect(await evaluar(Users, "read", "administrador")).toBe(true);
    expect(await evaluar(Users, "read", "editor")).toEqual({ id: { equals: 7 } });
    expect(await evaluar(Users, "read", "ventas")).toEqual({ id: { equals: 7 } });
    expect(await evaluar(Users, "read", "anonimo")).toBe(false);
  });

  it("update: el administrador edita a cualquiera; los demás solo su propio usuario", async () => {
    expect(await evaluar(Users, "update", "administrador", 99)).toBe(true);
    expect(await evaluar(Users, "update", "editor", 99)).toBe(false);
    expect(await evaluar(Users, "update", "editor", 7)).toBe(true);
    expect(await evaluar(Users, "update", "ventas", 99)).toBe(false);
    expect(await evaluar(Users, "update", "ventas", 7)).toBe(true);
    expect(await evaluar(Users, "update", "anonimo", 7)).toBe(false);
  });
});

describe("el campo Rol no lo cambia quien no es administrador", () => {
  it("solo el administrador puede crear o actualizar el campo `role`", async () => {
    const campo = Users.fields.find(
      (f) => "name" in f && f.name === "role",
    ) as { access?: { create?: Access; update?: Access } } | undefined;
    for (const operacion of ["create", "update"] as const) {
      const regla = campo?.access?.[operacion];
      expect(regla, `\`role\` debe restringir ${operacion}`).toBeTypeOf("function");
      expect(await (regla as Access)({ req: { user: usuarioDe("administrador") } } as never)).toBe(true);
      for (const perfil of ["editor", "ventas", "anonimo"] as const) {
        expect(await (regla as Access)({ req: { user: usuarioDe(perfil) } } as never)).toBe(false);
      }
    }
  });
});

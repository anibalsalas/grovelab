import { LIMITE_FILAS } from "@/lib/pedido/esquema.ts";
import { presentacionesParaPedido } from "@/lib/pedido/presentaciones.ts";
import { primeraImagen } from "@/lib/medio-populado.ts";
import { getPayloadClient } from "@/lib/payload-client";

export type ProductoDelPedido = {
  id: number;
  slug: string;
  nombre: string;
  /** Presentaciones válidas hoy; «A consultar con el asesor» si el producto no tiene ninguna cargada. */
  presentaciones: string[];
  /** Primera foto de la galería; solo si se pidió con `conImagen`. */
  imagen: { url: string; alt: string } | null;
};

type OpcionesLectura = {
  /** Trae la primera foto (para el carrito lateral). Sin esto no se leen las relaciones. */
  conImagen?: boolean;
};

/**
 * Productos que se pueden pedir ahora: publicados y con «Admite pedido».
 * Lo guardado en el navegador no es confiable, así que esta es la fuente de verdad.
 * El filtro por `_status` es explícito: la Local API ignora el acceso público.
 */
export async function leerProductosPedido(
  slugs: readonly string[],
  { conImagen = false }: OpcionesLectura = {},
): Promise<ProductoDelPedido[]> {
  if (slugs.length === 0) {
    return [];
  }
  const payload = await getPayloadClient();
  const resultado = await payload.find({
    overrideAccess: false,
    collection: "productos",
    where: {
      and: [
        { slug: { in: [...slugs] } },
        { _status: { equals: "published" } },
        { admitePedido: { not_equals: false } },
      ],
    },
    // Con foto: depth 1 pero solo los campos que se usan, para no poblar el resto de relaciones.
    depth: conImagen ? 1 : 0,
    ...(conImagen
      ? {
          select: {
            slug: true,
            nombre: true,
            presentaciones: true,
            galeria: true,
          },
        }
      : {}),
    limit: LIMITE_FILAS,
    pagination: false,
  });

  return resultado.docs.map((producto) => {
    const medio = conImagen ? primeraImagen(producto.galeria) : null;
    return {
      id: producto.id,
      slug: producto.slug,
      nombre: producto.nombre,
      presentaciones: presentacionesParaPedido(producto.presentaciones),
      imagen: medio?.url
        ? { url: medio.url, alt: medio.alt?.trim() || producto.nombre }
        : null,
    };
  });
}

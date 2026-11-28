import Link from "next/link";

import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { EncabezadoSeccion } from "@/components/encabezado-seccion";
import type { ImagenTarjeta } from "@/components/ui/tarjeta-producto";

import estilos from "./productos-destacados.module.css";
import {
  TarjetaProductoDestacada,
  type FormatoTarjeta,
} from "./tarjeta-producto-destacada";

export type ProductoDestacado = {
  slug: string;
  nombre: string;
  resumen?: string | null;
  imagen?: ImagenTarjeta | null;
};

type ProductosDestacadosProps = {
  productos: readonly ProductoDestacado[];
};

/**
 * Formato de cada tarjeta según la composición que le toca a la cantidad real:
 *  - 1: una sola tarjeta horizontal a todo el ancho.
 *  - 3: una grande a la izquierda y dos horizontales apiladas (composición asimétrica).
 *  - resto (2, 4, 6): rejilla pareja.
 *  - 5: la primera, horizontal, ocupa dos columnas y las demás se reparten sin huecos.
 * El CSS (`data-cantidad`) arma las columnas; aquí solo se decide el formato.
 */
function formatoPara(cantidad: number, indice: number): FormatoTarjeta {
  if (cantidad === 1 || (cantidad === 5 && indice === 0)) {
    return "horizontal";
  }
  if (cantidad === 3) {
    return indice === 0 ? "destacada" : "horizontal";
  }
  return "vertical";
}

export function ProductosDestacados({ productos }: ProductosDestacadosProps) {
  const cantidad = productos.length;
  if (cantidad === 0) {
    return null;
  }

  return (
    <section aria-labelledby="productos-destacados">
      <AparicionGsap>
        <div className={estilos.cabecera} data-aparece>
          <EncabezadoSeccion
            id="productos-destacados"
            destacado="Selección"
            titulo="Productos destacados"
          />
          <Link href="/productos" className={estilos.verTodos}>
            Ver todos los productos
          </Link>
        </div>

        <ul className={estilos.rejilla} data-cantidad={cantidad}>
          {productos.map((producto, indice) => (
            <li key={producto.slug} className={estilos.elemento} data-aparece>
              <TarjetaProductoDestacada
                slug={producto.slug}
                nombre={producto.nombre}
                resumen={producto.resumen}
                imagen={producto.imagen}
                formato={formatoPara(cantidad, indice)}
              />
            </li>
          ))}
        </ul>
      </AparicionGsap>
    </section>
  );
}

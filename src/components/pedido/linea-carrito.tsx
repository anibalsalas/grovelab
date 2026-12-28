import Image from "next/image";
import Link from "next/link";

import type { ProductoPedido } from "@/app/(frontend)/pedido/actions";
import { SelectorCantidad } from "@/components/producto/selector-cantidad";
import type { FilaPedido } from "@/lib/pedido/esquema.ts";

import estilos from "./carrito-lateral.module.css";

type LineaCarritoProps = {
  fila: FilaPedido;
  /** `null` mientras se lee del servidor: se muestra la fila guardada con nombre genérico. */
  producto: ProductoPedido | null;
  onCantidad: (cantidad: number) => void;
  onQuitar: () => void;
  onNavegar: () => void;
};

/** Una línea de «Mi pedido»: foto, nombre, presentación, cantidad editable y quitar. */
export function LineaCarrito({
  fila,
  producto,
  onCantidad,
  onQuitar,
  onNavegar,
}: LineaCarritoProps) {
  const nombre = producto?.nombre ?? "Producto";

  return (
    <li className={estilos.linea}>
      <div className={estilos.miniatura}>
        {producto?.imagen ? (
          <Image
            src={producto.imagen.url}
            alt=""
            fill
            sizes="72px"
            className={estilos.miniaturaImagen}
          />
        ) : (
          <svg
            className={estilos.miniaturaVacia}
            viewBox="0 0 48 48"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M24 44V22M24 26C14 26 8 20 8 11c9 0 16 4 16 15ZM24 32c8 0 16-5 16-14-9 0-16 5-16 14Z" />
          </svg>
        )}
      </div>

      <div className={estilos.lineaCuerpo}>
        <div className={estilos.lineaTexto}>
          {producto ? (
            <Link
              href={`/productos/${fila.slug}`}
              className={estilos.lineaNombre}
              onClick={onNavegar}
            >
              {nombre}
            </Link>
          ) : (
            <span className={estilos.lineaNombre}>{nombre}</span>
          )}
          <p className={estilos.lineaPresentacion}>{fila.presentacion}</p>
        </div>

        <div className={estilos.lineaControles}>
          <SelectorCantidad
            compacto
            valor={fila.cantidad}
            etiqueta={`Cantidad de ${nombre}, ${fila.presentacion}`}
            onCambiar={onCantidad}
          />
          <button
            type="button"
            className={estilos.quitar}
            aria-label={`Quitar ${nombre}, ${fila.presentacion}, del pedido`}
            onClick={onQuitar}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4.5h6V7" />
            </svg>
          </button>
        </div>
      </div>
    </li>
  );
}

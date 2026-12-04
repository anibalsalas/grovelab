import { AgregarPresentacion } from "./agregar-presentacion";
import estilos from "./pedido-producto.module.css";
import { ResumenPedidoProducto } from "./resumen-pedido-producto";

type PedidoProductoProps = {
  slug: string;
  nombre: string;
  presentaciones: string[];
  solicitudDirecta: boolean;
};

/** Bloque comercial de la ficha: elegir presentación y cantidad, «Mi pedido» y WhatsApp. */
export function PedidoProducto({
  slug,
  nombre,
  presentaciones,
  solicitudDirecta,
}: PedidoProductoProps) {
  return (
    <div className={estilos.bloque}>
      <AgregarPresentacion
        slug={slug}
        nombre={nombre}
        presentaciones={presentaciones}
      />
      <ResumenPedidoProducto
        slug={slug}
        nombre={nombre}
        solicitudDirecta={solicitudDirecta}
      />
    </div>
  );
}

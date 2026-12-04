import { EncabezadoPedido } from "@/components/pedido/encabezado-pedido";
import { EsqueletoPedido } from "@/components/pedido/esqueleto-pedido";
import {
  contenedorPagina,
  idContenidoPrincipal,
  scrollMargenContenido,
} from "@/lib/clases-sitio";

/**
 * /pedido es dinámica (lee zonas, cultivos y textos del sitio en cada visita) y podía tardar
 * varios segundos. Esto se muestra de inmediato mientras llega la página real.
 */
export default function CargandoPedido() {
  return (
    <main id={idContenidoPrincipal} className={scrollMargenContenido}>
      <EncabezadoPedido />
      <div className={contenedorPagina}>
        <EsqueletoPedido />
      </div>
    </main>
  );
}

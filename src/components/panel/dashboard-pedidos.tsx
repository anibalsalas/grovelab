import Link from "next/link";
import type { WidgetServerProps } from "payload";

import { fechaCorta } from "@/lib/panel/contar-seguro";
import { resumenProductos } from "@/lib/panel/dashboard";

import estilos from "./dashboard.module.css";
import { InsigniaEstadoPedido } from "./insignia-estado-pedido";

/**
 * Últimos pedidos (widget `panel-pedidos-recientes`). Solo si el rol puede leer Pedidos. Muestra
 * fecha, productos, zona y estado; no muestra nombre ni teléfono de quien pidió. Son solicitudes
 * de cotización, no ventas: no hay montos, pagos ni stock.
 */
export async function DashboardPedidos({ req, permissions }: WidgetServerProps) {
  if (!permissions?.collections?.pedidos?.read) {
    return null;
  }
  const admin = req.payload.config.routes.admin;

  let pedidos;
  try {
    pedidos = (
      await req.payload.find({
        collection: "pedidos",
        limit: 5,
        sort: "-createdAt",
        depth: 1,
        // Solo el nombre copiado en cada ítem: así no se carga el producto relacionado (depth 1 lo traería).
        select: { estado: true, createdAt: true, zona: true, items: { nombreProducto: true } },
        populate: { "zonas-comerciales": { nombre: true } },
        overrideAccess: false,
        user: req.user,
      })
    ).docs;
  } catch {
    req.payload.logger.error("No se pudieron leer los pedidos recientes para el panel de control.");
    pedidos = null;
  }

  return (
    <section aria-labelledby="pedidos-titulo" className={estilos.panel}>
      <div className={estilos.panelCabecera}>
        <h2 id="pedidos-titulo" className={estilos.seccionTitulo}>
          Pedidos recientes
        </h2>
        <Link href={`${admin}/collections/pedidos`} className={estilos.verTodos} prefetch={false}>
          Ver todos
        </Link>
      </div>
      <p className={estilos.aviso}>Son solicitudes de cotización enviadas desde la web, no ventas confirmadas.</p>
      {pedidos === null ? (
        <p className={estilos.vacio}>No se pudieron cargar los pedidos. Inténtalo de nuevo en unos minutos.</p>
      ) : pedidos.length === 0 ? (
        <p className={estilos.vacio}>Todavía no hay pedidos.</p>
      ) : (
        <div className={estilos.tablaEnvoltura}>
          <table className={estilos.tabla}>
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Pedido</th>
                <th scope="col">Productos</th>
                <th scope="col">Zona</th>
                <th scope="col">Estado</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((pedido) => {
                const zona =
                  typeof pedido.zona === "object" && pedido.zona !== null ? pedido.zona.nombre : undefined;
                return (
                  <tr key={pedido.id}>
                    <td>{fechaCorta(pedido.createdAt)}</td>
                    <td>
                      <Link href={`${admin}/collections/pedidos/${pedido.id}`} className={estilos.enlaceFila} prefetch={false}>
                        N.º {pedido.id}
                      </Link>
                    </td>
                    <td>{resumenProductos(pedido.items)}</td>
                    <td>{zona ?? "—"}</td>
                    <td>
                      <InsigniaEstadoPedido estado={pedido.estado} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

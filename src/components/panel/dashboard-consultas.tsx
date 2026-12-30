import Link from "next/link";
import type { WidgetServerProps } from "payload";

import { fechaCorta } from "@/lib/panel/contar-seguro";

import estilos from "./dashboard.module.css";

/**
 * Últimas consultas (widget `panel-consultas-recientes`). Solo si el rol puede leer Consultas.
 * Muestra la fecha y el producto consultado; no muestra nombre, teléfono ni mensaje. Las
 * consultas no tienen estado en el sistema, así que no se habla de «pendientes».
 */
export async function DashboardConsultas({ req, permissions }: WidgetServerProps) {
  if (!permissions?.collections?.consultas?.read) {
    return null;
  }
  const admin = req.payload.config.routes.admin;

  let consultas;
  try {
    consultas = (
      await req.payload.find({
        collection: "consultas",
        limit: 5,
        sort: "-createdAt",
        depth: 0,
        select: { createdAt: true, productoConsulta: true },
        overrideAccess: false,
        user: req.user,
      })
    ).docs;
  } catch {
    req.payload.logger.error("No se pudieron leer las consultas recientes para el panel de control.");
    consultas = null;
  }

  return (
    <section aria-labelledby="consultas-titulo" className={estilos.panel}>
      <div className={estilos.panelCabecera}>
        <h2 id="consultas-titulo" className={estilos.seccionTitulo}>
          Consultas recientes
        </h2>
        <Link href={`${admin}/collections/consultas`} className={estilos.verTodos} prefetch={false}>
          Ver todas
        </Link>
      </div>
      {consultas === null ? (
        <p className={estilos.vacio}>No se pudieron cargar las consultas. Inténtalo de nuevo en unos minutos.</p>
      ) : consultas.length === 0 ? (
        <p className={estilos.vacio}>Todavía no hay consultas.</p>
      ) : (
        <div className={estilos.tablaEnvoltura}>
          <table className={estilos.tabla}>
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Consulta sobre</th>
                <th scope="col">
                  <span className={estilos.soloLectores}>Acción</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {consultas.map((consulta) => (
                <tr key={consulta.id}>
                  <td>{fechaCorta(consulta.createdAt)}</td>
                  <td>{consulta.productoConsulta || "Consulta general"}</td>
                  <td>
                    <Link
                      href={`${admin}/collections/consultas/${consulta.id}`}
                      className={estilos.enlaceFila}
                      prefetch={false}
                    >
                      Ver consulta N.º {consulta.id}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

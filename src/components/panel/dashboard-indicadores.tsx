import Link from "next/link";
import type { WidgetServerProps } from "payload";

import { contarSeguro } from "@/lib/panel/contar-seguro";
import { formatoCantidad, textoBorradores, textoNuevos } from "@/lib/panel/dashboard";

import estilos from "./dashboard.module.css";

type Tarjeta = {
  clave: string;
  etiqueta: string;
  valor: number | null;
  nota?: string;
  href: string;
  icono: string;
};

/**
 * Tarjetas de indicadores del panel (widget `panel-indicadores`). Solo cuentan lo que el rol puede
 * leer, en paralelo y con una consulta de conteo por cifra. Un cero se muestra como «0»; una consulta
 * que falla, como «—» con el texto «No disponible». Nada de cifras de ventas, ingresos ni tendencias:
 * no existen en el sistema.
 */
export async function DashboardIndicadores({ req, permissions }: WidgetServerProps) {
  const puede = (coleccion: string) => Boolean(permissions?.collections?.[coleccion]?.read);
  // El catálogo se muestra solo a quien lo gestiona: el rol de ventas puede leer lo público, pero no
  // edita productos ni cultivos y esas secciones no están en su menú.
  const gestiona = (coleccion: string) => Boolean(permissions?.collections?.[coleccion]?.update);
  const admin = req.payload.config.routes.admin;
  const ruta = (coleccion: string) => `${admin}/collections/${coleccion}`;

  const [publicados, borradores, cultivos, pedidos, pedidosNuevos, consultas] = await Promise.all([
    gestiona("productos") ? contarSeguro(req, "productos", { _status: { equals: "published" } }) : undefined,
    gestiona("productos") ? contarSeguro(req, "productos", { _status: { equals: "draft" } }) : undefined,
    gestiona("cultivos") ? contarSeguro(req, "cultivos") : undefined,
    puede("pedidos") ? contarSeguro(req, "pedidos") : undefined,
    puede("pedidos") ? contarSeguro(req, "pedidos", { estado: { equals: "nuevo" } }) : undefined,
    puede("consultas") ? contarSeguro(req, "consultas") : undefined,
  ]);

  const tarjetas: Tarjeta[] = [];
  if (publicados !== undefined) {
    tarjetas.push({
      clave: "productos",
      etiqueta: "Productos publicados",
      valor: publicados,
      ...(typeof borradores === "number" ? { nota: textoBorradores(borradores) } : {}),
      href: ruta("productos"),
      icono: estilos.iconoProductos ?? "",
    });
  }
  if (cultivos !== undefined) {
    tarjetas.push({
      clave: "cultivos",
      etiqueta: "Cultivos registrados",
      valor: cultivos,
      href: ruta("cultivos"),
      icono: estilos.iconoCultivos ?? "",
    });
  }
  if (pedidos !== undefined) {
    tarjetas.push({
      clave: "pedidos",
      etiqueta: "Pedidos recibidos",
      valor: pedidos,
      ...(typeof pedidosNuevos === "number" ? { nota: textoNuevos(pedidosNuevos) } : {}),
      href: ruta("pedidos"),
      icono: estilos.iconoPedidos ?? "",
    });
  }
  if (consultas !== undefined) {
    tarjetas.push({
      clave: "consultas",
      etiqueta: "Consultas recibidas",
      valor: consultas,
      href: ruta("consultas"),
      icono: estilos.iconoConsultas ?? "",
    });
  }

  if (tarjetas.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="indicadores-titulo" className={estilos.seccion}>
      <h2 id="indicadores-titulo" className={estilos.soloLectores}>
        Indicadores
      </h2>
      <ul className={estilos.indicadores}>
        {tarjetas.map((tarjeta) => (
          <li key={tarjeta.clave}>
            <Link href={tarjeta.href} className={estilos.tarjeta} prefetch={false}>
              <span className={`${estilos.tarjetaIcono} ${tarjeta.icono}`} aria-hidden="true" />
              <span className={estilos.tarjetaTextos}>
                <span className={estilos.tarjetaEtiqueta}>{tarjeta.etiqueta}</span>
                <span className={estilos.tarjetaValor}>
                  {formatoCantidad(tarjeta.valor)}
                  {tarjeta.valor === null ? <span className={estilos.soloLectores}>No disponible</span> : null}
                </span>
                {tarjeta.nota ? <span className={estilos.tarjetaNota}>{tarjeta.nota}</span> : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

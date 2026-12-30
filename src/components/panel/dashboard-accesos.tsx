import Link from "next/link";
import type { WidgetServerProps } from "payload";

import estilos from "./dashboard.module.css";

type Acceso = { clave: string; titulo: string; detalle: string; href: string; icono: string };

/**
 * Accesos rápidos (widget `panel-accesos`): solo los que el rol puede usar. Crear exige permiso de
 * creación; gestionar noticias, permiso de edición (la lectura pública no basta: el rol de ventas
 * puede leerlas, pero no las gestiona); consultar pedidos, permiso de lectura. El primero disponible se destaca.
 */
export function DashboardAccesos({ req, permissions }: WidgetServerProps) {
  const coleccion = (slug: string) => permissions?.collections?.[slug];
  const admin = req.payload.config.routes.admin;
  const ruta = (ruta: string) => `${admin}/collections/${ruta}`;

  const accesos: Acceso[] = [];
  if (coleccion("productos")?.create) {
    accesos.push({
      clave: "producto",
      titulo: "Nuevo producto",
      detalle: "Crea un producto en el catálogo",
      href: ruta("productos/create"),
      icono: estilos.iconoMas ?? "",
    });
  }
  if (coleccion("cultivos")?.create) {
    accesos.push({
      clave: "cultivo",
      titulo: "Registrar cultivo",
      detalle: "Agrega un cultivo al catálogo",
      href: ruta("cultivos/create"),
      icono: estilos.iconoCultivos ?? "",
    });
  }
  if (coleccion("medios")?.create) {
    accesos.push({
      clave: "imagenes",
      titulo: "Cargar imágenes",
      detalle: "Sube fotos de productos y cultivos",
      href: ruta("medios/create"),
      icono: estilos.iconoImagen ?? "",
    });
  }
  if (coleccion("pedidos")?.read) {
    accesos.push({
      clave: "pedidos",
      titulo: "Consultar pedidos",
      detalle: "Revisa las solicitudes recibidas",
      href: ruta("pedidos"),
      icono: estilos.iconoPedidos ?? "",
    });
  }
  if (coleccion("noticias")?.update) {
    accesos.push({
      clave: "noticias",
      titulo: "Gestionar noticias",
      detalle: "Publica y edita las noticias",
      href: ruta("noticias"),
      icono: estilos.iconoNoticias ?? "",
    });
  }

  if (accesos.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="accesos-titulo" className={estilos.seccion}>
      <h2 id="accesos-titulo" className={estilos.seccionTitulo}>
        Accesos rápidos
      </h2>
      <ul className={estilos.accesos}>
        {accesos.map((acceso, indice) => (
          <li key={acceso.clave}>
            <Link
              href={acceso.href}
              className={`${estilos.acceso} ${indice === 0 ? estilos.accesoPrincipal : ""}`}
              prefetch={false}
            >
              <span className={`${estilos.accesoIcono} ${acceso.icono}`} aria-hidden="true" />
              <span className={estilos.accesoTextos}>
                <span className={estilos.accesoTitulo}>{acceso.titulo}</span>
                <span className={estilos.accesoDetalle}>{acceso.detalle}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

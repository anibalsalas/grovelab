import Image from "next/image";

import fotoCampo from "@/images/acceso-vid.jpeg";

import estilos from "./acceso.module.css";

/**
 * Columna visual y encabezado de la pantalla de acceso. Se registra en
 * `admin.components.beforeLogin`: Payload lo pinta entre el logotipo y el
 * formulario nativo, que sigue siendo el de Payload (autenticación intacta).
 *
 * La fotografía es decorativa (alt vacío) y solo se muestra desde 56rem. En
 * escritorio es el elemento más grande de la pantalla (LCP), así que carga sin
 * demora (`loading="eager"` y `fetchPriority="high"`, F8-T03; `preload` no, porque
 * insertaría la descarga también en celular). En celular está oculta y con
 * `sizes="0px"` el navegador solo pide la variante más pequeña.
 */
export function PresentacionAcceso() {
  return (
    <>
      <aside className={estilos.visual}>
        <Image
          src={fotoCampo}
          alt=""
          fill
          sizes="(min-width: 56rem) 30rem, 0px"
          loading="eager"
          fetchPriority="high"
          className={estilos.foto}
        />
        <div className={estilos.pieVisual}>
          <p className={estilos.marcaVisual}>Grovelab</p>
          <p className={estilos.lemaVisual}>Del suelo a la cosecha</p>
        </div>
      </aside>

      <header className={estilos.cabecera}>
        <h1 className={estilos.titulo}>Acceso al panel de gestión</h1>
        <p className={estilos.descripcion}>
          Ingresa tus credenciales para acceder.
        </p>
      </header>
    </>
  );
}

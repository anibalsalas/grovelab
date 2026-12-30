import Link from "next/link";

import { RECUPERACION_POR_CORREO } from "@/lib/acceso/recuperacion";

import { AlternarContrasena } from "./alternar-contrasena";
import estilos from "./acceso.module.css";

/**
 * Pie de la pantalla de acceso. Se registra en `admin.components.afterLogin`.
 * Lleva el enlace «Volver al sitio web» y el control de mostrar/ocultar la
 * contraseña (que se acopla al campo nativo de Payload). Sin correo configurado
 * (`RECUPERACION_POR_CORREO`), también el aviso para pedir la contraseña al
 * administrador; `acceso.css` oculta entonces el enlace nativo «¿Olvidaste tu
 * contraseña?», que no podría enviar nada (plan 07, D18).
 */
export function PieAcceso() {
  return (
    <div className={estilos.pie}>
      <AlternarContrasena />
      {RECUPERACION_POR_CORREO ? null : (
        <p className={estilos.notaRecuperacion} data-sin-recuperacion>
          ¿Olvidaste tu contraseña? Pide al administrador que la restablezca.
        </p>
      )}
      {/* Otro layout raíz: Next hace navegación completa; sin precarga desde el panel. */}
      <Link href="/" prefetch={false} className={estilos.volver}>
        <span aria-hidden="true">←</span> Volver al sitio web
      </Link>
    </div>
  );
}

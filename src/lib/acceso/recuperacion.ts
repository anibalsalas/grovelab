/**
 * ¿Está disponible la recuperación de contraseña por correo? (plan 07, F8-T03, decisión D18).
 *
 * El proyecto no tiene adaptador de correo: Payload dice «Correo enviado» pero no envía nada (el servidor registra
 * «Email attempted without being configured»). Mientras no haya proveedor, la recuperación se cierra y se pide al
 * administrador que restablezca la contraseña (Usuarios → editar → contraseña).
 *
 * Cuando se configure un proveedor de correo (SMTP o Resend), cambiar a `true`: reaparecen el enlace
 * «¿Olvidaste tu contraseña?», la página `/admin/forgot` y la API, y desaparece el aviso del acceso.
 * Va con extensión `.ts` en los imports que lo usan porque lo carga el CLI de Payload y `next.config.ts`.
 */
export const RECUPERACION_POR_CORREO = false;

export const MENSAJE_SIN_RECUPERACION =
  "La recuperación de contraseña por correo no está disponible. Pide al administrador que restablezca tu contraseña.";

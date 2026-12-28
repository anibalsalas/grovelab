import withPayload from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

import { RECUPERACION_POR_CORREO } from "./src/lib/acceso/recuperacion.ts";

const nextConfig: NextConfig = {
  experimental: {
    // El panel ((payload)) y el sitio ((frontend)) son dos layouts raíz: no hay un
    // app/not-found.tsx único que los envuelva a ambos (plan 08, F1-T05).
    globalNotFound: true,
  },
  images: {
    // Solo entra en juego cuando BLOB_READ_WRITE_TOKEN está activo (ver payload.config.ts);
    // en disco local las imágenes sirven desde /api/medios/file/... (misma URL, sin esto).
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
    // AVIF primero, WebP de respaldo para navegadores sin soporte (plan 08, F3-T05).
    formats: ["image/avif", "image/webp"],
    // Las fuentes de producto llegan como máximo a 1568 px: los tamaños por encima de 1600
    // del valor por defecto (1920, 2048, 3840) nunca mejoran nada y solo piden más bytes.
    deviceSizes: [640, 750, 828, 1080, 1200, 1600],
    // 7 días (el valor por defecto es 4 horas): un TTL más largo (31 días, por ejemplo) no se
    // puede invalidar si se reemplaza un archivo con el mismo nombre (subir uno con otro nombre).
    minimumCacheTTL: 60 * 60 * 24 * 7,
  },
  turbopack: {
    rules: {
      // Solo globals.css por Tailwind; *.module.css y demás CSS usan el pipeline por defecto.
      "**/globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const configuracionConPayload = withPayload(nextConfig);
const cabecerasDePayload = configuracionConPayload.headers;

/**
 * `withPayload` agrega a TODAS las rutas `Accept-CH`, `Vary` y `Critical-CH: Sec-CH-Prefers-Color-Scheme`
 * para que el panel elija su tema claro u oscuro. En las páginas públicas no sirve, y `Critical-CH`
 * hace que Chrome reinicie la primera petición con esa pista: Lighthouse lo mide como una
 * redirección que cuesta ~1,1 s (plan 05). Se dejan solo en `/admin`.
 * Depende de la forma de `withPayload` 3.92.0 (versión fija en package.json): al actualizar
 * Payload, comprobar que las rutas públicas no vuelvan a enviar `Critical-CH`.
 */
const PISTAS_DE_TEMA = [
  { key: "Accept-CH", value: "Sec-CH-Prefers-Color-Scheme" },
  { key: "Vary", value: "Sec-CH-Prefers-Color-Scheme" },
  { key: "Critical-CH", value: "Sec-CH-Prefers-Color-Scheme" },
];

const esPistaDeTema = (cabecera: { key: string; value: string }) =>
  PISTAS_DE_TEMA.some((p) => p.key === cabecera.key && p.value === cabecera.value);

/**
 * Cabeceras de seguridad para TODAS las respuestas (plan 07, F9, decisión D14):
 * - `X-Content-Type-Options: nosniff`: el navegador no adivina el tipo de un archivo (evita que una
 *   subida disfrazada se ejecute como script).
 * - `Referrer-Policy`: a otros sitios solo llega el origen, no la ruta (el panel y los pedidos llevan
 *   identificadores en la dirección).
 * - `X-Frame-Options: DENY`: ni el sitio ni el panel se pueden incrustar en otra página (ataque de
 *   «clickjacking»). El sitio sí incrusta videos de terceros; eso es otro sentido y no se afecta.
 * - `Permissions-Policy`: se desactivan funciones del navegador que el sitio no usa.
 * `Strict-Transport-Security` lo añade Vercel en HTTPS. Falta `Content-Security-Policy`: Payload y Next
 * usan scripts y estilos en línea, así que primero se probará en modo «solo informe».
 */
export const CABECERAS_DE_SEGURIDAD = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
];

const config: NextConfig = {
  ...configuracionConPayload,
  async redirects() {
    // Sin proveedor de correo la recuperación no puede enviar nada: se lleva a la persona al acceso, que le dice
    // qué hacer (plan 07, D18). Al configurar el correo, cambiar `RECUPERACION_POR_CORREO` a `true`.
    return RECUPERACION_POR_CORREO ? [] : [{ source: "/admin/forgot", destination: "/admin/login", permanent: false }];
  },
  async headers() {
    const reglas = (await cabecerasDePayload?.()) ?? [];
    return [
      ...reglas.map((regla) => ({
        ...regla,
        headers: regla.headers.filter((cabecera) => !esPistaDeTema(cabecera)),
      })),
      { source: "/admin/:path*", headers: PISTAS_DE_TEMA },
      { source: "/:path*", headers: CABECERAS_DE_SEGURIDAD },
    ];
  },
};

export default config;

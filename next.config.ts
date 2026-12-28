import withPayload from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

import { RECUPERACION_POR_CORREO } from "./src/lib/acceso/recuperacion.ts";

const nextConfig: NextConfig = {
  images: {
    // Solo entra en juego cuando BLOB_READ_WRITE_TOKEN está activo (ver payload.config.ts);
    // en disco local las imágenes sirven desde /api/medios/file/... (misma URL, sin esto).
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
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
    ];
  },
};

export default config;

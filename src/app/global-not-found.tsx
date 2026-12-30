import type { Metadata } from "next";

import { BotonEnlace } from "@/components/ui/boton-enlace";
import { hayCultivosPublicados } from "@/lib/hay-cultivos-publicados.ts";

import { fuenteTexto, fuenteTitular } from "./(frontend)/fuentes";
import "./(frontend)/globals.css";

export const metadata: Metadata = {
  title: "Página no encontrada — Grovelab",
  description: "La dirección que buscaste no existe o ya no está disponible.",
};

export default async function GlobalNotFound() {
  // Esta página se sirve para cualquier URL sin ruta: si la base no responde,
  // igual debe mostrarse (no es razón para devolver un error 500).
  const hayCultivos = await hayCultivosPublicados().catch(() => false);

  return (
    <html
      lang="es-PE"
      className={`${fuenteTitular.variable} ${fuenteTexto.variable}`}
    >
      <body className="flex min-h-screen flex-col items-center justify-center bg-fondo px-6 py-16 font-texto text-texto antialiased">
        <div className="max-w-prose text-center">
          <h1 className="font-titular text-h1 font-bold leading-[var(--token-interlineado-h1)] tracking-tight text-marca">
            Página no encontrada
          </h1>
          <p className="mt-2 font-texto leading-relaxed text-texto/85">
            La dirección que buscaste no existe o ya no está disponible.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <BotonEnlace href="/" variante="primario">
              Ir al inicio
            </BotonEnlace>
            {hayCultivos ? (
              <BotonEnlace href="/cultivos" variante="secundario">
                Ver cultivos
              </BotonEnlace>
            ) : (
              <BotonEnlace href="/productos" variante="secundario">
                Ver productos
              </BotonEnlace>
            )}
          </div>
        </div>
      </body>
    </html>
  );
}

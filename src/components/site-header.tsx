import Image from "next/image";
import Link from "next/link";

import { MenuPrincipal } from "@/components/layout/menu-principal";
import { ContadorPedido } from "@/components/pedido/contador-pedido";
import { anchoContenedor } from "@/lib/clases-sitio";
import { hayCultivosPublicados } from "@/lib/hay-cultivos-publicados.ts";
import { hayZonasPublicadas } from "@/lib/hay-zonas-publicadas.ts";
import { hayDestinoPedido } from "@/lib/pedido/hay-destino-pedido.ts";
import logoGrovelab from "@/images/grovelab-logo.png";

import estilos from "./site-header.module.css";

export async function SiteHeader() {
  const [mostrarCultivos, mostrarZonas, pedidoActivo] = await Promise.all([
    hayCultivosPublicados(),
    hayZonasPublicadas(),
    hayDestinoPedido(),
  ]);

  return (
    <header
      className={`sticky top-0 z-40 ${estilos.cabecera}`}
      // Ancla de la transición entre páginas: la cabecera no se mueve al navegar.
      style={{ viewTransitionName: "cabecera-sitio" }}
    >
      <div className={estilos.fondo} aria-hidden="true" />
      <div
        className={`flex items-center justify-between gap-4 py-4 ${anchoContenedor} ${estilos.contenido}`}
      >
        <Link
          href="/"
          className={`focus-visible:rounded-sm ${estilos.logo}`}
          aria-label="Grovelab — Inicio"
        >
          <Image
            src={logoGrovelab}
            alt="Grovelab"
            className="h-9 w-auto"
            loading="eager"
            fetchPriority="high"
          />
        </Link>
        <div className="flex items-center gap-3">
          <MenuPrincipal
            mostrarCultivos={mostrarCultivos}
            mostrarZonas={mostrarZonas}
            claseDesplazable={estilos.desplazable}
          />
          {pedidoActivo ? (
            <ContadorPedido className={estilos.desplazable} />
          ) : null}
        </div>
      </div>
      <div className={estilos.bordeInferior} aria-hidden="true">
        <div className={estilos.progreso} />
      </div>
    </header>
  );
}

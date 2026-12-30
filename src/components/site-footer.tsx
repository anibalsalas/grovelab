import Image from "next/image";
import Link from "next/link";

import { anchoContenedor } from "@/lib/clases-sitio";
import { hayCultivosPublicados } from "@/lib/hay-cultivos-publicados.ts";
import { hayZonasPublicadas } from "@/lib/hay-zonas-publicadas.ts";
import {
  obtenerTextosSitioPublico,
  politicaPrivacidadPublica,
} from "@/lib/obtener-textos-sitio.ts";
import { enlaceWhatsAppGenerico } from "@/lib/url-contacto.ts";
import logoGrovelab from "@/images/grovelab-logo.png";

import estilos from "./site-footer.module.css";

type EnlacePie = { href: string; etiqueta: string };

function Flecha() {
  return (
    <svg
      className={estilos.flecha}
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

function ColumnaEnlaces({
  titulo,
  enlaces,
}: {
  titulo: string;
  enlaces: EnlacePie[];
}) {
  return (
    <nav aria-label={titulo}>
      <h2 className={estilos.titulo}>{titulo}</h2>
      <ul className={estilos.lista}>
        {enlaces.map((enlace) => (
          <li key={enlace.href}>
            <Link href={enlace.href} className={estilos.enlace}>
              {enlace.etiqueta}
              <Flecha />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Pie del sitio (todas las páginas). Marca y frase a la izquierda, dos columnas de
 * navegación y los datos de contacto reales; barra inferior con © y privacidad.
 * Los enlaces a Cultivos y Zonas solo aparecen si hay contenido publicado, igual que
 * en el menú. Un dato de contacto que falta no se inventa: se marca POR CONFIRMAR.
 */
export async function SiteFooter() {
  const anio = new Date().getFullYear();
  const enlaceWhatsapp = enlaceWhatsAppGenerico();
  const [textos, hayCultivos, hayZonas] = await Promise.all([
    obtenerTextosSitioPublico(),
    hayCultivosPublicados(),
    hayZonasPublicadas(),
  ]);

  const telefono = textos.contacto?.telefono?.trim();
  const correo = textos.contacto?.correo?.trim();
  const direccion = textos.contacto?.direccion?.trim();
  const urlMapa = textos.contacto?.urlMapa?.trim();
  const hayDatosContacto = Boolean(telefono || correo || direccion);
  const hayPolitica = Boolean(politicaPrivacidadPublica(textos));

  const catalogo: EnlacePie[] = [
    { href: "/productos", etiqueta: "Productos" },
    ...(hayCultivos ? [{ href: "/cultivos", etiqueta: "Cultivos" }] : []),
    ...(hayZonas
      ? [{ href: "/zonas-comerciales", etiqueta: "Zonas comerciales" }]
      : []),
  ];
  const empresa: EnlacePie[] = [
    { href: "/nosotros", etiqueta: "Nosotros" },
    { href: "/servicios", etiqueta: "Servicios" },
    { href: "/noticias", etiqueta: "Noticias" },
  ];

  return (
    <footer className={`mt-auto ${estilos.pie}`}>
      <div className={`${anchoContenedor} ${estilos.cuerpo}`}>
        <div className={estilos.marca}>
          <Link
            href="/"
            className={estilos.logo}
            aria-label="Grovelab — Inicio"
          >
            <Image src={logoGrovelab} alt="Grovelab" className="h-9 w-auto" />
          </Link>
          <p className={estilos.frase}>Productos para el agro.</p>
          <Link href="/contacto" className={estilos.contactar}>
            Contáctanos
            <Flecha />
          </Link>
        </div>

        <ColumnaEnlaces titulo="Catálogo" enlaces={catalogo} />
        <ColumnaEnlaces titulo="Empresa" enlaces={empresa} />

        <div>
          <h2 className={estilos.titulo}>Contacto</h2>
          <ul className={estilos.lista}>
            {telefono ? (
              <li>
                <a
                  href={`tel:${telefono.replace(/\s/g, "")}`}
                  className={estilos.enlaceDato}
                >
                  {telefono}
                </a>
              </li>
            ) : null}
            {correo ? (
              <li>
                <a href={`mailto:${correo}`} className={estilos.enlaceDato}>
                  {correo}
                </a>
              </li>
            ) : null}
            {direccion ? (
              <li className={estilos.dato}>
                {direccion}
                {urlMapa ? (
                  <>
                    {" "}
                    <a
                      href={urlMapa}
                      className={estilos.enlaceMapa}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      Ver en mapa
                    </a>
                  </>
                ) : null}
              </li>
            ) : null}
            {enlaceWhatsapp ? (
              <li>
                <a
                  href={enlaceWhatsapp}
                  className={estilos.enlaceDato}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  WhatsApp
                </a>
              </li>
            ) : null}
            {!hayDatosContacto ? (
              <li className={`${estilos.dato} text-aviso`}>
                POR CONFIRMAR con Grovelab.
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className={anchoContenedor}>
        <div className={estilos.base}>
          <p>© {anio} Grovelab</p>
          {hayPolitica ? (
            <Link href="/privacidad" className={estilos.enlaceBase}>
              Política de privacidad
            </Link>
          ) : null}
        </div>
      </div>
    </footer>
  );
}

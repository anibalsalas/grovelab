import Link from "next/link";

import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { anchoContenedor } from "@/lib/clases-sitio";

import estilos from "./cta-nosotros.module.css";
import { IconoNosotros } from "./icono-nosotros";

type CtaNosotrosProps = {
  telefono?: string | null;
  correo?: string | null;
};

/** `tel:` solo con dígitos y el signo +, a partir del teléfono del panel. */
function enlaceTelefono(telefono: string): string {
  return `tel:${telefono.replace(/[^\d+]/g, "")}`;
}

/**
 * Cierre de Nosotros: banner en tinta del logo (distinto al cierre verde de Inicio) con
 * dos acciones (Productos, Contacto) y los canales directos que ya están en el panel.
 */
export function CtaNosotros({ telefono, correo }: CtaNosotrosProps) {
  const tel = telefono?.trim();
  const mail = correo?.trim();

  return (
    <section className={estilos.seccion} aria-labelledby="cta-nosotros-titulo">
      <div className={anchoContenedor}>
        <AparicionGsap className={estilos.banner}>
          <span className={estilos.brillo} aria-hidden="true" />
          <div className={estilos.texto} data-aparece>
            <h2 id="cta-nosotros-titulo" className={estilos.titulo}>
              Conoce las soluciones que tenemos para tu cultivo
            </h2>
            <p className={estilos.bajada}>
              Explora el catálogo o escríbenos: te orientamos con el producto adecuado.
            </p>
          </div>

          <div className={estilos.lateral} data-aparece>
            <div className={estilos.acciones}>
              <Link href="/productos" className={`${estilos.boton} ${estilos.botonPrimario}`}>
                Ver productos
                <IconoNosotros nombre="flecha" className={estilos.flecha} />
              </Link>
              <Link href="/contacto" className={`${estilos.boton} ${estilos.botonContorno}`}>
                Contactar
              </Link>
            </div>

            {tel || mail ? (
              <ul className={estilos.canales} aria-label="Canales directos">
                {tel ? (
                  <li>
                    <a href={enlaceTelefono(tel)} className={estilos.canal}>
                      {tel}
                    </a>
                  </li>
                ) : null}
                {mail ? (
                  <li>
                    <a href={`mailto:${mail}`} className={estilos.canal}>
                      {mail}
                    </a>
                  </li>
                ) : null}
              </ul>
            ) : null}
          </div>
        </AparicionGsap>
      </div>
    </section>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";

import type { EnlaceConsulta } from "@/lib/servicios/enlaces-servicios";

import estilos from "./boton-servicio.module.css";
import { IconoDeServicio } from "./icono-servicio";

type Variante = "solido" | "contorno" | "claro" | "claroContorno" | "enlace";

type BotonServicioProps = {
  enlace: EnlaceConsulta;
  children: ReactNode;
  variante?: Variante;
  /** `mensaje` solo se muestra si el botón abre WhatsApp; el enlace interno lleva flecha. */
  conIcono?: boolean;
  className?: string;
};

/**
 * Botón de consulta: abre WhatsApp en otra pestaña (`externo`) o navega a Contacto.
 * El aviso de pestaña nueva se anuncia a lectores de pantalla sin alterar el texto visible.
 */
export function BotonServicio({
  enlace,
  children,
  variante = "solido",
  conIcono = true,
  className = "",
}: BotonServicioProps) {
  const clases = `${estilos.boton} ${estilos[variante]} ${className}`.trim();
  const icono = conIcono ? (
    enlace.externo ? (
      <IconoDeServicio nombre="mensaje" className={estilos.icono} />
    ) : (
      <IconoDeServicio nombre="flecha" className={`${estilos.icono} ${estilos.iconoFlecha}`} />
    )
  ) : null;

  if (enlace.externo) {
    return (
      <a href={enlace.href} className={clases} target="_blank" rel="noopener noreferrer">
        {icono}
        <span>{children}</span>
        <span className="sr-only"> (se abre WhatsApp en una pestaña nueva)</span>
      </a>
    );
  }

  return (
    <Link href={enlace.href} className={clases}>
      <span>{children}</span>
      {icono}
    </Link>
  );
}

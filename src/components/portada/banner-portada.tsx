import Image from "next/image";

import { BotonEnlace } from "@/components/ui/boton-enlace";
import fotoBanner from "@/images/banner-fondo.jpeg";
import { anchoContenedor } from "@/lib/clases-sitio";

import styles from "./banner-portada.module.css";

type BannerPortadaProps = {
  titular: string;
  subtitulo: string;
};

const ejes = [
  {
    nombre: "Nutrición vegetal",
    icono: (
      <>
        <path d="M12 21v-8" />
        <path d="M12 13C12 9 9 6 4 6c0 4 3 7 8 7Z" />
        <path d="M12 11c0-4 3-7 8-7 0 4-3 7-8 7Z" />
        <path d="M7 21h10" />
      </>
    ),
  },
  {
    nombre: "Bioestimulación",
    icono: (
      <>
        <path d="M3 21c0-8 5-13 13-13 0 8-5 13-13 13Z" />
        <path d="m3 21 7-7" />
        <path d="M19 2v5M16.5 4.5h5" />
      </>
    ),
  },
  {
    nombre: "Protección de cultivos",
    icono: (
      <>
        <path d="M12 3 19 6v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6l7-3Z" />
        <path d="M9 15c0-3 2-5 6-5 0 3-2 5-6 5Z" />
        <path d="m9 15 3-3" />
      </>
    ),
  },
] as const;

export function BannerPortada({ titular, subtitulo }: BannerPortadaProps) {
  return (
    <section className={styles.banner} aria-labelledby="portada-titular">
      <div className={styles.escena}>
        <div className={styles.marcoFoto}>
          <Image
            src={fotoBanner}
            alt=""
            fill
            sizes="100vw"
            placeholder="blur"
            loading="eager"
            fetchPriority="high"
            className={styles.foto}
          />
        </div>
        <div className={`${anchoContenedor} ${styles.contenedor}`}>
          <div className={styles.contenido}>
            <p className={`${styles.etiqueta} ${styles.entra}`}>
              Ciencia agrícola
            </p>
            <h1
              id="portada-titular"
              className={`${styles.titular} ${styles.entra} ${styles.orden1}`}
            >
              {titular}
            </h1>
            <p className={`${styles.subtitulo} ${styles.entra} ${styles.orden2}`}>
              {subtitulo}
            </p>
            <div className={styles.acciones}>
              <BotonEnlace
                href="/productos"
                variante="primario"
                className={`${styles.cta} ${styles.entra} ${styles.orden3}`}
              >
                Explorar productos
              </BotonEnlace>
              <BotonEnlace
                href="/servicios"
                variante="contornoClaro"
                className={`${styles.cta} ${styles.entra} ${styles.orden4}`}
              >
                Asesoría técnica
              </BotonEnlace>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.franja}>
        <ul className={`${anchoContenedor} ${styles.ejes}`} aria-label="Líneas de trabajo">
          {ejes.map((eje) => (
            <li key={eje.nombre} className={styles.eje}>
              <svg
                className={styles.ejeIcono}
                viewBox="0 0 24 24"
                aria-hidden="true"
                focusable="false"
              >
                {eje.icono}
              </svg>
              <span>{eje.nombre}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

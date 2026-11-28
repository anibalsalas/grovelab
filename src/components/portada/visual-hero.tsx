import styles from "./visual-hero.module.css";

/**
 * Escena decorativa del hero de la portada: un amanecer en el campo con un
 * brote que crece («Del suelo a la cosecha»). Solo SVG y CSS, sin imágenes ni
 * JavaScript. Es decorativa: no aporta información que no esté ya en el texto.
 */
export function VisualHero() {
  return (
    <div className={styles.visual} aria-hidden="true">
      <div className={styles.contorno} />

      <div className={styles.marco}>
        <div className={styles.cielo} />

        <div className={`${styles.capa} ${styles.capaSol}`}>
          <div className={styles.solEntrada}>
            <div className={styles.sol} />
          </div>
        </div>

        <div className={`${styles.capa} ${styles.capaLejos}`}>
          <svg
            className={`${styles.relieve} ${styles.colinasLejos}`}
            viewBox="0 0 400 200"
            preserveAspectRatio="none"
            focusable="false"
          >
            <path d="M0 96C58 44 124 50 192 82S322 112 400 62V200H0Z" />
          </svg>
        </div>

        <div className={`${styles.capa} ${styles.capaMedia}`}>
          <svg
            className={`${styles.relieve} ${styles.colinasMedias}`}
            viewBox="0 0 400 200"
            preserveAspectRatio="none"
            focusable="false"
          >
            <path d="M0 118C72 78 150 100 222 120S340 92 400 112V200H0Z" />
          </svg>
        </div>

        <div className={styles.capa}>
          <svg
            className={styles.brote}
            viewBox="0 0 200 260"
            focusable="false"
          >
            <path
              className={styles.tallo}
              d="M100 260C100 214 95 168 100 118"
              pathLength="1"
            />
            <path
              className={`${styles.hoja} ${styles.hojaIzquierda}`}
              d="M99 178C68 178 46 156 42 128C72 128 97 143 99 178Z"
            />
            <path
              className={`${styles.hoja} ${styles.hojaDerecha}`}
              d="M101 152C134 154 158 131 162 99C131 99 104 116 101 152Z"
            />
            <path
              className={`${styles.hoja} ${styles.yema}`}
              d="M100 122C85 109 85 88 100 68C115 88 115 109 100 122Z"
            />
          </svg>
        </div>

        <div className={styles.capa}>
          <svg
            className={`${styles.relieve} ${styles.surcos}`}
            viewBox="0 0 400 120"
            preserveAspectRatio="none"
            focusable="false"
          >
            <path
              className={styles.surcoAtras}
              d="M0 52C52 30 104 30 154 46S254 66 304 46S382 30 400 40V120H0Z"
            />
            <path
              className={styles.surcoFrente}
              d="M0 82C62 56 122 56 182 74S302 96 362 70S394 62 400 66V120H0Z"
            />
          </svg>
        </div>
      </div>

      <p className={styles.etiqueta}>
        <svg
          className={styles.etiquetaIcono}
          viewBox="0 0 16 16"
          focusable="false"
        >
          <path d="M8 15V7M8 8C4 8 2 6 2 3c3 0 6 1 6 5ZM8 10c3 0 6-2 6-5-3 0-6 2-6 5Z" />
        </svg>
        Del suelo a la cosecha
      </p>
    </div>
  );
}

import styles from "./escena-cultivo.module.css";

/**
 * Corte de un campo: la semilla echa raíces, el brote crece protegido y la planta
 * da fruto. Es solo marcado: quien lo anima es `AnimacionHistoria`, que localiza
 * cada pieza por su `data-parte`. Sin animar, se ve la planta completa (etapa final).
 * Decorativa: el texto de las tres etapas está en la lista junto a ella.
 */
export function EscenaCultivo() {
  return (
    <div className={styles.escena} aria-hidden="true" data-escena>
      <div className={styles.cielo} />
      <div className={styles.calido} data-parte="calido" />
      <div className={styles.sol} data-parte="sol" />

      <svg
        className={styles.dibujo}
        viewBox="0 -10 400 480"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <path
          className={styles.suelo}
          d="M0 252C60 238 120 246 200 250S340 258 400 244V470H0Z"
        />
        <path
          className={styles.sueloAlto}
          d="M0 252C60 238 120 246 200 250S340 258 400 244V292C330 304 262 288 200 296S76 304 0 290Z"
        />
        <g className={styles.piedras}>
          <ellipse cx="64" cy="350" rx="10" ry="6" />
          <ellipse cx="330" cy="380" rx="12" ry="7" />
          <ellipse cx="120" cy="424" rx="8" ry="5" />
          <ellipse cx="306" cy="330" rx="6" ry="4" />
        </g>

        {/* Etapa 1 — Suelo y raíz */}
        <g className={styles.raices}>
          <path data-parte="raiz" pathLength="1" d="M200 300C200 334 196 364 200 398" />
          <path data-parte="raiz" pathLength="1" d="M200 326C182 334 168 350 162 376" />
          <path data-parte="raiz" pathLength="1" d="M200 342C220 350 234 366 240 390" />
          <path data-parte="raiz" pathLength="1" d="M198 358C188 366 182 380 180 398" />
          <path data-parte="raiz" pathLength="1" d="M200 372C214 378 224 390 226 408" />
        </g>
        <g className={styles.nutrientes}>
          <circle data-parte="nutriente" cx="150" cy="336" r="3.5" />
          <circle data-parte="nutriente" cx="250" cy="350" r="3.5" />
          <circle data-parte="nutriente" cx="170" cy="392" r="3.5" />
          <circle data-parte="nutriente" cx="238" cy="414" r="3.5" />
          <circle data-parte="nutriente" cx="208" cy="436" r="3.5" />
          <circle data-parte="nutriente" cx="130" cy="380" r="3.5" />
        </g>
        <ellipse
          className={styles.semilla}
          data-parte="semilla"
          cx="200"
          cy="302"
          rx="9"
          ry="6.5"
        />

        {/* Etapa 2 — Crecimiento (con protección) */}
        <path
          className={styles.halo}
          data-parte="halo"
          d="M108 252A92 92 0 0 1 292 252"
        />
        <path
          className={styles.tallo}
          data-parte="tallo"
          pathLength="1"
          d="M200 292C200 252 195 192 200 132"
        />
        <path
          className={`${styles.hoja} ${styles.hojaIzquierda}`}
          data-parte="hoja"
          data-origen="100% 100%"
          d="M199 222C170 224 146 206 140 180C170 180 196 194 199 222Z"
        />
        <path
          className={`${styles.hoja} ${styles.hojaDerecha}`}
          data-parte="hoja"
          data-origen="0% 100%"
          d="M200 196C230 198 254 178 260 150C230 150 203 166 200 196Z"
        />
        <path
          className={`${styles.hoja} ${styles.hojaIzquierda}`}
          data-parte="hoja"
          data-origen="100% 100%"
          d="M198 166C174 166 156 150 152 128C176 128 196 140 198 166Z"
        />
        <path
          className={`${styles.hoja} ${styles.yema}`}
          data-parte="hoja"
          data-origen="50% 100%"
          d="M200 134C186 122 186 100 200 82C214 100 214 122 200 134Z"
        />

        {/* Etapa 3 — Cosecha */}
        <g className={styles.ramas}>
          <path data-parte="rama" pathLength="1" d="M199 246C186 244 176 238 170 228" />
          <path data-parte="rama" pathLength="1" d="M200 236C214 232 226 224 232 214" />
          <path data-parte="rama" pathLength="1" d="M201 260C218 260 232 256 242 248" />
          <path data-parte="rama" pathLength="1" d="M199 262C184 264 172 262 160 254" />
        </g>
        <g className={styles.frutos}>
          <circle data-parte="fruto" cx="166" cy="224" r="10" />
          <circle data-parte="fruto" cx="234" cy="210" r="10" />
          <circle data-parte="fruto" cx="246" cy="244" r="9" />
          <circle data-parte="fruto" cx="156" cy="252" r="9" />
        </g>
      </svg>
    </div>
  );
}

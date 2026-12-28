# Plan 09 — Nuevo banner de la portada

Estado (2026-12-27): **T1 y T2 hechas, sin commits. T3: lint, typecheck y test pasan; `build` pendiente (un `next start` en el puerto 3000 usa `.next`).**

Pedido de Grovelab: cambiar el banner de Inicio por la foto `docs/banner_fondo.jpeg` (1600×900, 241 KB) y que quede como la referencia `docs/referencia_banner_inicio.jpeg`. **El menú no se toca**: vive en el layout, fuera de la sección del banner.

Referencias: `docs/DISENO.md`, `.claude/rules/diseno-ui.md`, skills `ux-ui-2026` y `diseno-web-agricola`.

## Situación de partida

- Banner = `<section className={styles.hero}>` en `src/app/(frontend)/page.tsx`: fondo claro, texto verde a la izquierda y escena SVG (`VisualHero`) a la derecha, con hoja de fondo en parallax (`.capaHoja`).
- Titular y subtítulo salen del panel (`titularPortada`, `subtituloPortada`); si faltan, marcador POR CONFIRMAR.

## Decisiones confirmadas con el usuario

- Se incluye la franja inferior de tres ejes: «Nutrición vegetal», «Bioestimulación», «Protección de cultivos».
- Botones como la referencia: «Explorar productos» (`/productos`, relleno verde) y «Asesoría técnica» (`/servicios`, contorno claro).
- Etiqueta superior: «Ciencia agrícola».

## Tareas

### T1 — Foto en el proyecto
- `src/images/banner-fondo.jpeg` (carpeta de imágenes del proyecto, nombre con guiones), import estático con `next/image`: AVIF/WebP en varios anchos y `placeholder="blur"` sin dependencias nuevas.
- `fill`, `object-fit: cover`, `loading="eager"` + `fetchPriority="high"` (es el LCP; `priority` está obsoleto en Next 16). `alt=""`: la foto es decorativa, el titular lleva el mensaje.

### T2 — Banner como la referencia
- Foto a todo el ancho con velo verde oscuro desde la izquierda (escritorio) o desde abajo (celular), para contraste AA del texto claro en cualquier encuadre.
- Tokens nuevos en `tokens.css` (los actuales no sirven sobre fondo oscuro: `acento` #a2550c no se lee sobre verde oscuro): velo verde, texto claro sobre foto y dorado para la etiqueta.
- H1 en Fraunces (≥ 700), subtítulo en Inter, entrada escalonada existente (respeta `prefers-reduced-motion`).
- Franja de tres ejes bajo la foto, sobre fondo crema, con íconos SVG de línea propios; texto, no enlaces (no hay categorías equivalentes 1:1 en el catálogo).
- Se retiran `VisualHero` (`visual-hero.tsx` y `.module.css`), `.capaCampo`, `.capaHoja` y su parallax. **Pendiente en `docs/DISENO.md`:** la fila «Parallax de capas (hoja, campo)» del catálogo queda sin uso en la portada (no se edita `DISENO.md` sin pedido).
- Sin parallax ni zoom en la foto: no están en el catálogo de efectos.
- Estilos en un CSS Module propio, `src/components/portada/banner-portada.module.css` (varias capas y degradados); `portada.module.css` conserva solo lo de las demás secciones.

**Resultado:** componente `BannerPortada` (`banner-portada.tsx`). Celular: foto arriba (16:10) y texto sobre bosque sólido. Escritorio (≥ 52 rem): foto a todo el ancho y velo calculado con el ancho real de la columna de texto (`--ancho-texto`), así el texto queda siempre sobre velo ≥ 65 %. Franja: lista vertical por debajo de 30 rem y tres columnas desde ahí. Variante de botón `contornoClaro` en `BotonEnlace`. Tokens nuevos: `--token-color-sobre-foto`, `--token-color-dorado`, `--token-font-tamano-hero`, `--token-interlineado-hero`. El anillo de foco se aclara dentro del banner (`--token-anillo-foco`).

### T3 — Verificación
- `npm run lint`, `typecheck`, `test`, `build`.
- Capturas a 360 y 1440 px contra la referencia; contraste del texto sobre la foto; LCP de la foto.

## Pendientes

- La foto parece generada por IA; `DISENO.md` prioriza fotografía real de campo. Se usa porque la entrega Grovelab.
- ~~El subtítulo del panel era largo~~ Hecho: el subtítulo de portada es «Soluciones especializadas para una agricultura productiva y sostenible.» (cambiado en `contenido-grovelab-2026.ts` y en el campo «Subtítulo de portada» del panel). Los textos del sitio están en caché de datos: un cambio hecho fuera del panel necesita limpiar `.next/cache/fetch-cache` o esperar la hora de respaldo.
- Primera pantalla en escritorio (≥ 52 rem): la altura mínima del banner es `100svh − cabecera − franja` (entre 22 y 42 rem), y con pantallas bajas (`max-height: 50rem`) se compactan titular, subtítulo, botones y franja. Medido: la franja termina dentro de la ventana en 1282×694, 1366×722, 1536×811 y 1920×1055.
- Ajeno a este plan: a 360 px, `cta-asesoria` (`.arcoGrande`) desborda 23 px en horizontal.
- La foto también quedó copiada en `src/assets/portada/` (no se usa) y la referencia en `src/images/`: no entran al commit.
- El cliente escribe en el panel el titular («Nutre y protege tus cultivos.») y el subtítulo de la referencia; no se fijan en el código.

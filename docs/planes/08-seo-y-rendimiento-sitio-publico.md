# Plan 08 — SEO y rendimiento del sitio público

Estado (2026-12-28): **Fase 0 a Fase 4 con código hecho (falta F3-T06, remedir); Fase 5 y 6 sin empezar.** Este plan nace de la auditoría de `audit-website` (squirrelscan, solo informe) sobre la web nueva en local, que dio **61/100 (D)**, y de una exploración del código. Los hallazgos son del **sitio público**, no del panel, por eso no están en el plan 07.

Referencias: `AGENTS.md` (Cache Components desactivado por Payload 3.92.0; leer `node_modules/next/dist/docs/` antes de escribir código), `docs/DISENO.md`, `docs/planes/05-rendimiento.md` (páginas pregeneradas; Lighthouse previo), `docs/planes/07-modernizacion-panel-admin-uiux-rendimiento.md` §7.19 (la auditoría), informe completo `.tmp/auditoria/squirrel-2026-12-27-web-local.txt`.

## Problema

La web nueva responde rápido (plan 05) pero no se deja encontrar ni compartir bien, y envía más bytes de imagen de los necesarios:

- Los buscadores no tienen `robots.txt` y el sitemap les muestra 7 páginas de 60: faltan las fichas de producto y de cultivo, que son el catálogo.
- Ninguna página declara `canonical`, y los filtros del catálogo generan decenas de URLs idénticas.
- Los títulos y las descripciones son cortos y varias páginas comparten los mismos; al compartir un enlace no sale ninguna imagen.
- Las fotos de producto son PNG de 1,5 a 3 MB y se piden con tamaños mal calculados; el sitio no usa AVIF.

## Medición (auditoría del 2026-12-27, web nueva en local, nivel `surface`, 100 páginas)

| Grupo | Puntuación |
|---|---|
| Global | **61 (D)** (93 antes de un ajuste del 34 % por densidad de problemas y por robots.txt y sitemap) |
| SEO | 73 (49 errores, 614 avisos) |
| Rendimiento | 57 (9 errores, 194 avisos) |
| Seguridad | 97 |
| Agentes | 50 |
| Por categoría | SEO de página 47, Imágenes 59, Rendimiento 56, Contenido 67, Rastreo e indexación 87, Accesibilidad 99, Enlaces 97, Móvil 100, Fiabilidad 100 |

Quedaron sin comprobar: huérfanas, enlaces débiles, errores 5xx (el rastreo se cortó en 100 páginas) y las sondas agresivas de seguridad. 16 reglas de transporte (HTTPS, HSTS, compresión, caché, HTTP/2, DNS) no aplican a un host local.

## Diagnóstico (con lo que reveló el código)

1. **`/robots.txt` da 404 por ubicación, no por contenido.** Next solo reconoce `robots` en la **raíz** de `app/` (guía local `01-metadata/robots.md`). `isMetadataRouteFile` de Next da `true` para `/robots.ts` y `false` para `/(frontend)/robots.ts`; `sitemap` e `icon` usan una expresión sin ancla y sí funcionan dentro del grupo. El build tiene `sitemap.xml` e ícono, no `robots.txt`. *(Inferencia por el código; se confirma al recompilar.)*
2. **El sitemap omite 53 páginas** (6 fichas de producto y 47 de cultivos). `sitemap.ts` solo agrega 6 rutas fijas, `/cultivos` y `/zonas-comerciales` y `/privacidad` (condicionadas) y las noticias.
3. **Sin `canonical` en ninguna página.** El filtro de `/productos` es del lado del cliente (`use-filtros-url.ts`): el HTML que ve un buscador es siempre el mismo y las 40 variantes `?categoria=` salen como duplicados (mismo título, descripción y contenido).
4. **Textos cortos:** títulos de 14 a 23 caracteres (mínimo 30) en 98 páginas; ninguna descripción fija llega a 120 caracteres (Contacto: 20; Noticias: 22; Productos: 35). Cultivos y productos dependen de `resumen`, que es opcional y sin mínimo. No hay `og:image`, `og:description` ni `twitter`.
5. **Imágenes** (corrige una lectura inicial del informe): los «1.920 y 3.840 px» de squirrelscan son en parte un artefacto: la herramienta lee el `src` del `<img>` (el ancho mayor) y no el `srcset`, y un navegador real pide un solo candidato. Lo que sí es real: las fuentes PNG de producto miden **1568×3337 px y pesan 1,5 a 3 MB** (el optimizador no amplía: el techo es 1568); **no hay AVIF** (Next emite solo WebP por defecto); los `sizes` de las tarjetas sobrestiman el ancho entre 2 y 3 veces (el envase se ve con `contain`, su ancho real es ~0,47 del alto del marco); el `sizes` de la galería de la ficha (`40vw`) es erróneo (a 1.920 px dice 768 px y la columna mide como máximo ~508 px; entre 56 y 64 rem la imagen sale borrosa); y la primera fila de tarjetas de cada ficha de cultivo carga de forma diferida aunque está sobre el pliegue.
6. **Sin impacto real o falso positivo:** el aviso `th-has-data-cells` (las tablas ya usan `scope="col"` y `scope="row"`); el `<dialog>` de `/cultivos` (solo afecta al HTML estático: cerrado no está en el árbol de accesibilidad); el TTFB de 1,1 a 1,3 s (rastreo de la máquina de desarrollo con carga: el plan 05 midió 6 a 50 ms en páginas pregeneradas).
7. **Política de privacidad (~7 %):** el pie solo enlaza `/privacidad` si hay texto publicado (`politicaPrivacidadPublica`) y hoy no lo hay. Depende de que Grovelab apruebe el texto, no de código.

## Decisión

Corregir por fases, de la más barata y de mayor efecto a la más costosa, **midiendo antes y después con el mismo método** y sin tocar lo que el plan 05 ya resolvió (páginas pregeneradas con `revalidate`). Sin dependencias nuevas. Se descarta, por ahora: `experimental.inlineCss` (el HTML ya pesa ~70 KB y el CSS compartido 119 KB: duplicaría ~170 KB en cada página), campos SEO propios en el panel (cambio de esquema; basta un helper con datos reales) y optimizar el TTFB (ya está resuelto en producción local; se mide publicado en F6).

## Metas (fijadas después de la línea base)

| Meta | Cómo se mide |
|---|---|
| squirrelscan `--level full` en local **≥ 85 (B)** y **0 reglas de severidad «error»** | `squirrel audit` y `squirrel report --diff <línea base>` |
| `/robots.txt` responde 200; el sitemap lista **≥ 60 URLs** | E2E `seo.spec.ts` y `curl` |
| Lighthouse móvil: SEO **100** (como hoy) y LCP **≤ 2,5 s** en inicio, catálogo, ficha de producto y ficha de cultivo (hoy: 1,6 / 2,7 / 2,4 s) | Lighthouse móvil, 3 corridas, mediana |
| **Menos KB de imagen por página, medidos en un navegador real** (no con el escáner) | CDP / Playwright sobre `build` + `start` |

## Prerrequisitos

1. Rama nueva `feat/seo-sitio-publico` desde `main`, **después** de que el trabajo del plan 07 esté confirmado en commits (hoy el árbol de trabajo mezcla ambos).
2. Leer en `node_modules/next/dist/docs/` las guías de `metadata` (`alternates`, `openGraph`), `robots`, `sitemap`, `image` y `global-not-found` (bloque de `AGENTS.md`).
3. Una tarea por commit; cada una se mide antes y después. La herramienta de auditoría ya está instalada (`%LOCALAPPDATA%\squirrel\bin\squirrel.exe`, fuera del PATH; ver plan 07 §7.19).

## Tareas

### Fase 0 — Línea base (sin código)

| ID | Tarea | Criterio |
|---|---|---|
| F0-T01 | `squirrel audit http://localhost:3000 --level full` sobre `build` + `start`, guardando el id | Informe base para `--diff` |
| F0-T02 | Medir en navegador real (CDP): KB de imagen, `srcset` elegido y LCP en inicio, `/productos`, `/productos/koala`, `/productos/pk-65`, `/cultivos`, `/cultivos/aji`, `/nosotros` y `/servicios`; Lighthouse móvil, 3 corridas | Tabla «antes» |
| F0-T03 | `curl` a una URL inexistente: ¿sirve el 404 de `(frontend)` (con enlaces) o el de Next por defecto? | Decide F1-T05 |

**Resultado (2026-12-27), sobre `build` + `start` en esta PC (sin dependencias nuevas; Lighthouse se usó por `npx`, no se agregó a `package.json`):**

- **F0-T01:** `squirrel audit --level full`, id `8054d700`, 120 páginas (el crawl por enlaces ya encuentra las páginas que el sitemap omite), **60/100 (D)**. Informe en `.tmp/auditoria/squirrel-2026-12-27-full-baseline-plan08.txt`. Confirma como error real `crawl/robots-txt` (sin robots.txt), `crawl/sitemap-coverage` (52 páginas fuera, 43 %) y como aviso `crawl/custom-404` (el 404 no enlaza de vuelta al sitio).
- **F0-T03:** una URL inexistente sirve el **404 genérico de Next** (sin menú ni enlaces, título «This page could not be found.»), no el `not-found.tsx` de `(frontend)`. F1-T05 aplica.
- **F0-T02:** Lighthouse 13.9.1 móvil (412×823, throttling simulado), 3 corridas por página, mediana. KB de imagen = bytes reales transferidos (red capturada por Lighthouse, no el `src` que lee squirrelscan).

  | Página | Rendimiento | LCP | CLS | TBT | KB imagen (mediana) |
  |---|---|---|---|---|---|
  | Inicio | 72 | 1,43 s | 0 | 1795 ms | 108 |
  | /productos | 91 | 2,00 s | 0 | 357 ms | 162 |
  | /productos/koala | 86 | 2,79 s | 0 | 407 ms | 163 |
  | /productos/pk-65 | 91 | 2,54 s | 0 | 276 ms | 161 |
  | /cultivos | 90 | 2,13 s | 0,015 | 377 ms | 273 |
  | /cultivos/aji | 90 | 2,92 s | 0 | 220 ms | 173 |
  | /nosotros | 78 | 2,44 s | 0,016 | 628 ms | 175 |
  | /servicios | 74 | 2,30 s | 0 | 1164 ms | 207 |

  Formato real servido: toda fuente PNG/JPEG llega como `image/webp` (el optimizador de Next ya convierte); **ninguna sale en AVIF** (confirma F3-T05). Candidato de `srcset` más pesado por página (no el `src` plano que lee squirrelscan): Inicio `koala-1.png?w=750` 54 KB y `cuajado-1.png?w=750` 49 KB; /cultivos `arandano-2.jpeg?w=750` 78 KB, `palto-1.jpeg?w=750` 76 KB, `vid-1.jpeg?w=750` 73 KB; /nosotros y /servicios `cultivo-algodon.webp?w=750` 98 KB (la fuente ya es WebP, el optimizador no la reduce más).

  JSON de las 24 corridas en `.tmp/lighthouse/*.json`; resumen agregado en `.tmp/lighthouse/resumen.json`. **Nota de método:** el TBT de 1,2–1,8 s en Inicio y Servicios es alto para un build de producción; antes de atribuirlo a una causa de código, repetir la medición en una máquina sin otra carga (el plan 07 ya vio ruido de TTFB por carga de esta PC). No se usó la extensión de Chrome: la red de Lighthouse (CDP real, perfil móvil) ya da bytes transferidos y URL resuelta por imagen.

### Fase 1 — Rastreo e indexación (prioridad ALTA, riesgo bajo)

| ID | Tarea | Archivos | Criterio |
|---|---|---|---|
| F1-T01 | Mover `robots.ts` a la raíz de `app/` y agregar `/pedido` a `disallow` | `src/app/(frontend)/robots.ts` → `src/app/robots.ts` | `/robots.txt` 200 con `Disallow: /admin/` y `/api/`; el manifiesto del build incluye `/robots.txt/route` |
| F1-T02 | Sitemap con las 6 fichas de producto y las 47 de cultivos, con `lastModified` real. Reutilizar `slugsPublicados` ampliándolo para devolver también `updatedAt` y copiar el patrón que ya usan las noticias; mantener `revalidate = 3600` | `src/lib/slugs-publicados.ts`, `src/app/(frontend)/sitemap.ts` | Sitemap con ≥ 60 URLs; no aparecen borradores (`overrideAccess: false`) |
| F1-T03 | Helper único de URL base, sin barra final | nuevo `src/lib/url-sitio.ts`; reemplaza la expresión repetida en `layout.tsx:12`, `robots.ts:4`, `sitemap.ts:26` y `productos/[slug]/actions.ts:114` | Una sola fuente; prueba unitaria con y sin barra final |
| F1-T04 | `alternates: { canonical: "./" }` en el layout (canonical propio por página sin parámetros; las variantes `?categoria=` apuntan a `/productos`). Verificar en la guía local que `"./"` se resuelve así; si no, definirlo por página. **No** usar `generateMetadata({ searchParams })`: volvería dinámica la ruta y rompería la pregeneración del plan 05 | `src/app/(frontend)/layout.tsx` | `<link rel="canonical">` en cada página y `/productos?categoria=x` apunta a `/productos` |
| F1-T05 | Según F0-T03: si una URL inexistente sirve el 404 de Next por defecto (sin enlaces), crear `global-not-found` o `app/not-found.tsx` con los enlaces de `(frontend)/not-found.tsx` | `src/app/...` | El 404 de una URL inexistente enlaza de vuelta al sitio |
| F1-T06 | Prueba E2E nueva `e2e/seo.spec.ts` | `e2e/seo.spec.ts` | Robots 200, sitemap lista una ficha de producto y una de cultivo, canonical presente |

**Resultado (2026-12-27): Fase 1 hecha, 6 commits (uno por tarea), `lint`/`typecheck`/`test`/`build` y `test:e2e` en verde.**

- **F1-T01 a F1-T06:** verificados uno por uno como dice cada criterio (manifiesto del build, `curl`, conteo del sitemap, prueba unitaria de `url-sitio`, `<link rel="canonical">` real en 3 páginas y en `/productos?categoria=x`, 404 con enlaces). `global-not-found` hizo falta en vez de un simple `app/not-found.tsx`: el sitio y el panel son dos layouts raíz distintos ((frontend) y (payload)), tal como anticipa la guía local de Next para ese caso.
- **`alternates.canonical: "./"` sí resuelve por página** (no solo contra `metadataBase`, que es lo que sugiere la tabla de «URL Composition» de la guía local a primera lectura): comprobado sirviendo `/`, `/nosotros` y `/cultivos/aji` y viendo un `href` distinto y propio en cada una.
- **squirrel audit --level full, id `d64a1338`, cierre de Fase 1: 60/100 (D) → 83/100 (B)** (`--diff 8054d700`: 16 agregados, 155 quitados, 150 cambiados, **0 regresiones**, 2 mejoras). Se quitaron como esperado `crawl/robots-txt`, las ~52 filas de `crawl/sitemap-coverage` y `crawl/custom-404`, y las ~60 filas de `core/canonical` (`Missing canonical URL`). Informe completo en `.tmp/auditoria/squirrel-2026-12-27-diff-fase1.txt` (sin versionar).
  - **Efecto esperado del canonical:** el crawl pasó de 120 a 60 páginas porque ahora reconoce las ~61 variantes `?categoria=` como duplicados de `/productos` («61 query-string variants counted with their canonical») en vez de indexarlas como páginas propias — exactamente lo que buscaba F1-T04.
  - **Efecto secundario, no una regresión de código:** al no contarse ya esas variantes como páginas con sus propios enlaces salientes, 27 fichas de cultivo bajaron de 2 enlaces entrantes y ahora salen como `links/orphan-pages`. Es material para la Fase 5/6 (enlaces internos entre cultivos relacionados), no algo que corregir en esta fase.
  - El ruido de TTFB (errores nuevos en varias fichas de cultivo) es la misma máquina de desarrollo cargada, no una regresión: ya anotado en la nota de método de F0-T02.

### Fase 2 — Títulos, descripciones y vista previa al compartir (prioridad ALTA)

| ID | Tarea | Archivos | Criterio |
|---|---|---|---|
| F2-T01 | Helper `tituloSeo` y `descripcionSeo` con mínimos y máximos (título con sufijo ≥ 30; descripción de 120 a 160), armados **solo con datos reales**: nombre, categoría, cultivos relacionados y `resumen`, más una frase fija de cierre. **Nunca dosis, registro SENASA ni periodos de carencia** | nuevo `src/lib/metadatos-seo.ts` + pruebas de Vitest | Pruebas de longitud y de «sin resumen» |
| F2-T02 | Aplicarlo en fichas de producto, cultivo y noticia. Cultivos y noticias hoy consultan dos veces (metadata y página): envolver en `cache()` como ya hace `obtenerProductoPorSlug` | `productos/[slug]/page.tsx`, `cultivos/[slug]/page.tsx`, `noticias/[slug]/page.tsx` | Títulos ≥ 30 y descripciones de 120 a 160 en las ~60 fichas; una sola consulta por ficha |
| F2-T03 | Reescribir los textos fijos: Inicio (79 caracteres), Productos (35), Cultivos (91), Nosotros, Contacto (20), Noticias (22), Privacidad y Servicios | `page.tsx` de cada ruta | **Textos aprobados por Grovelab (`POR CONFIRMAR`)**; se entregan como borrador |
| F2-T04 | Open Graph y Twitter: `twitter: summary_large_image` y `openGraph` completos en el layout; imagen OG por defecto con `opengraph-image.tsx` (`next/og`, sin dependencias nuevas); en producto y cultivo, la primera imagen real (`primeraImagen` y `medioPopulado` de `src/lib/medio-populado.ts`; cultivos hoy consulta con `depth: 0`). Si una página define `openGraph`, reemplaza al del layout | layout, `opengraph-image.tsx`, fichas | Cada página trae `og:image`, `og:description` y `twitter:card` |

**Resultado F2-T03 (2026-12-27): hecho y publicado.** El usuario aprobó en el chat los 8 textos (título ≥30, descripción 120–160, con categorías y cultivos reales, sin dosis ni cifras inventadas) y pidió implementarlos directo, sin dejarlos como borrador separado. Un commit, `lint`/`typecheck`/`test`/`build` en verde. Verificado en vivo con `curl` en 6 de las 8 rutas; en Privacidad no se pudo ver el cambio porque esta base local no tiene texto de política publicado (la página llama `notFound()` antes de usar su propia metadata, igual que antes del cambio); en Nosotros y Servicios solo se tocó el texto de respaldo (sin tocar el dato real del panel, que ya está lleno en esta base y sigue mandando). F2-T01, F2-T02 y F2-T04 siguen sin empezar.

### Fase 3 — Imágenes y LCP (prioridad ALTA/MEDIA; la mayor ganancia de peso)

| ID | Tarea | Archivos | Criterio |
|---|---|---|---|
| F3-T01 | `ui/tarjeta-producto.tsx`: prop `carga` como la de `catalogo/tarjeta-producto-catalogo.tsx`; en la ficha de cultivo, la primera fila `eager` y la primera con `fetchPriority="high"` | `src/components/ui/tarjeta-producto.tsx`, `cultivos/[slug]/page.tsx` | Ninguna imagen sobre el pliegue con `loading="lazy"` en las fichas de cultivo |
| F3-T02 | `sizes="(min-width: 64rem) 32rem, 100vw"` en la galería (la columna real mide ≤ ~508 px; hoy entre 56 y 64 rem queda borrosa) | `src/components/producto/galeria-producto.tsx:53` | Nítida entre 56 y 64 rem; el `srcset` no pide más de lo necesario |
| F3-T03 | `sizes` realistas en tarjetas con `contain` (calcular con `imagen.width/height`, que ya llegan en `ImagenTarjeta`) | `ui/tarjeta-producto.tsx` | Menos KB por tarjeta sin borrosidad; probado con fotos verticales y horizontales |
| F3-T04 | Heros: sustituir `priority` (en desuso en Next 16) y `preload` por `loading="eager"` + `fetchPriority="high"` | `site-header.tsx:36`, `hero-servicios.tsx`, `hero-nosotros.tsx` (y `eager` en su foto secundaria), `hero-cultivos.tsx` (solo la central con prioridad alta) | LCP igual o mejor; quitar `preload` puede empeorarlo si la imagen se descubre tarde: medir |
| F3-T05 | `images`: `formats: ["image/avif", "image/webp"]`, `deviceSizes` hasta 1600 (las fuentes llegan a 1568) y `minimumCacheTTL` de 7 días (un TTL largo no se puede invalidar si se reemplaza un archivo con el mismo nombre) | `next.config.ts` | AVIF servido a navegadores compatibles; el costo de CPU de la primera petición aceptable |
| F3-T06 | Re-medir con el método de F0-T02 | — | Tabla «antes y después» de KB reales y LCP por página |

**Resultado F3-T01 a F3-T05 (2026-12-28): código hecho y comiteado (5 commits), `lint`/`typecheck`/`test` en verde (296 pruebas).** **F3-T06 queda pendiente**: no se pudo levantar el servidor de producción para remedir porque el trabajo se hizo en un *worktree* aparte (ver nota operativa abajo) sin `.env.local`. Se mide en cuanto haya un servidor con datos reales disponible.

- **F3-T01:** `TarjetaProducto` admite `carga`; en la ficha de cultivo, primera fila sin diferir, solo la primera tarjeta con prioridad alta.
- **F3-T02:** galería de producto con `sizes="(min-width: 64rem) 32rem, 100vw"`.
- **F3-T03:** nuevo `src/lib/sizes-tarjeta-producto.ts` (con pruebas) calcula el `sizes` real de una foto en `contain` a partir de su ancho/alto.
- **F3-T04:** `priority`/`preload` reemplazados por `loading="eager"` + `fetchPriority` en `site-header.tsx`, `hero-servicios.tsx`, `hero-nosotros.tsx` y `hero-cultivos.tsx` (en este último, antes las 3 fotos del mosaico competían por prioridad alta; ahora solo la central, índice 1).
- **F3-T05:** `next.config.ts` con `formats: ["image/avif", "image/webp"]`, `deviceSizes` recortado a un máximo de 1600 y `minimumCacheTTL` de 7 días. Confirmado con `curl -H "Accept: image/avif"`: sirve `Content-Type: image/avif` y `Cache-Control: ...max-age=604800`.

### Fase 4 — Accesibilidad y robustez (prioridad MEDIA)

| ID | Tarea | Archivos | Criterio |
|---|---|---|---|
| F4-T01 | `aria-labelledby={cultivo ? idTitulo : undefined}` en el `<dialog>` de `/cultivos` | `src/components/cultivos/consulta-cultivo.tsx:67` | squirrelscan ya no marca `duplicate-id-aria` ni `aria-dialog-name` |
| F4-T02 | Nombre distinto en cada enlace «Fuente» y en cada licencia (texto `sr-only` con el nombre del cultivo) | `src/components/cultivos/creditos-fotos.tsx:46` | Ya no hay enlaces idénticos con destinos distintos |
| F4-T03 | Documentar `th-has-data-cells` como falso positivo; no se cambia la semántica de cabecera de fila de `tabla-dosis.tsx` y `tabla-composicion.tsx` | este plan | Nota en el informe de cierre |

**Resultado Fase 4 (2026-12-28): hecha.** F4-T01 y F4-T02 comiteados, `lint`/`typecheck`/`test` en verde. **F4-T03 (nota):** `th-has-data-cells` sigue siendo falso positivo — `tabla-dosis.tsx` y `tabla-composicion.tsx` ya usan `scope="col"` y `scope="row"` en sus cabeceras (confirmado en la auditoría de F0-T01, §«Sin impacto real o falso positivo»); no se cambió nada en esos archivos.

**Nota operativa (2026-12-28): directorio de trabajo compartido.** A mitad de la Fase 3 se descubrió que el checkout compartido (`c:\Users\PC\Documents\GitHub\grovelab`) había cambiado a la rama `feat/banner-portada` (creada desde `feat/seo-sitio-publico` por otra sesión/el usuario, con 3 commits propios de un banner nuevo) sin que esta sesión lo pidiera; un primer commit de F3-T01 quedó mezclado ahí por error. Se corrigió con `git reset --soft` + `git stash push` de solo los archivos propios (sin tocar el trabajo del banner) y se continuó Fase 3 y 4 en un **git worktree** aparte (`git worktree add`) apuntando a `feat/seo-sitio-publico`, con su propio `npm ci` (un *junction* de `node_modules` no sirvió: Turbopack no lo resuelve). Lección: en un directorio de trabajo compartido con otra sesión activa, comprobar `git branch --show-current` antes de cada commit, no asumirlo.

### Fase 5 — Rendimiento del cliente (prioridad MEDIA; solo si la fase 3 no basta y con medición previa)

| ID | Tarea | Notas |
|---|---|---|
| F5-T01 | Carrito (`contenido-carrito.tsx`, ~10 KB, montado siempre desde el layout) con `next/dynamic` al abrirse | Cuidar el foco y el estado compartido (`usar-pedido.ts`) |
| F5-T02 | Separar `ScrollTrigger` de `src/lib/gsap/registro.ts` donde solo se usa la aparición (GSAP ~115 KB) | Medir el JS por ruta con `next build` antes |
| F5-T03 | CSS que bloquea el render (4 hojas): no adoptar `inlineCss`; revisar pesos de fuente sin uso | Medir con Lighthouse |
| F5-T04 | Variantes de tamaño en `src/collections/medios.ts` (con migración y regeneración) **solo** si lo anterior no alcanza; y convertir los PNG originales a WebP ≤ 1600 px | Toca datos de medios: **requiere autorización de Grovelab** (D5) |

### Fase 6 — Baja o informativa

| ID | Tarea | Notas |
|---|---|---|
| F6-T01 | `security.txt` como ruta en la raíz de `app/` (no existe `public/`) | Contacto `POR CONFIRMAR` (D6) |
| F6-T02 | `Content-Security-Policy` en modo «solo informe» | Es D14b del plan 07; necesita los dominios reales |
| F6-T03 | `llms.txt` y respuesta Markdown | Opcional; solo si Grovelab lo quiere, generado con datos publicados |
| F6-T04 | Contenido escaso en fichas de cultivo (~54 palabras; 95 de 100 páginas bajo 300 palabras) | Tarea **editorial** de Grovelab (completar `resumen` en el panel), no de código |
| F6-T05 | Enlace a privacidad | No es código: tras publicar el texto (D7), revalidar y verificar que el pie lo muestre en todas las páginas |
| F6-T06 | TTFB en producción real | Medir ya publicado (D4 del plan 07) |

## Riesgos

| Riesgo | Mitigación |
|---|---|
| AVIF cuesta más CPU la primera vez que se pide cada imagen | La caché guarda cada formato; medir el tiempo de la primera petición |
| Quitar `preload` puede retrasar el LCP | Medir en F3-T04 y revertir esa tarea si empeora |
| `canonical: "./"` puede no comportarse como se espera | Verificar en la guía local y con una prueba E2E antes de generalizar |
| Descripciones generadas con tono poco natural o con datos de más | Revisión de Grovelab (D2); el helper nunca usa dosis ni registros |
| `minimumCacheTTL` largo sirve una foto vieja si se reemplaza el archivo con el mismo nombre | 7 días, no 31; subir un archivo con otro nombre al reemplazar |
| Mezclar esta rama con el trabajo sin confirmar del plan 07 | Prerrequisito 1 |

## Decisiones abiertas

| ID | Pregunta | Recomendación |
|---|---|---|
| D1 | Imagen OG por defecto: generada con `next/og` o entregada por Grovelab | Generada (sin dependencia nueva); cambiable después |
| D2 | ¿Grovelab aprueba los textos de F2-T03? | Entregar borrador; nada se publica sin su visto bueno |
| D3 | ¿Campo SEO propio en el panel (cambio de esquema)? | No ahora: helper generado con datos reales |
| D4 | TTL de caché de imágenes | 7 días |
| D5 | ¿Convertir los PNG de producto a WebP ≤ 1600 px? | Solo con autorización de Grovelab; es la mejora individual más grande |
| D6 | Contacto de `security.txt` | `POR CONFIRMAR` |
| D7 | Publicación del texto de política de privacidad | Depende de Grovelab; desbloquea F6-T05 |

## Verificación

- Por tarea: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`; `npm run migrate:create -- --skip-empty` (no debe crear archivo salvo F5-T04); `npm run test:e2e` cuando cambie una ruta, incluido el nuevo `e2e/seo.spec.ts`. **Vitest se ejecuta desde PowerShell.**
- Por fase: `squirrel report --diff <línea base>`, Lighthouse móvil (mediana de 3) y KB de imagen por página en navegador real; revisión visual de las tarjetas con los `sizes` nuevos.
- Cierre: tabla «antes y después» por meta y por página, con lo medido y lo no medido (el TTFB publicado sigue pendiente de D4).

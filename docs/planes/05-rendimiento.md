# Plan 05 — Rendimiento: páginas públicas rápidas

Estado: propuesta. La medición (tarea 0) ya está hecha. No se escribe código hasta aprobar este documento.

Referencias: `AGENTS.md` (Cache Components desactivado por Payload 3.92.0), `docs/DISENO.md` (meta 10: LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms en celular de gama media), `.claude/rules/diseno-ui.md` (presupuesto de rendimiento).

## Problema

Al hacer clic en un enlace del sitio, la página siguiente tarda varios segundos en aparecer. En desarrollo se ve el aviso «Rendering…» de Next. En producción la espera es igual de real, solo que sin aviso.

Los filtros del catálogo **no** son el problema: no piden nada al servidor y responden al instante (medido: 0 peticiones al marcar «Fungicida»).

## Medición (tarea 0, 2026-11-30)

### Tiempo de respuesta del servidor (TTFB), con la página ya compilada

| Página | `npm run dev` | `npm run build` + `start` |
|---|---|---|
| `/` | 6 s | 11 s (primera visita) |
| `/productos` | 4,7 a 18 s | 1,5 a 3,3 s |
| `/productos/cuajado` | 6,5 a 9,3 s | 2,1 a 4,9 s |
| `/cultivos` | 4 s | 0,4 s |

### Base de datos (desde la PC de desarrollo en Lima)

- Neon en **`sa-east-1` (São Paulo)**, con pooler. La región es la correcta para Perú.
- Ida y vuelta pura (`SELECT 1`): **84 ms**. La primera, con conexión nueva: 780 ms.
- Arranque de Payload con la primera conexión: 2,6 s.

| Consulta (3 repeticiones) | Tiempo |
|---|---|
| `count` cultivos publicados (encabezado y pie) | 330 a 810 ms |
| `count` zonas publicadas (encabezado y pie) | 470 a 530 ms |
| `findGlobal` textos del sitio (pie) | 100 ms (520 ms en frío) |
| Producto, `depth: 0` (título de la pestaña) | 180 ms |
| Producto, `depth: 2` (ficha) | 530 a 940 ms |
| **Relacionados, `limit: 24`, `depth: 1`, paginado** | **1,7 a 3,8 s** |
| Catálogo completo, `depth: 1`, `pagination: false` | 540 a 590 ms |

### Diagnóstico

1. **Cada visita consulta la base varias veces.** Todas las páginas públicas usan `force-dynamic`: nada se guarda en caché. La ficha de producto suma unas 8 consultas por visita (encabezado, pie, título, ficha y relacionados).
2. **Una consulta de Payload no es una ida y vuelta, son varias.** Un `count` con borradores tarda de 6 a 10 veces lo que un `SELECT 1`. `depth` agrega una consulta por cada relación que resuelve (galería, categoría, cultivos, plagas).
3. **La consulta de relacionados del rediseño de la ficha es la más lenta (1,7 a 3,8 s).** Va paginada, y eso agrega un conteo, y trae 24 productos con todas sus relaciones para mostrar 4. Es una regresión introducida en `feat/catalogo-productos-buscador` y se corrige en la tarea 2.
4. **La región de las funciones en Vercel puede estar lejos de la base.** No hay `vercel.json`, así que las funciones corren en la región por defecto del proyecto, que suele ser `iad1` (Washington). Desde ahí, cada ida y vuelta a São Paulo cuesta unos 120 ms o más, peor que desde Lima, y se multiplica por las varias idas y vueltas de cada consulta.
5. **El modo desarrollo agrega lo suyo:** compila y no optimiza. La velocidad se juzga con `build` + `start` o en Vercel, no con `npm run dev`.

## Decisión

Sacar la base de datos del camino del visitante: **páginas públicas pregeneradas que se refrescan solas cuando alguien guarda en el panel**, más un refresco por tiempo como respaldo. El catálogo es chico (≈ 70 productos previstos), cambia pocas veces por semana y no tiene datos por usuario (el pedido vive en el navegador), así que es el caso ideal.

Descartado:

- **Cache Components (`"use cache"`)**: sería lo más directo en Next 16, pero está bloqueado por Payload 3.92.0 (ver `AGENTS.md`). Se retoma cuando Payload sea compatible.
- **Solo optimizar consultas**: ayuda (tarea 2), pero cada visita seguiría esperando a la base. El techo es bajo.
- **Solo esqueletos de carga**: disimulan la espera, no la quitan. Quedan para lo que siga siendo dinámico (tarea 4).

## Prerrequisitos

1. Confirmar o descartar el trabajo del rediseño de la ficha (`feat/catalogo-productos-buscador`) antes de empezar. Este plan va en una rama nueva `feat/rendimiento`.
2. Leer en `node_modules/next/dist/docs/` las guías de caché, revalidación (`revalidatePath`, `revalidateTag`, `revalidate`) y `generateStaticParams` de Next 16.4.3 antes de la tarea 3 (bloque de `AGENTS.md`).

## Tareas

Una tarea por commit. Cada una se mide antes y después con el mismo método de la tarea 0.

### 0. Medir — hecha

Resultado arriba. Para repetir la medición en las tareas siguientes: TTFB con `curl` sobre `npm run build` + `npm run start`, y tiempos por consulta con un script temporal fuera del repositorio que no imprime secretos.

### 1. Región y base de datos (sin código, lo hace Grovelab o quien administre las cuentas)

- **Vercel:** Project → Settings → Functions → Function Region = **`gru1` (São Paulo)**, la misma zona que Neon. Alternativa versionada: `vercel.json` con `"regions": ["gru1"]` (requiere plan Pro, ya previsto en `AGENTS.md`).
- **Neon:** revisar el tiempo de suspensión automática del cómputo de producción. Si se suspende a los 5 minutos, la primera visita después de un rato paga el arranque (probable causa de los 11 s de `/`). Recomendación: subirlo o desactivarlo en producción si el plan lo permite.
- **Aceptación:** captura de la configuración elegida y, ya desplegado, TTFB de `/productos` medido desde Vercel.

### 2. Consultas más livianas

- **Relacionados:** `pagination: false`, filtro por cultivo o categoría en la consulta (no traer 24 para mostrar 4), máximo 8 candidatos y `select` solo con lo que usa la tarjeta (nombre, slug, categoría, primera imagen, cultivos).
- **Producto:** una sola búsqueda compartida entre `generateMetadata` y la página (React `cache()`), con `select` de los campos que muestra la ficha.
- **«¿Hay cultivos/zonas publicados?»:** reemplazar `count` por `find` con `limit: 1`, `pagination: false`, `depth: 0` y `select: { id: true }`. Medir que de verdad baje; si no baja, se deja como está.
- **Aceptación:** relacionados por debajo de 500 ms y la ficha completa en `build` + `start` por debajo de 1,5 s sin caché. Sin cambios visibles en la página.

### 3. Páginas públicas pregeneradas con refresco al guardar (la ganancia principal) — implementada, falta la prueba de refresco desde el panel

- Quitar `force-dynamic` de: Inicio, `/productos`, `/productos/[slug]`, `/cultivos`, `/cultivos/[slug]`, `/noticias/[slug]`, `/nosotros`, `/servicios`, `/zonas-comerciales`, `/privacidad`, `sitemap.xml`. **`/noticias` (índice) se queda dinámica**: filtra y pagina con `searchParams` en el servidor (corregido al implementar; el plan lo incluía por error).
- `generateStaticParams` en las rutas con `[slug]` (productos, cultivos, noticias), solo con publicados.
- Refresco por tiempo como respaldo (`revalidate`, propuesta: 1 hora) por si falla un refresco al guardar.
- **Refresco al guardar:** hooks `afterChange` y `afterDelete` en Productos, Categorías, Cultivos, Plagas, Zonas, Noticias, Medios y el global Textos del sitio que llamen a `revalidatePath("/", "layout")`. Con un sitio de este tamaño, refrescar todo es más simple y seguro que refrescar página por página. Dentro de `try/catch`: las semillas corren fuera de Next y ahí la llamada falla.
- `/productos` lee los filtros de la URL en el cliente (`useSearchParams`): esa parte va dentro de un `<Suspense>` para que la página pueda pregenerarse. El primer HTML deja de venir filtrado por la URL; los filtros se aplican al hidratar.
- Siguen dinámicas: `/buscar`, `/pedido`, `/contacto` (envíos), `/admin` y `/api`.
- **Aceptación:**
  - En `build` + `start`, TTFB de las páginas en caché por debajo de 300 ms.
  - Editar y publicar un producto en el panel y verlo actualizado en la web en la siguiente visita, sin redesplegar.
  - Guardar un borrador **no** lo muestra en la web.
  - `npm run test:e2e` pasa (toca acceso y panel).

### 4. Respuesta inmediata en lo que siga siendo dinámico

- `loading.tsx` con esqueleto en `/buscar` y `/pedido`, con la misma forma que la página real (sin saltos de diseño, CLS ≤ 0,1).
- No se agrega en las páginas pregeneradas: allí la respuesta ya es inmediata y el esqueleto solo parpadearía.
- **Aceptación:** al hacer clic hacia `/buscar` o `/pedido`, algo cambia en pantalla en menos de 100 ms.

### 4b. Datos del encabezado, pie y /pedido guardados entre peticiones (hallazgo de la tarea 4)

El esqueleto de la tarea 4 no ayuda en una carga directa: el encabezado y el pie (≈ 6 consultas) bloquean la respuesta, y `/pedido` sumaba las suyas.

- `conCacheSitio` (`src/lib/cache-sitio.ts`) guarda lecturas públicas con `unstable_cache`, etiqueta `sitio` y respaldo de una hora. Se usa en: «¿hay cultivos?», «¿hay zonas?», «¿hay zona con WhatsApp?», textos del sitio para pintar páginas y zonas/cultivos de `/pedido`.
- `revalidarSitio`/`aplicarAlcance` expiran las etiquetas con `revalidateTag(..., { expire: 0 })`: quien edita ve su cambio en la siguiente visita (etiquetas separadas, ver 4c).
- **Las acciones de servidor no usan el caché de textos** (`obtenerTextosSitio` sigue leyendo directo): deciden si se guardan datos personales según la política de privacidad y no deben depender de un dato de hasta una hora.
- `unstable_cache` figura como reemplazado por `use cache` en Next 16; se mantiene mientras Cache Components siga bloqueado por Payload.
- **Aceptación (cumplida):** `/pedido` y `/contacto` en `build` + `start` por debajo de 100 ms con caché caliente; tras `revalidarSitio`, la primera visita relee de la base y las siguientes vuelven a ser rápidas.

### 4c. Refresco dirigido y calentamiento (pregunta sobre el costo de la primera visita tras guardar)

Con la tarea 3, guardar algo refrescaba todo el sitio y la primera visita a cada página esperaba la regeneración (5,3 s en la ficha). Se mejoró en dos pasos:

- **Refresco dirigido** (`alcanceDeCambio`, `src/lib/revalidar-sitio.ts`): cada colección invalida solo las páginas que dependen de ella. Un producto toca inicio, catálogo, todas las fichas (muestran tarjetas de otros productos), las páginas de cultivo y el sitemap; no toca Nosotros, Servicios ni Privacidad. Una imagen nueva en Medios no refresca nada; reemplazarla o borrarla sí. Solo Zonas, Textos del sitio y un cultivo que se **publica o despublica** refrescan todo, porque cambian el encabezado o el pie que va dentro de cada página.
- **Calentamiento** (`after()`): tras guardar, el servidor pide una vez inicio, catálogo y la página del documento editado, ya con lo guardado confirmado. El resto se regenera en la primera visita (~1 s).

Hallazgos de la medición en Next 16.4.3 (`next start`), que explican decisiones de código:

1. **`revalidatePath` con un patrón (`/productos/[slug]`) o con tipo (`"page"`, `"layout"` fuera de la raíz) no invalida estas páginas.** Solo funciona la dirección concreta sin segundo argumento. Por eso el hook lee los slugs de la base y se invalidan direcciones concretas. Si esa lectura falla, se refresca todo el sitio.
2. **Dentro de `after()` Next aplica las invalidaciones al terminar toda la tarea**, así que un calentamiento hecho ahí recibe la copia vieja. Se invalida de inmediato y solo se calienta en `after()`.
3. **Expirar una etiqueta usada por el encabezado equivale a refrescar todo el sitio** (el encabezado está en todas las páginas). Las etiquetas se separaron: `sitio-encabezado` (hay cultivos, hay zonas, destino, textos) y `sitio-pedido` (listas de /pedido). Editar el nombre de un cultivo solo expira la segunda.

Riesgo asumido: entre la invalidación (dentro del guardado) y la confirmación en la base pasan milisegundos; un visitante que justo pida una página invalidada podría regenerarla con datos viejos hasta el siguiente refresco (respaldo: una hora).

### 5. Verificación final — hecha (2026-12-01)

Método: `npm run build` + `npm run start` en la misma PC de desarrollo (no es Vercel), Lighthouse 13.6.0 en modo móvil (412×823, 4G lenta y CPU 4× más lenta, simulados). TTFB con `curl`, tres visitas por página.

**Tiempo de respuesta del servidor (TTFB), visitas con el servidor ya en marcha**

| Página | Antes (tarea 0) | Ahora |
|---|---|---|
| `/` | 11 s (primera visita) | 6 a 15 ms |
| `/productos` | 1,5 a 3,3 s | 12 a 16 ms |
| `/productos/cuajado` | 2,1 a 4,9 s | 23 a 35 ms |
| `/cultivos` | 0,4 s (4 s en desarrollo) | 12 a 15 ms |
| `/pedido` | 0,6 a 5,7 s | 40 a 50 ms |
| `/contacto` | 0,1 a 0,9 s | 33 a 41 ms |

La primera petición tras arrancar el proceso sigue siendo lenta (0,4 a 7 s: carga de módulos en frío). En Vercel las páginas pregeneradas salen de la CDN y no pasan por ahí.

**Lighthouse móvil, medianas de 3 corridas** (la línea base «antes» es una sola corrida, previa a las correcciones de LCP de esta tarea):

| Página | Rendimiento | LCP | CLS | TBT |
|---|---|---|---|---|
| Inicio | 53 → 65 | 3,0 → **1,6 s** | 0 | 4.720 → 4.367 ms (415 a 6.365) |
| Catálogo | 51 → 78 | 3,8 → **2,7 s** | 0 | 3.960 → 755 ms |
| Ficha | 65 → 66 | 5,2 → **2,4 s** | 0 | 470 → 1.931 ms |

Accesibilidad 100, Buenas prácticas 100 y SEO 100 en las tres (la ficha subió de 91).

**Correcciones de esta tarea (todas con evidencia en los informes):**

1. **LCP de la ficha (5,2 s):** la galería estaba dentro de `AparicionGsap`, que deja el contenido en `opacity: 0` hasta que GSAP arranca, y GSAP espera a la hidratación. La imagen llegaba a los 0,6 s pero «se renderizaba» a los 5,2 s (`Element render delay` = 3 s). La galería salió de esa animación (su fundido es CSS).
2. **Imágenes de «Productos relacionados»:** heredaban `loading="eager"` y `fetchpriority="high"` del catálogo y competían con la foto principal. `RejillaProductos` recibe `priorizarImagenes` (por defecto `true`); la ficha lo apaga.
3. **`Critical-CH`:** `withPayload` lo agrega a todas las rutas para el tema del panel; Chrome reinicia la primera petición (Lighthouse: «redirección», 1,1 s). `next.config.ts` lo deja solo en `/admin`. Depende de la forma interna de `withPayload` 3.92.0: revisar al actualizar Payload.
4. **Descripción SEO** de respaldo en la ficha cuando el producto no tiene resumen.

**Pendiente (no resuelto):**

- **TBT / hidratación.** Un solo archivo (el motor cliente de React y Next, ≈ 70 KB comprimido) acumula de 8 a 13 s de ejecución en el perfil móvil, con tareas largas de 2 a 3 s. No se identificó qué lo causa. Los TBT de esta máquina varían de 415 a 6.365 ms en la misma página y build, así que no sirven para decidir. Antes de tocar nada hay que perfilar la hidratación (Performance de Chrome con CPU 4×) y sospechar de: animaciones GSAP que corren al montar, `ScrollTrigger.refresh`, la transición entre páginas y el volumen de componentes cliente de la portada.
- **LCP del catálogo (2,7 s)** sigue por encima de la meta de 2,5 s; la imagen está priorizada y su render espera a la hidratación (≈ 0,6 s).
- **INP** (meta ≤ 200 ms) no se mide con Lighthouse; el TBT es solo un indicador indirecto.
- **E2E:** `e2e/pedido.spec.ts` prueba la ficha anterior y envía pedidos reales a la base: no se ejecutó y probablemente necesita actualizarse al rediseño de la ficha.
- **Inestabilidad en desarrollo:** en `npm run dev`, un clic en una tarjeta del catálogo justo tras cargar se pierde 3 de cada 14 veces (página sin hidratar, tarjetas en `opacity: 0`); en el build de producción, 0 de 14. Afecta a `productos.spec.ts › navegar al detalle` (falló 2 de 6). No se comparó contra el código anterior.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Contenido viejo si falla un refresco al guardar | Refresco por tiempo cada hora como respaldo; prueba manual de editar y ver el cambio (tarea 3) |
| Se publica un borrador en una página pregenerada | Las consultas públicas ya usan `overrideAccess: false` (`src/lib/consultas-publicas.test.ts` lo vigila); prueba explícita en la tarea 3 |
| Lo que depende de variables de entorno (por ejemplo, si hay número de WhatsApp) queda fijo en el build | Aceptable: cambiar una variable en Vercel obliga a redesplegar igual |
| El build tarda más al generar todas las fichas | Con ≈ 70 productos es poco; si crece, se generan solo los destacados y el resto a la primera visita |
| `revalidatePath` desde hooks de Payload fuera de Next (semillas, CLI) | `try/catch`; las semillas no necesitan refrescar la web |

## Preguntas abiertas

1. ¿Quién tiene acceso a la configuración de Vercel y Neon para la tarea 1?
2. ¿Una hora de refresco de respaldo está bien, o Grovelab prefiere menos?

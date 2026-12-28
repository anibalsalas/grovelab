# Plan 07 — Modernización del panel administrativo: rendimiento, UI/UX y seguridad

Estado (2026-12-27): **PLAN CERRADO. 43 de 51 tareas verificadas (84,3 %).** Las 8 restantes no se pueden cerrar desde aquí: 3 dependen de acceso externo (Vercel, Neon, D13) y 5 están hechas pero les falta una comprobación humana (lector de pantalla real, cuenta de administrador real, un guardado fallido, modales y avisos). El trabajo **no está confirmado en commits** (regla del pedido): ver §7.20 para el reparto propuesto. Para saber qué queda, ir a «Punto de reanudación» y a la sección 21. Lo que sigue en el sitio público es el plan 08.

Referencias: `AGENTS.md`, `CLAUDE.md`, `docs/ALCANCE.md`, `docs/DISENO.md`, `docs/planes/05-rendimiento.md` (rendimiento del sitio público), `docs/planes/06-catalogo-en-el-panel.md` (slug automático, alt autocompletado, guía de carga), `.claude/rules/`, `.claude/skills/`.

Origen: pedido del 2026-12-18 de modernizar el panel de Payload (rendimiento primero, después identidad visual y productividad), conservando Payload como panel y backend.

## Punto de reanudación (plan cerrado el 2026-12-27)

**El plan 07 está cerrado**: 43 de 51 tareas verificadas; las 8 restantes necesitan acceso externo o una comprobación humana (ver §21). **Si abres un chat nuevo:** lee esta sección, la §7.20 (reparto de commits propuesto), la 17 y la 21, más `AGENTS.md`, `CLAUDE.md` y `docs/DISENO.md` (sección «Panel de gestión»). **No se ha hecho ningún commit, push, merge ni despliegue de este plan** (regla del pedido original); los cambios están en el árbol de trabajo de la rama `feat/panel-admin`, mezclados con trabajo ajeno (carrito, pedido y portada). **Lo siguiente es que el usuario apruebe el reparto de §7.20 y confirme los commits.** Después, el siguiente trabajo es el plan 08 (`docs/planes/08-seo-y-rendimiento-sitio-publico.md`), en la rama `feat/seo-sitio-publico` creada desde `main`.

*Lo que sigue en esta sección es el historial del avance por bloques, conservado como estaba el 2026-12-20; los puntos tachados ya están hechos.*

### Qué está hecho (todo con evidencia en las secciones indicadas)

| Bloque | Resultado | Dónde |
|---|---|---|
| 0 — Preparación | Rama `feat/panel-admin`, medición del guardado (6 a 9 consultas por guardado, medido; no se inventó ningún resultado) | §4, F0 |
| 1 — Identidad base | Tema claro fijo, variables de Payload asignadas a los tokens `--token-*`, verdes del panel tomados de los mockups, botón principal, tablas, insignias, tamaño táctil de 44 px, sección «Panel» en `docs/DISENO.md` | §7.1, §9 |
| Productos | Listado y formulario de edición como en los mockups (pestañas, tarjeta «Publicación» con miniatura, filtros en línea). Miniatura con `next/image`, sin migración | §7.2, §7.3 |
| 2 — Navegación | Menú lateral oscuro con grupos (General, Catálogo, Gestión comercial, Contenido, Administración, solo lo permitido por rol), «Inicio», «Ver sitio público», menú de cuenta y botón «Cerrar sesión» fijo al pie | §7.4, §7.5 |
| 3 — Dashboard | «Panel de control» con widgets propios por rol (indicadores reales, accesos rápidos, pedidos y consultas recientes) | §7.6 |
| Pedidos | Listado y panel lateral «Detalle del pedido» (sin doble barra de desplazamiento), filtros, búsqueda y orden por número | §7.7 |
| 4 — Seguridad | 157 pruebas por API y 55 por URL sin fallas; hallazgo ALTO corregido (cualquier usuario podía desbloquear cuentas: ahora solo el administrador); 4 cabeceras de seguridad en todo el sitio, con A/B que prueba que no causan las fallas intermitentes de `productos.spec` | §7.8, §7.9 |
| Resto de listados | Cultivos, Categorías, Plagas, Noticias, Zonas, Consultas, Medios (y rol en Usuarios) con el mismo estilo; celda de acciones según permisos | §7.10 |

Cifras al cierre del bloque 4 (las finales del plan, **274/274**, están en §21): lint 0 errores, typecheck limpio, **261/261 pruebas unitarias**, build correcto, **14 migraciones registradas** (13 hasta el bloque 4, sin cambios; la 14.ª es la del bloque 5, §7.11) (cada bloque comprobado con `npm run migrate:create -- --skip-empty`, que no debe crear archivo), 0 errores de consola, contraste AA en todas las vistas medidas.

### Qué falta

1. ~~**Bloque 5 — Miniaturas de Medios (F1-T04).**~~ **HECHO el 2026-12-20** (§7.11). Migración `20261220_213912_miniaturas_medios` aplicada **solo en la base local**; **queda pendiente aplicarla en las ramas de Neon y en producción al desplegar** (con `npm run migrate`, nunca `db push`). Los medios ya subidos no tienen miniatura (la celda usa la original de respaldo).
2. **Resto del bloque 6:** ~~F5-T04 (textos propios de «sin resultados»)~~ **hecha el 2026-12-20 (§7.12)**; ~~F6-T03 (formularios de Cultivos, Categorías, Plagas y Medios)~~ **hecha el 2026-12-20 (§7.13)**; ~~F7-T02 (formularios de Consultas, Zonas y Noticias, y Textos del sitio)~~ **hecha y verificada el 2026-12-27 (§7.15)**. **El bloque 6 está completo.** Siguiente: bloque 7 (cierre).
3. ~~**Bloque 7 — Cierre:** F8, F10 y F11.~~ **HECHO el 2026-12-27** (§7.17 a §7.20). F8-T02 queda sin contar hasta probar con un lector de pantalla real.
4. **Verificaciones que quedaron abiertas:** ver «Administración → Usuarios» y el dashboard con **cuenta de administrador** (con la cuenta propia del usuario, que no se usa desde aquí); lector de pantalla real (F4-T03); modales, cajones y avisos emergentes (F2-T02); aviso de error con un guardado fallido (F6-T02).
5. **Externo (bloqueado, D4):** región `gru1` en Vercel y suspensión de Neon (F0-T07, F1-T03). Lo hace quien tenga acceso a esas cuentas.

### Decisiones abiertas (el usuario las responde en el chat nuevo)

| ID | Pregunta | Recomendación |
|---|---|---|
| Bloque 5 | ¿Autorizas la migración de `imageSizes` en Medios (la veré contigo antes de aplicarla en local)? | **RESUELTA (2026-12-20): sí**, y se delegó en la recomendación (`sharp` directa + migración local). Hecho, ver §7.11. |
| D12 | ¿Mover «Guardar borrador» y «Publicar cambios» a la tarjeta «Publicación»? | **RESUELTA (2026-12-20): No.** El usuario confirmó dejar los botones en la barra nativa. |
| D11 | ¿Menú «⋮» por fila (duplicar, despublicar, eliminar)? | No: dejar la selección nativa de filas |
| D13 | ¿E2E por rol con usuarios sembrados en local? | No por ahora: pruebas unitarias más verificación externa |
| D14b/c | Content-Security-Policy en modo «solo informe» y lista de `csrf`/`cors` con los dominios de producción | Hacerlo, pero necesito los dominios reales |
| D15 | Corregir las esperas de hidratación de `e2e/productos.spec.ts` (falla ~12 % por prueba, ya demostrado que no es por las cabeceras) | Tarea propia |
| D19 | **El rediseño agregó de 1 a 5 sentencias SQL por vista** (Dashboard 4 → 9, Textos del sitio 8 → 13), y **2 vistas superan «línea base + 50 ms»** (Dashboard +80 ms, Categorías +57 ms); el HTML crece de un 3 a un 46 % (§7.18). En local no pesa (≤ 3 ms en la base), pero con la latencia de Neon podría sumar ~0,2 a 0,6 s por vista | Primero medir el TTFB del panel en Vercel (D4); si se confirma, agrupar o cachear los 3 conteos del dashboard. No se toca nada antes de medir en producción |
| D18 | **RESUELTA con la opción B (2026-12-27, §7.18); la opción A (proveedor de correo) sigue pendiente de que el usuario la decida.** ~~La recuperación de contraseña no envía correo~~ (§7.17): la pantalla dice «Correo enviado» y el servidor registra «Email attempted without being configured». Sin proveedor de correo, quien olvide su contraseña vería un éxito falso | **B ahora, A cuando haya proveedor.** A: configurar un proveedor (SMTP o Resend; agrega una dependencia, p. ej. `@payloadcms/email-nodemailer`, y secretos en Vercel; lo debe decidir el usuario). B: mientras tanto, cambiar el enlace «¿Olvidaste tu contraseña?» por «Pide al administrador que restablezca tu contraseña» (el administrador sí puede cambiarla desde Usuarios). C: dejarlo como está (no recomendado). Sin decisión: no se cambió nada |
| D17 | Las vistas de edición dejan errores de servidor por celdas de listado sin datos (§7.15). ¿Proteger las ~16 celdas? | **RESUELTA (2026-12-20):** hecho y verificado, 0 B en 13 páginas (§7.16) |
| D16 | «Guardar borrador» acepta registros sin nombre (los borradores de Payload no validan obligatorios; §7.13). ¿Exigir los obligatorios también en borradores (`versions.drafts.validate: true`)? | **RESUELTA (2026-12-20), a medias a propósito:** se exige solo el nombre o título en los borradores (§7.14); `validate: true` completo se descartó porque impediría guardar borradores a medias (dosis, noticias sin cuerpo) |

### Cómo se verificó y cómo repetirlo

- **Comandos:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`. **Vitest se ejecuta desde PowerShell**: en Git Bash falla con «reading 'config'».
- **Servidor para probar:** el de desarrollo se vuelve lento tras horas. Para medir o revisar, usar `npm run build` y `npx next start -p 3100` (parar antes el de desarrollo: comparten `.next`).
- **Scripts de verificación** (Playwright y Node, fuera del código del producto por D13): están en `.tmp/scripts-panel/` (carpeta ignorada por git; copia hecha el 2026-12-20, con las mediciones `base-*.json`, `f1-prod.json` a `f3-prod3.json`). Ejemplos: `ver-listados.mjs` (columnas y capturas), `filtros-listados.mjs`, `contraste.mjs`, `objetivos.mjs` (objetivos táctiles a 390 px), `desborde.mjs`, `seguridad-roles.mjs`, `dashboard-roles.mjs`, `datos-prueba.mjs` (crear/borrar registros «[PRUEBA]»). Llevan rutas absolutas de esta máquina y leen las cuentas de un archivo `cred.json` que **no** está en el repositorio.
- **Cuentas de prueba (solo base local, correos `.invalid`):** `editor-prueba-plan06@grovelab.invalid` y `ventas-prueba-plan06@grovelab.invalid`. Sus contraseñas estaban solo en el `cred.json` de la sesión anterior; en un chat nuevo hay que **restablecerlas** con la Local API contra la base local (patrón de `admin-prueba.mjs` + `envoltorio-admin.mjs` con `payload run`) y guardarlas fuera del repositorio. Nunca se escriben en el chat. El administrador de prueba ya se borró. **Los dos usuarios se eliminaron en F11-T03 (2026-12-27)**: en la base local queda solo el administrador; para repetir pruebas por rol hay que crear cuentas nuevas.
- **Trampas conocidas:** declarar `createdAt` a mano en una colección borra su índice (nunca hacerlo; se usó una columna `ui`); en Git Bash las rutas que empiezan por `/` necesitan `MSYS_NO_PATHCONV=1`; los scripts con comillas invertidas dentro de `node -e` se corrompen (usar archivos); ocultar `nextjs-portal` en los scripts de navegador; con `overrideAccess: false` y el usuario para toda lectura que vea un usuario.
- **Reglas del proyecto que más importan aquí:** solo Tailwind v4 y CSS con tokens `--token-*` (valores literales solo en `src/styles/tokens.css`); base de datos solo con migraciones; nada de datos regulatorios o cifras inventadas (POR CONFIRMAR); no leer ni imprimir `.env.local`; no tocar `.cursor/`.

---

## 1. Contexto

- El panel es Payload CMS 3.92.0 con su apariencia por defecto. Solo las pantallas de acceso (inicio de sesión, recuperar y restablecer contraseña) tienen identidad de Grovelab: `src/app/(payload)/acceso.css` y `src/components/acceso/` (trabajo sin confirmar en la rama actual, de otra tarea).
- El equipo percibe el panel como lento.
- La rama actual (`feat/catalogo-en-el-panel`) tiene muchos cambios sin confirmar de otras tareas (carrito, portada, acceso). **Este plan no los toca ni los revierte.**
- Por pedido expreso: **sin commits, push, merge ni deploy** durante este plan. Esto choca con «una tarea por commit» de `CLAUDE.md`; manda el pedido. Ver D7.

### Versiones reales (verificadas el 2026-12-18)

| Pieza | Versión | Fuente |
|---|---|---|
| Next.js | 16.4.6 | `package.json` |
| React / React DOM | 19.3.0 | `package.json` |
| Payload (`payload`, `@payloadcms/*`) | 3.92.0 | `package.json` |
| Node.js | 24.22.1 | `node -v` |
| PostgreSQL (desarrollo) | 16, Docker `grovelab-postgres`, 127.0.0.1:5434 | `docker-compose.yml`, `docker ps` |
| PostgreSQL (producción y pruebas) | Neon, `sa-east-1`, con pooler | plan 05 (no se accedió en este plan) |
| Playwright | 1.64.1 | `package.json` |

## 2. Requisitos del pedido (consolidados)

Se listan todos los requisitos del pedido original, agrupados y numerados para poder rastrearlos. Entre paréntesis, la sección del pedido.

### Objetivo y límites (1, 8, 28)

- R-01 Panel moderno, intuitivo, rápido, seguro, accesible, mantenible y coherente con el sitio público.
- R-02 **Primero las causas reales de la lentitud, después lo visual.**
- R-03 Conservar Payload: autenticación, sesiones, roles, colecciones, globales, hooks, relaciones, APIs, medios, integración con el sitio, reglas de negocio y publicación.
- R-04 Solo mecanismos oficiales de personalización de 3.92 (componentes propios, vistas, componentes raíz, navegación, dashboard, CSS). Sin fork, sin tocar `node_modules`, sin CRUD paralelo, sin segundo panel, sin librería de UI nueva si alcanza con lo existente.
- R-05 Restricciones: no modificar páginas públicas aprobadas, carrito ni flujos comerciales; no borrar colecciones, globales ni registros; no tocar la semilla del catálogo, relaciones, fichas, dosis ni fotos originales; no cambiar autenticación ni roles sin autorización; no debilitar seguridad; sin migraciones destructivas; sin tocar producción ni infraestructura remota; sin datos ficticios ni resultados inventados; sin reducir pruebas; sin modificar skills ni reglas sin autorización; sin commit, push, merge ni deploy.

### Inspección y plan (2, 3, 25, 26)

- R-06 Inspección completa antes de modificar (hecha, ver §4 y §6).
- R-07 Plan maestro con las secciones pedidas, actualizado durante todo el trabajo; tareas con identificador `Fn-Tnn`, prioridad, dependencias, archivos, skills, criterios, pruebas, evidencias, estado y bloqueos.
- R-08 Estados: PENDIENTE, EN PROGRESO, IMPLEMENTADO, VERIFICADO, BLOQUEADO, NO APLICA (con motivo). El avance es tareas VERIFICADAS / tareas aplicables, sin estimaciones.
- R-09 Ejecución incremental; pedir autorización ante decisiones de arquitectura, cambios de esquema, contratos, roles, infraestructura, costos, dependencias, ampliación de alcance, riesgos de seguridad u operaciones destructivas.
- R-10 Continuidad: al retomar en otra sesión se lee este plan, `git status` y las evidencias antes de seguir.

### Skills (4)

- R-11 Leer el `SKILL.md` antes de usar cada skill, aplicar sus instrucciones de verdad y registrar su aporte. Priorizar CSS sobre GSAP; GSAP solo con necesidad justificada. No instalar skills ni dependencias.
- R-12 Los skills de terceros (frontend-design, accessibility, audit-website, etc.) solo se aplican si el usuario los invoca (`CLAUDE.md`); este pedido los invoca. Si contradicen `AGENTS.md` o `docs/DISENO.md`, mandan estos. `audit-website`: solo informe.

### Rendimiento (5, 6, 7, 23)

- R-13 Línea base real: desarrollo, build de producción local y publicado (solo con acceso autorizado). Separar primera carga, compilación, navegaciones posteriores, arranque en frío, servidor, base de datos e hidratación.
- R-14 Medir: acceso, dashboard, listados (Productos, Cultivos, Medios, Pedidos, Consultas), edición de producto, campos de relación y guardado con datos de prueba autorizados.
- R-15 Revisar `depth`, `select`, paginación, consultas sin límite, N+1, hooks, revalidación, imágenes, inicialización, conexiones, permisos y consultas redundantes. Optimizar solo con medición; no romper hooks; no desactivar acceso ni validaciones.
- R-16 PostgreSQL/Neon/Vercel: revisar pool, latencia, índices, regiones, suspensión de Neon. Sin cambios remotos, sin migraciones automáticas, sin caché compartida de datos sensibles, sin aumentar costos. Índices y configuración remota se proponen como decisiones.
- R-17 Medición final con las mismas condiciones, varias corridas y mediana; tabla comparativa con operación, entorno, antes, después, diferencias, causa, optimización, evidencia y estado. Sin prometer tiempos sin evidencia.

### Diseño y pantallas (9 a 17, 19, 20)

- R-18 Extender el sistema visual de Grovelab al panel (logo, colores, tipografía, iconos, espaciado, radios, sombras, estados, breakpoints) sin crear un segundo sistema incompatible. Patrones para botones, campos, tablas, buscador, paginación, filtros, insignias, modales, tooltips, migas, pestañas, alertas, esqueletos, estados vacíos, errores, notificaciones y confirmaciones. No forzar tema claro u oscuro sin evaluarlo.
- R-19 Dashboard «Panel de control» con indicadores reales (productos publicados y en borrador, cultivos, pedidos, consultas), accesos rápidos autorizados, recientes si conviene; cero distinto de «no disponible»; solo lo autorizado al rol; pocas consultas; nada inventado.
- R-20 Menú lateral y cabecera: logo, iconos, ruta activa, grupos colapsables, expandible/contraíble, teclado, celular, migas, cuenta, cierre de sesión, enlace al sitio. Grupos: General, Catálogo, Gestión comercial, Contenido, Administración, adaptados a las colecciones y permisos reales.
- R-21 Listados: encabezado, miniaturas optimizadas, buscador, filtros, orden, paginación, insignias de estado, acciones, estados de carga, error y vacío, responsive, contadores reales. Vistas nativas antes que tablas propias.
- R-22 Formulario de producto ordenado en secciones o pestañas con los campos reales; ayudas, obligatorios, vista previa de fotos, estados de guardado, sin envíos duplicados. Sin cambiar el modelo de datos por motivos visuales ni tocar datos técnicos.
- R-23 Cultivos, categorías, plagas, medios, pedidos, consultas, zonas, noticias y textos del sitio: mismos componentes, sin inventar estados, pagos ni stock; no presentar solicitudes como ventas; no tocar asignación de asesores ni números autorizados.
- R-24 Acceso y contraseña: conservar los mecanismos nativos y el rediseño ya hecho; solo coherencia visual.
- R-25 Movimiento: solo microinteracciones funcionales (150–250 ms, `transform`/`opacity`, `prefers-reduced-motion`); sin parallax, 3D, animaciones infinitas ni de tablas.
- R-26 Accesibilidad WCAG 2.2 AA como referencia (teclado, foco, contraste, semántica, etiquetas, modales, tablas, movimiento, objetivos táctiles) en 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024 y 390×844. No declarar conformidad solo con pruebas automáticas.

### Seguridad, QA y entrega (18, 21, 22, 27, 29, 30)

- R-27 En componentes propios con Local API: usuario autenticado, `overrideAccess: false`, acceso por colección, documento y campo; no confiar en ocultar botones. Probar acceso permitido y denegado por rol (administrador, editor, ventas), por URL y por HTTP.
- R-28 Validación visual antes/después con navegador real; no declarar auditorías que no se pudieron abrir.
- R-29 Lint, typecheck, unitarias, E2E, build y comprobaciones de seguridad existentes; regresión de catálogo, carrito y WhatsApp; sin envíos reales; sin tocar aserciones.
- R-30 Informe breve por fase e informe final consolidado.

## 3. Restricciones del repositorio que prevalecen sobre el pedido

| Tema | Pedido | Regla del repositorio | Qué se hace |
|---|---|---|---|
| Estilos | Menciona «CSS y SCSS» | Sin SCSS; solo Tailwind v4 y CSS (`AGENTS.md`, `CLAUDE.md`) | **Solo CSS nativo** (capas, variables, anidado). Payload expone variables CSS (`--theme-*`, `--style-radius-*`), suficiente para el tema. |
| Commits | No hacer commit | Una tarea por commit (`CLAUDE.md`) | Sin commits (manda el pedido). D7. |
| Efectos | Microinteracciones del panel | Todo efecto debe estar en el catálogo de `docs/DISENO.md`; no modificar `docs/` sin pedido | Se proponen en este plan; agregar una sección «Panel» a `DISENO.md` queda en D5. |
| Datos regulatorios | — | No inventar SENASA, dosis, carencia | El panel no muestra ni deriva cifras regulatorias. |

## 4. Diagnóstico inicial (F0)

### 4.1 Método

Todo con la base **local** (Docker, 6 productos, 47 cultivos, 5 categorías, 4 plagas, 53 medios, 17 pedidos, 0 consultas, 0 noticias, 0 zonas). Usuarios temporales `editor` y `ventas` creados con `src/seed/tmp-usuarios-prueba.ts` (script de otra tarea, sin modificar; contraseñas aleatorias en un archivo fuera del repo, nunca impresas). Scripts de medición fuera del repo (carpeta temporal de la sesión).

1. **Servidor:** `fetch` con la cookie de sesión nativa, 1 visita «primera» + 5 (desarrollo) o 7 (producción) repeticiones, mediana del tiempo total de respuesta del documento.
2. **Base de datos:** `log_min_duration_statement = 0` activado temporalmente en el PostgreSQL **local** y revertido al terminar (verificado: `-1`). Se cuentan sentencias `execute` por vista.
3. **Navegador:** Playwright (Chromium headless) a 1440×900 y 390×844: tiempo hasta `load` y hasta red inactiva, TTFB, peticiones, errores de consola, desborde horizontal, recursos y navegación cliente por el menú.
4. **Entornos:** `npm run dev` (servidor que ya estaba en marcha, puerto 3000) y `npm run build` + `next start -p 3100`. **El entorno publicado no se midió** (sin acceso autorizado en esta sesión).

### 4.2 Línea base — servidor (mediana, ms, documento HTML completo)

| Operación | Desarrollo (`dev`) | Producción local (`build` + `start`) | KB HTML |
|---|---|---|---|
| Arranque en frío (primera petición tras `next start`) | — | **3.655** | — |
| Acceso (`/api/users/login`) | 283 | 246 | — |
| Pantalla de acceso | 457 | 33 | 49 |
| Dashboard (editor) | 792 | 65 | 118 |
| Listado Productos | **1.447** | 109 | 172 |
| Editar producto | 871 | 107 | 145 |
| Nuevo producto | 1.027 | 57 | 123 |
| Listado Cultivos | 1.120 | 72 | 151 |
| Listado Categorías | 961 | 90 | 136 |
| Listado Plagas | 1.217 | 75 | 127 |
| Listado Medios | 1.257 | 132 | 151 |
| Listado Consultas | 472 | 146 | 116 |
| Listado Noticias | 972 | 162 | 118 |
| Listado Zonas | 545 | 102 | 122 |
| Textos del sitio | 913 | 119 | 142 |
| Listado Pedidos (ventas) | 827 | 103 | 156 |
| Dashboard (ventas) | 542 | 86 | 108 |
| API de opciones de relación (cultivos, 10) | 95 | 43 | 0,4 |

Las rutas de desarrollo ya estaban compiladas (el servidor llevaba horas en marcha), así que la diferencia **no** es compilación de rutas: es el modo desarrollo en sí.

### 4.3 Línea base — base de datos (producción local, una visita)

| Vista | Sentencias SQL | Tiempo total en la base | Tablas más consultadas |
|---|---|---|---|
| Dashboard (editor) | 4 | 0,8 ms | `payload_preferences`×3, `users` |
| Listado Productos | 8 | 1,6 ms | `payload_preferences`×4, `_productos_v`×2 |
| Editar producto | 10 | 1,1 ms | `payload_preferences`×5, `_productos_v`×3 |
| Listado Cultivos | 8 | 0,6 ms | `payload_preferences`×4, `_cultivos_v`×2 |
| Listado Medios | 7 | 2,0 ms | `payload_preferences`×4, `medios` |
| Listado Consultas | 7 | 0,4 ms | `payload_preferences`×4, `consultas` |
| Textos del sitio | 8 | 5,1 ms | `payload_preferences`×4, `payload_locked_documents`×2 |
| Dashboard (ventas) | 4 | 0,3 ms | `payload_preferences`×3 |
| Listado Pedidos (ventas) | 7 | 0,8 ms | `payload_preferences`×4, `pedidos` |

Índices: 202 en el esquema `public`; las columnas de filtro y orden de Payload (`_status`, `slug`, `updated_at`, `parent_id`, `latest`, relaciones) ya están indexadas. **No se detectó ningún índice faltante** con estos volúmenes.

La consulta del listado de Productos (3,6 KB de SQL) trae por cada fila las tablas de **dosis, composición y presentaciones** y las relaciones, aunque la tabla solo muestra nombre, categoría, estado y fecha.

### 4.4 Línea base — navegador (producción local, editor, 1440×900)

| Vista | Hasta `load` | Hasta red inactiva | Peticiones |
|---|---|---|---|
| Dashboard | 415 | 957 | 22 |
| Listado Productos | 812 | 1.499 | 23 |
| Editar producto (Todym, 3 filas de dosis) | 570 | 2.036 | 32 |
| Listado Cultivos | 297 | 906 | 22 |
| Listado Medios | 401 | 1.008 | 22 |
| Listado Pedidos (ventas) | 174 | 848 | 22 |

- JavaScript del panel: **12 archivos, 646 KB comprimidos / 2,18 MB sin comprimir** (los dos mayores: 1.071 y 570 KB). CSS: 64 KB. Es el paquete del panel de Payload; no hay código propio que lo engorde.
- Navegación cliente por el menú (clic → vista pintada): Productos→Cultivos 276–342 ms; Cultivos→Productos 252–442 ms; Productos→Dashboard 208–402 ms.
- Editar producto: al abrirse, **cada campo de relación pide sus opciones** con una petición propia (`POST /api/categorias`, `/api/cultivos`, `/api/plagas`, `/api/medios` y los de la fila de dosis): 6 peticiones en paralelo de 300 a 880 ms cada una, más `/api/users/me`. Koala: 7 peticiones, 1,2–2,5 s hasta red inactiva. Lignofol (31 filas) y Cuajado (27 filas): 0 peticiones y 0,8–1,2 s (las filas largas abren contraídas).
- **Cada página del panel pide el avatar a `gravatar.com`** (valor por defecto de Payload: `admin.avatar = 'gravatar'`). Envía a un tercero el hash MD5 del correo de cada usuario del panel.
- Consola: **0 errores y 0 avisos** en todas las vistas medidas (editor y ventas, 1440 y 390 px).
- Desborde horizontal a 390 px: solo en **Mi cuenta** (`/admin/account`): la fila de fechas se sale.

### 4.5 Causas: confirmadas e hipótesis

| # | Causa | Estado | Evidencia |
|---|---|---|---|
| C1 | **El modo desarrollo multiplica por 7 a 13 el tiempo de servidor** de cada vista (Productos 1.447 → 109 ms). Quien juzga el panel con `npm run dev` lo verá lento aunque el código sea correcto. | **Confirmada** | §4.2 |
| C2 | **Arranque en frío del proceso**: 3,7 s en la primera petición tras `next start`. En Vercel equivale al arranque de la función (más lento si además Neon está suspendido). | **Confirmada** (local); en Vercel, hipótesis | §4.2; plan 05 |
| C3 | **Latencia a la base multiplicada por consultas secuenciales**: cada vista hace 4–10 sentencias; en local suman ≤ 5 ms, pero con Neon (ida y vuelta medida en el plan 05: 84 ms desde Lima, ~120 ms o más desde `iad1`) serían ~0,35–1,2 s por vista. | Hipótesis fuerte (falta medir en Vercel) | §4.3 × plan 05 |
| C4 | **Región de las funciones de Vercel** posiblemente lejos de Neon (`iad1` vs `sa-east-1`). Pendiente de la tarea 1 del plan 05. | Hipótesis | plan 05 |
| C5 | **Neon suspendido** tras inactividad: primera visita paga el arranque del cómputo. | Hipótesis | plan 05 |
| C6 | **El listado de Productos trae documentos completos** (dosis, composición, presentaciones, relaciones). Hoy cuesta poco (6 productos); crecerá con los ~63 productos previstos. | **Confirmada** (forma de la consulta); impacto actual bajo | §4.3 |
| C7 | **Editar producto dispara 6 búsquedas de opciones en paralelo** (una por campo de relación). Comportamiento nativo de Payload. | **Confirmada** | §4.4 |
| C8 | Petición a `gravatar.com` en cada página: no es lentitud relevante (no bloquea), pero es **exposición de datos a un tercero**. | **Confirmada** | §4.4 |
| C9 | Paquete JS del panel (2,2 MB sin comprimir) y su hidratación. | Propio de Payload; no se puede reducir sin tocarlo | §4.4 |

**Conclusión de F0:** con build de producción y base cercana, el panel responde en 50–160 ms por vista y navega en 0,2–0,45 s. La lentitud que se percibe viene de **cómo y dónde se ejecuta** (modo desarrollo, arranque en frío, distancia a la base en Vercel/Neon), no del volumen de datos ni de consultas mal escritas. No se atribuye a Payload: su costo por vista con base local es bajo.

### 4.6 Resultado de F1 (producción local, mismo método, 2026-12-18)

| Operación | Entorno | Antes | Después | Diferencia | Causa | Optimización | Evidencia | Estado |
|---|---|---|---|---|---|---|---|---|
| SQL del listado de Productos | prod. local | 3.653 caracteres; une dosis, composición, presentaciones y relaciones | ~350 caracteres; 6 columnas (`id`, `parent_id`, nombre, categoría, fecha, estado), sin uniones | −90 % de texto SQL; 0 tablas hijas | C6 | F1-T02 | log de PostgreSQL local | Verificado |
| Peticiones a terceros por página del panel | prod. local | 1 (`gravatar.com`) | 0 | −1 | C8 | F1-T01 | recursos del navegador | Verificado |
| Sentencias SQL por vista | prod. local | 4–10 | 4–10 | 0 | C3 | — (son internas de Payload: preferencias, sesión, bloqueo) | conteo SQL | Sin cambio |
| Listado Productos (mediana servidor) | prod. local | 109 ms | 172 ms | dentro del ruido | — | — | `medir-panel.mjs` | Ver nota |
| Navegación Productos→Cultivos | prod. local | 276–342 ms | 251–523 ms | dentro del ruido | — | — | `capturar-panel.mjs` | Ver nota |

Nota: con 6 productos, F1-T02 no cambia el tiempo de forma medible en local: la variación entre corridas del mismo build (p. ej. el dashboard, que F1 no toca, pasó de 65 a 134 ms) es mayor que el efecto. Su beneficio es estructural (deja de crecer con las filas de dosis de los ~63 productos previstos) y se confirmará en F10 con más datos o en Vercel. **No se declara mejora de tiempo.** Arranque en frío: 3,7 s antes y 2,5 s después (una sola muestra cada uno; no concluyente).

Verificación de F1: `npm run lint` 0 errores (120 avisos previos, ninguno en archivos de este plan), `npm run typecheck` sin errores, `npm run test` 21 archivos / 214 pruebas, `npm run build` correcto, `playwright test e2e/admin-acceso.spec.ts` 4/4, permisos por HTTP 8/8 (editor sin Pedidos, ventas sin Consultas ni escritura de catálogo, Usuarios solo el propio, anónimo sin Pedidos), capturas `.tmp/capturas/panel-f1/` (listados iguales a las de «antes»; 0 errores de consola).

Hallazgo de entorno: **Vitest 5.0.5 falla al cargar todas las suites desde Git Bash** (`TypeError: Cannot read properties of undefined (reading 'config')`) y **funciona desde PowerShell**. Ejecutar `npm run test` desde PowerShell o CMD.

### 4.7 Línea base del guardado (F0-T08, producción local, 2026-12-19)

Método: build de producción (`next start -p 3100`, con F1) y base local. Como editor, por la API REST nativa que usa el formulario del panel, 5 ciclos de crear borrador → editar borrador → publicar → borrar, con documentos de prueba que se borran en el mismo ciclo. Mediana de 5; la primera corrida de cada serie incluye el arranque en frío. El tiempo incluye los hooks de revalidación del sitio (plan 05, 4c). Las sentencias SQL se contaron en un ciclo aparte con el registro temporal del PostgreSQL local (revertido: `-1`).

| Operación | Plaga de prueba | SQL (plaga) | Producto de prueba (categoría, 3 cultivos, 10 filas de dosis «PRUEBA») |
|---|---|---|---|
| Crear borrador | 57 ms (49–392) | 6 | 124 ms (98–1.038) |
| Editar borrador | 65 ms (54–172) | 8 | 160 ms (117–279) |
| Publicar | 72 ms (61–113) | 9 | 233 ms (164–562) |
| Borrar | 106 ms (61–110) | 9 | 131 ms (124–571) |

- Las relaciones del producto de prueba apuntaron a una categoría y 3 cultivos existentes **sin modificarlos**.
- Limpieza comprobada en la base: Plagas 4 → 4, Productos 6 → 6, versiones de productos 9 → 9; 0 filas «PRUEBA» en `productos_dosis` y `_productos_v_version_dosis`; 0 relaciones huérfanas.
- **Corrección (2026-12-19):** la columna SQL cuenta solo sentencias `execute`. Revisado el registro completo del ciclo, cada guardado hace en realidad **9 a 13 idas y vueltas secuenciales** a la base: lectura del usuario de la sesión + `begin` + escrituras y lecturas (documento, versión, bloqueo de edición, lecturas de los hooks) + `commit`. Crear: 9; editar borrador: 12; publicar: 13; borrar: 13. El tiempo de la base en sí es mínimo (sentencias de 0,02 a 3 ms; `commit` de 3 a 14 ms).
- Lectura: en local, guardar es rápido (≤ 0,25 s de mediana). Lo que costaría en producción no es el trabajo de la base sino **la distancia**: 9–13 idas y vueltas × 84–120 ms ≈ **0,8–1,6 s por guardado** (hipótesis C3, sin medir en Vercel). Publicar un producto es lo más costoso porque además refresca inicio, catálogo y todas las fichas. Mitigación en §8.1.
- Incidencia de entorno: al empezar, Docker Desktop estaba detenido (la primera corrida falló con HTTP 500 sin escribir nada); se levantó el contenedor con `docker compose --env-file .env.local up -d db`.

## 5. Objetivos

| Objetivo | Meta (fijada después de la línea base) | Cómo se mide |
|---|---|---|
| Vistas del panel en producción local | Mantener ≤ 200 ms de mediana de servidor; ninguna vista nueva por encima de la línea base + 50 ms | `medir-panel.mjs`, 7 repeticiones |
| Dashboard propio | ≤ 4 sentencias SQL nuevas, todas `count` en paralelo; no superar 150 ms de mediana local | conteo SQL + medición |
| Listado de Productos | No traer dosis, composición ni presentaciones | SQL del listado |
| Privacidad | 0 peticiones a terceros desde el panel | recursos del navegador |
| En Vercel | Medir TTFB del panel (cuando haya acceso) y decidir con datos sobre región y Neon | D4 |

No se promete un tiempo en Vercel sin medirlo allí.

## 6. Arquitectura existente

- **Rutas:** `src/app/(payload)/admin/[[...segments]]/page.tsx` y `api/[...slug]/route.ts` (estándar de Payload). `layout.tsx` del grupo `(payload)` importa `acceso.css` y las fuentes del sitio.
- **Configuración:** `src/payload.config.ts`: 10 colecciones, 1 global, `lexicalEditor`, `vercelBlobStorage` (solo con token), GraphQL desactivado, español, `postgresAdapter` con `push: false` y migraciones.
- **Componentes propios del panel:** `admin.components.graphics.Logo`, `beforeLogin`, `afterLogin` (pantallas de acceso). No hay `Icon`, `Nav`, `beforeNavLinks`, `dashboard` ni `views`.
- **Colecciones y grupos actuales del menú:**

| Colección | Grupo actual | Versiones/borradores | Lectura | Escritura | Visible en menú |
|---|---|---|---|---|---|
| Usuarios (`users`) | (sin grupo) | no | admin: todos; otros: solo el propio | admin (crear/borrar); cada uno el suyo | solo administrador |
| Categorías | Catálogo | sí | público: publicados; admin/editor: todo | admin, editor | no para ventas |
| Cultivos | Catálogo | sí | ídem | admin, editor | no para ventas |
| Plagas | Catálogo | sí | ídem | admin, editor | no para ventas |
| Productos | Catálogo | sí | ídem | admin, editor | no para ventas |
| Medios | Catálogo | no | público | admin, editor | no para ventas |
| Noticias | Contenido | sí | público: publicados | admin, editor | no para ventas |
| Consultas | Contenido | no | admin, editor | crear: nadie (solo servidor) | no para ventas |
| Zonas comerciales | Ventas | sí | público: publicados (WhatsApp solo si autorizado) | admin, editor | todos |
| Pedidos | Ventas | no | admin, ventas | actualizar: admin, ventas (solo estado y nota); borrar: admin | admin, ventas |
| Textos del sitio (global) | (Globales) | no | público | admin, editor | no para ventas |

- **Hooks:** `hooksRevalidar` (`afterChange`/`afterDelete`) en todas las colecciones públicas y el global: leen slugs y refrescan páginas (plan 05, 4c). `beforeValidate` de slug (plan 06) y de alt en Medios. `beforeOperation` de Medios valida tipo, tamaño y firma del archivo. No hay hooks `afterRead`.
- **Estados reales:** `_status` (borrador/publicado) en las colecciones con versiones. Pedidos: `nuevo`, `contactado`, `cotizado`, `cerrado`, `descartado`. **Consultas no tiene estado** (no existe «consulta pendiente»).
- **Medios:** (al inicio no tenía `imageSizes`: las miniaturas eran la imagen original.) Desde el bloque 5 (§7.11) las subidas nuevas generan una miniatura de 200×200.
- **Tema del panel:** automático (claro/oscuro según el sistema). El sitio público no tiene tema oscuro.

## 7. Arquitectura de personalización propuesta (solo mecanismos oficiales de 3.92)

| Necesidad | Mecanismo de Payload 3.92 | Por qué |
|---|---|---|
| Colores, tipografía, radios, foco | CSS nativo global en el layout de `(payload)` que reasigna las variables de Payload (`--theme-*`, `--style-radius-*`, `--font-body`) a los tokens `--token-*` | Un solo juego de tokens (`src/styles/tokens.css`); sin SCSS; sobrevive a actualizaciones mientras Payload mantenga esas variables |
| Logo en la cabecera y menú | `admin.components.graphics.Icon` (y el `Logo` ya existente) | Reemplaza el logo de Payload de las migas |
| Menú lateral | **Nav nativo** + grupos (`admin.group`) + `beforeNavLinks` (Inicio) y `afterNavLinks` (Ver sitio público) | El Nav nativo ya trae grupos colapsables, ruta activa, teclado, celular y filtra por permisos; reemplazarlo duplicaría eso (D2) |
| Dashboard | **Dashboard modular nativo**: `admin.dashboard.widgets` + `defaultLayout` por rol | Mecanismo oficial; cada widget es un componente de servidor que recibe `req` y `user` |
| Listados | `defaultColumns`, `enableListViewSelectAPI`, `listSearchableFields`, `pagination.defaultLimit`, celdas propias solo si hacen falta (`admin.components.Cell`) | Vista nativa, sin tabla paralela |
| Formulario de producto | Campos de presentación `tabs`/`collapsible`/`row` (no guardan datos: **no cambian el esquema** si las pestañas no tienen `name`) | Solo reorganiza; hay que verificarlo con `migrate:create` en seco (F6-T01) |
| Avatar | `admin.avatar: 'default'` | Quita la petición a Gravatar |

Componentes propios nuevos: carpeta `src/components/panel/` (un componente por archivo, nombres en minúsculas con guiones). Imports relativos con `.ts`/`.tsx` donde los cargue el CLI de Payload. Tras añadir componentes: `npm run generate:importmap`.

### 7.1 Dirección visual de referencia: mockups del cliente (2026-12-19)

Siete imágenes en `docs/` fijan la dirección: `Acceso al panel agrícola de Grovelab-1.png`, `Panel de control agrícola de Grovelab-3.png`, `Gestión de productos agrícolas Grovelab-1.png`, `Edición de producto LIGNOFOL en Grovelab-2.png`, `Biblioteca de medios agrícolas de Grovelab.png` (y `-2`) y `Panel de pedidos agrícolas-4.png`. Las propias imágenes se rotulan «Datos ilustrativos»: sirven para la **forma y el estilo**, no para el contenido.

**Paleta medida con script (canvas, píxeles reales):**

| Elemento del mockup | Valor medido | Qué se usa |
|---|---|---|
| Menú lateral | `#193e28` (rango `#163523`–`#1b3a2b`) | `--token-color-bosque` (nuevo) |
| Botón principal, tarjeta destacada, botón de acceso | `#1f4d32` – `#224f2e` | `--token-color-bosque-accion` (nuevo) |
| Ítem activo del menú | `#668c48` con texto blanco: **3,6:1, no pasa AA** | `--token-color-marca` `#527326` (5,4:1) |
| Fondo de página | `#faf6f2` – `#fbf8f2` | `--token-color-fondo` `#f7f5f0` (ya existe; diferencia mínima) |
| Encabezado de tabla | `#e9f0dc` | mezcla de `marca` al 12 % sobre superficie |
| Insignias de estado | verdes pálidos (`#d0e3c8`, `#b3c9a9`), ámbar, rojo pálido | derivadas de `exito`, `aviso`, `error` (F5-T02) |

**Qué se toma de los mockups** (y en qué bloque):

| Elemento | Bloque | Estado |
|---|---|---|
| Menú lateral verde bosque con el logo existente sobre pastilla crema, íconos, grupos con separador, ítem activo relleno | 1 (reajuste) | **Hecho** |
| Botón principal verde profundo, encabezado de tabla verde pálido | 1 (reajuste) | **Hecho** |
| Grupos «General / Catálogo / Gestión comercial / Contenido / Administración», «Inicio», migas con ícono de casa, «Ver sitio público» arriba a la derecha, menú de cuenta con nombre | 2 | Pendiente |
| Dashboard: título «Panel de control», 4 tarjetas de indicadores con ícono, accesos rápidos (el principal en verde profundo), tabla de recientes | 3 | Pendiente |
| Listado de productos: miniatura, nombre con apoyo, insignia de estado, fecha, acciones (ver, editar), filtros en línea | 5 | **Hecho** (falta el menú «más»: ver D11) |
| Edición de producto con pestañas y tarjeta «Publicación» a la derecha (estado, miniatura, Guardar/Cancelar) | 6 | Pendiente |
| Medios en rejilla de tarjetas con panel de detalles | 5 | Por evaluar (D9) |
| Pedidos con insignias de estado y panel de detalle | 6 | Pendiente |
| Pantalla de acceso a pantalla completa dividida | — | **Descartado (D8)**: se mantiene la actual |

**Lo que los mockups muestran y NO se puede hacer sin inventar o sin cambiar el modelo** (R-05, R-19, R-23):

| En el mockup | Por qué no | Qué se hace |
|---|---|---|
| Menú con Clientes, Proveedores, Cotizaciones, Reportes, Inventario, Ventas, Campañas, Indicadores, Configuración | No existen esas colecciones; son funciones de un ERP | No se muestran (R-20) |
| «Presentaciones» como colección del menú | Son un campo de lista dentro de Productos | Pestaña «Presentaciones» en el producto (F6) |
| Búsqueda global «Ctrl + K» y campana de notificaciones | No existen | No se implementan sin autorización (D9) |
| Campos SKU y «Unidad de referencia» del producto | No están en el modelo | No se agregan (R-22) |
| Medios con filtros por Cultivo y Categoría y detalle con «Categoría» y «Cultivo» | Medios solo tiene `alt` | Filtro por tipo (imagen/PDF) y nombre; sin cultivo ni categoría |
| Estados de pedido «Pendiente de revisión / En evaluación / Revisión completada» | El flujo real es Nuevo, Contactado, Cotizado, Cerrado, Descartado | Se usan los reales, con colores equivalentes |
| Pedido con «Cliente / Organización», «Unidades solicitadas», «Asignar», «Revisar solicitud», cargo y correo del contacto | No existen; el pedido tiene nombre, teléfono, zona, ciudad, cultivo, hectáreas y productos | Se muestran solo los campos reales |
| «Consultas pendientes», «En atención», «Respondida» | Consultas no tiene estado | «Consultas recibidas» (D6a) |
| Estado «Despublicado» | Payload solo maneja borrador y publicado | Borrador / Publicado / Con cambios sin publicar |
| Categorías «Nutrición vegetal», «Fisiológicos», «Coadyuvantes» y datos de clientes | Son ficticios | Se ignoran |

### 7.2 Listado de Productos como en el mockup (2026-12-19)

Referencia: `docs/Gestión de productos agrícolas Grovelab-1.png`. Sigue siendo la vista **nativa** de Payload (orden, paginación, selección, permisos); solo cambian celdas, un bloque de filtros y estilos.

- **Columnas:** Producto (miniatura de la primera foto de la galería, nombre en enlace y una línea de apoyo: resumen o, si falta, ingrediente activo), Categoría, Estado (insignia con texto: Publicado, Borrador, Con cambios sin publicar), Última modificación y Acciones (ver en el sitio —solo si hay versión publicada— y editar, con nombre accesible por producto).
- **Cómo:** campo `nombre` con `Cell` propia; dos columnas `ui` (`estado`, `acciones`) que no guardan datos ni agregan nada al formulario (`campo-vacio`); `forceSelect` para que el listado ligero (F1-T02) traiga solo lo que las celdas usan; `beforeListTable` con los filtros en línea de categoría y estado, que escriben en el filtro nativo (`useListQuery().handleWhereChange`) con el mismo formato del constructor de Payload, así conviven sin pisarse. Lógica de filtros en `src/lib/panel/filtros-where.ts` con 5 pruebas.
- **Miniaturas sin N+1:** `src/lib/panel/medios-lote.ts` junta las fotos de todas las filas en una sola consulta por vista (`cache` de React). `url` de Medios se calcula desde `filename`: hay que pedir los dos (con solo `url` llegaba nulo).
- **Seguridad:** categorías y fotos se leen con `overrideAccess: false` (las categorías con el usuario del panel); sin cambios en permisos.
- **Encabezado:** descripción de la colección, ícono de caja junto al título y «+ Crear» como acción principal a la derecha (el rótulo sigue siendo «Crear», el de Payload; el mockup dice «Nuevo producto»).
- **Medido:** SQL del listado 8 → 11 sentencias (1 a Medios para todas las miniaturas, 1 a Categorías); contraste AA correcto, 0 errores de consola; botón y filtros a 44 px en táctil; lint 0 errores, typecheck, 219/219 pruebas, build.
- **No incluido:** menú «más» (⋮) de cada fila (D11), buscador y filtros dentro de una sola tarjeta (el buscador nativo queda encima).

### 7.3 Edición de producto como en el mockup (2026-12-19)

Referencia: `docs/Edición de producto LIGNOFOL en Grovelab-2.png`. Sigue siendo el formulario **nativo** de Payload (validaciones, borradores, versiones, bloqueo de edición, hooks).

- **Pestañas** (campo `tabs` sin `name`): Información general (nombre, categoría, slug, resumen), Fotografías y documentos (galería, ficha técnica y hoja de seguridad en PDF), Presentaciones, Cultivos y plagas, Composición y dosis (ingrediente activo, formulación, registro SENASA, composición, tabla de dosis). Estilo de botones con ícono; la activa en verde profundo; una pestaña con errores se marca por color y contorno.
- **Columnas:** pares de campos en dos columnas con `row` (tampoco guarda datos): Nombre/Categoría, Ficha técnica/Hoja de seguridad, Formulación/Registro SENASA. El ancho `admin.width` solo funciona dentro de un `row`.
- **Tarjeta «Publicación»** (barra lateral): título y explicación, **miniatura de la foto principal** (primera de la galería; se actualiza sola al cambiar la galería, solo lectura) y las casillas «Admite pedido» y «Destacado en inicio» (solo cambian de posición en pantalla). Los botones de guardar borrador y publicar siguen arriba, en la barra nativa: el mockup los pone dentro de la tarjeta; moverlos exige reemplazar botones de Payload (D12).
- **Encabezado de cada sección:** campo `ui` con título y ayuda (`lib/panel/campo-encabezado.ts` + `EncabezadoSeccion`), sin datos.
- **Título:** ícono de caja junto al nombre del producto; la descripción del listado se oculta bajo el título (solo en Productos; Pedidos conserva su aviso de datos personales).
- **Esquema:** `npm run migrate:create -- --skip-empty` no generó ninguna migración (27 archivos antes y después): las pestañas, filas y campos `ui` no tocan la base. Hay que repetir esta comprobación si se vuelve a mover algún campo.
- **Guardado de punta a punta** (base local, borrador de prueba, borrado al terminar): crear desde el formulario con nombre, categoría y una presentación en otra pestaña → slug generado solo (`prueba-plan-07-formulario`), estado borrador, presentación guardada; 0 filas huérfanas, conteos iguales (productos 6, versiones 9).
- **Datos intactos:** los 6 productos conservan composición, dosis y relaciones (revisado en pantalla la pestaña de dosis de Todym).
- **Verificación:** contraste AA en la vista de edición, 0 errores de consola, lint 0 errores, typecheck, 219/219 pruebas, build, permisos por rol 8/8. El lint detectó un `setState` síncrono en un efecto (regla `react-hooks/set-state-in-effect`) en la miniatura: corregido derivando el valor.
- **Limitaciones:** Payload recuerda la última pestaña usada por cada usuario, así que se abre en esa y no siempre en la primera; en celular la pestaña activa puede quedar fuera de vista (las pestañas se desplazan en horizontal).

### 7.4 Cierre de sesión y menú (2026-12-19)

- **Hallazgo del usuario:** no se veía cómo cerrar sesión. Causa: el enlace nativo de Payload es solo un ícono al final del menú; con la ventana baja queda fuera de vista y en desarrollo lo tapa el indicador flotante «N» de Next.
- **Corrección:** barra fija al pie del menú con ícono y texto, sin relleno inferior (así no deja ver ítems debajo). No se tocó la lógica de sesión: sigue siendo el cierre nativo de Payload.
- **Pendiente en el bloque 2:** menú de cuenta arriba a la derecha (nombre, rol, cuenta, cerrar sesión) como en los mockups; hoy el ícono de persona solo lleva a Mi cuenta. A 1024 px el menú abierto deja poco espacio: debe arrancar cerrado en tablet.
- **Desarrollo:** el indicador «N» de Next no se puede quitar con `devIndicators: false` en esta versión (se probó y se revirtió `next.config.ts`); se puede arrastrar a otra esquina.

### 7.5 Bloque 2: menú, encabezado y navegación (2026-12-19)

- **Grupos del menú** (por `admin.group` y orden de `collections` en `payload.config.ts`): General (Inicio), Catálogo (Productos, Categorías, Cultivos, Plagas, Medios), Gestión comercial (Pedidos, Consultas, Zonas comerciales), Contenido (Noticias, Textos del sitio) y Administración (Usuarios). Los elementos se comparan contra los de antes por rol: **editor** y **ventas** ven exactamente los mismos, solo reagrupados (comprobado con script). Cambios de grupo: Consultas pasa de Contenido a Gestión comercial; Pedidos y Zonas pasan de Ventas a Gestión comercial; Textos del sitio pasa de «Globales» a Contenido.
- **Inicio:** grupo «General» al inicio del menú (`enlace-inicio.tsx`, reutiliza las clases nativas del menú, activo con `aria-current`).
- **Encabezado:** ícono de casa en las migas con nombre accesible «Ir al panel de control» (antes el enlace no tenía nombre); «Ver sitio público» (otra pestaña, avisado a lectores); menú de cuenta con avatar de iniciales, nombre (parte local del correo), rol, correo, «Mi cuenta» y «Cerrar sesión». El ícono nativo de cuenta se oculta porque este menú lo reemplaza. Se opera con teclado: Enter abre, Escape cierra y devuelve el foco, clic fuera cierra. Lógica de textos en `lib/panel/cuenta.ts` con 3 pruebas.
- **Orden de `actions`:** Payload los pinta en orden inverso; se invirtió la lista para que «Ver sitio público» quede a la izquierda y la cuenta al extremo derecho, igual en la vista y en el teclado.
- **Corrección de lo dicho antes:** Payload ya arranca el menú **abierto** por defecto (`navPrefs?.open ?? true`). Lo que vi cerrado en sesiones nuevas de prueba era una preferencia guardada del usuario de prueba, no el valor por defecto. No se tocó.
- **Desbordes a 390 px corregidos:** (1) las migas largas empujaban el menú de cuenta fuera de pantalla: ahora se recortan; (2) la fila de estado y fechas de los documentos se sale: ahora envuelve; (3) en Mi cuenta un elemento oculto del bloque «Configuración de Payload» ensanchaba la página: se recorta ese bloque. Medido: scrollWidth 390 en Mi cuenta, edición de producto, listado y panel.
- **Esquema:** reordenar colecciones y cambiar grupos no generó ninguna migración (27 antes y después).
- **Verificación:** contraste AA en las 7 vistas del editor y las 3 de ventas; botones del encabezado a 44 px; 0 errores de consola; lint 0 errores; typecheck; 222/222 pruebas; build; permisos por HTTP 8/8; E2E admin-acceso y portada 5/5.
- **Pendiente:** probar con un administrador el grupo Administración; lector de pantalla real; en tablet (1024 px) el menú abierto deja poco espacio, pero se pliega con el botón y Payload recuerda la elección.

### 7.6 Bloque 3: dashboard «Panel de control» (2026-12-19)

**Decisión UX (skill `ux-ui-2026`)**

- **Tarea del usuario:** al entrar, saber cuánto hay publicado, si llegó algo nuevo y llegar en un clic a lo que hace con más frecuencia.
- **Contexto:** escritorio en oficina y celular para revisar un pedido; sesiones cortas.
- **Patrón:** el dashboard modular **nativo** de Payload (`admin.dashboard.widgets` + `defaultLayout` por rol) en lugar de la rejilla genérica de colecciones: encabezado con `h1`, tarjetas de indicadores, accesos rápidos (el primero destacado en verde profundo) y listados recientes. No hay vista ni panel paralelos.
- **Texto clave:** «Consultas recibidas» (no «pendientes»: Consultas no tiene estado); «Pedidos recibidos» con aviso de que son solicitudes de cotización y no ventas.
- **Estados:** cero se ve «0»; consulta fallida se ve «—» con «No disponible»; listados vacíos o con error con mensaje propio.
- **Efectos:** realce de tarjeta al pasar el puntero (borde y `transform` ≤ 2 px, 150 ms), ya en el catálogo de `DISENO.md`; en táctil y con movimiento reducido solo cambia el borde.
- **Medición:** conteo SQL y tiempo con el método de la línea base.

**Qué se muestra, por rol** (el diseño inicial lo decide `layoutPorRol`; cada widget vuelve a comprobar los permisos):

| Elemento | Administrador | Editor | Ventas |
|---|---|---|---|
| Productos publicados (y «N sin publicar») | sí | sí | no |
| Cultivos registrados | sí | sí | no |
| Pedidos recibidos (y «N nuevos») | sí | no | sí |
| Consultas recibidas | sí | sí | no |
| Accesos: nuevo producto, registrar cultivo, cargar imágenes, gestionar noticias | sí | sí | no |
| Acceso: consultar pedidos | sí | no | sí |
| Pedidos recientes (fecha, productos, zona, estado; sin nombre ni teléfono) | sí | no | sí |
| Consultas recientes (fecha y producto consultado; sin nombre, teléfono ni mensaje) | sí | sí | no |

- **Criterio de visibilidad:** el catálogo y las noticias se muestran con permiso de **edición**, no de lectura: ventas puede leer lo público pero no gestiona el catálogo y esas secciones no están en su menú. (Una primera versión usaba lectura y mostraba cifras de catálogo a ventas; se corrigió al verificarla.)
- **Archivos:** `src/components/panel/dashboard-*.tsx` y `dashboard.module.css` (5 widgets), `src/lib/panel/dashboard.ts` (diseño por rol y textos, 8 pruebas), `src/lib/panel/contar-seguro.ts` (conteo con `overrideAccess: false` y el usuario; falla a `null`), `payload.config.ts` (`admin.dashboard`). Se regeneró `payload-types.ts` (declara los widgets nuevos); su diff es grande porque también refleja el nuevo orden de las colecciones.
- **Datos:** cifras comparadas con la base: 6 publicados, 0 borradores, 47 cultivos, 17 pedidos (17 nuevos), 0 consultas; iguales en pantalla.
- **Seguridad:** al forzar el widget de pedidos en el diseño guardado de un editor, no muestra nada (preferencia de prueba borrada después). Conteos y listados con `overrideAccess: false`. La lista de pedidos pide solo el nombre del producto de cada ítem: antes `depth: 1` cargaba el producto completo.
- **Rendimiento (producción local, 15 corridas):** dashboard del editor 101 ms de mediana (línea base 65 ms; rango 80–280) con 9 sentencias SQL (antes 4); ventas 119 ms (línea base 86 ms) con 6 sentencias (antes 4). Meta ≤ 150 ms cumplida. Hubo una corrida aislada de 2,9 s en ventas, no repetida. Total en la base < 1 ms.
- **Calidad:** contraste AA (editor y ventas), 0 errores de consola, objetivos táctiles ≥ 44 px, sin desborde a 390 px, lint 0 errores, typecheck, 230/230 pruebas, build, sin migraciones nuevas (13 registradas).
- **Pendiente:** ver el dashboard con una cuenta de administrador (la misma lógica, con ambos listados); `panel-pedidos-recientes` y `panel-consultas-recientes` se muestran apilados a ancho completo (no en columnas).

### 7.7 Módulo Pedidos como en el mockup (2026-12-19)

Referencia: `docs/Panel de pedidos agrícolas-4.png`. Es el listado y la edición **nativos** de Payload (permisos, orden, paginación, selección); cambian celdas, filtros y la disposición del formulario.

**Análisis del mockup → datos reales**

| Mockup | Se aplicó como | Por qué |
|---|---|---|
| Título, subtítulo, tarjeta de filtros (búsqueda, fechas, estado), contador «N solicitudes encontradas» | Descripción de la colección, filtros en línea (**estado, zona, desde, hasta**), contador «17 solicitudes encontradas» | Todo existe en el modelo; se agregó zona |
| Columnas ID, fecha, cliente, estado con ícono, unidades, «Ver detalle» | **Pedido** (N.º), **Fecha de creación**, **Cliente** (nombre y ciudad), **Productos**, **Estado** (insignia con ícono), **Unidades** (suma de cantidades), **Acción** | Se agregó «Productos» porque es lo que se quiere ver de una solicitud |
| Panel lateral «Detalle de solicitud» junto a la tabla | **Panel lateral real** (ver «Panel lateral» abajo) y, para el detalle completo, la pantalla de edición | Payload no trae vista dividida; se logró con un componente propio en `beforeListTable` y CSS |
| Contacto con cargo y correo, «Revisar solicitud», «Asignar», «Más acciones», estados «Pendiente de revisión…» | **No se hizo** | No existen en el sistema (R-23); se usan los estados reales: Nuevo, Contactado, Cotizado, Cerrado, Descartado |
| Ordenar por (selector) | Selector «Ordenar por» (fecha reciente o antigua, estado) y flechas de orden de las columnas | Hecho |

- **Listado:** campos `ui` sin datos (`pedido`, `productos`, `unidades`, `acciones`) más celdas propias en `nombre` y `estado`; `forceSelect` para que el listado ligero traiga lo que las celdas usan. Búsqueda por cliente, teléfono, ciudad y **nombre de producto** (`items.nombreProducto`). Rango de fechas en **días de Lima** (UTC−5) convertido a instantes UTC (`lib/panel/fechas-lima.ts`). Los filtros reutilizan el formato del constructor nativo (`filtros-where.ts` ahora admite operadores, 17 pruebas en total del módulo). Estilos de filtros extraídos a un módulo compartido con Productos.
- **Insignia compartida** `InsigniaEstadoPedido` (texto + ícono + color) usada en el dashboard, el listado y el detalle; se eliminó la copia de estilos del dashboard.
- **Detalle:** cabecera (`Detalle de solicitud`, `Pedido N.º 25`, insignia, fecha, unidades y «Recibió el mensaje»), tarjetas plegables «Datos de contacto», «Productos solicitados» (tabla de solo lectura) y «Seguimiento interno»; barra lateral «Seguimiento» con el estado. Rótulo «Cliente» en lugar de «Nombre».
- **Esquema y datos:** sin migraciones nuevas (13 registradas). El campo `items` queda **oculto** (su valor se muestra en la tabla); se comprobó que guardar desde el detalle **no altera los productos**: se cambió el estado y la nota del pedido N.º 25 por la interfaz, los ítems quedaron idénticos y todo se restauró. Efecto secundario: la fecha «Última modificación» de ese pedido quedó en la hora de la prueba.
- **Seguridad:** sin cambios de permisos. Un editor que abre `/admin/collections/pedidos` o `/pedidos/25` ve «No encontrado» y `GET /api/pedidos/25` responde 403. Los datos personales (nombre, ciudad) solo salen para administrador y ventas.
- **Filtros comprobados contra la base:** rango 17-dic (Lima) → 3 pedidos (SQL: 3); estado «cotizado» → 0 (SQL: 0, hay 17 «nuevo»); búsqueda «Cuajado» → 17; búsqueda inexistente → 0.
- **Calidad:** contraste AA (ventas: panel, listado y detalle), sin errores de consola, sin desborde a 390 px, objetivos táctiles de paginador y tarjetas plegables a 44 px (cambio global en `panel.css`), lint 0 errores, typecheck, 239/239 pruebas, build.
- **Panel lateral (corrección posterior, 2026-12-19):** al probarlo el usuario vio que «Ver detalle» llevaba a otra pantalla en lugar de abrir el panel del mockup. Ahora «Ver detalle» abre **`PanelDetallePedido`** a la derecha del listado sin salir de él: muestra número, estado, fecha, unidades, cliente (nombre o «Sin datos personales»), teléfono, ciudad, zona, cultivo y hectáreas, productos solicitados y «Seguimiento» (estado y nota interna, con «Guardar seguimiento»), más «Abrir la solicitud completa». Resalta la fila activa; al guardar, la tabla se actualiza. Se cierra con la X o con Escape y devuelve el foco al botón. En pantallas de hasta 1100 px se abre como ventana a pantalla completa.
  - **Cómo:** almacén mínimo de selección (`lib/panel/seleccion-detalle.ts`, 3 pruebas) compartido por el botón de cada fila y el panel; el panel pide el pedido por la API REST con la sesión de quien mira (`urlDetallePedido`: solo los campos que muestra, sin cargar el producto de cada ítem); el guardado es un `PATCH` con solo `estado` y `notaInterna`, y el servidor aplica los permisos.
  - **Comprobado** (navegador real, build de producción, rol ventas): abre sin cambiar la URL, cambia de pedido sin recargar, guardar con estado y nota queda en la base y se restaura, productos intactos, 0 errores de consola; en celular cubre 390×844 sin desborde, botones de 44 px, cierra con la X.
  - **Columnas con el panel abierto:** fecha compacta («17 dic. 2026», columna propia `fecha`) y la columna «Productos» se oculta mientras el panel está abierto (el panel ya la muestra), para que `Estado`, `Unidades` y «Ver detalle» queden a la vista.
  - **Búsqueda:** ahora también por **número de pedido** (placeholder «Cliente, Teléfono, Ciudad o ID»); «25» → 1 pedido, «Cuajado» → 17, texto inexistente → 0.
  - **Doble barra de desplazamiento (corregida a pedido del usuario):** el panel era «pegajoso» con altura máxima y scroll propio, y en pantallas angostas la página de atrás seguía desplazándose. Ahora, en escritorio el panel va en el flujo de la página (sin scroll propio); en pantallas de hasta 1100 px es un cajón a la derecha (ancho máximo 32 rem, completo en celular) por encima del botón de menú, con la página de atrás bloqueada (`overflow: hidden`) y `overscroll-behavior: contain`. Medido con 3 tamaños (1440×600, 1000×700, 390×700): exactamente **un** elemento desplazable en cada caso.
- **Error evitado en el camino:** declarar `createdAt` a mano para rotularlo hizo que Payload generara una migración que **elimina el índice `pedidos_created_at_idx`**. Se revirtió (campo, migración e `index.ts`) y se comprobó que el esquema no cambia (27 migraciones). Regla: no declarar `createdAt`/`updatedAt`; usar una columna `ui`.
- **Limitaciones:** el panel muestra solo lo que existe en el modelo (sin cargo ni correo del contacto, sin «Asignar» ni «Más acciones»); la cabecera de la tabla de la fecha no tiene flechas de orden (se ordena con «Ordenar por»); con administrador no se probó (misma lógica que ventas).

### 7.8 Bloque 4: seguridad (2026-12-19)

**Método.** Solo contra la base **local**. Se creó una cuenta de administrador de prueba (contraseña aleatoria fuera del repositorio) para probar los cuatro actores: administrador, editor, ventas y sin sesión; se borró al terminar. Las escrituras se probaron sin dañar datos: cuerpos inválidos (permitido = 400, denegado = 403) e ids inexistentes (permitido = 404, denegado = 403). Al final se comparó la base (conteos de todas las colecciones y roles de usuarios): **sin cambios**.

**Resultados**

| Prueba | Resultado |
|---|---|
| Matriz por API: lectura, creación, edición y borrado de 10 colecciones y 1 global, usuarios y superficies internas (GraphQL, preferencias, documentos bloqueados) × 4 actores | **157 / 157** (anónimo 42, ventas 41, editor 37, administrador 36, integridad de datos 1) |
| Por URL en el navegador (13 pantallas × 4 actores) | **55 / 55**: sin sesión todo redirige al inicio de sesión; cada rol ve solo lo suyo; las pantallas denegadas no dejan datos sensibles ni botón de guardar |
| Subida de rol: un editor y un vendedor intentan hacerse administrador por la API | El rol **no cambia** (comprobado en la base) |
| Borradores: sin sesión y ventas piden `?draft=true` de productos, cultivos, categorías, plagas y noticias | Solo ven publicados |
| Peticiones a otros orígenes desde todo el panel y los 4 actores | **Ninguna** (Gravatar ya no sale) |
| Cookie de sesión | `HttpOnly` y `SameSite=Lax` |
| Local API (F9-T02) | Los 4 usos de `overrideAccess: true` son legítimos: formularios públicos que crean consultas y pedidos (validados con Zod antes) y la lectura de slugs que refresca páginas. Los 5 archivos que no lo indican filtran siempre por `_status: published` y piden campos mínimos; los widgets del panel y los filtros usan `overrideAccess: false` con el usuario |

**Hallazgo ALTO, corregido (F9-T03): cualquier usuario con sesión podía desbloquear cualquier cuenta.** Por defecto Payload deja que quien haya iniciado sesión desbloquee a cualquiera. Prueba controlada con la cuenta de ventas de prueba: tras 5 contraseñas malas quedó bloqueada (401 incluso con la correcta); un **editor** pidió desbloquearla (HTTP 200) y la contraseña volvió a funcionar. Con eso, alguien con una cuenta de bajo nivel podía saltarse el límite de intentos contra la cuenta de un administrador (adivinar, desbloquear, adivinar…). **Corrección:** `access.unlock` de Usuarios solo para el administrador (`src/collections/users.ts`). Repetida la prueba: el editor recibe **403** y la cuenta sigue bloqueada; el administrador la desbloquea (200). El botón «Forzar desbloqueo» ahora solo lo ve el administrador. Es una **restricción** de permisos (nadie gana acceso). **Protección:** `src/collections/users.test.ts` (8 pruebas: crear, borrar y desbloquear solo administrador; leer y editar solo la propia cuenta; el rol solo lo cambia un administrador; bloqueo tras 5 intentos por 10 min); se comprobó que 2 de ellas **fallan** si se quita la regla. Para revertir: quitar la línea `unlock` de `usersCollectionAccess`.

**Observaciones (no son fallos de permisos; decisión D14)**

1. **Cabeceras de seguridad (D14a, aplicada el 2026-12-20).** Faltaban en todas las respuestas. Ahora `next.config.ts` envía en **todas** las rutas `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` y `Permissions-Policy` (cámara, micrófono, geolocalización, pagos, USB y `interest-cohort` desactivados). Verificado en el build de producción en `/`, `/productos`, `/admin/login`, la API, archivos estáticos y fotos; `Critical-CH` sigue solo en `/admin`. Prueba automática en `src/lib/cabeceras.test.ts` (3 pruebas). Pendientes: `Content-Security-Policy` (primero en modo solo informe; Payload y Next usan scripts y estilos en línea) y `Strict-Transport-Security`, que añade Vercel en HTTPS y no se puede ver en local. Para revertir: quitar la regla `{ source: "/:path*", headers: CABECERAS_DE_SEGURIDAD }`.
2. **CSRF/CORS sin lista de orígenes** (`csrf` y `cors` de Payload no están configurados). Lo mitiga `SameSite=Lax` de la cookie; falta definir los dominios de producción.
3. **Cookie `Secure`** no se puede ver en local (http): comprobar en el despliegue.
4. El límite de intentos es **por cuenta**, no por IP, y no hay segundo factor: un ataque repartido entre muchas cuentas no se frena.

**Limitaciones de esta verificación:** la base local no tiene zonas, así que no se pudo comprobar con datos que el WhatsApp de una zona no autorizada no salga por la API pública (la regla de campo existe y es revisable en `zonas-comerciales.ts`); no se probaron las acciones de servidor de los formularios públicos (ya validan con Zod); no es una auditoría de penetración ni un dictamen de cumplimiento. Los scripts de prueba viven fuera del repositorio (D13).

### 7.9 Cabeceras de seguridad: comprobación de que no rompen nada (2026-12-20)

- **Panel y sitio con las cabeceras activas** (build de producción): dashboard por rol, panel lateral de pedidos con guardado y restauración, guardado de un producto desde el formulario (borrador de prueba creado y borrado), cierre de sesión y permisos por HTTP 8/8, y recorrido de 11 páginas públicas: sin imágenes rotas ni errores atribuibles a las cabeceras. La sección de video de la portada solo se dibuja si hay un video configurado en «Textos del sitio» y la base local no lo tiene: **no se pudo probar con datos**; por análisis no se ve afectada (`strict-origin-when-cross-origin` es el valor que YouTube recomienda para sus incrustaciones y las funciones desactivadas no las usa).
- **Suite E2E completa** (`npm run test:e2e`, desarrollo): 50 correctas y 1 falla (`productos.spec` «la URL conserva el estado…»). En producción, corrida completa: 48 correctas y 3 fallas de `productos.spec`, distintas cada vez.
- **Esas fallas NO son de las cabeceras (A/B).** Mismo build, `productos.spec` ×5 en serie: **con cabeceras 10 fallos de 80 (12,5 %); sin cabeceras 9 de 80 (11,3 %)**. Misma tasa. Las pruebas leen el catálogo justo después de `page.goto` sin esperar a que termine de hidratar (el catálogo se pinta en el cliente, plan 05), por eso fallan de forma intermitente y en pruebas distintas cada vez (p. ej. «la primera tarjeta es nula», «el grupo Categoría no tiene opciones activas», contador que aún dice «6 productos»). El plan 05 ya anotaba esta inestabilidad en desarrollo; en producción se observó ahora un ~12 % por prueba en esta máquina cargada. No se modificó ninguna prueba ni aserción (regla del proyecto). **Decisión D15:** arreglar las esperas de hidratación de `productos.spec` como tarea aparte.
- **Datos de prueba:** las pruebas de envío por WhatsApp crearon 6 pedidos («Cuajado», sin nombre; ids 26 a 31); se borraron y la base volvió a 17 pedidos, 6 productos, ninguna cuenta bloqueada.
- **Incidencia puntual:** un build mostró «Error occurred prerendering page /cultivos/sandia»; el siguiente, idéntico, terminó bien. Ocurrió con la base muy cargada (pruebas, servidor de desarrollo y build a la vez). Si reaparece en un despliegue, revisar el límite de conexiones del pool (`pool.max`, plan 05).

### 7.10 Listados del resto de módulos con el estilo de Productos y Pedidos (2026-12-20)

Pedido del usuario: «aplicar el estilo de listado al resto de módulos». Se aplicó a **Cultivos, Categorías, Plagas, Noticias, Zonas comerciales, Consultas, Medios** y, en lo mínimo, **Usuarios** (columna de rol). Sin cambios de esquema: `npm run migrate:create -- --skip-empty` no generó archivo y `src/migrations` quedó limpio.

- **Piezas compartidas** (en vez de copiar el código de Productos siete veces): constructores en `src/lib/panel/columnas-listado.ts` (`columnaEstado`, `columnaAcciones`, `celdaTitulo`, `celdaInsignia`, `celdaFecha`, `celdaTextoCorto`, `filtrosSimples`), lógica pura en `src/lib/panel/listados.ts` (con 6 pruebas) y componentes `celda-*.tsx` + `filtros-simples-cliente.tsx`. Los íconos del menú pasaron a variables en `panel-iconos.css` y el título de cada listado los reutiliza en `panel-listados.css` (sustituye la regla que solo tenía Productos).
- **Qué ve cada módulo:** título con miniatura y línea de apoyo (Cultivos: resumen; Categorías: descripción; Zonas: cobertura), insignia de estado (publicado/borrador/con cambios), acciones con nombre accesible («Ver … en el sitio» solo si está publicado y tiene dirección pública; «Editar …»), filtros en línea con contador («47 cultivos encontrados») y «Limpiar filtros». Específicos: Medios con vista previa, tipo, tamaño y filtro «Tipo de archivo»; Noticias y Consultas con filtro por fechas en días de Lima; Zonas con asesor e insignia «Número publicado / Sin publicar» (**no se consulta el número de WhatsApp**); Consultas con teléfono bajo el nombre, mensaje cortado con puntos suspensivos y botón «Ver detalle».
- **Permisos:** quien no puede editar (Ventas en Zonas, que solo las lee) ve «Ver detalle» en vez del lápiz. La celda toma el usuario con `payload.auth` envuelto en `cache` de React (una consulta por petición, no por fila; `src/lib/panel/usuario-actual.ts`). Ventas no abre ningún otro de estos listados.
- **Verificación** (build de producción, puerto 3100, cuentas de prueba locales; ver `.tmp/capturas/panel-f8/despues-*.png`): columnas y filas correctas en los 7 listados a 1440 px sin desborde; filtros comprobados con navegador real (Noticias por borrador y por fecha, Medios por tipo, Consultas por fecha, búsqueda en Cultivos, «Limpiar filtros»); 0 errores de consola; contraste AA correcto en las vistas nuevas; a 390 px sin desborde horizontal. Lint 0 errores, typecheck limpio, 261/261 pruebas, build correcto.
- **Hallazgos:** (1) en celular los enlaces de título con nombre corto medían 33 px de ancho: se añadió `min-inline-size` de 44 px a los enlaces de tabla. (2) Las casillas de selección de fila miden 20×20 (control nativo de Payload, igual en Productos): cumplen la excepción de espaciado de WCAG 2.5.8 porque cada fila mide más de 44 px; queda anotado, no se cambió. (3) «Número autorizado para publicar» es un encabezado largo en Zonas; se deja el nombre real del campo.
- **Datos de prueba:** para ver Noticias, Zonas y Consultas (vacías en local) se crearon 2 + 2 + 2 registros marcados «[PRUEBA]» en la base local y se borraron al terminar. Los textos de ejemplo no son datos de Grovelab.
- **Pendiente de estos módulos:** ~~textos propios de «sin resultados» (F5-T04)~~ (hecho, §7.12), formularios de edición de Consultas, Zonas y Noticias, y Textos del sitio (F7-T02, resto).

### 7.11 Bloque 5: miniaturas de Medios, `imageSizes` (2026-12-20)

Decisiones del usuario ese día: **D12 = no** (los botones Guardar/Publicar se quedan en la barra nativa) y **bloque 5 autorizado**, delegando en la recomendación del arquitecto.

- **Cambio de configuración** (`src/collections/medios.ts`): `imageSizes` con una sola medida, `miniatura` (200×200 px, recorte al centro, WebP calidad 80), y `adminThumbnail: "miniatura"` para los selectores del panel. Es la medida mínima: la celda del listado pinta 64 px (128 px para pantallas densas).
- **`sharp` como dependencia directa** (`package.json`, versión exacta `0.35.5`, la que el lockfile ya resolvía como opcional de Next: **no entra ningún paquete nuevo**; solo se quitaron marcas `optional` en el lockfile) y pasada a `buildConfig` en `src/payload.config.ts`. Hallazgo: sin esto Payload avisaba «Image resizing is enabled… but sharp not installed» y **no generaba ninguna miniatura**. Alternativa descartada: seguir con `next/image` sobre la original (como en Productos), que descarta `imageSizes` pero deja siempre la foto completa (hasta 10 MB) como origen.
- **Migración** `src/migrations/20261220_213912_miniaturas_medios.ts`: solo aditiva (6 columnas `sizes_miniatura_*` nulas y 1 índice sobre el nombre de archivo en `medios`); `down` las deshace. No toca datos. Imports separados según `AGENTS.md`. Se mostró al usuario antes de aplicarla y se aplicó **solo en la base local** (comprobado que `DATABASE_URL` es `localhost`): `migrate:status` pasó a «Sí», lote 2.
- **Celda del listado** (`src/components/panel/celda-miniatura-medio.tsx`): usa `sizes.miniatura.url` y, si no existe, la URL original. **Los medios ya subidos no tienen miniatura** (Payload solo la genera al subir): siguen con la original hasta que se vuelvan a subir; no se hizo ningún script de regeneración.
- **Verificación:** (1) subida real por la Local API de una imagen sintética de 800×500 (7 169 bytes): la miniatura salió de **200×200, `image/webp`, 158 bytes**, con URL, y se releyó desde la base; (2) en el navegador (build de producción en el puerto 3100, cuenta de editor de prueba local) el listado de Medios muestra la miniatura nueva (`…-200x200.webp`, 64 px, cargada) y las demás filas siguen con la original; 0 errores de consola; (3) `migrate:create --skip-empty` no generó archivo (sin desvío de esquema); lint 0 errores, typecheck limpio, 261/261 pruebas, build correcto. El registro de prueba se borró (0 restantes con «[PRUEBA]»; sus archivos también). **No verificado:** los selectores de medios de otras colecciones (cajón «Elegir imagen»), que dependen de `adminThumbnail`; y la subida con Vercel Blob real (sin token en local: el plugin está desactivado y se usó disco).
- **Neon, rama `dev` (2026-12-20): APLICADA y verificada.** Proyecto Neon `grovelab-dev` (São Paulo) con 2 ramas: `production` (por defecto, endpoint `ep-little-cloud-b67footz`, cómputo **suspendido desde hace 2 meses**, 31,69 MB) y `dev` (endpoint `ep-autumn-shape-b6b235ko`, hija de `production`). Con el navegador se comprobó en la consola de Neon que el `.env.local.neon` del repositorio apunta a **`dev`**. Se aplicó con `node --env-file=.env.local.neon … migrate` por el **pooler** (funcionó, no hizo falta la cadena directa): `migrate:status` muestra el lote 14 «Sí»; existen las 6 columnas `sizes_miniatura_*` y el índice; los conteos de filas no cambiaron (6 productos, 9 medios, 2 usuarios, 3 pedidos, 47 cultivos). Solo lectura en la consola: no se editó ningún cómputo ni rama.
- **Rama `production` de Neon: NO tocada.** Pendiente: respaldo (rama de Neon o restauración a un punto) y confirmación explícita del usuario al desplegar. Observación: su cómputo lleva 2 meses suspendido, así que **no está claro qué base usa hoy el sitio publicado en Vercel**; confirmar en Vercel (`DATABASE_URL` del entorno Production) antes de migrar. Orden obligatorio: migrar la base primero y desplegar el código después (el código nuevo pide columnas que el viejo ignora).
- **Brecha de proceso:** el plan 01 dice que `payload migrate` corre en Vercel antes de servir, pero `package.json` tiene `"build": "next build"`; salvo que esté en el panel de Vercel, la migración es un paso manual por despliegue. Decisión pendiente (no se cambió nada).
- Con Blob, cada subida nueva genera un archivo extra de unos pocos KB.

### 7.12 F5-T04: listados sin filas con texto propio (2026-12-20)

Payload solo permite cambiar el mensaje vacío con una traducción **global** (la misma frase para todos los módulos), no por colección. Por eso se hizo un componente propio.

- **Cómo funciona:** `EstadoVacioListado` (`src/components/panel/estado-vacio-listado.tsx`, cliente) va en `admin.components.beforeListTable` de cada colección, registrado con `estadoVacio({ plural, tituloVacio, ayudaVacia, textoCrear? })` (`lib/panel/columnas-listado.ts`). Lee `useListQuery()` y solo se pinta cuando la consulta ya cargó y no hay filas. Un CSS (`panel-listados.css`, selector `:has([data-estado-vacio])`) oculta el bloque nativo de Payload solo en esa lista; sin `:has()` (navegadores muy viejos) se ven ambos mensajes. Estilo: CSS Module `estado-vacio-listado.module.css`, solo tokens.
- **Dos situaciones distintas** (lógica pura en `lib/panel/listados.ts`: `hayFiltrosActivos`, `textosEstadoVacio`, 3 pruebas nuevas): **(a) aún no hay nada**: título y ayuda de cada módulo («Aún no hay noticias»…) y, si el usuario puede crear, el botón «Crear …» con el enlace nativo de creación y los permisos que Payload ya calcula; **(b) nada coincide con la búsqueda o los filtros**: «No encontramos cultivos que coincidan con tu búsqueda» / «…con esos filtros» / «…con esa búsqueda y esos filtros», sin botón de crear y con «Limpiar búsqueda», «Limpiar filtros» o «Limpiar búsqueda y filtros» (una sola llamada a `refineListData`, así no se pisan).
- **Módulos cubiertos (9):** Productos, Categorías, Cultivos, Plagas, Noticias, Zonas comerciales, Consultas, Pedidos y Medios. **Pedidos y Consultas no ofrecen «Crear»** (su API de creación está cerrada; llegan solo del sitio). **Usuarios queda con el mensaje nativo** (nunca está vacío). Los textos describen el propósito del módulo con lo que ya decían sus descripciones; no hay cifras ni datos regulatorios.
- **Esquema:** `migrate:create --skip-empty` no generó archivo (29 antes y después). Se regeneró el mapa de importaciones de Payload.
- **Verificación** (build de producción, puerto 3100, cuentas de prueba locales, navegador real): **20 de 21 comprobaciones automáticas correctas y la que falló se explica abajo**. Editor: Noticias, Consultas y Zonas (vacías en local) muestran su texto, ocultan el nativo, y el botón «Crear» solo aparece donde corresponde (Noticias y Zonas sí, Consultas no) y enlaza a `/create`. Ventas: Zonas con mensaje propio y **sin** botón Crear (solo lee); Pedidos con 17 filas muestra «No encontramos pedidos que coincidan con tu búsqueda». Cultivos: búsqueda sin coincidencias, búsqueda + filtro de estado, «Limpiar búsqueda» y «Limpiar búsqueda y filtros» devuelven las 10 filas, y el mensaje desaparece con filas. Contraste: título 13,86 y descripción 20,48 (mínimo 4,5). A 360 px sin desborde. 0 errores de consola.
- **La comprobación que «falló»:** el botón «Crear» midió 30 px a 360 px con ratón. No es un defecto: la regla del panel (`panel.css`, `@media (pointer: coarse)`) da los 44 px solo con puntero táctil. Repetido en un contexto móvil táctil (Pixel 7, 360 px) midió **97 × 44 px**, sin desborde.
- **Lint 0 errores, typecheck limpio, 264/264 pruebas (261 + 3), build correcto.** Datos de prueba: ninguno creado (solo se restableció la cuenta local de Ventas; sus credenciales están fuera del repositorio).
- **Observación (no se cambió):** con la lista realmente vacía, el recuadro de filtros de arriba sigue diciendo «Sin resultados» (es el contador nativo de los filtros en línea, que también sirve de aviso para lectores de pantalla). No contradice el mensaje propio, pero repite la idea.
- **No verificado:** lector de pantalla real (F4-T03 sigue abierta) y el estado vacío de Productos, Categorías, Plagas, Cultivos y Medios en su estado «aún no hay nada» (en local tienen datos; comparten el mismo componente y solo cambian los textos).

### 7.13 F6-T03: formularios de Cultivos, Categorías, Plagas y Medios (2026-12-20)

**Decisión UX.** *Tarea:* editar el catálogo sin errores. *Contexto:* escritorio y celular, personal interno. *Patrón:* el de Productos (§7.3) donde aporta: encabezado por sección, pares de campos en dos columnas y tarjeta lateral «Publicación» con miniatura donde hay imagen. **Sin pestañas**: estos formularios tienen de 1 a 5 campos y las pestañas agregarían clics sin ordenar nada. *Texto clave:* ayudas que dicen para qué sirve cada sección. *Estados:* obligatorios y errores nativos de Payload. *Efectos:* ninguno nuevo.

- **Cultivos:** «Información general» (Nombre | Slug, Resumen), «Imagen»; barra lateral «Publicación» con miniatura de la imagen y «Destacado en inicio». **Categorías:** igual, con «Orden» en la barra lateral. **Plagas** (solo nombre y slug): un encabezado y las dos columnas; sin barra lateral (no habría nada que poner). **Medios:** un encabezado «Descripción del archivo» sobre el texto alternativo; el archivo y su vista previa siguen siendo los nativos de Payload.
- **Piezas compartidas:** `campoMiniatura` (`lib/panel/campo-miniatura.ts`) + `MiniaturaDocumento` (`components/panel/miniatura-documento.tsx`) **reemplazan** al componente exclusivo `MiniaturaProducto` (borrado; Productos usa el genérico con los mismos textos). `campoSlug(descripcion?, ancho?)` admite una columna de `row`. Lógica `idImagenPrincipal` con 2 pruebas. CSS en `panel-edicion.css`: título con ícono (variables del menú) y sin la descripción del listado, igual que Productos.
- **Esquema:** `migrate:create --skip-empty` no generó archivo (29 antes y después): solo `row`, campos `ui` y posiciones en pantalla.
- **Hallazgo y corrección:** el menú «Columnas» ofrecía como columnas los campos de pantalla («Encabezado General», «Encabezado Imagen», «Encabezado Publicacion», «Miniatura»). Ya pasaba en Productos. Se corrigió con `disableListColumn` y `disableBulkEdit` en `campoEncabezado` y `campoMiniatura` (arregla también Productos). Mi primera comprobación de esto era **vacía** (el selector de la prueba no encontraba el menú): se detectó al revisar la captura y se rehízo con el menú real.
- **Verificación** (build de producción, puerto 3100, navegador real, cuenta de editor local): 41 de 42 comprobaciones automáticas correctas; la «falla» es un falso positivo de la propia prueba, explicado abajo. Los 4 formularios muestran sus encabezados; Nombre y Slug van en dos columnas a 1440 px y apilados a 360 px; la barra lateral lleva «Destacado en inicio» (Cultivos) y «Orden» (Categorías); la miniatura carga en Cultivos y Productos (regresión) y Categorías muestra el aviso «Aún no hay imagen» (ninguna categoría tiene imagen en local); título con ícono y sin descripción del listado; 5 pestañas de Productos intactas; sin desborde horizontal a 360 px en los 4. **Guardado de punta a punta** (borradores `[PRUEBA]`, borrados al terminar): Cultivos guarda nombre, slug automático, estado borrador y «Destacado» desde la barra lateral; Categorías guarda slug y «Orden» (7); Plagas guarda nombre y slug. **Error:** publicar sin nombre se bloquea y avisa «Los siguientes campos son inválidos (2): Nombre Slug» sin salir de la pantalla; 0 respuestas ≥ 400 al abrir los 4 formularios (el único 400 es esa publicación inválida a propósito).
- **Hallazgo de Payload (no se cambió):** **«Guardar borrador» acepta un registro sin nombre** (los borradores no validan campos obligatorios). Mi prueba lo dejó crear un cultivo vacío (n.º 49) que **no estaba en mi limpieza**; se detectó en la captura, se borró y el total volvió a 47 (categorías 5; plagas 4). Si se quiere impedir, `versions.drafts.validate: true` en las colecciones con borradores; cambia el comportamiento de todo el catálogo, así que queda como **decisión pendiente (D16)**.
- **Falso positivo de la prueba:** en Medios, mi regex «miniatura» marcó como «campos de pantalla» las 6 opciones «Tamaños > miniatura > …» del menú de columnas. Son campos reales que Payload genera por `imageSizes` (bloque 5), no los míos. Ofrecerlas como columnas es ruido para quien edita; Payload no deja ocultarlas por configuración sencilla y no se tocó.
- **Lint 0 errores, typecheck limpio, 266/266 pruebas, build correcto.** Cuenta local de editor/ventas sin cambios (credenciales fuera del repositorio).
- **No verificado:** Medios con un PDF (la vista previa del archivo es nativa; en la captura la imagen aún cargaba), guardar un cambio de texto alternativo desde el formulario nuevo de Medios, y lector de pantalla real.

### 7.14 D16: un borrador necesita al menos su nombre o título (2026-12-20)

El usuario pidió validar el hallazgo de §7.13 («Guardar borrador» creaba registros sin nombre).

- **Qué se decidió y por qué:** **no** se activó `versions.drafts.validate: true`. Revisados los campos obligatorios: Cultivos, Categorías y Plagas solo exigen el nombre, pero **Productos** exige también campos de filas anidadas (etiqueta de presentación, elemento y valor de composición, cultivo y dosis) y **Noticias** exige fecha y cuerpo. Con la validación completa no se podría guardar un borrador a medias, que es justo para lo que sirve un borrador. Se exige solo la identidad; **publicar sigue validando todo** con la regla nativa.
- **Cómo:** `src/lib/exigir-identidad-borrador.ts` (`borradorSinIdentidad`, lógica pura con 8 pruebas, y el hook `exigirIdentidadEnBorrador(campo, etiqueta)`) en `hooks.beforeValidate` de las 6 colecciones con borradores: Productos, Categorías, Cultivos, Plagas y Zonas comerciales (campo `nombre`) y Noticias (`titulo`). Lanza `ValidationError` con la traducción de `req.t` y la etiqueta del campo, así el aviso sale igual que el nativo («El siguiente campo es inválido: Nombre»). La primera versión salía en **inglés** («The following field is invalid: nombre»): se vio al revisar la captura y se corrigió.
- **Alcance:** solo código; sin cambios de esquema (`migrate:create --skip-empty` sin archivo) ni de datos. **No se tocó ninguna base remota.** Un borrador que ya exista sin nombre (no hay en local) tendrá que ponérselo para volver a guardarse.
- **Verificación** (build de producción, navegador real y API, cuenta de editor local; 25/25): borrador sin nombre/título → 400 en las 6 colecciones; con el campo en blanco (solo espacios) → 400; en la interfaz, «Guardar borrador» vacío no sale de «crear», avisa «El siguiente campo es inválido: Nombre» y no crea nada (47 cultivos antes y después); con nombre se guarda y luego vaciarlo se rechaza conservando el anterior; publicar con nombre funciona, publicar sin nombre sigue bloqueado (nativo) y **un publicado puede volver a borrador** sin tocar el nombre (despublicar); una noticia en borrador **sin fecha ni cuerpo pero con título** se guarda. Totales finales iguales a los iniciales en las 6 colecciones. Lint 0 errores, typecheck limpio, **274/274 pruebas**, build correcto.
- **No verificado:** creación de borradores por la Local API sin `_status` en los datos (no se usa en el proyecto); en ese caso el hook no los trata como borradores.

### 7.15 F7-T02: formularios de Noticias, Zonas comerciales, Consultas y Textos del sitio (2026-12-20)

**Decisión UX.** *Tarea:* editar contenido y datos comerciales sin errores. *Contexto:* escritorio y celular, personal interno. *Patrón:* el de Productos (§7.3) donde aporta. **Noticias, Zonas y Consultas, sin pestañas** (de 5 a 9 campos); **Textos del sitio, con 6 pestañas** (9 campos en 6 temas, es largo). *Texto clave:* cada sección dice para qué sirve. *Estados:* obligatorios y errores nativos. *Efectos:* ninguno nuevo. *Privacidad:* Consultas lleva el aviso «Son datos personales: solo el administrador y el editor pueden verlos» (coincide con el acceso real: Ventas no los lee).

- **Noticias:** «Información general» (Título | Slug), «Contenido» (Resumen, Cuerpo) y tarjeta lateral «Publicación» con la **fecha de publicación**, que ahora se muestra **con año** (`dd/MM/yyyy`; antes «dic 01» no decía de qué año). **Zonas:** «Información general» (Nombre | Slug, Cobertura), «Asesor comercial» (Nombre | Cargo), «Contacto» (WhatsApp) y tarjeta lateral «Publicación» con «Número autorizado para publicar» y «Orden». **Consultas:** «Datos de contacto» (Nombre | Teléfono) y «Consulta» (Mensaje; Producto | aceptación de la política). **Textos del sitio:** pestañas Portada, Contacto, Nosotros, Servicios, Certificaciones y testimonio, Privacidad; el título de los grupos «Contacto» y «Nosotros» se oculta porque repetiría el de la pestaña (`label: false`, solo pantalla). Título con ícono y sin la descripción del listado en los cuatro; la descripción larga del global (la lista de verificación) ya no se ve bajo el título, sigue en la configuración.
- **Estructura de datos idéntica:** se comparó una «foto» de campos, tipos, obligatorios, únicos, valores por defecto y límites antes y después (solo cambió el orden de `fecha` en la lista) y `migrate:create --skip-empty` no generó archivo (29 antes y después).
- **Verificación** (build de producción, navegador real, cuentas locales de editor y ventas; **56 de 58 comprobaciones correctas** tras recuperar la base, y 55 de 57 en la corrida anterior): los 4 formularios muestran sus encabezados y columnas, apilados a 360 px y sin desborde; Noticias guarda un borrador con solo título, slug y cuerpo (sin fecha: borrador a medias permitido) y la fecha de la barra lateral se guarda y se ve; Zonas guarda nombre, slug y asesor y **«Número autorizado» arranca sin marcar y sigue así**; Consultas muestra los datos del registro, con la aceptación de la política marcada; Textos del sitio: 6 pestañas, cada una con sus campos, **guardar desde «Portada» cambia el dato y, al restaurar, todos los datos del global quedaron idénticos a los de antes**; **Ventas** abre Zonas en solo lectura (campos no editables y sin botones de guardar o publicar) y **no recibe datos de Consultas** (API 403, la pantalla no los muestra). Los registros de prueba de Noticias y Zonas se borraron.
- **Las 2 «fallas» eran de la prueba:** (1) «producto y aceptación en dos columnas» comparaba la altura de una casilla sin etiqueta con la de un campo de texto; la captura confirma el diseño correcto. (2) La lectura de la fecha buscaba el mes en español en un valor interno en inglés; la captura mostraba «dic 01» (sin año), lo que llevó al ajuste de formato.
- **Ajustes de presentación posteriores (fecha con año y dos textos de ayuda que repetían al campo):** con el build completo (122 s) se repitió la verificación de escritorio y **pasaron las 25 comprobaciones**, incluida la fecha guardada que se ve como `01/12/2026`, Ventas en solo lectura en Zonas y sin acceso a Consultas, y el global restaurado idéntico. La prueba se cortó **antes de repetir la parte de celular (360 px)** porque Postgres cayó otra vez. Esa parte pasó completa (sin desborde y campos apilados en los 4 formularios) en las dos corridas anteriores, y los ajustes solo cambian un formato de fecha y dos textos, pero **no está repetida con la versión final**.
- **Cierre (2026-12-27):** tras reiniciar Docker, la base se mantuvo estable (sin recuperaciones) durante toda la corrida final. Se borraron los registros «[PRUEBA]» que habían quedado (1 noticia, 2 zonas, 1 consulta; `getPayload` + `payload.delete` con `where: { nombre | titulo: { like: "[PRUEBA]" } }` y `draft: true`, que también limpia sus versiones) y se comprobó el estado final: 47 cultivos, 5 categorías, 4 plagas, 0 noticias, 0 zonas, 0 consultas. **Corrida final con la versión definitiva: 57/57**, y 0 B nuevos en el registro del servidor (D17). Los 2 mensajes de consola de la sesión de Ventas se atribuyeron: 403 = la API niega leer Consultas; 404 = Payload la lleva a «No encontrado» al abrir una consulta, sin mostrar datos.
- **Incidente del entorno (no del código; resuelto al reiniciar Docker Desktop el 2026-12-27):** el contenedor `grovelab-postgres` se cortó **sin cierre limpio al menos seis veces** durante la sesión («database system was not properly shut down; automatic recovery in progress», con `fsync` del directorio de datos tardando ~80 s) y la máquina se puso muy lenta (pruebas de 25 s a 153 s; un build de 1 min a 13 min). Causa **no determinada** (no se pudo medir la memoria con fiabilidad). Los datos quedaron íntegros (47 cultivos, 53 medios, 17 pedidos, 3 usuarios). Efecto en las pruebas: un inicio de sesión se quedó colgado y hubo que reiniciar el servidor de pruebas.
- **Hallazgo anterior a F7-T02 (no se cambió): errores de servidor en TODAS las páginas de edición.** Medido página por página con un servidor recién iniciado: cada vista de edición de Cultivos, Productos, Categorías, Plagas, Medios, Consultas, Noticias y Zonas deja entre ~440 y ~950 B de `TypeError: Cannot read properties of undefined (reading 'nombre' | '_displayStatus' | 'titulo' | 'asesorNombre' | 'mimeType'…)` en las celdas de listado (`CeldaEstado`, `CeldaTitulo`, `CeldaAsesorZona`, `CeldaFecha`, `CeldaMiniaturaMedio`…); los listados y Textos del sitio no dejan ninguno. Las pantallas se ven y funcionan; Payload ejecuta las celdas sin datos al calcular el estado de la tabla (`buildTableState`) en la vista de edición. Las celdas leen `rowData` sin protegerlo. Mi criterio de «0 errores» solo miraba la consola del navegador, no el registro del servidor. **Propuesta (D17):** tarea propia que proteja las ~16 celdas (`if (!rowData) return null`) y compruebe que el registro queda en 0 B.

### 7.16 D17: celdas de listado protegidas contra filas vacías (2026-12-20)

El usuario pidió continuar con D17 (§7.15).

- **Cambio:** las 16 celdas que leen `rowData` (`src/components/panel/celda-*.tsx`: acciones de colección, pedido y producto, asesor de zona, cliente de pedido, estado, fecha, miniatura de medio, número de pedido, producto, productos y unidades de pedido, tamaño y tipo de medio, texto corto y título) empiezan con `if (!rowData) return null;`, con un comentario que explica por qué. No cambian lo que se ve cuando hay datos. No se rastreó la causa exacta dentro de Payload (llama a las celdas sin datos al calcular el estado de la tabla, `buildTableState`, en las vistas de edición); la protección es correcta sin importar quién las llame, porque sin fila no hay nada que mostrar.
- **Medición antes y después**, con un servidor recién iniciado y las mismas 13 páginas: **antes**, 10 de ellas dejaban entre 438 y 951 B de `TypeError` en el registro del servidor (cultivos, productos, categorías, plagas, medios, consultas, noticias, zonas, y las pantallas de crear noticias y zonas); **después, 0 B en las 13** (7 vistas de edición de colecciones con datos, 2 de crear, el global y 2 listados vacíos).
- **Sin regresión visual:** en 7 listados con datos (Cultivos, Productos, Categorías, Plagas, Medios, Consultas y Pedidos con la cuenta de Ventas) las columnas esperadas están, la primera fila trae contenido en todas sus celdas de texto, las insignias de estado, la vista previa y el tamaño de Medios, la fecha de Consultas y las acciones se ven, y el servidor no registró ningún error (30 de 31; la «falla» es una expectativa mía equivocada: la última columna de Pedidos no se llama «Acciones», aunque su botón «Ver detalle» sí está).
- Lint 0 errores, typecheck limpio, **274/274 pruebas**, build correcto (2 min).
- **Lo que queda:** esta tarea evita los errores, pero no explica por qué Payload ejecuta celdas de listado en una vista de edición. Si más adelante se agrega una celda nueva, debe llevar la misma protección.

### 7.17 Bloque 7, F8: movimiento y accesibilidad (2026-12-27)

Primera etapa del bloque 7. Todo se midió con el build de producción (puerto 3100), navegador real, las cuentas locales de editor y ventas y `axe-core` 4.14 (ya instalado como dependencia indirecta, WCAG 2.0/2.1/2.2 A y AA; **no se agregó ninguna dependencia ni se descargó nada**).

**F8-T01: microinteracciones (VERIFICADO).**
- **Auditoría medida** de las transiciones y animaciones reales de 11 vistas (acceso, recuperar, inicio, listado, edición, textos con pestañas, «Columnas» abriéndose, cajón de relación, aviso de error, ratón sobre una tarjeta del dashboard, menú en celular), en modo normal y con `prefers-reduced-motion`.
- **Hallazgo 1:** con «movimiento reducido» **6 de 11 vistas seguían animándose** (enlaces de acceso, selectores desplegables, despliegue de «Columnas» y «Filtros»). La regla universal de `panel.css` perdía contra cualquier regla más específica que declarara su propia `transition`. Se reemplazó por el reset estándar con `!important`. **Ahora: 0 elementos en movimiento en las 11 vistas.**
- **Hallazgo 2:** duraciones fuera del rango de 150–250 ms: campos y casillas de Payload (el fondo tardaba **500 ms**), desplegables «Columnas/Filtros» (300 ms, los anima una librería con `transition` en línea) y avisos emergentes (400 ms), más las etiquetas, campos y flecha de la pantalla de acceso (300 ms). Todo se normalizó a `--token-movimiento-rapido` (150 ms); lo que solo se gana con `!important` va dentro de `prefers-reduced-motion: no-preference` para no poder anular el respaldo.
- **Se dejan como están y se documentan en el catálogo** (`docs/DISENO.md`, sección «Panel», agregado por D5): despliegue del menú (150 ms), barra de progreso (200 ms), indicador de carga de Payload (fundido de 500 ms y barras que se repiten, quedan quietos con movimiento reducido) y la aparición de la tarjeta de acceso (300 ms, una entrada y no una microinteracción). También se agregaron al catálogo los efectos de acceso que no figuraban.

**F8-T03: coherencia de acceso y recuperación (IMPLEMENTADO; falta la decisión D18).**
- Las tres pantallas (acceso, «Olvidé mi contraseña», «Restablecer contraseña») comparten estilo y logotipo. **Textos:** Payload usaba Título Capitalizado («Restablecer Contraseña», «Nueva Contraseña», «Confirmar Contraseña», «Correo Enviado») y el acceso usa mayúscula solo al inicio. Se normalizaron con `i18n.translations.es.authentication` en `payload.config.ts` (5 claves). **Foto del acceso:** era el LCP de escritorio con `loading="lazy"`; ahora `loading="eager"` y `fetchPriority="high"` (en Next 16 `priority` está en desuso, y `preload` descargaría la foto también en celular). **Medido:** en 390 px la foto oculta no se descarga (0 peticiones); en 1440 px pide 640 px de ancho y es el LCP (5,4 s en esta máquina lenta, sin valor absoluto). Pantallas sin desborde y con `lang="es"` en 1440 y 390 px.
- **Hallazgo importante, no resuelto (D18): «¿Olvidaste tu contraseña?» no envía ningún correo.** El proyecto no tiene adaptador de correo. Con la cuenta de prueba local se comprobó que la pantalla dice «Correo enviado… recibirás instrucciones», mientras el servidor registra «**Email attempted without being configured**». En producción, quien olvide su contraseña vería un éxito falso y el correo nunca saldría. Además el servidor avisó «Request origin … is not in the CORS/CSRF allowlist» (es D14c, ya abierta).

**F8-T02: teclado y accesibilidad en las 6 resoluciones de R-26 (hecho en lo automático y de teclado; lector de pantalla real pendiente, no cuenta como verificada).**
- **Corrida:** 11 pantallas × 6 resoluciones (1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 390×844) = 66 combinaciones, con `axe-core` y un recorrido de Tab (hasta 90 paradas por pantalla) que mide foco visible, foco tapado o fuera de pantalla, trampas y nombre de cada parada. 0 errores de ejecución.
- **Corregido desde el CSS y un proveedor del panel** (`panel.css`, `src/components/panel/etiquetas-seleccion.tsx`): (1) **menú en tableta y celular:** Payload deja el botón «Abrir Menú» visible con `tabindex="-1"` y manda el foco a un gemelo de 0×0 px; ahora el anillo se dibuja en el botón visible (regla `:has`); (2) **selectores** (relaciones y «Panel de control»): anillo de 2 px en la caja (Payload trae `outline: 0 !important`, se midió con CDP); en 24 paradas de selectores, 0 sin anillo; (3) **botones solo-ícono sin nombre** (paginación, «⋮», acciones de fila, asa de reordenar): nombre accesible con texto recortado a 1 px; **se probó antes `content: "" / "texto"` y NO da nombre** (comprobado con el árbol de accesibilidad de Chromium por CDP), por eso no se usa; (4) **casillas de selección de fila:** Payload las pinta con `aria-label=""` y `aria-labelledby` apuntando a sí mismas; un proveedor registrado una vez les da «Seleccionar «Arándano»» y «Seleccionar todas las filas» (verificado por CDP); (5) **tamaño mínimo de 24 px** en las flechas de ordenar y el asa de reordenar (WCAG 2.5.8); (6) `scroll-padding` para que la barra fija inferior de selección no tape la fila enfocada.
- **Resultado (confirmación a 1440 y 390 px):** **acceso, recuperar contraseña y listado de Pedidos con 0 reglas de axe y 0 problemas de teclado en las 6 resoluciones.** Antes: Pedidos tenía 1 a 9 problemas y 2 a 1 reglas, y el menú móvil, el foco tapado y las casillas sin nombre afectaban a casi todas las pantallas.
- **Lo que queda, y es de Payload 3.92 (no se puede configurar):** `label` y `aria-hidden-focus` en los selectores react-select (el campo de escritura y la flecha no traen etiqueta); `aria-command-name` en las filas de dosis; `label-content-name-mismatch` en la pestaña «Versiones»; `list` en las pestañas del documento (`ul` con `div` y `a`); y `button-name`, que **axe sigue marcando aunque el árbol de accesibilidad de Chromium ya muestra el nombre** (axe no cuenta el contenido generado por CSS). Se sugiere reportarlos a Payload o actualizar a una versión posterior.
- **Falsos positivos de mi prueba corregidos en el camino:** la pantalla de acceso «sin sesión» compartía contexto con la sesión del editor y repetía los datos de «inicio»; los campos de fecha necesitan tres Tab (día, mes y año) y se contaban como trampa de teclado; la lectura del anillo a mitad de una transición de 100 ms daba «1 px».
- **No se hizo:** lector de pantalla real (NVDA o VoiceOver; sigue abierto F4-T03), pruebas con zoom del 200 %, ni la revisión con la cuenta de administrador (no se usa desde aquí).
- **Esquema sin cambios** (`migrate:create --skip-empty`: 29 antes y después). Lint 0 errores, typecheck limpio, 274/274 pruebas, build correcto.

### 7.18 D18 (opción B) y F10: QA final (2026-12-27)

**D18, opción B aplicada** (a pedido del usuario): mientras no haya proveedor de correo, la recuperación de contraseña se cierra y se pide al administrador que restablezca la contraseña.
- **Un solo interruptor:** `RECUPERACION_POR_CORREO = false` en `src/lib/acceso/recuperacion.ts`. Con `true` reaparecen el enlace, la página y la API (opción A, cuando haya proveedor).
- **Qué cambia mientras vale `false`:** (1) el pie del acceso muestra «¿Olvidaste tu contraseña? Pide al administrador que la restablezca.» y `acceso.css` oculta el enlace nativo (solo cuando el aviso existe, con `:has`); (2) `next.config.ts` redirige `/admin/forgot` a `/admin/login` (`permanent: false`); (3) un `beforeOperation` en `users.ts` hace que la API de recuperar responda **403** con ese mismo mensaje, en lugar de fingir un envío. No se tocó la autenticación nativa ni «Mi cuenta» (quien tiene sesión sigue cambiando su contraseña ahí). El administrador la restablece desde Usuarios.
- **Verificado:** 3 pruebas E2E sin credenciales en `e2e/admin-acceso.spec.ts` (aviso visible y sin enlace de recuperar; `/admin/forgot` lleva al acceso; la API responde 403 con «Pide al administrador») y captura en 1440 y 390 px (aviso visible, sin desborde, con foto y logotipo). **Riesgo conocido de la opción B:** si la única persona administradora olvida su contraseña, no hay recuperación por correo (solo `npm run seed:admin` en local, o una restauración desde la base). Por eso la opción A sigue recomendada cuando haya un proveedor (SMTP o Resend: agrega una dependencia y secretos en Vercel).

**F10-T01 (VERIFICADO):** `npm run lint` 0 errores (129 avisos previos), `typecheck` limpio, `npm run test` **274/274 en 30 archivos**, `npm run build` correcto, `migrate:create --skip-empty` sin archivo (29 antes y después) y `migrate:status` sin pendientes en la base local.

**F10-T02 (VERIFICADO), `npm run test:e2e` completo:** build de producción en el puerto 3000 (con `WHATSAPP_NUMBER` ficticio de las pruebas, como hace `playwright.config.ts`), base local, 4,2 min: **53 pasaron, 1 omitida, 0 fallos** (54 pruebas: acceso, buscar, carrito, menú móvil, pedido, portada, productos y zonas).
- La omitida es `pedido.spec.ts` «con política publicada pide nombre, teléfono y aceptación»: solo corre si hay una política de privacidad publicada (hoy no la hay, por diseño). Es la ruta con datos personales, así que se ejecutó aparte de forma controlada: se publicó un texto temporal por la API del servidor, **pasó** y se restauró; **el global quedó idéntico al original** (comprobado campo por campo).
- **Efecto sobre los datos (D6c):** la suite creó pedidos de prueba en la base local (17 → 21: 3 de la suite y 1 de la prueba con política). Se borraron solo los de id mayor a 25 (el último que existía antes) con la Local API y se verificó **17 pedidos y 0 con «Prueba E2E»**.

**F10-T04 (VERIFICADO): re-medición completa de F0, mismo método** (build de producción, `next start -p 3100`, base local con los mismos datos, scripts de `.tmp/scripts-panel/`, 7 repeticiones, mediana).
- **Un primer intento (en la mañana del mismo día) se descartó:** la máquina estaba saturada (0,9 GB de RAM libre, un bucle de 3 millones de iteraciones tardaba 20,8 s, arranque en frío de 27 s) y los tiempos salían entre 5 y 25 veces los de F0; no se publicó nada. Después de liberar memoria se repitió. **Control de la repetición:** la pantalla de acceso medida con Node (la misma herramienta de F0) dio **32 ms dentro de la medición y 44 ms al final** (F0: 33 ms), así que la carga derivó ~10 ms y **la comparación vale con un margen de ±30 %**. (Un control hecho con PowerShell, mucho más lento que `fetch` de Node, dio 93 y 136 ms; no es comparable y se descartó.)
- **Servidor** (mediana en ms del documento HTML; §4.2):

| Vista | F0 | Ahora | Veces | HTML F0 → ahora (KB) |
|---|---|---|---|---|
| Pantalla de acceso | 33 | 32 | 1,0 | 49 → 49 |
| Dashboard (editor) | 65 | **145** | **2,2** | 118 → 140 |
| Listado Productos | 109 | 101 | 0,9 | 172 → 198 |
| Editar producto | 107 | 91 | 0,9 | 145 → 151 |
| Nuevo producto | 57 | 61 | 1,1 | 123 → 144 |
| Listado Cultivos | 72 | 101 | 1,4 | 151 → 203 |
| Listado Categorías | 90 | **147** | **1,6** | 136 → 170 |
| Listado Plagas | 75 | 74 | 1,0 | 127 → 155 |
| Listado Medios | 132 | 131 | 1,0 | 151 → 221 |
| Listado Consultas | 146 | 67 | 0,5 | 116 → 145 |
| Listado Noticias | 162 | 62 | 0,4 | 118 → 147 |
| Listado Zonas | 102 | 63 | 0,6 | 122 → 151 |
| Textos del sitio | 119 | 85 | 0,7 | 142 → 156 |
| Listado Pedidos (ventas) | 103 | 126 | 1,2 | 156 → 200 |
| Dashboard (ventas) | 86 | 55 | 0,6 | 108 → 145 |
| API de relación (selector) | 43 | 15 | 0,3 | 0,4 → 1,2 |
| Inicio de sesión (editor) | 246 | 263 | 1,1 | — |

- **Navegador** (1440 px, editor; §4.4): Dashboard 415 → 353 ms hasta `load`, 957 → 905 hasta red inactiva, 22 → 22 peticiones; Productos 812 → 287, 1.499 → 1.301, 23 → **36**; Editar producto 570 → 370, 2.036 → 1.434, 32 → 33; Cultivos 297 → 447, 906 → 1.110, 22 → **43**; Medios 401 → 415, 1.008 → 1.200, 22 → **42**; Pedidos (ventas) 174 → 211, 848 → 1.039, 22 → **35**. Navegación cliente: Productos → Cultivos 276–342 → **394–546** ms; Cultivos → Productos 252–442 → 232–377; Productos → Dashboard 208–402 → 219–404. **Consola: 0 errores y 0 avisos** en las 30 vistas (editor y ventas, 1440 y 390 px). **Desborde horizontal a 390 px: ninguno** (F0 tenía uno en «Mi cuenta»).
- **Guardado** (§4.7, mediana de 5 ciclos, API nativa): plaga crear 57 → 71, editar 65 → 54, publicar 72 → 75, borrar 106 → 84 ms; producto con 10 filas de dosis crear 124 → 201, editar 160 → 113, publicar 233 → 149, borrar 131 → 130 ms. Dentro del ruido (la primera corrida de cada serie incluye el arranque en frío). 0 documentos de prueba restantes.
- **Sentencias SQL por vista** (§4.3; registro temporal `log_min_duration_statement = 0`, **revertido y verificado en `-1`**, que era el valor original):

| Vista | F0 | Ahora | Tiempo en la base (F0 → ahora) |
|---|---|---|---|
| Dashboard (editor) | 4 | **9** | 0,8 → 0,8 ms |
| Listado Productos | 8 | 11 | 1,6 → 2,1 ms |
| Editar producto | 10 | 14 | 1,1 → 1,6 ms |
| Listado Cultivos | 8 | 12 | 0,6 → 1,2 ms |
| Listado Medios | 7 | 10 | 2,0 → 1,6 ms |
| Listado Consultas | 7 | 9 | 0,4 → 0,9 ms |
| Textos del sitio | 8 | **13** | 5,1 → 2,9 ms |
| Dashboard (ventas) | 4 | 6 | 0,3 → 0,5 ms |
| Listado Pedidos (ventas) | 7 | 8 | 0,8 → 0,8 ms |

- **De dónde salen las sentencias nuevas** (claves de preferencias y tablas leídas en una visita): **de nuestro diseño**, 3 conteos del dashboard (productos publicados y en borrador, y consultas; los widgets de F3) y 1 consulta a `medios` por listado con miniaturas (agrupada, no una por fila); **de Payload**, la preferencia `nav` se lee **dos veces** por visita y aparecen las de `dashboard-layout` y `collection-<slug>`. No hay ninguna consulta a dosis, composición ni presentaciones en el listado de Productos.
- **Metas de §5:**

| Meta | Resultado |
|---|---|
| Vistas ≤ 200 ms de mediana | **Cumplida** (máximo 147 ms) |
| Ninguna vista por encima de la línea base + 50 ms | **No cumplida en 2:** Dashboard (+80 ms) y Categorías (+57 ms). Las demás cumplen |
| Dashboard propio ≤ 4 sentencias nuevas (todas `count`) y ≤ 150 ms | **Cumplida con poco margen:** 3 conteos propios y 145 ms (más 2 lecturas de preferencias de Payload) |
| Listado de Productos sin dosis, composición ni presentaciones | **Cumplida** |
| 0 peticiones a terceros desde el panel | **Cumplida:** las 158 peticiones de 5 vistas fueron todas a `localhost` |
| TTFB en Vercel | **Sigue pendiente (D4)**; no se promete ningún tiempo en Vercel |

- **Paquete JavaScript del panel** (§4.4): 12 archivos y **2.208 KB sin comprimir** frente a 2.180 KB en F0 (+1,3 %). El peso comprimido **no se pudo medir esta vez** (la recarga usó la caché del navegador). CSS: 5 archivos.
- **Lectura honesta.** En local el panel responde al nivel de F0 o mejor en 13 de 16 vistas. Lo que sí cambió, y es un costo del rediseño: **el HTML crece entre un 3 y un 46 %** (Medios +46 %, Cultivos +34 %), el **dashboard cuesta ~80 ms más** y casi todas las vistas hacen **de 1 a 5 sentencias más**. En local el tiempo en la base sigue siendo ≤ 3 ms, pero la hipótesis C3 sigue en pie y **no está medida en Vercel**: con 84–120 ms por ida y vuelta, 2 a 5 sentencias secuenciales más podrían sumar **~0,2 a 0,6 s por vista** en producción. Los listados con miniatura hacen de 13 a 21 peticiones más (una `next/image` por fila). Propuesta (D19): medir primero en Vercel (D4) y, si se confirma, agrupar o cachear los conteos del dashboard. No se tocó nada.

**F10-T03 (VERIFICADO):** capturas «después» de 2 roles y 2 anchos (33 imágenes y las métricas en `.tmp/capturas/panel-f10/`) y 6 láminas «antes | después» (`comparacion-*.png`: dashboard, Productos, edición de producto, Pedidos de ventas, y Zonas y Textos del sitio a 390 px). Lo que se ve: el dashboard pasa de dos tarjetas genéricas («Ventas») a un panel de control con indicadores, accesos rápidos y consultas recientes; Pedidos pasa de la tabla de Payload a una lista con cliente, productos, estado con ícono y «Ver detalle», con filtros en línea. 0 errores de consola y sin desborde horizontal.

**F10-T05 (VERIFICADO como informe, §7.19):** `audit-website` es una skill de terceros. `CLAUDE.md` pide usarla solo si el usuario la invoca explícitamente, y solo en modo informe; el usuario la invocó y se ejecutó así.

### 7.19 F10-T05: auditoría con `audit-website` / squirrelscan, solo informe (2026-12-27)

**Solo informe, a pedido del usuario.** No se aplicó ningún arreglo ni se editó código a partir de los hallazgos (`CLAUDE.md`).

- **Instalación (autorizada por el usuario):** `squirrel` v0.0.199 desde `install.squirrelscan.com`. En vez de `iwr | iex`, se descargó el script a una carpeta propia, **se revisó** (1.160 líneas: solo habla con `install.squirrelscan.com`, `github.com/squirrelscan/squirrelscan` y `api.github.com`; no toca el registro, tareas programadas, política de ejecución ni el perfil de PowerShell) y se ejecutó **esa copia** (SHA-256 del script `671a06ce…`). El instalador verificó el SHA-256 del binario (`3a238145…`, el mismo que publica la página oficial) y la firma de la clave de release. Se instaló en `%LOCALAPPDATA%\squirrel` (131 MB); **no se modificó el PATH** (`SQUIRREL_NO_MODIFY_PATH=1`) y las corridas fueron con la telemetría desactivada por variables de entorno (`NO_TELEMETRY`, `DO_NOT_TRACK`) en esta sesión. Para desinstalar: `squirrel self uninstall --purge`. Quien lo use después sin esas variables tiene telemetría activa por defecto (`squirrel self settings set telemetry false` la apaga).
- **Qué se auditó:** la **web nueva en local** (build de producción en `http://localhost:3000`), nivel `surface`, 100 páginas (tope), 86 s, sin sesión (sin créditos) y **sin publicar** (host local). **No se auditó el panel** (pide sesión) ni el dominio real. Informe completo guardado en `.tmp/auditoria/squirrel-2026-12-27-web-local.txt`.
- **Resultado: 61/100 (D).** SEO 73, Rendimiento 57, Seguridad 97, Agentes 50; por categoría: Accesibilidad 99, Enlaces 97, Móvil 100, Fiabilidad 100, SEO de página 47, Contenido 67, Imágenes 59. 12.766 comprobaciones pasadas, 914 avisos y 58 fallos. La nota baja 34 % por «densidad de problemas» y por problemas de robots.txt y sitemap. 16 reglas de transporte (HTTPS, HSTS, compresión, caché, HTTP/2, DNS) **no aplican a un host local** y no puntúan: se miden al publicar. 9 comprobaciones no se hicieron (el rastreo se cortó en 100 páginas y las sondas de seguridad agresivas no se activan sin permiso).
- **Dos hallazgos comprobados a mano** (no solo por la herramienta):
  1. **El sitemap deja fuera las fichas.** `sitemap.xml` lista solo 7 páginas (inicio, Productos, Nosotros, Servicios, Noticias, Contacto, Cultivos). Faltan las **6 fichas de producto y las 47 de cultivos** (53 % de las páginas indexables); `sitemap.ts` solo agrega rutas fijas y noticias. Es el contenido central del catálogo.
  2. **`/robots.txt` responde 404** aunque `src/app/(frontend)/robots.ts` existe (está junto a `sitemap.ts`). El build compilado **no genera esa ruta** (el manifiesto de rutas tiene `sitemap.xml` e ícono, no `robots.txt`). **Causa inferida después, al leer el código (plan 08):** Next solo reconoce `robots` en la raíz de `app/`, no dentro del grupo `(frontend)`; se confirma al recompilar. Sin `robots.txt` el sitio no declara `/admin/` ni `/api/` como no rastreables.
- **Resto de hallazgos, por prioridad** (informe, sin arreglar):
  - **Alta:** meta descripción ausente o corta (20–91 caracteres, mínimo 120) en Inicio, Contacto, Cultivos y Nosotros; **sin `canonical` en ninguna página**; `/productos?categoria=…` genera **40 URLs con el mismo título, descripción y contenido** (duplicados); títulos cortos (14–23 caracteres, mínimo 30) en 98 páginas; sin `og:image` ni `og:description` (los enlaces compartidos salen sin imagen); **imágenes por encima del pliegue con carga diferida** (7 imágenes en 54 páginas, p. ej. la foto del producto en las fichas de cultivo: es la misma lección del LCP del acceso); `<dialog>` de `/cultivos` con `aria-labelledby` a un id que no existe en el HTML (error de accesibilidad).
  - **Media:** 12 imágenes de más de 200 KB (hasta 536 KB, PNG de producto servidas a 1.920 px); página más pesada `/productos/pk-65` con 1.925 KB; 53 imágenes de `next/image` sin `width` ni `height`; 4 hojas de estilo que bloquean el render; la página 404 no enlaza de vuelta al sitio; contenido escaso (95 de 100 páginas bajo 300 palabras; las fichas de cultivo que el informe lista tienen ~54); la política de privacidad solo se enlaza desde el 7 % de las páginas (depende de que Grovelab apruebe su texto); tablas de dosis con `<th>` sin celdas de datos asociadas; el texto «fuente» repetido apunta a 5 a 13 destinos distintos en `/cultivos`.
  - **Baja o informativa:** sin `Content-Security-Policy` (ya es D14b) ni `security.txt`; sin `llms.txt` ni respuesta Markdown; solo ~3 % del HTML es texto visible (markup de Next).
  - **TTFB lento (606–1.342 ms) en 38 páginas: no se toma como dato.** La rastreó la propia máquina de desarrollo con otras cargas y el panel medido el mismo día respondió en 32–150 ms; hay que repetirlo publicado.
- **Alcance:** estos hallazgos son del **sitio público**, no del panel (plan 07). Se abrió el plan aparte **`docs/planes/08-seo-y-rendimiento-sitio-publico.md`** (7 fases, de prioridad alta a baja), que corrige además algunas lecturas del informe (los anchos 1.920 y 3.840 px son en parte un artefacto de la herramienta). Para ver el detalle: `squirrel report --list` y `squirrel report <id> --format llm`.

### 7.20 F11: cierre técnico (2026-12-27)

**Sin commit, push ni merge** (regla del pedido). Lo que se hizo y lo que se propone:

- **F11-T03, usuarios de prueba:** la base local tenía 3 usuarios (el administrador y las 2 cuentas `*.invalid`). Se borraron las 2 cuentas de prueba con la Local API (`overrideAccess`, filtrando por los dos correos exactos) y se verificó en la base: queda solo el administrador. Se borraron las 2 copias de `cred.json` de la carpeta temporal. El script heredado `src/seed/tmp-usuarios-prueba.ts` **no borró nada** al ejecutarlo con su acción `borrar` (no imprimía ni fallaba; la causa no se investigó) y por eso se usó un script mínimo con los correos fijos, ya eliminado. **Los cambios de Neon no se tocaron.**
- **F11-T02, revisión del diff:** 42 archivos modificados (+2.265 / −1.014), 5 eliminados (ya en el índice) y 173 sin versionar (44 de ellos son fotos de cultivos en `docs/recursos/cultivos/`). Búsqueda de restos: `console.log` solo en las semillas (`src/seed/`, que informan por consola sin imprimir secretos), ningún `TODO`/`FIXME`/`debugger`/`@ts-ignore`, 3 `eslint-disable` con motivo, ninguna credencial en el código (las coincidencias son textos de la interfaz y claves ficticias de `env.test.ts`). `git ls-files` muestra solo `.env.example` entre los archivos de entorno. `package.json` solo suma `sharp` 0.35.5 (exacto) y su `package-lock.json`.
- **Lo ajeno a este plan** (está mezclado en el árbol; no se versiona con el panel): **carrito y pedido** (`src/components/pedido/*`, `src/components/producto/*`, `src/lib/pedido/*`, `src/lib/url-contacto*`, `src/app/(frontend)/pedido/actions.ts`, `productos/[slug]/actions.test.ts`, `e2e/pedido.spec.ts`, `e2e/carrito.spec.ts`, `layout.tsx` del sitio con `CarritoGlobal`); **portada** (`src/app/(frontend)/page.tsx`, `src/components/portada/*` y las 5 eliminaciones de `formulario-buscador` y `productos-destacados`/`tarjeta-producto-destacada`); `src/components/formulario-buscador.module.css`. **Material de `docs/`** sin versionar: 7 capturas `.png` de los mockups, `docs/grovelab.pdf` y `docs/recursos/cultivos/*.webp` (44 fotos de cultivos): decidir si se versionan (pesan) o se quedan fuera.
- **Archivos mezclados entre el panel y otro trabajo** (conviene `git add -p`): `next.config.ts` (cabeceras de seguridad y redirección de `/admin/forgot`), `src/styles/tokens.css` (tokens del panel y de otras cosas), `src/lib/acceso-contenido.ts` y `src/components/acceso/*` (el acceso se aprobó antes y este plan lo retocó en F8 y D18).
- **Reparto de commits propuesto** (para que el usuario lo apruebe; cada uno debería pasar `lint`, `typecheck`, `test` y `build` por separado):
  1. `chore(deps): sharp 0.35.5` — `package.json` y `package-lock.json`.
  2. `feat(panel): miniaturas de Medios (imageSizes) con migración` — `medios.ts`, `src/migrations/20261220_213912_miniaturas_medios.{ts,json}`, `src/migrations/index.ts`, `celda-miniatura-medio.tsx`, `payload.config.ts` (solo `sharp`).
  3. `feat(panel): identidad visual, menú, dashboard, listados y pedidos` — `src/app/(payload)/*.css`, `layout.tsx`, `admin/importMap.js`, `src/components/panel/*`, `src/lib/panel/*`, `src/lib/campo-slug.ts`, `src/lib/exigir-identidad-borrador*`, las colecciones, `textos-sitio.ts`, `payload.config.ts`, `payload-types.ts` y los tokens del panel.
  4. `feat(acceso): pantalla de acceso del panel y recuperación por el administrador` — `src/components/acceso/*`, `src/lib/acceso/*`, `src/lib/acceso-contenido*`, `users.ts` y `users.test.ts`, `e2e/admin-acceso.spec.ts`, la redirección de `next.config.ts`.
  5. `fix(seguridad): cabeceras de seguridad` — la parte de `headers()` de `next.config.ts` y `src/lib/cabeceras.test.ts`.
  6. `docs: planes 07 y 08 y catálogo de efectos del panel` — `docs/DISENO.md` y los dos planes.
  7. Carrito, pedido y portada: a decisión del usuario, en commits aparte de este plan.
  
  Antes: borrar `src/seed/tmp-usuarios-prueba.ts`. Después de confirmar, crear la rama `feat/seo-sitio-publico` desde `main` (prerrequisito del plan 08).
- **Opcional, no hecho:** una revisión `code-review` de nivel medio sobre el diff del panel (la decide el usuario).

## 8. Estrategia de rendimiento

1. **Juzgar el panel en build de producción**, no en `npm run dev` (C1). Documentarlo en la guía del administrador queda fuera (no se toca `docs/` sin pedido); se explica en el informe.
2. **Menos datos en listados:** `enableListViewSelectAPI` (experimental en 3.92: se adopta con medición y se revierte quitando la opción).
3. **Sin peticiones a terceros:** avatar por defecto.
4. **Dashboard barato:** solo `count` (con `overrideAccess: false` y el usuario), en paralelo, sin listas pesadas; lo secundario con carga diferida si hace falta.
5. **Infraestructura (D4):** región `gru1` en Vercel y suspensión de Neon, tal como propone la tarea 1 del plan 05. **No se cambia nada remoto sin autorización.**
6. **Miniaturas (D3):** `imageSizes` en Medios cambia el esquema (columnas `sizes_*`): requiere migración y autorización.
7. No se agregan cachés compartidas de datos del panel (son por usuario y algunos personales).

### 8.1 Guardado en producción: opciones evaluadas (2026-12-19)

Dato de partida (§4.7): cada guardado hace 9–13 idas y vueltas **secuenciales** dentro de una transacción; la base trabaja menos de 20 ms en total. El costo en producción es latencia de red × número de idas y vueltas.

| Opción | Qué ataca | Efecto esperado (estimado, sin medir) | Costo y riesgo | Decisión |
|---|---|---|---|---|
| **1. Funciones de Vercel en la misma región que Neon** (`gru1` ↔ `sa-east-1`) | La latencia de cada ida y vuelta (de ~100 ms a pocos ms dentro de la misma región) | De ~0,8–1,6 s a decenas de ms por guardado; también acelera todas las vistas del panel | Sin código; un ajuste del proyecto en Vercel (plan Pro, ya previsto) | **Recomendada, primera** (D4) |
| **2. Conexiones calientes**: Neon sin suspensión en producción (o suspensión más larga) y reutilización de instancias de Vercel (Fluid Compute) para conservar el pool | El arranque: conexión nueva medida en 780 ms y cómputo suspendido de Neon | Quita los picos de la primera operación tras un rato sin uso | Neon sin suspensión consume horas de cómputo: **puede subir el costo**, requiere autorización | Recomendada tras medir la 1 |
| 3. Sacar lecturas de los hooks de la transacción (refresco del sitio después del `commit`) | 1–3 idas y vueltas por guardado | Pequeño | Plan 05 (4c) documentó que invalidar dentro de `after()` llega tarde; hay que rediseñarlo con cuidado | Solo si tras la 1 sigue lento |
| 4. Driver serverless de Neon (HTTP/WebSocket) | El establecimiento de la conexión | No reduce las idas y vueltas dentro de una transacción | Cambio de adaptador de Payload; riesgo alto para poca ganancia | Descartada por ahora |
| 5. Procedimientos almacenados (SP) | Juntar las 9–13 idas y vueltas en una sola llamada | Solo ganaría si **todo** el guardado ocurre dentro del SP | Habría que saltarse la Local API de Payload: se pierden hooks (slug, alt, validación de archivos, refresco del sitio), control de acceso por rol y campo, versiones y borradores, bloqueo de edición y validaciones. Es un CRUD paralelo, que este plan prohíbe (R-04), y se rompe con cada actualización de Payload. Además, con la opción 1 la ganancia que queda es de milisegundos | **Descartada** |
| 6. Réplicas de lectura o caché | Lecturas | Nada en el guardado (son escrituras) | Caché de datos del panel con datos personales: riesgo de aislamiento | Descartada |

Orden propuesto: 1 → medir en Vercel → 2 si hay picos de arranque → 3 solo si sigue lento. La 1 y la 2 son configuración de cuentas (D4); aquí solo se mide y se documenta.

## 9. Sistema de diseño administrativo (propuesta para F2)

- **Origen único:** `src/styles/tokens.css`. El panel no define colores propios: mapea las variables de Payload a los tokens.
- **Superficies:** fondo `--token-color-fondo`, tarjetas y campos `--token-color-superficie`, bordes con `color-mix` de `--token-color-marca`, igual que `acceso.css`.
- **Acción principal:** `--token-color-marca` (verde, AA 4,5:1). Acento (`--token-color-acento`) solo para estados de aviso y la línea «surco» de los encabezados, como en el sitio.
- **Estados semánticos:** éxito, error y aviso con los tokens existentes; estado de pedido con insignias de color y texto (nunca solo color).
- **Tipografía:** Inter (`--token-font-texto`) para todo el panel; Fraunces (`--token-font-titular`) solo en títulos de vista y del dashboard (regla de tipografía dual).
- **Densidad:** tablas compactas (filas ≥ 44 px de objetivo táctil en celular), espaciado en pasos de `--token-espacio-*`.
- **Movimiento:** `--token-movimiento-rapido` (150 ms) y `--token-curva-salida`, solo `transform`/`opacity`, con `prefers-reduced-motion`.
- **Tema:** claro fijo, como las pantallas de acceso (D1).

## 10. Skills aplicables por fase

| Fase | Skills | Uso |
|---|---|---|
| F0 | `revision-visual` (procedimiento de capturas a 1440 y 390 px en `.tmp/capturas/`) | Capturas «antes» |
| F1 | `revision-calidad` | Revisión antes de cerrar el bloque |
| F2 | `design-system`, `diseno-web-agricola`, `brand`, `ui-styling`, `ux-ui-2026` | Mapeo de tokens, coherencia agrícola |
| F3–F4 | `ui-ux-pro-max`, `frontend-design`, `design`, `ux-ui-2026` (Decisión UX antes de cada pantalla) | Dashboard y navegación |
| F5–F7 | `ui-styling`, `impeccable`, `accessibility` | Listados, formularios, comercial |
| F8 | `accessibility`, `impeccable`; GSAP: **no aplica** (CSS basta; ver R-25) | Microinteracciones y accesibilidad |
| F10 | `revision-visual`, `revision-calidad`, `audit-website` (solo informe), `accessibility` | Auditoría final |

`banner-design` y `slides` no aplican. Los ocho skills de GSAP se evaluaron: ninguna necesidad del panel lo justifica (R-25 prioriza CSS).

## 11. Inventario de componentes afectados

| Archivo | Fase | Cambio |
|---|---|---|
| `src/payload.config.ts` | F1, F3, F4 | `admin.avatar`; dashboard; `Icon`; `beforeNavLinks`/`afterNavLinks`; `admin.theme` (D1) |
| `src/collections/*.ts` (admin) | F1, F4, F5, F6 | `enableListViewSelectAPI`, grupos, columnas, búsqueda; pestañas del producto |
| `src/app/(payload)/panel.css` (nuevo) y `layout.tsx` | F2 | Tema del panel con tokens |
| `src/components/panel/*` (nuevo) | F3, F4 | Widgets del dashboard, enlaces del menú, icono |
| `src/app/(payload)/admin/importMap.js` | F3, F4 | Regenerado con `generate:importmap` |
| `e2e/panel-*.spec.ts` (nuevo) | F3, F9 | Acceso por rol al dashboard y menú |
| `src/lib/panel/*.ts` (nuevo) + pruebas | F3 | Lógica pura de indicadores por rol |

No se tocan: `src/app/(frontend)/**`, `src/components/pedido/**`, `src/components/portada/**`, `src/components/acceso/**` (salvo coherencia visual aprobada), semillas, migraciones existentes.

## 12. Requisitos funcionales y no funcionales

**Funcionales**

- RF-01 Dashboard «Panel de control» con indicadores reales por rol (F3).
- RF-02 Accesos rápidos solo a acciones permitidas al rol (F3).
- RF-03 Menú agrupado con Inicio y enlace al sitio público (F4).
- RF-04 Listados con columnas útiles, búsqueda por los campos con que se busca de verdad y estados visibles (F5).
- RF-05 Formulario de producto por secciones sin cambiar datos (F6).
- RF-06 Pedidos: estado visible como insignia; nunca como venta (F7).

**No funcionales**

- RNF-01 Rendimiento: metas de §5.
- RNF-02 Seguridad: permisos nativos intactos; Local API con `overrideAccess: false` y `user`; sin terceros.
- RNF-03 Accesibilidad: R-26.
- RNF-04 Mantenibilidad: solo API pública de Payload; CSS sobre variables documentadas; un componente por archivo.
- RNF-05 El sitio público no cambia (comprobado con E2E y capturas).

## 13. Fases, tareas y criterios de aceptación

Prioridad: A (alta), M (media), B (baja). Estado según R-08.

### F0 — Auditoría inicial

| ID | Tarea | Prior. | Depende | Estado |
|---|---|---|---|---|
| F0-T01 | Inspección del repositorio, git, versiones, reglas, skills y planes 01–06 | A | — | VERIFICADO |
| F0-T02 | Inventario de colecciones, globales, hooks, acceso y roles (§6) | A | T01 | VERIFICADO |
| F0-T03 | Línea base de servidor en desarrollo y producción local (§4.2) | A | T01 | VERIFICADO |
| F0-T04 | Conteo SQL por vista e índices (§4.3) | A | T03 | VERIFICADO |
| F0-T05 | Navegador: recursos, consola, navegación cliente y capturas «antes» a 1440 y 390 px (`.tmp/capturas/panel-antes/`) | A | T03 | VERIFICADO |
| F0-T06 | Causas confirmadas e hipótesis (§4.5) | A | T03–T05 | VERIFICADO |
| F0-T07 | Medición en el entorno publicado | M | acceso autorizado | BLOQUEADO (sin acceso a Vercel/Neon en esta sesión) |
| F0-T08 | Medición de guardado (crear y editar con dato de prueba) | M | D6 aprobada | VERIFICADO (§4.7) |

Criterio de F0: línea base registrada, causas separadas en confirmadas e hipótesis. **Cumplido** salvo T07 y T08.

### F1 — Optimización de rendimiento

| ID | Tarea | Archivos | Prior. | Depende | Criterios de aceptación | Pruebas | Estado |
|---|---|---|---|---|---|---|---|
| F1-T01 | Avatar sin Gravatar (`admin.avatar: 'default'`) | `payload.config.ts` | A | F0 | 0 peticiones a `gravatar.com` en el panel | navegador, build | VERIFICADO |
| F1-T02 | `enableListViewSelectAPI` en Productos, Cultivos, Categorías, Plagas, Noticias y Pedidos | `src/collections/*.ts` | A | F0 | La SQL del listado de Productos ya no trae dosis/composición/presentaciones; columnas y estados iguales; sin errores | SQL, capturas, E2E acceso, build | VERIFICADO |
| F1-T03 | Región Vercel `gru1` y suspensión de Neon | — (infraestructura) | A | D4 | TTFB del panel medido en Vercel antes y después | medición remota | BLOQUEADO (D4) |
| F1-T04 | Miniaturas de Medios (`imageSizes`) | `medios.ts`, migración | M | D3 | Listado de Medios y selectores usan miniatura | migración en local, build | VERIFICADO (§7.11): migración aplicada en local, miniatura generada y mostrada en el listado |
| F1-T05 | Re-medición de F1 con el método de F0 | — | A | T01, T02 | Tabla comparativa | scripts de F0 | VERIFICADO (§4.6) |

Zonas comerciales no lleva `enableListViewSelectAPI`: la lectura del campo `whatsapp` depende de `numeroAutorizado` del documento, y no se arriesga ese control. Medios y Consultas tampoco (sin campos pesados; Medios ya fuerza los campos de miniatura).

### F2 — Sistema de diseño del panel

| ID | Tarea | Prior. | Depende | Criterios | Estado |
|---|---|---|---|---|---|
| F2-T01 | `panel.css`: variables de Payload → tokens (color, fuente, radios, foco), tema claro | A | D1 | Sin hex sueltos; contraste AA verificado en botones, enlaces y texto secundario | VERIFICADO |
| F2-T02 | Botones, campos, selects, tablas, paginación, insignias, pestañas, alertas y toasts con tokens | A | T01 | Capturas 1440/390 de cada patrón | IMPLEMENTADO (verificados en capturas: botones, campos, selectores, tablas, paginación, píldoras. Sin ver aún: modales, cajones, avisos emergentes y pestañas; se verifican en F6 y F8) |
| F2-T03 | Foco visible (anillo `--token-anillo-foco`) y objetivos ≥ 44 px en celular | A | T01 | Recorrido con teclado | VERIFICADO |
| F2-T04 | Coherencia con `acceso.css` (un solo origen de variables) | M | T01 | Acceso sin cambios visuales | VERIFICADO |

**Resultado del bloque 1 (2026-12-19)**

- **Archivos:** `src/app/(payload)/panel.css` (nuevo), `src/app/(payload)/layout.tsx` (fuentes en `<html>` con `htmlProps` en lugar del `div` con `display: contents`; import de `panel.css`), `src/app/(payload)/acceso.css` (solo un comentario), `src/payload.config.ts` (`theme: "light"`), `src/styles/tokens.css` (nuevo `--token-objetivo-tactil: 44px`), `docs/DISENO.md` (sección «Panel de gestión», D5).
- **Contraste:** script que mide cada texto visible contra su fondo real. Primera pasada: textos secundarios entre 2,59 y 3,69:1 (descripciones de campos, etiquetas de grupo del menú, encabezados de tabla, botones «Añadir…», fechas del documento): heredado de Payload, cuyo tema por defecto los deja en ≈ 2,85:1. Tras oscurecer la escala desde el nivel 400: **todo el texto cumple AA** en acceso, dashboard, Productos, edición de producto, Medios, Textos del sitio, Mi cuenta (editor), dashboard y Pedidos (ventas). No cubre todavía modales, cajones ni avisos.
- **Táctil (390 px, puntero táctil):** antes, 15 tipos de control por debajo de 44 px (varios bajo 24: migas 16 px, alternar menú 22 px, ordenar 18 px, «Crear» 22 px de alto). Después: todos ≥ 44 px salvo las casillas de selección de fila (20 px; cumplen la excepción de espaciado de WCAG 2.5.8 con filas de 44 px) y el cursor interno del selector (`rs__input`, cuyo control completo mide 44 px). Los tokens en `rem` se encogen en el panel (fuente raíz de 13 px): por eso el token nuevo va en px.
- **Teclado:** 25 paradas de Tab en Productos, las 25 con foco visible (anillo verde de 2 px; «Crear» conserva el de Payload, oscuro de 3 px). Captura `f2-foco-1440.png`.
- **Rendimiento:** CSS del panel 64 → 65 KB; JS sin cambios (646 KB comprimido). Servidor (prod. local, mediana de 7): dashboard 96 ms, Productos 116 ms, editar producto 111 ms, Pedidos 169 ms, dentro del rango de la línea base.
- **Pruebas:** `lint` 0 errores (120 avisos previos, ninguno en archivos del bloque), `typecheck` OK, `test` 214/214, `build` OK, E2E `admin-acceso` + `portada` 5/5, 0 errores de consola en todas las vistas capturadas (`.tmp/capturas/panel-f2/`).
- **Acceso (F2-T04):** la pantalla de inicio de sesión se ve igual que antes (captura `f2-login-1440.png`) y pasa el contraste.
- **Hallazgos para otros bloques:**
  - En `npm run dev`, los valores de los campos de relación del producto tardan ~5 s en aparecer (en producción, al instante): C7 agravada por el modo desarrollo, no es una regresión.
  - El enlace del logo en las migas (`step-nav__home`) no tiene nombre accesible: se corrige en F4-T02.
  - Next avisa que la foto de la pantalla de acceso es el LCP y le falta `loading="eager"` (trabajo de acceso, F8-T03).
  - El desborde de Mi cuenta a 390 px sigue (F4-T04).
- **Skills aplicados:** `ux-ui-2026` (Decisión UX y lista de revisión: contraste, foco, objetivos táctiles), `diseno-web-agricola` (tipografía dual, marca solo en la acción principal, sin efectos decorativos), `design-system` (capas primitivo → semántico → componente: tokens → escala de Payload → variables de botón), regla `diseno-ui` (solo tokens, CSS elegido y anotado), `revision-visual` (capturas a 1440 y 390 px).

**Decisión UX de F2 (skill `ux-ui-2026`, 2026-12-19)**

- **Tarea del usuario:** cargar y revisar catálogo, pedidos y textos sin dudar de qué botón guarda o publica, y reconocer que está en el panel de Grovelab.
- **Contexto:** escritorio en oficina y celular en campo (revisar un pedido); sesiones largas, mucho formulario.
- **Patrón:** el panel nativo de Payload con su escala de grises reemplazada por una escala cálida derivada de los tokens (texto del logo sobre superficie crema), verde de marca solo para la acción principal y los estados de éxito, Inter en todo y Fraunces solo en títulos de vista. Tema claro fijo.
- **Texto clave:** sin cambios en F2 (los textos son los de Payload en español y los de las colecciones).
- **Estados:** botón principal deshabilitado sigue gris (no verde) para que no parezca activo; error y aviso con los tokens del sitio.
- **Efectos:** ninguno nuevo en F2; las transiciones de Payload (150 ms) se mantienen y se anulan con `prefers-reduced-motion`.
- **Medición:** contraste de todo el texto visible medido con script en las vistas principales; capturas a 1440 y 390 px.

Técnica (regla `diseno-ui`): CSS nativo global (`src/app/(payload)/panel.css`) porque reviste DOM de Payload sin clases propias; sin Tailwind ni módulos aquí. Las reglas sin capa ganan a `@layer payload-default` sin `!important`.

### F3 — Dashboard

| ID | Tarea | Prior. | Depende | Criterios | Estado |
|---|---|---|---|---|---|
| F3-T01 | Decisión UX del dashboard (`/ux-ui-2026`) | A | F2-T01 | Escrita en este plan | VERIFICADO (§7.6) |
| F3-T02 | Lógica pura de indicadores por rol (`src/lib/panel/`) + pruebas | A | T01 | Editor no recibe Pedidos; ventas no recibe catálogo | VERIFICADO (§7.6) |
| F3-T03 | Widget de indicadores (`count` con `overrideAccess: false`, en paralelo; «—» si no disponible, «0» si es cero) | A | T02 | ≤ 4 consultas nuevas | VERIFICADO (§7.6) |
| F3-T04 | Widget de accesos rápidos (según permisos de `permissions` de Payload) | A | T02 | Sin enlaces no autorizados | VERIFICADO (§7.6) |
| F3-T05 | Widget de pedidos recientes (solo admin y ventas; 5 filas, `select` mínimo, sin teléfono) | M | T02 | Sin datos personales para el editor | VERIFICADO (§7.6) |
| F3-T06 | E2E por rol del dashboard | A | T03–T05 | Pasa | BLOQUEADO (D13): AGENTS.md prohíbe credenciales en las pruebas E2E; cubierto con pruebas unitarias del diseño por rol y un script externo por rol (§7.6) |

Indicadores posibles con los datos reales: productos publicados, productos en borrador, cultivos (publicados/total), pedidos nuevos (estado `nuevo`), consultas recibidas (**total**: no hay estado «pendiente», D6).

### F4 — Menú, cabecera y navegación

| ID | Tarea | Prior. | Depende | Criterios | Estado |
|---|---|---|---|---|---|
| F4-T01 | Grupos: Catálogo, Gestión comercial (Pedidos, Consultas, Zonas), Contenido (Noticias, Textos del sitio), Administración (Usuarios) | A | D2 | Ningún rol ve más que hoy | IMPLEMENTADO (§7.5). Verificado con editor y ventas; falta comprobar «Administración → Usuarios» con una cuenta de administrador |
| F4-T02 | `Icon` de Grovelab en las migas | A | F2 | Sin logo de Payload | VERIFICADO (§7.5): ícono de casa con nombre accesible |
| F4-T03 | «Inicio» (`beforeNavLinks`) y «Ver sitio» (en el encabezado, `actions`; abre en pestaña nueva con aviso) | M | T01 | Teclado y lector | IMPLEMENTADO (§7.5). Teclado verificado; falta probar con un lector de pantalla real |
| F4-T04 | Menú abierto por defecto en escritorio; corrección del desborde de Mi cuenta a 390 px | M | F2 | Sin desborde | VERIFICADO (§7.5): el menú ya arranca abierto (comportamiento nativo); desborde corregido |

### F5 — Listados

| ID | Tarea | Prior. | Depende | Estado |
|---|---|---|---|---|
| F5-T01 | Columnas por colección (p. ej. Productos: nombre, categoría, admite pedido, estado, fecha) y `listSearchableFields` reales | A | F1-T02 | VERIFICADO (§7.2, §7.7 y §7.10): Productos, Pedidos, Cultivos, Categorías, Plagas, Noticias, Zonas, Consultas, Medios y Usuarios con columnas, búsqueda y filtros reales |
| F5-T02 | Insignias de estado (borrador/publicado, estado de pedido) con CSS | M | F2 | VERIFICADO (§7.2, §7.7 y §7.10): insignias de estado en Productos, Pedidos y los demás listados |
| F5-T03 | Miniatura de la foto principal en Productos | M | — | VERIFICADO (§7.2). Se hizo con `next/image` (redimensiona al vuelo), sin migración; `imageSizes` (F1-T04) queda como mejora opcional |
| F5-T04 | Estados vacíos y sin resultados con texto propio | B | F2 | VERIFICADO (§7.12) |

### F6 — Formulario de producto y catálogo

| ID | Tarea | Prior. | Depende | Estado |
|---|---|---|---|---|
| F6-T01 | Pestañas sin `name` (Información general, Fotografías y documentos, Presentaciones, Cultivos y plagas, Composición y dosis) y comprobar con `migrate:create` en seco que **no** cambia el esquema | A | F2 | VERIFICADO (§7.3) |
| F6-T02 | Ayudas y obligatorios; publicación y «Admite pedido» en la barra lateral | M | T01 | IMPLEMENTADO (§7.3): tarjeta «Publicación» con miniatura, «Admite pedido» y «Destacado en inicio»; ayudas y obligatorios son los nativos. Falta revisar los avisos de error con un guardado fallido |
| F6-T03 | Mismo tratamiento en Cultivos, Categorías, Plagas y Medios (sin cambiar datos) | M | T01 | VERIFICADO (§7.13). Sin pestañas (formularios de 1 a 5 campos); sin cambios de esquema |

### F7 — Gestión comercial y contenido

| ID | Tarea | Prior. | Depende | Estado |
|---|---|---|---|---|
| F7-T01 | Pedidos: estado como insignia, filtros por estado y zona, texto «Solicitud, no venta» visible | A | F2 | VERIFICADO (§7.7) |
| F7-T02 | Consultas, Zonas, Noticias y Textos del sitio con los patrones de F2 | M | F2 | VERIFICADO (listados §7.10 y formularios §7.15). Corrida final del 2026-12-27 con la versión definitiva y la base estable: **57/57** (escritorio y celular a 360 px, Ventas en solo lectura y sin acceso a Consultas, global restaurado idéntico, 0 B de errores de servidor). Registros de prueba borrados |

### F8 — Movimiento y accesibilidad

| ID | Tarea | Prior. | Depende | Estado |
|---|---|---|---|---|
| F8-T01 | Microinteracciones CSS (hover de tarjetas, foco, apertura del menú) 150–250 ms con respaldo | M | F2, D5 | VERIFICADO (§7.17): movimiento reducido 0 elementos en 11 vistas; duraciones normalizadas a 150 ms; catálogo de `DISENO.md` completo |
| F8-T02 | Recorrido con teclado y revisión `accessibility` en las 6 resoluciones de R-26 | A | F3–F7 | HECHO en lo automático y de teclado (§7.17): 66 combinaciones; acceso, recuperar y Pedidos sin reglas de axe ni problemas de teclado; el resto son límites de Payload. **No cuenta como verificada: falta el lector de pantalla real** (R-26 prohíbe declarar conformidad solo con pruebas automáticas) |
| F8-T03 | Coherencia de acceso y recuperación de contraseña con el panel | M | F2 | VERIFICADO (§7.17 y §7.18): textos normalizados, foto sin demora y **D18 opción B aplicada** (el acceso pide la contraseña al administrador; `/admin/forgot` redirige; la API de recuperar responde 403). 3 pruebas E2E sin credenciales |

### F9 — Seguridad

| ID | Tarea | Prior. | Depende | Estado |
|---|---|---|---|---|
| F9-T01 | E2E de acceso por rol: URL directa y HTTP a Usuarios, Pedidos, Consultas por cada rol | A | — | VERIFICADO (§7.8): 157 pruebas por API y 55 por URL, con scripts externos (D13) y 8 pruebas unitarias de permisos de Usuarios en el repositorio |
| F9-T02 | Revisar Local API de widgets (`overrideAccess: false`, `user`) | A | F3 | VERIFICADO (§7.8) |
| F9-T03 | Revisar el botón «Forzar desbloqueo» visible en Mi cuenta del editor (captura `antes-cuenta-390.png`): comprobar si el editor puede desbloquearse o desbloquear a otros por HTTP | A | — | VERIFICADO (§7.8): hallazgo ALTO corregido, el desbloqueo queda solo para el administrador |
| F9-T04 | Sin peticiones a terceros (complementa F1-T01) | M | F1-T01 | VERIFICADO (§7.8): ninguna petición a otros orígenes |

### F10 — QA y rendimiento final

| ID | Tarea | Estado |
|---|---|---|
| F10-T01 | `lint`, `typecheck`, `test`, `build` | VERIFICADO (§7.18): lint 0 errores, typecheck limpio, 274/274 pruebas (30 archivos), build correcto, sin migraciones nuevas ni pendientes |
| F10-T02 | `test:e2e` (con D6 sobre `pedido.spec.ts`, que crea pedidos en la base local) | VERIFICADO (§7.18): 54 pruebas, 53 pasaron y 1 omitida que también pasó con una política temporal; base local restaurada |
| F10-T03 | Capturas «después» y comparación | VERIFICADO (§7.18): 33 capturas y 6 láminas de «antes» y «después» en `.tmp/capturas/panel-f10/` |
| F10-T04 | Re-medición completa de F0 y tabla comparativa | VERIFICADO (§7.18): misma metodología, comparable con ±30 %; 13 de 16 vistas igual o mejor que F0; **2 metas no cumplidas** (Dashboard +80 ms y Categorías +57 ms sobre «línea base + 50 ms»); +1 a +5 sentencias SQL por vista; 0 terceros |
| F10-T05 | `audit-website` (solo informe) | VERIFICADO como informe (§7.19): 61/100 (D) sobre la web nueva en local; hallazgos del sitio público, ninguno corregido; 2 comprobados a mano (sitemap sin las 53 fichas y `/robots.txt` en 404) |

### F11 — Cierre técnico

| ID | Tarea | Estado |
|---|---|---|
| F11-T01 | Consolidar evidencias, criterios, riesgos y decisiones | VERIFICADO (§7.20, §21 y «Punto de reanudación»): tabla final, criterios cumplidos y no cumplidos, pendientes externos y reparto de commits propuesto |
| F11-T02 | Revisión final del diff (solo archivos de este plan) | VERIFICADO (§7.20): sin `console.log` en el código del producto (solo en las semillas), sin `TODO`/`FIXME`/`debugger`, sin secretos; solo `.env.example` está versionado; `package.json` solo suma `sharp`. Se separó lo ajeno al plan (carrito, portada, capturas y recursos de `docs/`) y se propone cómo repartir los commits. **No se hizo `code-review` automático** (opcional; lo decide el usuario) |
| F11-T03 | Borrar usuarios temporales de prueba | VERIFICADO (§7.20): `editor-prueba-plan06@grovelab.invalid` y `ventas-prueba-plan06@grovelab.invalid` borrados de la base local con la Local API (usuarios 3 → 1: queda el administrador); `cred.json` borrado (2 copias); el script usado se eliminó. `src/seed/tmp-usuarios-prueba.ts` sigue sin versionar y debe borrarse antes de confirmar |

## 14. Dependencias entre tareas

F0 → F1 → F2 → (F3, F4, F5) → (F6, F7) → F8 → F9 → F10 → F11. F9-T01 y F9-T03 no dependen de F2 y pueden adelantarse. F1-T03 (D4), F1-T04 y F5-T03 (D3) quedan fuera del camino crítico.

### 14.1 Orden de ejecución por bloques (aprobado el 2026-12-19)

Cada bloque termina con su verificación (`lint`, `typecheck`, `test` desde PowerShell, `build`, E2E si toca acceso o panel, capturas a 1440 y 390 px), un informe corto y la actualización de este plan. Dentro de lo aprobado se avanza al bloque siguiente sin pedir permiso; se detiene ante cualquier cambio fuera de lo aprobado.

| Bloque | Tareas | Contenido | Condición |
|---|---|---|---|
| 0 — Preparación | D7, F0-T08 | Rama `feat/panel-admin` creada desde la rama actual (los cambios sin confirmar de otras tareas viajan con ella; al confirmar se agregan solo los archivos de este plan, y `src/payload.config.ts` por partes porque mezcla el trabajo de acceso). Medición del guardado con un borrador de prueba en Plagas (base local), borrado al terminar. | — |
| 1 — Identidad base | F2-T01 a F2-T04, D1, D5 | Tema claro fijo; `panel.css` que asigna las variables de Payload a los tokens `--token-*` (solo CSS); patrones de botones, campos, tablas, insignias, pestañas y avisos; sección «Panel» en `docs/DISENO.md`. | — |
| 2 — Navegación | F4-T01 a F4-T04, D2 | Logo de Grovelab en la cabecera; grupos Catálogo / Gestión comercial / Contenido / Administración; «Inicio» y «Ver sitio»; menú abierto en escritorio; desborde de Mi cuenta a 390 px. | Bloque 1 |
| 3 — Dashboard | F3-T01 a F3-T06 | «Panel de control» con indicadores reales por rol (`count` con `overrideAccess: false` y el usuario; «Consultas recibidas»), accesos rápidos por permisos, pedidos recientes solo para administrador y ventas; pruebas unitarias y E2E por rol. | Bloque 1 |
| 4 — Seguridad | F9-T01 a F9-T04 | E2E de acceso permitido y denegado por rol, por URL y por HTTP; revisión de «Forzar desbloqueo» del editor; revisión de la Local API de los widgets. | Bloque 3 para F9-T02 |
| 5 — Miniaturas | F1-T04, F5-T03, D3 | `imageSizes` en Medios: la migración se genera y se muestra antes de aplicarla en la base **local** (nunca `db push`); miniatura de la foto principal en el listado de Productos. | Bloque 1 |
| 6 — Listados y formularios | F5-T01, F5-T02, F5-T04, F6-T01 a F6-T03, F7-T01, F7-T02 | Columnas, búsqueda e insignias en los listados; pestañas del formulario de producto (comprobación con `migrate:create` de que no cambian el esquema; si lo cambian, se detiene y se consulta); Pedidos con estado visible y la nota «solicitud, no venta». | Bloques 1, 2 y 5 |
| 7 — Cierre | F8-T01 a F8-T03, F10-T01 a F10-T05, F11-T01 a F11-T03 | Microinteracciones CSS y accesibilidad en las 6 resoluciones; suite E2E completa con `pedido.spec.ts` contra la base local; medición final contra la línea base; `audit-website` solo como informe; borrado de los usuarios de prueba. | Bloques 1 a 6 |
| Externo — Infraestructura | F0-T07, F1-T03, D4 | Quien administre las cuentas: Vercel → Project → Settings → Functions → Function Region = `gru1`; Neon: revisar la suspensión automática del cómputo de producción. Después, medir el panel publicado si se da acceso a la URL de pruebas. | Acceso a las cuentas |

## 15. Matriz de pruebas

| Prueba | Administrador | Editor | Ventas | Sin sesión |
|---|---|---|---|---|
| `/admin` | dashboard completo | catálogo y consultas, sin pedidos | pedidos y zonas | redirige a login (E2E existente) |
| `/admin/collections/users` | lista | solo su cuenta (no listado) | solo su cuenta | login |
| `GET /api/users` | 200 | solo el propio | solo el propio | 401/403 (E2E existente) |
| `/admin/collections/pedidos` y `GET /api/pedidos` | 200 | 403/oculto | 200 | 401/403 (E2E existente) |
| `/admin/collections/consultas` | 200 | 200 | oculto y 403 | 401/403 |
| Escribir Productos | sí | sí | no (403) | no |
| Widgets del dashboard | todos | sin pedidos | sin catálogo | — |
| Sitio público, carrito y WhatsApp | E2E existentes (`portada`, `productos`, `carrito`, `pedido`, `zonas`, `buscar`, `menu-movil`) sin cambios | | | |

## 16. Riesgos técnicos y de seguridad

| Riesgo | Mitigación |
|---|---|
| `enableListViewSelectAPI` es experimental en 3.92 | Medido y probado; se revierte quitando una línea por colección |
| Las variables CSS de Payload cambian en una actualización | CSS en un solo archivo, comentado con la versión; revisar al actualizar (como el `Critical-CH` del plan 05) |
| Un widget expone datos de otro rol | Local API con `overrideAccess: false` + `user`; lógica por rol con pruebas; E2E por rol |
| Las pestañas del producto cambian el esquema | Pestañas sin `name`; `migrate:create` en seco para confirmarlo antes de seguir |
| Cambios mezclados con otras tareas sin confirmar en la rama | Inventario de archivos de este plan (§11); sin commits (D7) |
| Usuarios temporales olvidados en la base local | F11-T03 |

## 17. Decisiones pendientes (requieren tu respuesta)

| ID | Decisión | Recomendación |
|---|---|---|
| D1 | Tema del panel: ¿claro fijo (`admin.theme: 'light'`) o mantener automático con un tema oscuro propio? | **Claro fijo**: el sitio no tiene tema oscuro y las pantallas de acceso ya se fijaron en claro |
| D2 | Menú: ¿Nav nativo reestilizado y reagrupado, o componente `Nav` propio? | **Nativo**: ya resuelve grupos, permisos, teclado y celular |
| D3 | Miniaturas en Medios (`imageSizes`): cambia el esquema (migración nueva, no destructiva) y genera archivos extra en Blob | Sí, en una tarea propia con migración revisada |
| D4 | Región `gru1` en Vercel y suspensión de Neon (tarea 1 del plan 05): ¿quién lo configura y mide? | Hacerlo antes que cualquier otra optimización en producción |
| D5 | Añadir a `docs/DISENO.md` una sección «Panel» con sus efectos (hover de tarjetas, apertura del menú, foco) | Sí, para cumplir la regla del catálogo de efectos |
| D6 | (a) «Consultas pendientes» no existe: ¿mostrar «Consultas recibidas» o crear un campo de estado (cambio de esquema)? (b) ¿Autorizas un dato de prueba en la base local para medir el guardado (F0-T08)? (c) ¿Se ejecuta `pedido.spec.ts`, que crea pedidos en la base local? | (a) «Consultas recibidas» sin cambiar esquema; (b) sí, borrado al terminar; (c) sí, solo contra la base local |
| D7 | Sin commits: ¿los cambios de este plan van a una rama propia (`feat/panel-admin`) cuando decidas confirmarlos? | Rama propia, separada del trabajo pendiente de carrito y acceso |

**Resolución (2026-12-19):** el usuario aprobó las siete recomendaciones. Quedan así:

- D1 Tema claro fijo (`admin.theme: 'light'`).
- D2 Nav nativo reestilizado y reagrupado.
- D3 `imageSizes` en Medios con migración nueva no destructiva (F1-T04 y F5-T03 pasan a PENDIENTE).
- D4 Región `gru1` y suspensión de Neon antes que otras optimizaciones en producción. **Sigue BLOQUEADO en la ejecución:** lo hace quien tenga acceso a las cuentas de Vercel y Neon; aquí solo se deja el procedimiento y la medición.
- D5 Se añade una sección «Panel» al catálogo de efectos de `docs/DISENO.md`.
- D6 (a) «Consultas recibidas», sin cambiar el esquema; (b) dato de prueba en la base local, borrado al terminar (F0-T08 pasa a PENDIENTE); (c) `pedido.spec.ts` solo contra la base local.
- D7 Rama propia `feat/panel-admin` para estos cambios; los commits se harán cuando el usuario lo indique.

**Nuevas decisiones a partir de los mockups (2026-12-19), pendientes de respuesta:**

| ID | Decisión | Recomendación |
|---|---|---|
| D8 | **Resuelta (2026-12-19): se aplica la recomendación.** Pantalla de acceso: la actual (tarjeta con foto de uvas, ya aprobada) o la del mockup (pantalla completa dividida con foto de viñedo y logo blanco grande) | Mantener la actual y solo alinear colores y botón con el panel; el mockup usa una foto que no está en el repositorio |
| D9 | **Resuelta (2026-12-19): se aplica la recomendación.** Funciones que aparecen en los mockups y no existen: búsqueda global, campana de notificaciones, rejilla de Medios con panel de detalle | Omitir la búsqueda y la campana; evaluar la rejilla de Medios en el bloque 5 solo si Payload la permite de forma nativa |
| D11 | Menú «más» (⋮) por fila del listado (duplicar, despublicar, eliminar) como en el mockup: Payload lo ofrece por selección de filas y en el formulario, no por fila | Dejar la selección nativa de filas y no construir un menú propio |
| D12 | Mover «Guardar borrador» y «Publicar cambios» dentro de la tarjeta «Publicación» como en el mockup | Mantenerlos en la barra superior nativa: moverlos obliga a reemplazar los botones de Payload y a mantener su lógica de borradores y versiones |
| D13 | Prueba E2E por rol del dashboard: la regla del proyecto (`AGENTS.md`) prohíbe credenciales en las pruebas E2E. Opciones: (a) mantener pruebas unitarias del diseño por rol y verificación externa; (b) permitir E2E con usuarios de prueba creados por una semilla local, fuera de CI | (a) por ahora; (b) solo si quieres que el equipo la ejecute |
| D14 | Endurecimiento de cabeceras y CSRF: (a) enviar `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` y `Permissions-Policy` desde `next.config.ts` (cambia las respuestas de todo el sitio); (b) `Content-Security-Policy` primero en modo «solo informe», porque el panel de Payload y Next usan scripts y estilos en línea; (c) lista de `csrf` y `cors` con los dominios de producción (requiere saber cuáles son) | Hacer (a) ahora, (b) con un periodo de informe, (c) al configurar el dominio |
| D15 | `e2e/productos.spec.ts` falla de forma intermitente (~12 % por prueba) porque lee el catálogo sin esperar a la hidratación. Corregir las esperas (sin tocar ni debilitar las aserciones) | Hacerlo como tarea propia; no se tocó en este plan |
| D10 | Logo del menú | **Resuelta por el usuario (2026-12-19): no se confirma el logo blanco; se sigue usando el logo existente** (`src/images/grovelab-logo.png`), mostrado sobre una pastilla crema para que se lea en el menú oscuro. La copia blanca que se había hecho en `src/images/` se borró. |

## 18. Estrategia de reversión

- F1-T01: quitar `avatar` de `payload.config.ts`.
- F1-T02: quitar `enableListViewSelectAPI` de cada colección.
- F2: quitar el import de `panel.css` del layout.
- F3/F4: quitar `dashboard`, `beforeNavLinks`, `afterNavLinks` e `Icon` de la configuración y regenerar el import map.
- Ninguna tarea de este plan cambia el esquema, salvo D3 (tendría su migración `down`).

## 19. Evidencias

- Capturas «antes»: `.tmp/capturas/panel-antes/` (ignorada por git): 13 vistas a 1440 px y 12 a 390 px como editor, 3 + 3 como ventas, y la pantalla de acceso.
- Métricas: `antes-editor-metricas.json`, `antes-ventas-metricas.json` en la misma carpeta.
- Scripts de medición (fuera del repo, carpeta temporal de la sesión): `medir-panel.mjs`, `contar-consultas.mjs`, `capturar-panel.mjs`, `recursos.mjs`, `edicion.mjs`. Se pueden recrear a partir de §4.1.

## 20. Registro de avances

| Fecha | Tarea | Resultado |
|---|---|---|
| 2026-12-18 | F0-T01 a F0-T06 | Verificadas. Línea base en §4. |
| 2026-12-18 | F0-T07 | Bloqueada: sin acceso al entorno publicado. |
| 2026-12-18 | F1-T01, F1-T02, F1-T05 | Verificadas (§4.6). Archivos: `src/payload.config.ts` (1 opción) y 6 colecciones (1 opción cada una). |
| 2026-12-19 | Bloque 0 | D7: rama `feat/panel-admin` creada desde `feat/catalogo-en-el-panel` con los 63 cambios locales intactos (sin commits). F0-T08 verificada (§4.7). |
| 2026-12-19 | Bloque 1 | F2-T01, F2-T03 y F2-T04 verificadas; F2-T02 implementada (faltan modales, cajones, avisos y pestañas). D1 y D5 aplicadas. Detalle en «Resultado del bloque 1». |
| 2026-12-20 | Listados del resto de módulos | Estilo de Productos y Pedidos aplicado a Cultivos, Categorías, Plagas, Noticias, Zonas, Consultas, Medios y Usuarios (§7.10). F5-T01 verificada; F7-T02 implementada (listados). Celda de acciones según permisos (Ventas ve «Ver detalle»). Sin cambios de esquema; 261/261 pruebas. |
| 2026-12-20 | Cabeceras de seguridad | D14a aplicada (§7.8 y §7.9): 4 cabeceras en todas las rutas, probadas en producción y con prueba automática; A/B demuestra que no causan las fallas intermitentes de `productos.spec`. |
| 2026-12-19 | Bloque 4 | Seguridad (§7.8): 157 pruebas por API y 55 por URL sin fallas tras corregir un hallazgo ALTO (cualquier usuario podía desbloquear cuentas). F9-T01 a F9-T04 verificadas. |
| 2026-12-19 | Módulo Pedidos | Listado y detalle de Pedidos según el mockup (§7.7). F7-T01 y F5-T02 verificadas. Corrección: panel lateral real al pulsar «Ver detalle», orden y búsqueda por número. |
| 2026-12-19 | Bloque 3 | Dashboard «Panel de control» con widgets propios por rol (§7.6): indicadores reales, accesos rápidos, pedidos y consultas recientes. F3-T01 a T05 verificadas; F3-T06 bloqueada por D13. |
| 2026-12-19 | Bloque 2 | Menú con los grupos del mockup, «Inicio», ícono de casa, «Ver sitio público», menú de cuenta y 3 desbordes a 390 px corregidos (§7.5). F4-T02 y F4-T04 verificadas; F4-T01 y F4-T03 implementadas. |
| 2026-12-19 | Cierre de sesión | El usuario avisó que el panel «no tiene cerrar sesión»: existía solo como ícono al final del menú, fuera de vista en pantallas bajas. Ahora es un botón con texto «Cerrar sesión», fijo al pie del menú (`panel-menu.css`), 44 px, con el mismo nombre accesible. Verificado con navegador real: visible sin desplazar a 1366×577 y 390×844, al hacer clic cierra la sesión (`/api/users/me` sin usuario) y vuelve al inicio de sesión. Acorté la línea de apoyo del listado para que «Acciones» quepa con el menú abierto a 1366 px. |
| 2026-12-19 | Edición de Productos | Formulario con 5 pestañas, tarjeta «Publicación» con miniatura y estilos de pestañas y tarjetas (§7.3). F6-T01 verificada (sin cambios de esquema); F6-T02 implementada. |
| 2026-12-19 | Listado de Productos | D8 y D9 aplicadas; D10 no confirmada (se mantiene el logo existente). Listado de Productos rediseñado según el mockup (§7.2): F5-T03 verificada; F5-T01 y F5-T02 implementadas en Productos. |
| 2026-12-19 | Bloque 1, reajuste | El usuario aportó 7 mockups (§7.1). Aplicado: tokens `--token-color-bosque` y `--token-color-bosque-accion`, menú lateral verde bosque con logo blanco (`src/components/panel/logo-menu.tsx`, `beforeNavLinks`), íconos por colección con máscaras CSS (`panel-menu.css`), ítem activo en `marca`, botón principal verde profundo, encabezado de tabla verde pálido. Verificado: contraste AA en 10 vistas, 0 errores de consola, lint 0 errores, typecheck, 214/214 pruebas, build. Revisado en Chrome real (sesión del editor de prueba). Objetivos táctiles: los ítems del menú pasan a 44 px. |
| 2026-12-20 a 2026-12-27 | Bloques 5, 6 y 7 | Miniaturas de Medios con migración (§7.11), estados vacíos (§7.12), formularios de Cultivos, Categorías, Plagas, Medios, Noticias, Zonas, Consultas y Textos del sitio (§7.13, §7.15), D16 y D17 (§7.14, §7.16), movimiento y accesibilidad F8 (§7.17), D18 opción B y F10 (§7.18). |
| 2026-12-27 | F10-T05 | Auditoría `audit-website` (squirrelscan), solo informe: 61/100 sobre el sitio público en local (§7.19). Origen del plan 08. |
| 2026-12-27 | F11 y cierre | Usuarios de prueba y `cred.json` borrados, revisión del diff y reparto de commits propuesto (§7.20), tabla final y pendientes (§21). **Plan 07 cerrado: 43/51 (84,3 %).** Creado el plan 08. Sin commits. |

## 21. Estado consolidado

- Tareas aplicables: 51 (las bloqueadas cuentan como aplicables).
**Cierre del plan (2026-12-27).**

- VERIFICADAS: 43 (F0-T01 a F0-T06, F0-T08; F1-T01, F1-T02, F1-T04, F1-T05; F2-T01, F2-T03, F2-T04; F3-T01 a F3-T05; F4-T02, F4-T04; F5-T01 a F5-T04; F6-T01, F6-T03; F7-T01, F7-T02; F8-T01, F8-T03; F9-T01 a F9-T04; F10-T01 a F10-T05; F11-T01 a F11-T03).
- **Avance: 43 / 51 = 84,3 %.** Las 8 que no cuentan, y por qué:

| Tarea | Estado | Qué falta | Quién |
|---|---|---|---|
| F0-T07 | BLOQUEADA (D4) | Medir el panel publicado (TTFB real) | Quien tenga Vercel y Neon |
| F1-T03 | BLOQUEADA (D4) | Región `gru1` en Vercel y suspensión de Neon, con TTFB antes y después | Quien tenga Vercel y Neon |
| F3-T06 | BLOQUEADA (D13) | E2E por rol del dashboard: `AGENTS.md` prohíbe credenciales en E2E. Cubierto con pruebas unitarias y un script externo por rol | Decisión del usuario (D13b) |
| F2-T02 | IMPLEMENTADA | Ver modales, cajones y avisos emergentes con un uso real | Revisión humana |
| F4-T01 | IMPLEMENTADA | Ver «Administración → Usuarios» con una cuenta de administrador real | El usuario (no se usa su cuenta desde aquí) |
| F4-T03 | IMPLEMENTADA | Probar «Inicio» y «Ver sitio» con un lector de pantalla real | Revisión humana |
| F6-T02 | IMPLEMENTADA | Ver el aviso de error con un guardado fallido | Revisión humana |
| F8-T02 | HECHA en lo automático | Lector de pantalla real (R-26 prohíbe declarar conformidad solo con pruebas automáticas) | Revisión humana |

- **Criterios de §5:** cumplidos todos salvo dos, medidos en F10-T04 (§7.18): «ninguna vista por encima de la línea base + 50 ms» falla en **Dashboard (+80 ms)** y **Categorías (+57 ms)**, y «TTFB en Vercel» sigue sin medirse (D4). Se registran como no cumplidos, no se maquillan (D19).
- **Cifras finales de código (corrida de F10, 2026-12-27):** `lint` 0 errores, `typecheck` limpio, **274/274 pruebas** (30 archivos), `build` correcto, `migrate:create --skip-empty` sin archivo (14 migraciones registradas, ninguna pendiente en local). E2E: 53 pasaron, 1 omitida que pasó aparte, 0 fallos.
- **Decisiones abiertas al cierre:** D4 (Vercel y Neon), D13b (E2E por rol), D14b/c (CSP en «solo informe» y `csrf`/`cors`; necesitan los dominios reales), D15 (esperas de hidratación de `productos.spec.ts`), D18-A (proveedor de correo; hoy rige la opción B), D19 (medir en Vercel y, si se confirma, agrupar o cachear los conteos del dashboard). Las demás (D1 a D12, D16, D17, D18-B) están resueltas.
- **Pendientes externos que no son de este plan pero hay que hacer al desplegar:** aplicar la migración `20261220_213912_miniaturas_medios` en la rama `production` de Neon con `npm run migrate` (nunca `db push`; ya está en local y en la rama `dev` de Neon); variables de entorno en Vercel según `.env.example` (`NEXT_PUBLIC_SITE_URL`, `WHATSAPP_NUMBER`, `BLOB_READ_WRITE_TOKEN`, `DATABASE_URL`, `PAYLOAD_SECRET`); crear el administrador real con `seed:admin` (usa `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD`, solo en local).
- **Hallazgos que pasan a otro plan:** los 58 fallos de la auditoría del sitio público son del plan 08 (`docs/planes/08-seo-y-rendimiento-sitio-publico.md`).
- Historial de estado: bloques 0 y 1 cerrados el 2026-12-19; bloque 5 el 2026-12-20; bloques 6 y 7 el 2026-12-27. D1 a D7 aprobadas el 2026-12-19.

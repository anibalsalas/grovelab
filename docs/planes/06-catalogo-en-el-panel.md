# Plan 06 — Panel listo para que el administrador cargue el catálogo

Estado: propuesta. No se escribe código hasta aprobar este documento.

Referencias: `AGENTS.md`, `docs/ALCANCE.md`, `docs/planes/03-contenido-real-y-medios.md`, `docs/planes/05-rendimiento.md`, https://grovelabperu.com.pe (web anterior), `docs/grovelab.pdf` (portafolio 2020, material de apoyo).

## Decisiones ya tomadas

1. **Los productos los carga el administrador desde el panel.** No hay seed ni importación por script.
2. **Manda el catálogo de la web anterior (63 productos).** Lo que ya existe se mantiene tal cual: 6 productos, 5 categorías, 47 cultivos y 4 plagas. No se renombra ni se borra nada.
3. **Web y PDF son catálogos separados.** No se asume que dos marcas distintas sean el mismo producto. El PDF se usa solo como apoyo cuando el nombre coincide exacto.

El trabajo de este plan es preparar el panel y la documentación para que esa carga sea rápida y sin errores.

## Qué hay hoy

| | Estado |
|---|---|
| Web anterior | 63 productos en 9 categorías (la décima, «Acondicionadores de suelo», está vacía) |
| Panel (base local) | 6 productos publicados. **4 coinciden con la web** (Cuajado, Koala, Lignofol, PK 65); Not-Fly y Todym no están en la web y se conservan |
| **Por cargar** | **59 productos de la web** |
| Datos de apoyo en el PDF | Solo para productos con el mismo nombre en ambas fuentes (23 de los 63, comprobados por coincidencia exacta del nombre como título en el PDF). Se verifica uno por uno |

El PDF tiene además unos 37 productos que no están en la web (Acerto, Granada, Imida Prid, Campo Azox, Nokao…). Quedan **fuera de alcance** por ahora, por la decisión 2.

## Lo que el panel necesita antes de cargar 59 productos

Revisado en `src/collections/`:

1. **El `slug` es obligatorio, único y se escribe a mano** en Productos, Categorías, Cultivos y Plagas. Con 59 productos se van a dar errores de tipeo y duplicados. Debe generarse solo a partir del nombre.
2. **El texto alternativo de las fotos es opcional.** El plan 03 decía «alt obligatorio desde el panel», pero el campo no lo exige. Un producto con foto sin alt no cumple la accesibilidad mínima del proyecto. Se resuelve autocompletándolo (tarea 2), sin añadir un paso al administrador.
3. **Categorías.** La web tiene 9 y el panel 5; no hace falta renombrar ninguna. Se usan las que ya existen y se crean solo las que falten (ver tabla de abajo).
4. **No hay una guía de carga** que diga de dónde sale cada dato y en qué orden crear las cosas (categoría → cultivos → plagas → foto → producto).

### Categorías: de la web al panel

| Categoría en la web | En el panel |
|---|---|
| Insecticidas | Usar **Insecticida agrícola** (existe) |
| Fungicidas | Usar **Fungicida** (existe) |
| Bioestimulantes | Usar **Bioestimulante** (existe) |
| Nutricionales | POR CONFIRMAR: **Fertilizante foliar** o **Bio nutricionales** (existen las dos; hoy PK 65 está en la primera y Cuajado en la segunda) |
| Herbicidas, Reguladores de crecimiento, Fitoprotectores, Adyuvantes, Sólidos | Crear en el panel (sin equivalente hoy) |

Nota: algunos productos del panel ya tienen otra categoría que en la web (PK 65 es «Bioestimulantes» en la web y «Fertilizante foliar» en el panel). Se dejan como están, por la decisión 2.

## Tareas

Una tarea por vez, con commit propio, en una rama nueva `feat/catalogo-en-el-panel` (no sobre `feat/rendimiento`, que tiene cambios sin confirmar). Cada tarea termina con `npm run lint`, `typecheck`, `test` y `build`.

### 1. Slug automático — HECHA

Verificada con lint, `typecheck`, `test` (17 archivos, 156 pruebas) y `build`, y comprobada en Payload real contra la base local. Pendiente solo el commit.

- Helper `src/lib/slugificar.ts` (la misma lógica que hoy está duplicada en los seeds: sin tildes, minúsculas, guiones) y un hook `beforeValidate` en Productos, Categorías, Cultivos y Plagas que lo rellena desde el nombre **solo si está vacío**. Se puede seguir editando a mano.
- El campo pasa a opcional en el formulario del panel (el hook lo completa); en la base sigue siendo único y obligatorio.
- Los imports del hook van relativos con extensión `.ts` (regla del CLI de Payload).
- Pruebas unitarias: tildes, espacios, símbolos (`Sinotomil 90% SC`, `Koki NPK 20-20-20`) y que no pisa un slug escrito a mano.
- No cambia el slug de ningún documento existente.

### 2. Texto alternativo autocompletado en imágenes

- Si al subir una imagen el campo `alt` está vacío, se completa con el nombre del archivo limpio (`adetex.png` → «Adetex»). Si el administrador escribe uno, se respeta tal cual. No se aplica a PDF.
- Hook `beforeValidate` en `medios.ts`; lógica pura en un helper con pruebas unitarias.
- Las fotos que ya existen no se modifican.

### 3. Guía del administrador y lista de control — HECHA

Entregada en `docs/guia-carga-catalogo.md`. Pendiente de revisión de Grovelab: la regla de no publicar plaguicidas sin registro SENASA y la categoría de los «Sólidos».

- `docs/guia-carga-catalogo.md`: orden de carga, qué campo llena cada dato, qué hacer si falta (dejar vacío y marcar para Grovelab, nunca inventar), cuándo publicar y cuándo dejar en borrador.
- **Periodo de carencia y LMR** (plaguicidas) se escriben en la nota de la fila de dosis con un formato fijo: «Periodo de carencia: 14 días. LMR: 2 ppm.», igual que en Koala, Not-Fly y Todym. No hay campos propios para ellos (decisión del 2026-12-02).
- Lista de control con los **63 productos de la web**, agrupados por categoría: cuáles ya están en el panel (4), cuáles tienen datos de apoyo en el PDF por nombre exacto, y cuáles no. Los casos con la misma composición y marca distinta (por ejemplo Forza del PDF y Koala) se anotan como observación, **sin fusionarlos**.
- Cada coincidencia por nombre con el PDF se verifica comparando ingrediente activo y presentaciones antes de marcarla como dato de apoyo.

### 4. Prueba del flujo real

- Con un usuario `editor` y la guía (comprobando de paso que busca por nombre, filtra por categoría y estado, y duplica un producto, todo nativo de Payload), cargar **un producto de prueba completo** en la base local (categoría, cultivos, foto con alt, presentaciones, tabla de dosis con carencia y LMR en la nota) y revisar su ficha a 360 y 1440 px con `/revision-visual`.
- El producto de prueba se borra al terminar, tras comprobar que es el creado en la prueba.

### 5. Rendimiento con el catálogo completo (cuando el administrador termine)

- Revisar `/productos` (búsqueda en vivo y filtros con ~65 productos), el sitemap y los tiempos, con los criterios del plan 05.
- Sin tocar la base: se hace sobre lo que cargue el administrador, o con datos temporales **solo si lo autorizas**.

### Adicional: tabla de dosis en celular (opción A, aprobada) — HECHA

Hallada en la prueba del flujo real (tarea 4): a 360 px la tabla mide 448 px y la columna Nota, donde van carencia y LMR, queda fuera de vista.

Implementada en `src/components/ui/tabla-dosis.tsx` y `src/styles/ficha-producto.module.css`. Verificada a 360 px (Koala y Lignofol con 31 filas: sin desplazamiento ni desborde), a 640 y 641 px (el corte cambia de tarjetas a tabla), y a escritorio (igual que antes). La tabla de composición no cambió. Pendiente solo: revisión con lector de pantalla real.

**Decisión UX**
- **Tarea del usuario:** leer la dosis de su cultivo y ver, sin deslizar, el periodo de carencia y el LMR.
- **Contexto:** celular de gama media, conexión inestable, a veces al sol y con una mano.
- **Patrón:** por debajo de 40 rem (640 px) cada fila pasa a ser una tarjeta (cultivo como título y plaga, dosis y nota debajo, cada dato con su etiqueta). Desde 40 rem queda la tabla de hoy, sin cambios.
- **Texto clave:** las etiquetas «Plaga», «Dosis» y «Nota» salen de los encabezados de la tabla. La nota se muestra completa, con carencia y LMR.
- **Estados:** sin plaga se ve «—» como hoy; una nota vacía no muestra su etiqueta; la búsqueda sin resultados no cambia.
- **Efectos:** ninguno. Es solo CSS (CSS Module, solo tokens `--token-*`), sin JavaScript nuevo ni dependencias.
- **Accesibilidad:** sigue siendo `<table>` real. Como CSS puede quitarle la semántica de tabla a algunos lectores, se añaden roles ARIA explícitos y los encabezados se ocultan solo a la vista. La tabla de composición no se toca.
- **Medición:** ninguna.

### Opcional: fotos para subir

- Descargar las fotos de envase de la web a una carpeta `docs/recursos/productos-web/` con el nombre del producto, para que el administrador las suba juntas en Medios. **Solo si lo pides.**

## Verificación

- `npm run lint`, `typecheck`, `test` y `build` al cierre de cada tarea; `test:e2e` en la tarea 2 (toca el panel).
- Base de datos solo con migraciones, nunca `db push`.
- El build necesita `.env.local`; no se lee ni se pega.
- Ningún dato regulatorio (registro SENASA, dosis, carencia, LMR) lo escribo yo: sale de Grovelab.

## Criterios de aceptación

1. Un editor crea un producto sin escribir el slug y sin errores de duplicado por tipeo.
2. Toda imagen subida queda con texto alternativo, escrito por el administrador o autocompletado.
3. Existe la guía y la lista de control de los 63 productos de la web, con el formato fijo de carencia y LMR.
4. Los 6 productos, las categorías, los cultivos y las plagas actuales siguen idénticos.

## Fuera de alcance

Carga masiva por script, campos propios para periodo de carencia, LMR y nombre científico de plagas (se escriben en la nota; decisión del 2026-12-02), productos que están solo en el PDF, renombrar o borrar lo existente, precios y «Cotizar», pagos, cuentas de usuario, hojas de seguridad (no hay fuente) y la política de privacidad pendiente del plan 03.

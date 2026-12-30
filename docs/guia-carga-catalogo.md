# Guía para cargar el catálogo en el panel

Para quien administra el panel de Grovelab (`/admin`). No hace falta saber programar.

Esta guía dice en qué orden cargar, qué escribir en cada campo, de dónde sale cada dato y qué hacer cuando falta uno. Al final hay una **lista de control con los 63 productos** de la web anterior.

## Reglas que no se saltan

1. **No inventes datos.** Registro SENASA, dosis, periodo de carencia, LMR, composición y presentaciones se copian de una fuente de Grovelab. Si no lo tienes, **deja el campo vacío**.
2. **Un producto con datos faltantes se queda en borrador.** Los borradores no se ven en la web. Se publica cuando Grovelab complete lo que falta.
3. **Los plaguicidas (insecticidas, fungicidas y herbicidas) no se publican sin su registro SENASA.** Es lo mínimo que la etiqueta debe respaldar.
4. **Si dos fuentes dicen cosas distintas, manda la que entregó Grovelab** (ficha o documento reciente). El portafolio PDF es de 2020 y puede estar desactualizado. Avisa a Grovelab de la diferencia.
5. **No cambies lo que ya está cargado** (los 6 productos, las 5 categorías, los cultivos y las plagas) salvo que Grovelab lo pida.

## Orden de carga

Cada paso necesita el anterior. Si cargas el producto primero, no podrás elegir su categoría ni sus cultivos.

1. **Categorías** (menú Catálogo → Categorías): crea solo las que falten, según la tabla de más abajo.
2. **Cultivos** (Catálogo → Cultivos): antes de crear uno, **búscalo**; ya hay 47. Crea solo los que no existan.
3. **Plagas** (Catálogo → Plagas): lo mismo; hoy hay 4.
4. **Fotos** (Catálogo → Medios): sube la foto del envase.
5. **Producto** (Catálogo → Productos): se llena con lo anterior.

## Campo por campo (Productos)

| Campo | Qué poner | Notas |
|---|---|---|
| Nombre | El nombre tal como aparece en la web anterior | Ej.: `Sinotomil 90% SC` |
| Slug | **Déjalo vacío** | Se genera solo desde el nombre. Si el producto ya está publicado, no lo cambies |
| Categoría | La que indica la tabla de categorías | Obligatoria |
| Cultivos | Los cultivos del producto | Deben existir antes (paso 2) |
| Plagas | Las plagas que controla | Deben existir antes (paso 3) |
| Resumen | Una o dos frases que describan el producto | Solo con información de la ficha |
| Galería | La foto del envase, **primero** | Ver «Fotos» más abajo |
| Ingrediente activo | Como dice la etiqueta, con su concentración | Ej.: `Emamectin benzoato 50 g/Kg` |
| Formulación | Como dice la etiqueta | Ej.: `Suspensión Concentrada (SC)` |
| Registro SENASA | El número completo | Vacío si no lo tienes. **Obligatorio para publicar un plaguicida** |
| Ficha técnica (PDF) | Solo si Grovelab te entrega el PDF del producto | Vacío si no hay |
| Hoja de seguridad (PDF) | Solo si existe | Vacío si no hay |
| Presentaciones | Una fila por formato: `1 L`, `20 L`, `25 kg` | Solo las que Grovelab confirme |
| Composición | Para nutricionales y bioestimulantes: elemento y porcentaje | Solo datos de la etiqueta |
| Destacado en inicio | Marcar solo si Grovelab lo pide | |
| Admite pedido | Activado por defecto | Si lo apagas, la ficha solo muestra «Pedir información» |
| Tabla de dosis | Una fila por cultivo (y plaga si aplica) | Ver abajo |

### Tabla de dosis

Cada fila lleva: **cultivo**, **plaga** (opcional), **dosis** y **nota**.

- La dosis se copia con su unidad: `0.5 L/ha`, `250 - 500 mL/200 L`, `1000 cc/ha`. **Sin unidad, la dosis no sirve:** si falta, deja el producto en borrador.
- El **periodo de carencia** y el **LMR** (en plaguicidas) van en la nota con este formato fijo:
  `Periodo de carencia: 14 días. LMR: 2 ppm.`
- Para el momento de aplicación o recomendaciones, escríbelas en la misma nota, después de lo anterior.

### Fotos

- Formatos: JPG, PNG o WebP. Máximo 10 MB.
- **Texto alternativo:** puedes dejarlo vacío (se completa con el nombre del archivo). Es mejor escribir uno claro, por ejemplo `Envase de Adetex 1 L`.
- Ponle al archivo el nombre del producto antes de subirlo (`adetex.png`): así el texto alternativo automático sale bien.
- Si no hay foto, carga el producto sin foto. No uses una de otro producto.

## Borrador o publicado

1. Guarda siempre como **borrador** al crear.
2. Revisa la ficha con los datos completos.
3. **Publica** solo cuando estén completos y, para plaguicidas, con registro SENASA.
4. Si Grovelab todavía no validó los datos de un producto, déjalo en borrador y anótalo en la lista de control.

## Categorías: de la web al panel

| Categoría en la web | Usar en el panel |
|---|---|
| Insecticidas | **Insecticida agrícola** (ya existe) |
| Fungicidas | **Fungicida** (ya existe) |
| Bioestimulantes | **Bioestimulante** (ya existe) |
| Nutricionales | **Fertilizante foliar** (ya existe) |
| Herbicidas | Crear: **Herbicida** |
| Reguladores de crecimiento | Crear: **Regulador de crecimiento** |
| Fitoprotectores | Crear: **Fitoprotector** |
| Adyuvantes | Crear: **Adyuvante** |
| Sólidos | POR CONFIRMAR con Grovelab (los Rosvite son fertilizantes foliares en polvo; podrían ir en Fertilizante foliar o en una categoría propia) |

Los nombres nuevos van en singular, igual que los que ya existen. El resto de la web («Acondicionadores de suelo») está vacío y no se crea.

> Ya cargados con otra categoría que en la web: **Cuajado** (Bio nutricionales) y **PK 65** (Fertilizante foliar), que en la web están en Bioestimulantes. No se cambian.

## Dónde buscar cada dato

- **Ficha de cada producto en la web anterior:** `https://grovelabperu.com.pe/producto/<slug web>/` (la lista de abajo trae el slug).
- **Portafolio PDF de 2020** (`docs/grovelab.pdf`): trae descripción, composición, presentaciones y tabla de dosis. En la lista de abajo se indica la **página del PDF** de cada producto que aparece con el mismo nombre. **Verifica la ficha de la web y la del PDF antes de copiar: si no coinciden, manda Grovelab.**
- Los productos que solo están en el PDF (Acerto, Granada, Imida Prid, Campo Azox, Nokao, entre otros) **no se cargan por ahora**.

## Lista de control: 63 productos de la web

Marca cada producto al cargarlo. **Panel** indica si ya está cargado. **PDF** es la página del portafolio con el mismo nombre exacto; «—» significa que no aparece con ese nombre.

### Insecticidas → Insecticida agrícola (11)

| ☐ | Producto | Slug web | Panel | PDF |
|---|---|---|---|---|
| ☐ | Adentu 50 SC | adentu-50-sc | No | — |
| ☐ | Anametrina 100 EC | anametrina-100-ec | No | — |
| ☐ | Fitoplay 200 SC | fitoplay-200-sc-2 | No | — |
| ☐ | Kalkus 250 WG | kalkus-250-wg | No | — |
| ☐ | Pupilo | pupilo | No | — |
| ☐ | Sinocloprid 200 SL | sinocloprid-200-sl | No | — |
| ☐ | Sinocloprid 350 SC | sinocloprid-350-sc | No | — |
| ☐ | Sinofenuron 50 EC | sinofenuron-50-ec | No | — |
| ☐ | Sinomectina 18 EC | sinomectina-18-ec | No | — |
| ☐ | Sinotomil 90% SC | sinotomil-90-sc | No | — |
| ☐ | Torazo | torazo | No | — |

### Fungicidas → Fungicida (12)

| ☐ | Producto | Slug web | Panel | PDF |
|---|---|---|---|---|
| ☐ | Antamethyl 500 WG | antamethyl-500-wg | No | — |
| ☐ | Antazima 500 SC | antazima-500-sc | No | — |
| ☐ | Crack | crack | No | pág. 7 |
| ☐ | Curative | curative | No | — |
| ☐ | Iprol 500 WP | iprol-500-wp | No | — |
| ☑ | Koala | koala | **Sí** | — |
| ☐ | Pyripod 400 SC | pyripod-400-sc | No | — |
| ☐ | Serio | serio | No | pág. 7 |
| ☐ | Sinoconazole 250 EW | sinoconazole-250-ew | No | — |
| ☐ | Sinoconazole 250 WP | sinoconazole-250-wp | No | — |
| ☐ | Sinodife 250 EC | sinodife-250-ec | No | — |
| ☐ | Wentum 500 WG | wentum-500-wg | No | — |

### Herbicidas → crear Herbicida (4)

| ☐ | Producto | Slug web | Panel | PDF |
|---|---|---|---|---|
| ☐ | Antaluron 500 WP | antaluron-500-wp | No | — |
| ☐ | Anthodim 120 EC | anthodim-120-ec | No | — |
| ☐ | Látigo | latigo | No | — |
| ☐ | Yara | yara | No | — |

### Reguladores de crecimiento → crear Regulador de crecimiento (2)

| ☐ | Producto | Slug web | Panel | PDF |
|---|---|---|---|---|
| ☐ | Gratitude | gratitude | No | — |
| ☐ | Uniclave | uniclave | No | — |

### Bioestimulantes → Bioestimulante (11)

| ☐ | Producto | Slug web | Panel | PDF |
|---|---|---|---|---|
| ☐ | All-Rise | all-rise-3 | No | — |
| ☐ | Borone | borone | No | — |
| ☑ | Cuajado | cuajado | **Sí** | pág. 28 |
| ☐ | Doblex | doblex | No | pág. 29 |
| ☑ | Lignofol | lignofol | **Sí** | pág. 17 |
| ☑ | PK 65 | pk-65 | **Sí** | pág. 30 |
| ☐ | Raizit 25 | raizit-25 | No | pág. 18 |
| ☐ | Rosuit Plus | rosuit-plus | No | pág. 18 |
| ☐ | Silgrov 30 | silgrov-30 | No | — |
| ☐ | Tri Xperto | tri-xperto | No | pág. 18 |
| ☐ | Zinc 720 | zinc-720 | No | pág. 30 |

### Nutricionales → Fertilizante foliar (10)

| ☐ | Producto | Slug web | Panel | PDF |
|---|---|---|---|---|
| ☐ | Koki Macollo | koki-macollo | No | pág. 27 |
| ☐ | Koki NPK 20-20-20 | koki-npk-20-20-20 | No | pág. 27 |
| ☐ | Nutrifay Boro | nutrifay-boro | No | pág. 22 |
| ☐ | Nutrifay Calcio | nutrifay-calcio | No | pág. 23 |
| ☐ | Nutrifay Magnesio | nutrifay-magnesio | No | pág. 24 |
| ☐ | Nutrifay Nitros | nutrifay-nitros | No | pág. 24 |
| ☐ | Nutrifay NPK 20-20-20 | nutrifay-npk-20-20-20 | No | pág. 25 |
| ☐ | Nutrifay PK | nutrifay-pk | No | pág. 25 |
| ☐ | Nutrifay Potasio | nutrifay-potasio | No | — |
| ☐ | Nutrifay Zinphos | nutrifay-zinphos | No | pág. 26 |

### Fitoprotectores → crear Fitoprotector (4)

| ☐ | Producto | Slug web | Panel | PDF |
|---|---|---|---|---|
| ☐ | Fungibac | fungibac | No | pág. 19 |
| ☐ | RX 250 | rx-250 | No | — |
| ☐ | Sulfurex | sulfurex | No | pág. 20 |
| ☐ | Whiro | whiro | No | — |

### Adyuvantes → crear Adyuvante (5)

| ☐ | Producto | Slug web | Panel | PDF |
|---|---|---|---|---|
| ☐ | Adetex | adetex | No | pág. 11 |
| ☐ | Olew | olew | No | pág. 20 |
| ☐ | Ph 700 | ph-700 | No | — |
| ☐ | Samoa | samoa | No | — |
| ☐ | Zailo 100 | zailo-100 | No | — (ver observaciones) |

### Sólidos → categoría por confirmar (4)

| ☐ | Producto | Slug web | Panel | PDF |
|---|---|---|---|---|
| ☐ | Rosvite 11-0-55 | rosvite-11-0-55 | No | — |
| ☐ | Rosvite 11-60-0 | rosvite-11-60-0 | No | — |
| ☐ | Rosvite 20-20-20 | rosvite-20-20-20 | No | — |
| ☐ | Rosvite 35-10-10 | rosvite-35-10-10 | No | — |

**Totales:** 63 productos; **4 ya cargados** (Koala, Cuajado, Lignofol, PK 65) y **59 por cargar**; **23 con el mismo nombre en el PDF**.

Aparte, en el panel hay dos productos que **no están en la web** y se conservan: **Not-Fly** y **Todym** (vienen de documentos entregados por Grovelab).

## Observaciones para Grovelab

Cosas que se vieron al cruzar las fuentes. **No se resolvieron ni se asumieron**; las decide Grovelab.

1. **Nombres parecidos con el PDF, sin asumir que son el mismo producto:**
   - Web «Zailo 100» y PDF «Zailo» (pág. 11).
   - Web «Nutrifay Potasio» y PDF «Nutrifay K50» (pág. 23).
   - Web «Koala» y PDF «Forza» (pág. 6): misma composición (azoxystrobin 200 g/L + difenoconazole 125 g/L, SC) pero **registros SENASA distintos** (2725 y 1595).
2. **Presentaciones distintas entre el panel y el PDF.** Cuajado, Lignofol y PK 65 en el PDF figuran con `250 ml, 500 ml, 1 L, 5 L, 20 L, 200 L`; en el panel tienen `500 ml, 1 L, 20 L, 200 L` (Cuajado, Lignofol) y `1 L` (PK 65), según los documentos entregados. Manda lo entregado por Grovelab; hay que confirmar si el PDF quedó viejo.
3. **Errores de origen en el PDF** (no copiar tal cual): la descripción de Serio habla de «Phoma en Raps» pero su cultivo es arroz (Pyricularia); aparecen textos como «Prochioraz», «perudra» y «Cyperus rotundus necator».
4. **Acondicionadores de suelo:** la categoría existe en la web, pero no tiene productos. No se crea.

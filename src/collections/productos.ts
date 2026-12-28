import type { CollectionConfig } from "payload";

import {
  escrituraPanel,
  lecturaPublicaOEditor,
  ocultoParaVentas,
} from "../lib/acceso-contenido.ts";
import { campoSlug } from "../lib/campo-slug.ts";
import { campoEncabezado } from "../lib/panel/campo-encabezado.ts";
import { campoMiniatura } from "../lib/panel/campo-miniatura.ts";
import { estadoVacio } from "../lib/panel/columnas-listado.ts";
import { exigirIdentidadEnBorrador } from "../lib/exigir-identidad-borrador.ts";
import { hooksRevalidar } from "../lib/hooks-revalidar.ts";

export const Productos: CollectionConfig = {
  slug: "productos",
  labels: {
    singular: "Producto",
    plural: "Productos",
  },
  admin: {
    group: "Catálogo",
    hidden: ocultoParaVentas,
    useAsTitle: "nombre",
    // El listado pide solo las columnas visibles, no el documento completo (plan 07, F1-T02).
    enableListViewSelectAPI: true,
    defaultColumns: ["nombre", "categoria", "estado", "updatedAt", "acciones"],
    description: "Catálogo de productos que se muestra en la web. Un borrador no se publica hasta que lo publiques.",
    components: {
      // Filtros en línea de categoría y estado sobre la tabla (plan 07, F5).
      beforeListTable: [
        "/components/panel/filtros-productos#FiltrosProductos",
        estadoVacio({
          plural: "productos",
          tituloVacio: "Aún no hay productos",
          ayudaVacia: "Los productos forman el catálogo que se muestra en la web. Crea el primero y publícalo cuando esté listo.",
          textoCrear: "Crear producto",
        }),
      ],
    },
  },
  // Campos que las celdas del listado necesitan aunque no sean columnas (el listado pide solo las columnas visibles).
  forceSelect: {
    nombre: true,
    slug: true,
    resumen: true,
    ingredienteActivo: true,
    galeria: true,
    _status: true,
  },
  versions: {
    drafts: true,
  },
  // Los borradores no validan obligatorios; esto exige al menos el nombre para que no queden registros sin identidad (plan 07, D16).
  hooks: { ...hooksRevalidar, beforeValidate: [exigirIdentidadEnBorrador("nombre", "Nombre")] },
  access: {
    create: escrituraPanel,
    delete: escrituraPanel,
    read: lecturaPublicaOEditor,
    update: escrituraPanel,
  },
  fields: [
    // Pestañas sin `name`: solo ordenan la pantalla, no cambian el esquema ni los datos (plan 07, F6).
    {
      type: "tabs",
      tabs: [
        {
          label: "Información general",
          fields: [
            campoEncabezado(
              "encabezadoGeneral",
              "Información general",
              "Completa y actualiza la información principal del producto.",
            ),
            // `row` solo coloca los campos en columnas: no guarda datos ni cambia el esquema.
            {
              type: "row",
              fields: [
                {
                  name: "nombre",
                  type: "text",
                  label: "Nombre",
                  required: true,
                  admin: {
                    width: "50%",
                    components: {
                      // Miniatura, nombre y línea de apoyo en el listado.
                      Cell: "/components/panel/celda-producto#CeldaProducto",
                    },
                  },
                },
                {
                  name: "categoria",
                  type: "relationship",
                  relationTo: "categorias",
                  label: "Categoría",
                  required: true,
                  admin: { width: "50%" },
                },
              ],
            },
            campoSlug(),
            {
              name: "resumen",
              type: "textarea",
              label: "Resumen",
            },
          ],
        },
        {
          label: "Fotografías y documentos",
          fields: [
            campoEncabezado(
              "encabezadoFotos",
              "Fotografías y documentos",
              "Fotos del envase y fichas en PDF que se ofrecen en la ficha del producto.",
            ),
            {
              name: "galeria",
              type: "relationship",
              relationTo: "medios",
              label: "Galería",
              hasMany: true,
              filterOptions: {
                mimeType: { contains: "image/" },
              },
              admin: {
                description:
                  "Foto principal primero. El texto alternativo de cada foto se edita en Medios.",
              },
            },
            {
              type: "row",
              fields: [
                {
                  name: "fichaTecnica",
                  type: "relationship",
                  relationTo: "medios",
                  label: "Ficha técnica (PDF)",
                  filterOptions: {
                    mimeType: { equals: "application/pdf" },
                  },
                  admin: { width: "50%" },
                },
                {
                  name: "hojaSeguridad",
                  type: "relationship",
                  relationTo: "medios",
                  label: "Hoja de seguridad (PDF)",
                  filterOptions: {
                    mimeType: { equals: "application/pdf" },
                  },
                  admin: { width: "50%" },
                },
              ],
            },
          ],
        },
        {
          label: "Presentaciones",
          fields: [
            campoEncabezado(
              "encabezadoPresentaciones",
              "Presentaciones",
              "Formatos en que se vende el producto. Solo los que Grovelab confirme.",
            ),
            {
              name: "presentaciones",
              type: "array",
              label: "Presentaciones",
              admin: {
                description:
                  "Formatos en que se vende el producto (p. ej. 1 L, 25 kg). Solo los que Grovelab confirme.",
              },
              labels: {
                singular: "Presentación",
                plural: "Presentaciones",
              },
              fields: [
                {
                  name: "etiqueta",
                  type: "text",
                  label: "Presentación",
                  required: true,
                  maxLength: 40,
                },
              ],
            },
          ],
        },
        {
          label: "Cultivos y plagas",
          fields: [
            campoEncabezado(
              "encabezadoCultivos",
              "Cultivos y plagas",
              "Cultivos en los que se usa el producto y plagas que controla.",
            ),
            {
              name: "cultivos",
              type: "relationship",
              relationTo: "cultivos",
              label: "Cultivos",
              hasMany: true,
            },
            {
              name: "plagas",
              type: "relationship",
              relationTo: "plagas",
              label: "Plagas",
              hasMany: true,
            },
          ],
        },
        {
          label: "Composición y dosis",
          fields: [
            campoEncabezado(
              "encabezadoComposicion",
              "Composición y dosis",
              "Datos técnicos tal como figuran en la etiqueta. Lo que no esté confirmado se deja vacío.",
            ),
            {
              name: "ingredienteActivo",
              type: "text",
              label: "Ingrediente activo",
            },
            {
              type: "row",
              fields: [
                {
                  name: "formulacion",
                  type: "text",
                  label: "Formulación",
                  admin: { width: "50%" },
                },
                {
                  name: "registroSenasa",
                  type: "text",
                  label: "Registro SENASA",
                  admin: { width: "50%" },
                },
              ],
            },
            {
              name: "composicion",
              type: "array",
              label: "Composición",
              admin: {
                description:
                  "Para nutricionales y bioestimulantes: elemento y porcentaje o concentración. Solo datos de la etiqueta.",
              },
              labels: {
                singular: "Componente",
                plural: "Componentes",
              },
              fields: [
                {
                  name: "elemento",
                  type: "text",
                  label: "Elemento",
                  required: true,
                  maxLength: 80,
                },
                {
                  name: "valor",
                  type: "text",
                  label: "Porcentaje o concentración",
                  required: true,
                  maxLength: 40,
                },
              ],
            },
            {
              name: "dosis",
              type: "array",
              label: "Tabla de dosis",
              labels: {
                singular: "Fila",
                plural: "Filas",
              },
              fields: [
                {
                  name: "cultivo",
                  type: "relationship",
                  relationTo: "cultivos",
                  label: "Cultivo",
                  required: true,
                },
                {
                  name: "plaga",
                  type: "relationship",
                  relationTo: "plagas",
                  label: "Plaga",
                },
                {
                  name: "dosis",
                  type: "text",
                  label: "Dosis",
                  required: true,
                },
                {
                  name: "nota",
                  type: "text",
                  label: "Nota",
                },
              ],
            },
          ],
        },
      ],
    },
    // Barra lateral: tarjeta «Publicación» (no cambia el esquema: solo la posición en pantalla).
    campoEncabezado(
      "encabezadoPublicacion",
      "Publicación",
      "Define cómo aparece el producto en la web. Para guardar como borrador o publicar, usa los botones de arriba.",
      true,
    ),
    campoMiniatura("miniatura", {
      campo: "galeria",
      etiqueta: "Miniatura del producto",
      textoVacio:
        "Aún no hay foto principal. La primera foto de la galería (pestaña «Fotografías y documentos») es la que se muestra.",
    }),
    {
      name: "admitePedido",
      type: "checkbox",
      label: "Admite pedido",
      defaultValue: true,
      admin: {
        position: "sidebar",
        description:
          "Si se apaga, la ficha muestra solo «Pedir información» y el producto no se puede agregar a «Mi pedido».",
      },
    },
    {
      name: "destacado",
      type: "checkbox",
      label: "Destacado en inicio",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
    // Columnas solo del listado (no guardan datos).
    {
      name: "estado",
      type: "ui",
      label: "Estado",
      admin: {
        components: {
          Field: "/components/panel/campo-vacio#CampoVacio",
          Cell: "/components/panel/celda-estado#CeldaEstado",
        },
      },
    },
    {
      name: "acciones",
      type: "ui",
      label: "Acciones",
      admin: {
        components: {
          Field: "/components/panel/campo-vacio#CampoVacio",
          Cell: "/components/panel/celda-acciones-producto#CeldaAccionesProducto",
        },
      },
    },
  ],
};

import type { CollectionConfig } from "payload";

import {
  escrituraPanel,
  lecturaPublicaOEditor,
  ocultoParaVentas,
} from "../lib/acceso-contenido.ts";
import { campoSlug } from "../lib/campo-slug.ts";
import { campoEncabezado } from "../lib/panel/campo-encabezado.ts";
import { campoMiniatura } from "../lib/panel/campo-miniatura.ts";
import { exigirIdentidadEnBorrador } from "../lib/exigir-identidad-borrador.ts";
import { hooksRevalidar } from "../lib/hooks-revalidar.ts";
import { celdaInsignia, celdaTitulo, columnaAcciones, columnaEstado, estadoVacio, filtrosSimples } from "../lib/panel/columnas-listado.ts";

export const Cultivos: CollectionConfig = {
  slug: "cultivos",
  labels: {
    singular: "Cultivo",
    plural: "Cultivos",
  },
  admin: {
    group: "Catálogo",
    hidden: ocultoParaVentas,
    useAsTitle: "nombre",
    // El listado pide solo las columnas visibles, no el documento completo (plan 07, F1-T02).
    enableListViewSelectAPI: true,
    defaultColumns: ["nombre", "destacado", "estado", "updatedAt", "acciones"],
    description: "Cultivos que se muestran en el sitio y se relacionan con productos y dosis.",
    components: {
      beforeListTable: [
        filtrosSimples({ unidad: ["cultivo encontrado", "cultivos encontrados"], estado: true }),
        estadoVacio({
          plural: "cultivos",
          tituloVacio: "Aún no hay cultivos",
          ayudaVacia:
            "Los cultivos se muestran en el sitio y se relacionan con productos y dosis.",
          textoCrear: "Crear cultivo",
        }),
      ],
    },
  },
  forceSelect: { nombre: true, slug: true, resumen: true, imagen: true, destacado: true, _status: true },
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
    // Solo ordenan la pantalla (encabezados, columnas con `row`, barra lateral): no cambian el esquema ni los datos (plan 07, F6-T03).
    campoEncabezado("encabezadoGeneral", "Información general", "Datos del cultivo que se muestran en su página del sitio."),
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
            components: { Cell: celdaTitulo({ coleccion: "cultivos", campoApoyo: "resumen", campoImagen: "imagen" }) },
          },
        },
        campoSlug(undefined, "50%"),
      ],
    },
    {
      name: "resumen",
      type: "textarea",
      label: "Resumen",
    },
    campoEncabezado("encabezadoImagen", "Imagen", "Foto principal del cultivo. El texto alternativo se edita en Medios."),
    {
      name: "imagen",
      type: "relationship",
      relationTo: "medios",
      label: "Imagen",
      filterOptions: {
        mimeType: { contains: "image/" },
      },
    },
    // Barra lateral: tarjeta «Publicación» (solo la posición en pantalla).
    campoEncabezado(
      "encabezadoPublicacion",
      "Publicación",
      "Define cómo aparece el cultivo en la web. Para guardar como borrador o publicar, usa los botones de arriba.",
      true,
    ),
    campoMiniatura("miniatura", {
      campo: "imagen",
      etiqueta: "Miniatura del cultivo",
      textoVacio: "Aún no hay imagen. Elígela en la sección «Imagen».",
    }),
    {
      name: "destacado",
      type: "checkbox",
      label: "Destacado en inicio",
      defaultValue: false,
      admin: { position: "sidebar", components: { Cell: celdaInsignia("Destacado en inicio") } },
    },
    // Columnas solo del listado (no guardan datos).
    columnaEstado(),
    columnaAcciones({ coleccion: "cultivos", campoNombre: "nombre", rutaPublica: "/cultivos/{slug}" }),
  ],
};

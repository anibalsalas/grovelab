import type { CollectionConfig } from "payload";

import {
  escrituraPanel,
  lecturaPublicaOEditor,
  ocultoParaVentas,
} from "../lib/acceso-contenido.ts";
import { exigirIdentidadEnBorrador } from "../lib/exigir-identidad-borrador.ts";
import { hooksRevalidar } from "../lib/hooks-revalidar.ts";
import { campoEncabezado } from "../lib/panel/campo-encabezado.ts";
import { celdaFecha, celdaTitulo, columnaAcciones, columnaEstado, estadoVacio, filtrosSimples } from "../lib/panel/columnas-listado.ts";

export const Noticias: CollectionConfig = {
  slug: "noticias",
  labels: {
    singular: "Noticia",
    plural: "Noticias",
  },
  admin: {
    group: "Contenido",
    hidden: ocultoParaVentas,
    useAsTitle: "titulo",
    // El listado pide solo las columnas visibles, no el documento completo (plan 07, F1-T02).
    enableListViewSelectAPI: true,
    defaultColumns: ["titulo", "fecha", "estado", "updatedAt", "acciones"],
    description: "Noticias del sitio. Un borrador no se publica hasta que lo publiques.",
    components: {
      beforeListTable: [
        filtrosSimples({
          unidad: ["noticia encontrada", "noticias encontradas"],
          estado: true,
          fecha: { campo: "fecha", etiqueta: "Publicada" },
        }),
        estadoVacio({
          plural: "noticias",
          tituloVacio: "Aún no hay noticias",
          ayudaVacia:
            "Las noticias se muestran en el sitio. Un borrador no se publica hasta que lo publiques.",
          textoCrear: "Crear noticia",
        }),
      ],
    },
  },
  forceSelect: { titulo: true, slug: true, resumen: true, fecha: true, _status: true },
  versions: {
    drafts: true,
  },
  // Los borradores no validan obligatorios; esto exige al menos el titulo para que no queden registros sin identidad (plan 07, D16).
  hooks: { ...hooksRevalidar, beforeValidate: [exigirIdentidadEnBorrador("titulo", "Título")] },
  access: {
    create: escrituraPanel,
    delete: escrituraPanel,
    read: lecturaPublicaOEditor,
    update: escrituraPanel,
  },
  fields: [
    // Solo ordenan la pantalla (encabezados, columnas con `row`, barra lateral): no cambian el esquema ni los datos (plan 07, F7-T02).
    campoEncabezado("encabezadoGeneral", "Información general", "Título de la noticia y su dirección en el sitio."),
    {
      type: "row",
      fields: [
        {
          name: "titulo",
          type: "text",
          label: "Título",
          required: true,
          admin: { width: "50%", components: { Cell: celdaTitulo({ coleccion: "noticias", campoApoyo: "resumen" }) } },
        },
        {
          name: "slug",
          type: "text",
          label: "Slug",
          required: true,
          unique: true,
          index: true,
          admin: { width: "50%" },
        },
      ],
    },
    campoEncabezado("encabezadoContenido", "Contenido", "Resumen breve y texto completo de la noticia."),
    {
      name: "resumen",
      type: "textarea",
      label: "Resumen",
    },
    {
      name: "cuerpo",
      type: "textarea",
      label: "Cuerpo",
      required: true,
    },
    // Barra lateral: tarjeta «Publicación» (solo la posición en pantalla).
    campoEncabezado(
      "encabezadoPublicacion",
      "Publicación",
      "Define cuándo aparece la noticia en la web. Para guardar como borrador o publicar, usa los botones de arriba.",
      true,
    ),
    {
      name: "fecha",
      type: "date",
      label: "Fecha de publicación",
      required: true,
      admin: {
        position: "sidebar",
        date: {
          pickerAppearance: "dayOnly",
          // Con el año: sin él, «dic 01» no dice de qué año es la noticia. Solo cambia cómo se ve, no lo que se guarda.
          displayFormat: "dd/MM/yyyy",
        },
        components: { Cell: celdaFecha() },
      },
    },
    // Columnas solo del listado (no guardan datos).
    columnaEstado(),
    columnaAcciones({ coleccion: "noticias", campoNombre: "titulo", rutaPublica: "/noticias/{slug}" }),
  ],
};

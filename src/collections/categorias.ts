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
import { celdaTitulo, columnaAcciones, columnaEstado, estadoVacio, filtrosSimples } from "../lib/panel/columnas-listado.ts";

export const Categorias: CollectionConfig = {
  slug: "categorias",
  labels: {
    singular: "Categoría",
    plural: "Categorías",
  },
  admin: {
    group: "Catálogo",
    hidden: ocultoParaVentas,
    useAsTitle: "nombre",
    // El listado pide solo las columnas visibles, no el documento completo (plan 07, F1-T02).
    enableListViewSelectAPI: true,
    defaultColumns: ["nombre", "orden", "estado", "updatedAt", "acciones"],
    description: "Categorías con las que se agrupan y filtran los productos del catálogo.",
    components: {
      beforeListTable: [
        filtrosSimples({ unidad: ["categoría encontrada", "categorías encontradas"], estado: true }),
        estadoVacio({
          plural: "categorías",
          tituloVacio: "Aún no hay categorías",
          ayudaVacia:
            "Las categorías agrupan y filtran los productos del catálogo. Crea una para poder clasificarlos.",
          textoCrear: "Crear categoría",
        }),
      ],
    },
  },
  forceSelect: { nombre: true, slug: true, descripcion: true, imagen: true, orden: true, _status: true },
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
    campoEncabezado(
      "encabezadoGeneral",
      "Información general",
      "Datos de la categoría con la que se agrupan y filtran los productos del catálogo.",
    ),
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
            components: { Cell: celdaTitulo({ coleccion: "categorias", campoApoyo: "descripcion", campoImagen: "imagen" }) },
          },
        },
        campoSlug("Se usa en /productos (filtro por categoría).", "50%"),
      ],
    },
    {
      name: "descripcion",
      type: "textarea",
      label: "Descripción",
    },
    campoEncabezado("encabezadoImagen", "Imagen", "Foto de la categoría. El texto alternativo se edita en Medios."),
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
      "Define cómo aparece la categoría en la web. Para guardar como borrador o publicar, usa los botones de arriba.",
      true,
    ),
    campoMiniatura("miniatura", {
      campo: "imagen",
      etiqueta: "Miniatura de la categoría",
      textoVacio: "Aún no hay imagen. Elígela en la sección «Imagen».",
    }),
    {
      name: "orden",
      type: "number",
      label: "Orden",
      defaultValue: 0,
      admin: {
        position: "sidebar",
        description: "Menor número aparece primero.",
      },
    },
    // Columnas solo del listado (no guardan datos).
    columnaEstado(),
    columnaAcciones({ coleccion: "categorias", campoNombre: "nombre", rutaPublica: "/productos?categoria={slug}" }),
  ],
};

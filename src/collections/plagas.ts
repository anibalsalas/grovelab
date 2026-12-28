import type { CollectionConfig } from "payload";

import {
  escrituraPanel,
  lecturaPublicaOEditor,
  ocultoParaVentas,
} from "../lib/acceso-contenido.ts";
import { campoSlug } from "../lib/campo-slug.ts";
import { campoEncabezado } from "../lib/panel/campo-encabezado.ts";
import { exigirIdentidadEnBorrador } from "../lib/exigir-identidad-borrador.ts";
import { hooksRevalidar } from "../lib/hooks-revalidar.ts";
import { celdaTitulo, columnaAcciones, columnaEstado, estadoVacio, filtrosSimples } from "../lib/panel/columnas-listado.ts";

export const Plagas: CollectionConfig = {
  slug: "plagas",
  labels: {
    singular: "Plaga",
    plural: "Plagas",
  },
  admin: {
    group: "Catálogo",
    hidden: ocultoParaVentas,
    useAsTitle: "nombre",
    // El listado pide solo las columnas visibles, no el documento completo (plan 07, F1-T02).
    enableListViewSelectAPI: true,
    defaultColumns: ["nombre", "estado", "updatedAt", "acciones"],
    description: "Plagas que se relacionan con productos y filas de la tabla de dosis.",
    components: {
      beforeListTable: [
        filtrosSimples({ unidad: ["plaga encontrada", "plagas encontradas"], estado: true }),
        estadoVacio({
          plural: "plagas",
          tituloVacio: "Aún no hay plagas",
          ayudaVacia:
            "Las plagas se relacionan con productos y con las filas de la tabla de dosis.",
          textoCrear: "Crear plaga",
        }),
      ],
    },
  },
  forceSelect: { nombre: true, slug: true, _status: true },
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
    // Solo ordenan la pantalla (encabezado y columnas con `row`): no cambian el esquema ni los datos (plan 07, F6-T03).
    campoEncabezado(
      "encabezadoGeneral",
      "Información general",
      "Las plagas se relacionan con productos y con las filas de su tabla de dosis. No tienen página propia en el sitio.",
    ),
    {
      type: "row",
      fields: [
        {
          name: "nombre",
          type: "text",
          label: "Nombre",
          required: true,
          admin: { width: "50%", components: { Cell: celdaTitulo({ coleccion: "plagas" }) } },
        },
        campoSlug(undefined, "50%"),
      ],
    },
    // Columnas solo del listado (no guardan datos). Las plagas no tienen página propia en el sitio.
    columnaEstado(),
    columnaAcciones({ coleccion: "plagas", campoNombre: "nombre" }),
  ],
};

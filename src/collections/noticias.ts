import type { CollectionConfig } from "payload";

import {
  escrituraPanel,
  lecturaPublicaOEditor,
  ocultoParaVentas,
} from "../lib/acceso-contenido.ts";
import { hooksRevalidar } from "../lib/hooks-revalidar.ts";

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
    defaultColumns: ["titulo", "fecha", "_status", "updatedAt"],
  },
  versions: {
    drafts: true,
  },
  hooks: hooksRevalidar,
  access: {
    create: escrituraPanel,
    delete: escrituraPanel,
    read: lecturaPublicaOEditor,
    update: escrituraPanel,
  },
  fields: [
    {
      name: "titulo",
      type: "text",
      label: "Título",
      required: true,
    },
    {
      name: "slug",
      type: "text",
      label: "Slug",
      required: true,
      unique: true,
      index: true,
    },
    {
      name: "fecha",
      type: "date",
      label: "Fecha de publicación",
      required: true,
      admin: {
        date: {
          pickerAppearance: "dayOnly",
        },
      },
    },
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
  ],
};

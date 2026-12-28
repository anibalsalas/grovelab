import type { CollectionConfig } from "payload";

import {
  escrituraPanel,
  ocultoParaVentas,
} from "../lib/acceso-contenido.ts";
import { campoEncabezado } from "../lib/panel/campo-encabezado.ts";
import {
  celdaFecha,
  celdaTextoCorto,
  celdaTitulo,
  columnaAcciones,
  estadoVacio,
  filtrosSimples,
} from "../lib/panel/columnas-listado.ts";

export const Consultas: CollectionConfig = {
  slug: "consultas",
  labels: {
    singular: "Consulta",
    plural: "Consultas",
  },
  admin: {
    group: "Gestión comercial",
    hidden: ocultoParaVentas,
    useAsTitle: "nombre",
    enableListViewSelectAPI: true,
    defaultColumns: ["fecha", "nombre", "productoConsulta", "mensaje", "acciones"],
    // Buscar por cliente, teléfono, producto consultado o texto del mensaje (datos personales: solo administrador y editor).
    listSearchableFields: ["nombre", "telefono", "productoConsulta", "mensaje"],
    description:
      "Mensajes enviados desde el formulario de contacto y desde las fichas de producto. Contienen datos personales.",
    components: {
      beforeListTable: [
        filtrosSimples({
          unidad: ["consulta encontrada", "consultas encontradas"],
          fecha: { campo: "createdAt", etiqueta: "Recibida" },
        }),
        estadoVacio({
          plural: "consultas",
          tituloVacio: "Aún no hay consultas",
          ayudaVacia:
            "Aquí llegan los mensajes enviados desde el formulario de contacto y desde las fichas de producto.",
        }),
      ],
    },
  },
  forceSelect: { createdAt: true, nombre: true, telefono: true, productoConsulta: true, mensaje: true },
  access: {
    create: () => false,
    read: escrituraPanel,
    update: escrituraPanel,
    delete: escrituraPanel,
  },
  fields: [
    // Solo ordenan la pantalla (encabezados y columnas con `row`): no cambian el esquema ni los datos (plan 07, F7-T02).
    campoEncabezado(
      "encabezadoContacto",
      "Datos de contacto",
      "Los envió la persona desde el sitio. Son datos personales: solo el administrador y el editor pueden verlos.",
    ),
    {
      type: "row",
      fields: [
        {
          name: "nombre",
          type: "text",
          label: "Nombre",
          required: true,
          admin: { width: "50%", components: { Cell: celdaTitulo({ coleccion: "consultas", campoApoyo: "telefono" }) } },
        },
        {
          name: "telefono",
          type: "text",
          label: "Teléfono",
          required: true,
          admin: { width: "50%" },
        },
      ],
    },
    campoEncabezado("encabezadoConsulta", "Consulta", "Lo que escribió la persona y, si vino desde una ficha, sobre qué producto."),
    {
      name: "mensaje",
      type: "textarea",
      label: "Mensaje",
      maxLength: 2000,
      admin: { components: { Cell: celdaTextoCorto("Sin mensaje") } },
    },
    {
      type: "row",
      fields: [
        {
          name: "productoConsulta",
          type: "text",
          label: "Producto (consulta desde ficha)",
          maxLength: 200,
          admin: { width: "50%", components: { Cell: celdaTextoCorto("Consulta general") } },
        },
        {
          name: "aceptoPolitica",
          type: "checkbox",
          label: "Aceptó política de privacidad",
          required: true,
          defaultValue: false,
          admin: { width: "50%" },
        },
      ],
    },
    // Columnas solo del listado (no guardan datos).
    {
      name: "fecha",
      type: "ui",
      label: "Fecha de recepción",
      admin: {
        components: {
          Field: "/components/panel/campo-vacio#CampoVacio",
          Cell: celdaFecha("createdAt"),
        },
      },
    },
    columnaAcciones({ coleccion: "consultas", campoNombre: "nombre", textoEditar: "Ver detalle" }),
  ],
};

import type { CollectionConfig } from "payload";

import {
  escrituraPanel,
  lecturaPublicaOEditor,
} from "../lib/acceso-contenido.ts";
import { normalizarWhatsapp } from "../lib/pedido/normalizar-whatsapp.ts";
import { exigirIdentidadEnBorrador } from "../lib/exigir-identidad-borrador.ts";
import { hooksRevalidar } from "../lib/hooks-revalidar.ts";
import { campoEncabezado } from "../lib/panel/campo-encabezado.ts";
import { celdaInsignia, celdaTitulo, columnaAcciones, columnaEstado, estadoVacio, filtrosSimples } from "../lib/panel/columnas-listado.ts";

export const ZonasComerciales: CollectionConfig = {
  slug: "zonas-comerciales",
  labels: {
    singular: "Zona comercial",
    plural: "Zonas comerciales",
  },
  admin: {
    group: "Gestión comercial",
    useAsTitle: "nombre",
    enableListViewSelectAPI: true,
    defaultColumns: ["nombre", "asesor", "numeroAutorizado", "orden", "estado", "acciones"],
    components: {
      beforeListTable: [
        filtrosSimples({ unidad: ["zona encontrada", "zonas encontradas"], estado: true }),
        estadoVacio({
          plural: "zonas comerciales",
          tituloVacio: "Aún no hay zonas comerciales",
          ayudaVacia:
            "Cada zona tiene su asesor comercial y los lugares que cubre. Los datos salen de lo que Grovelab confirme por escrito.",
          textoCrear: "Crear zona",
        }),
      ],
    },
    description:
      "Cada zona con su asesor. Los datos salen de lo que Grovelab confirme por escrito; no se copian de la web antigua sin validar.",
  },
  // Lo que las celdas del listado necesitan aunque no sean columnas (el número de WhatsApp no se trae).
  forceSelect: {
    nombre: true,
    slug: true,
    cobertura: { lugar: true },
    asesorNombre: true,
    asesorCargo: true,
    numeroAutorizado: true,
    orden: true,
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
    // Solo ordenan la pantalla (encabezados, columnas con `row`, barra lateral): no cambian el esquema ni los datos (plan 07, F7-T02).
    campoEncabezado("encabezadoGeneral", "Información general", "Nombre de la zona y los lugares que cubre."),
    {
      type: "row",
      fields: [
        {
          name: "nombre",
          type: "text",
          label: "Nombre de la zona",
          required: true,
          admin: {
            width: "50%",
            components: {
              Cell: celdaTitulo({ coleccion: "zonas-comerciales", campoApoyo: "cobertura", subcampoApoyo: "lugar" }),
            },
          },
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
    {
      name: "cobertura",
      type: "array",
      label: "Cobertura",
      admin: {
        description:
          "Departamentos o ciudades que atiende la zona, en el orden en que se muestran.",
      },
      labels: {
        singular: "Lugar",
        plural: "Lugares",
      },
      fields: [
        {
          name: "lugar",
          type: "text",
          label: "Lugar",
          required: true,
          maxLength: 80,
        },
      ],
    },
    campoEncabezado("encabezadoAsesor", "Asesor comercial", "Quién atiende la zona. Los dos datos son opcionales."),
    {
      type: "row",
      fields: [
        {
          name: "asesorNombre",
          type: "text",
          label: "Nombre del asesor",
          admin: {
            width: "50%",
            description: "Opcional. Sin nombre se muestra «Asesor comercial».",
          },
        },
        {
          name: "asesorCargo",
          type: "text",
          label: "Cargo del asesor",
          admin: {
            width: "50%",
            description: "Opcional (por ejemplo, RTC).",
          },
        },
      ],
    },
    campoEncabezado(
      "encabezadoContacto",
      "Contacto",
      "Número al que llegan los pedidos de esta zona cuando está autorizado; si no, van al número general.",
    ),
    {
      name: "whatsapp",
      type: "text",
      label: "WhatsApp de la zona",
      admin: {
        description:
          "Celular de 9 dígitos o con código de país (+51…). Solo se muestra en la web si marcas «Número autorizado para publicar».",
      },
      validate: (valor: string | null | undefined) => {
        if (!valor || valor.trim() === "") {
          return true;
        }
        return normalizarWhatsapp(valor)
          ? true
          : "Ingresa un número válido: 9 dígitos o con código de país (de 9 a 15 dígitos).";
      },
      access: {
        // Lectura pública solo si Grovelab autorizó publicar este número.
        read: ({ req, doc }) =>
          Boolean(req.user) || doc?.numeroAutorizado === true,
      },
    },
    // Barra lateral: tarjeta «Publicación» (solo la posición en pantalla).
    campoEncabezado(
      "encabezadoPublicacion",
      "Publicación",
      "Define cómo aparece la zona en la web. Para guardar como borrador o publicar, usa los botones de arriba.",
      true,
    ),
    {
      name: "numeroAutorizado",
      type: "checkbox",
      label: "Número autorizado para publicar",
      defaultValue: false,
      admin: {
        components: { Cell: celdaInsignia("Número publicado", "Sin publicar") },
        position: "sidebar",
        description:
          "Márcalo solo con autorización escrita de Grovelab y de la persona. Sin la marca, el número no sale del servidor y el pedido de esta zona va al número general.",
      },
    },
    {
      name: "orden",
      type: "number",
      label: "Orden",
      defaultValue: 0,
      admin: {
        position: "sidebar",
      },
    },
    // Columnas solo del listado (no guardan datos).
    {
      name: "asesor",
      type: "ui",
      label: "Asesor",
      admin: {
        components: {
          Field: "/components/panel/campo-vacio#CampoVacio",
          Cell: "/components/panel/celda-asesor-zona#CeldaAsesorZona",
        },
      },
    },
    columnaEstado(),
    columnaAcciones({ coleccion: "zonas-comerciales", campoNombre: "nombre", rutaPublica: "/zonas-comerciales" }),
  ],
};

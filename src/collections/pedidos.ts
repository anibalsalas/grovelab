import type { CollectionConfig } from "payload";

import {
  accesoPedidos,
  nadieEditaCampo,
  rolDe,
  soloAdministrador,
} from "../lib/acceso-contenido.ts";
import { campoEncabezado } from "../lib/panel/campo-encabezado.ts";
import { celdaFecha, estadoVacio } from "../lib/panel/columnas-listado.ts";

/**
 * Pedidos enviados desde la web. Se crean solo desde el servidor (Server Action,
 * con datos ya validados): `create: () => false` cierra la API pública. El equipo
 * solo cambia el estado y la nota interna; el contenido del pedido no se edita.
 *
 * Presentación (plan 07, F7): listado con columnas propias, filtros en línea y detalle en tarjetas.
 * Las filas (`row`), los bloques (`collapsible`) y los campos `ui` solo ordenan la pantalla: no
 * guardan datos ni cambian el esquema.
 */
export const Pedidos: CollectionConfig = {
  slug: "pedidos",
  labels: {
    singular: "Pedido",
    plural: "Pedidos",
  },
  admin: {
    group: "Gestión comercial",
    useAsTitle: "id",
    // El listado pide solo las columnas visibles (más lo de `forceSelect`), no el documento completo.
    enableListViewSelectAPI: true,
    // La fecha va en una columna propia (`fecha`): declarar `createdAt` a mano haría que Payload quite su índice.
    defaultColumns: ["pedido", "fecha", "nombre", "productos", "estado", "unidades", "acciones"],
    // Buscar por número de pedido, cliente, teléfono, ciudad o producto pedido (datos que solo ven administrador y ventas).
    listSearchableFields: ["id", "nombre", "telefono", "ciudad", "items.nombreProducto"],
    description:
      "Solicitudes de cotización enviadas desde la web. No son ventas: no llevan precios. Contienen datos personales: solo administrador y ventas.",
    components: {
      // Filtros (estado, zona, fechas, orden) sobre la tabla y panel «Detalle de solicitud» a su derecha.
      beforeListTable: [
        "/components/panel/filtros-pedidos#FiltrosPedidos",
        "/components/panel/panel-detalle-pedido#PanelDetallePedido",
        estadoVacio({
          plural: "pedidos",
          tituloVacio: "Aún no hay pedidos",
          ayudaVacia:
            "Aquí aparecen las solicitudes que los visitantes envían desde el sitio por WhatsApp. Son solicitudes de cotización, no ventas.",
        }),
      ],
    },
    hidden: ({ user }) => {
      const rol = rolDe(user);
      return rol !== "administrador" && rol !== "ventas";
    },
  },
  forceSelect: {
    createdAt: true,
    estado: true,
    nombre: true,
    ciudad: true,
    items: { nombreProducto: true, cantidad: true },
  },
  access: {
    create: () => false,
    read: accesoPedidos,
    update: accesoPedidos,
    delete: soloAdministrador,
  },
  fields: [
    // ——— Detalle de la solicitud (pantalla de edición) ———
    {
      name: "encabezadoPedido",
      type: "ui",
      admin: {
        components: {
          Field: "/components/panel/encabezado-pedido#EncabezadoPedido",
        },
      },
    },
    {
      type: "collapsible",
      label: "Datos de contacto",
      admin: { initCollapsed: false },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "nombre",
              type: "text",
              label: "Cliente",
              access: { update: nadieEditaCampo },
              admin: {
                readOnly: true,
                width: "50%",
                description: "Vacío si se envió sin datos personales (sin política publicada).",
                components: {
                  // Nombre y ciudad en el listado.
                  Cell: "/components/panel/celda-cliente-pedido#CeldaClientePedido",
                },
              },
            },
            {
              name: "telefono",
              type: "text",
              label: "Teléfono",
              access: { update: nadieEditaCampo },
              admin: { readOnly: true, width: "50%" },
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "ciudad",
              type: "text",
              label: "Ciudad",
              maxLength: 80,
              access: { update: nadieEditaCampo },
              admin: { readOnly: true, width: "50%" },
            },
            {
              name: "zona",
              type: "relationship",
              relationTo: "zonas-comerciales",
              label: "Zona",
              access: { update: nadieEditaCampo },
              admin: { readOnly: true, width: "50%" },
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "cultivo",
              type: "relationship",
              relationTo: "cultivos",
              label: "Cultivo",
              access: { update: nadieEditaCampo },
              admin: { readOnly: true, width: "50%" },
            },
            {
              name: "hectareas",
              type: "number",
              label: "Hectáreas",
              min: 0.1,
              max: 100000,
              access: { update: nadieEditaCampo },
              admin: { readOnly: true, width: "50%" },
            },
          ],
        },
      ],
    },
    {
      type: "collapsible",
      label: "Productos solicitados",
      admin: { initCollapsed: false },
      fields: [
        {
          name: "productosSolicitados",
          type: "ui",
          admin: {
            components: {
              Field: "/components/panel/productos-pedido#ProductosPedido",
            },
          },
        },
        {
          name: "items",
          type: "array",
          label: "Productos",
          access: { update: nadieEditaCampo },
          admin: {
            readOnly: true,
            // Se muestra en la tabla de arriba; el campo sigue en el formulario (sin cambios), solo oculto.
            hidden: true,
            description:
              "Nombre y presentación se copiaron al enviar el pedido, para que no cambien si luego se edita el producto.",
          },
          labels: { singular: "Producto", plural: "Productos" },
          fields: [
            {
              name: "producto",
              type: "relationship",
              relationTo: "productos",
              label: "Producto",
            },
            {
              name: "nombreProducto",
              type: "text",
              label: "Nombre",
              required: true,
            },
            {
              name: "presentacion",
              type: "text",
              label: "Presentación",
              required: true,
            },
            {
              name: "cantidad",
              type: "number",
              label: "Cantidad",
              required: true,
              min: 1,
              max: 9999,
            },
          ],
        },
      ],
    },
    {
      type: "collapsible",
      label: "Seguimiento interno",
      admin: { initCollapsed: false },
      fields: [
        {
          name: "notaInterna",
          type: "textarea",
          label: "Nota interna",
          admin: {
            description: "Solo la ve el equipo. No se muestra en la web.",
          },
        },
      ],
    },
    // ——— Barra lateral: seguimiento ———
    campoEncabezado(
      "encabezadoSeguimiento",
      "Seguimiento",
      "Cambia el estado de la solicitud a medida que la atiendes.",
      true,
    ),
    {
      name: "estado",
      type: "select",
      label: "Estado",
      required: true,
      defaultValue: "nuevo",
      index: true,
      options: [
        { label: "Nuevo", value: "nuevo" },
        { label: "Contactado", value: "contactado" },
        { label: "Cotizado", value: "cotizado" },
        { label: "Cerrado", value: "cerrado" },
        { label: "Descartado", value: "descartado" },
      ],
      admin: {
        position: "sidebar",
        components: {
          // Insignia con ícono en el listado.
          Cell: "/components/panel/celda-estado-pedido#CeldaEstadoPedido",
        },
      },
    },
    {
      name: "destino",
      type: "select",
      label: "Número que recibió el mensaje",
      options: [
        { label: "Asesor de la zona", value: "zona" },
        { label: "Número general", value: "general" },
      ],
      access: { update: nadieEditaCampo },
      admin: {
        readOnly: true,
        position: "sidebar",
        description: "Solo se guarda el tipo de destino, no el número.",
      },
    },
    {
      name: "aceptoPolitica",
      type: "checkbox",
      label: "Aceptó la política de privacidad",
      defaultValue: false,
      access: { update: nadieEditaCampo },
      admin: { readOnly: true, position: "sidebar" },
    },
    // ——— Columnas solo del listado (no guardan datos) ———
    {
      name: "pedido",
      type: "ui",
      label: "Pedido",
      admin: {
        components: {
          Field: "/components/panel/campo-vacio#CampoVacio",
          Cell: "/components/panel/celda-pedido-numero#CeldaPedidoNumero",
        },
      },
    },
    {
      name: "fecha",
      type: "ui",
      label: "Fecha de solicitud",
      admin: {
        components: {
          Field: "/components/panel/campo-vacio#CampoVacio",
          Cell: celdaFecha("createdAt"),
        },
      },
    },
    {
      name: "productos",
      type: "ui",
      label: "Productos",
      admin: {
        components: {
          Field: "/components/panel/campo-vacio#CampoVacio",
          Cell: "/components/panel/celda-productos-pedido#CeldaProductosPedido",
        },
      },
    },
    {
      name: "unidades",
      type: "ui",
      label: "Unidades",
      admin: {
        components: {
          Field: "/components/panel/campo-vacio#CampoVacio",
          Cell: "/components/panel/celda-unidades-pedido#CeldaUnidadesPedido",
        },
      },
    },
    {
      name: "acciones",
      type: "ui",
      label: "Acción",
      admin: {
        components: {
          Field: "/components/panel/campo-vacio#CampoVacio",
          Cell: "/components/panel/celda-acciones-pedido#CeldaAccionesPedido",
        },
      },
    },
  ],
};

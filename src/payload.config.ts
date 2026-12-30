import path from "node:path";
import { fileURLToPath } from "node:url";

import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { es } from "@payloadcms/translations/languages/es";
import { buildConfig } from "payload";
import sharp from "sharp";

import { Categorias } from "./collections/categorias.ts";
import { Consultas } from "./collections/consultas.ts";
import { Cultivos } from "./collections/cultivos.ts";
import { Medios } from "./collections/medios.ts";
import { Noticias } from "./collections/noticias.ts";
import { Pedidos } from "./collections/pedidos.ts";
import { Plagas } from "./collections/plagas.ts";
import { Productos } from "./collections/productos.ts";
import { Users } from "./collections/users.ts";
import { ZonasComerciales } from "./collections/zonas-comerciales.ts";
import { TextosSitio } from "./globals/textos-sitio.ts";
import { rolDe } from "./lib/acceso-contenido.ts";
import { normalizarDatabaseUrl } from "./lib/normalizar-database-url.ts";
import { layoutPorRol } from "./lib/panel/dashboard.ts";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    // Sin Gravatar: el valor por defecto de Payload pide la foto a gravatar.com en cada
    // página del panel, enviando a un tercero el hash del correo del usuario (plan 07, F1-T01).
    avatar: "default",
    // Tema claro fijo: el sitio público no tiene tema oscuro (plan 07, D1; panel.css).
    theme: "light",
    // Pantalla de acceso con la identidad de Grovelab. Usa solo las extensiones
    // soportadas por Payload: la autenticación nativa no se toca (docs/planes: acceso).
    meta: {
      titleSuffix: "— Grovelab",
    },
    components: {
      graphics: {
        Logo: "/components/acceso/logo-acceso#LogoAcceso",
        // Ícono de casa al inicio de las migas, con nombre accesible (plan 07, F4).
        Icon: "/components/panel/icono-inicio#IconoInicio",
      },
      // Logotipo y grupo «General» (Inicio) al principio del menú lateral (plan 07, F4).
      beforeNavLinks: [
        "/components/panel/logo-menu#LogoMenu",
        "/components/panel/enlace-inicio#EnlaceInicio",
      ],
      // Encabezado: «Ver sitio público» y menú de cuenta (nombre, rol, Mi cuenta, Cerrar sesión).
      // Payload los pinta en orden inverso: así «Ver sitio público» queda a la izquierda y la cuenta
      // al extremo derecho, con el mismo orden para la vista y para el teclado.
      actions: [
        "/components/panel/menu-cuenta#MenuCuenta",
        "/components/panel/ver-sitio#VerSitio",
      ],
      // Nombre accesible para las casillas de selección de los listados, que Payload deja sin nombre (F8-T02).
      providers: ["/components/panel/etiquetas-seleccion#EtiquetasSeleccion"],
      beforeLogin: ["/components/acceso/presentacion-acceso#PresentacionAcceso"],
      afterLogin: ["/components/acceso/pie-acceso#PieAcceso"],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    // «Panel de control»: widgets propios en lugar de la rejilla genérica de colecciones (plan 07, F3).
    // El diseño inicial depende del rol; cada widget comprueba además los permisos de quien lo ve.
    dashboard: {
      widgets: [
        { slug: "panel-encabezado", label: "Encabezado", Component: "/components/panel/dashboard-encabezado#DashboardEncabezado" },
        { slug: "panel-indicadores", label: "Indicadores", Component: "/components/panel/dashboard-indicadores#DashboardIndicadores" },
        { slug: "panel-accesos", label: "Accesos rápidos", Component: "/components/panel/dashboard-accesos#DashboardAccesos" },
        { slug: "panel-pedidos-recientes", label: "Pedidos recientes", Component: "/components/panel/dashboard-pedidos#DashboardPedidos" },
        { slug: "panel-consultas-recientes", label: "Consultas recientes", Component: "/components/panel/dashboard-consultas#DashboardConsultas" },
      ],
      defaultLayout: ({ req }) => layoutPorRol(rolDe(req.user)),
    },
  },
  // El orden decide el del menú lateral (grupos y elementos): Catálogo, Gestión comercial,
  // Contenido y Administración (plan 07, F4).
  collections: [
    Productos,
    Categorias,
    Cultivos,
    Plagas,
    Medios,
    Pedidos,
    Consultas,
    ZonasComerciales,
    Noticias,
    Users,
  ],
  globals: [TextosSitio],
  editor: lexicalEditor(),
  plugins: [
    // Sin BLOB_READ_WRITE_TOKEN (desarrollo local sin cuenta de Vercel Blob todavía),
    // el plugin queda desactivado y Medios usa disco local vía Payload por defecto.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: {
        medios: true,
      },
      token: process.env.BLOB_READ_WRITE_TOKEN ?? "",
    }),
  ],
  // Necesario para generar la miniatura de Medios (`imageSizes`).
  sharp,
  secret: process.env.PAYLOAD_SECRET ?? "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  graphQL: {
    disable: true,
  },
  i18n: {
    supportedLanguages: { es },
    fallbackLanguage: "es",
    // Textos de las pantallas de recuperación de contraseña: Payload los trae en Título Capitalizado
    // («Restablecer Contraseña»), distinto de la pantalla de acceso, que usa mayúscula solo al inicio (plan 07, F8-T03).
    translations: {
      es: {
        authentication: {
          confirmPassword: "Confirmar contraseña",
          emailSent: "Correo enviado",
          newPassword: "Nueva contraseña",
          resetPassword: "Restablecer contraseña",
          resetYourPassword: "Restablecer tu contraseña",
        },
      },
    },
  },
  db: postgresAdapter({
    pool: {
      connectionString: normalizarDatabaseUrl(process.env.DATABASE_URL ?? ""),
    },
    push: false,
    migrationDir: path.resolve(dirname, "migrations"),
  }),
});

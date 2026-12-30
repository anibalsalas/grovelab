/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
/* DO NOT MODIFY IT BECAUSE IT COULD BE REWRITTEN AT ANY TIME. */
import config from "@payload-config";
import "@payloadcms/next/css";
import { handleServerFunctions, RootLayout } from "@payloadcms/next/layouts";
import type { ServerFunctionClient } from "payload";
import React from "react";

import { fuenteTexto, fuenteTitular } from "../(frontend)/fuentes";
import { importMap } from "./admin/importMap.js";
import "./acceso.css";
import "./panel-iconos.css";
import "./panel.css";
import "./panel-menu.css";
import "./panel-edicion.css";
import "./panel-listados.css";

type Args = {
  children: React.ReactNode;
};

const serverFunction: ServerFunctionClient = async function (args) {
  "use server";
  return handleServerFunctions({
    ...args,
    config,
    importMap,
  });
};

const Layout = ({ children }: Args) => (
  <RootLayout
    config={config}
    // Variables de Fraunces e Inter en <html>: así llegan a todo el panel, incluidos
    // modales y menús que Payload pinta fuera del contenido (panel.css y acceso.css).
    htmlProps={{ className: `${fuenteTitular.variable} ${fuenteTexto.variable}` }}
    importMap={importMap}
    serverFunction={serverFunction}
  >
    {children}
  </RootLayout>
);

export default Layout;

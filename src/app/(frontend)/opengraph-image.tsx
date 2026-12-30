import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

export const alt = "Grovelab — Productos para el agro";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// El logo no depende de datos de la petición: se lee una sola vez a nivel de módulo
// (no en cada visita) como recomienda la guía local de `opengraph-image`.
const logoBase64 = await readFile(
  join(process.cwd(), "src/images/grovelab-logo.png"),
  "base64",
);
const logoSrc = `data:image/png;base64,${logoBase64}`;

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 40,
          backgroundColor: "#f7f5f0",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- next/og exige <img>, no next/image */}
        <img src={logoSrc} width={320} height={114} alt="" />
        <div
          style={{
            display: "flex",
            fontSize: 40,
            color: "#2a2b2c",
          }}
        >
          Productos para el agro
        </div>
      </div>
    ),
    { ...size },
  );
}

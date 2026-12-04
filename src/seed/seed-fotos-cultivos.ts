/**
 * Sube a Medios las fotografías de cultivos con licencia verificada (docs/recursos/cultivos/*.webp,
 * descritas en src/content/licencias-imagenes-cultivos.json) y las asocia a su cultivo.
 *
 * No destructivo e idempotente:
 *  - Solo completa cultivos que NO tienen imagen: nunca reemplaza una existente (las de Palto,
 *    Arándano y Vid, entregadas por Grovelab, quedan intactas).
 *  - No crea ni borra cultivos, ni toca relaciones, fichas técnicas o dosis.
 *  - Solo usa entradas del manifiesto con estadoVerificacion "verificada".
 *
 * Seguridad: se niega a correr con NODE_ENV=production y, si DATABASE_URL no es local, exige
 * `--confirmar-base-remota` (el script no imprime la cadena de conexión).
 * Ejecutar: npm run seed:fotos-cultivos
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { getPayload } from "payload";

import config from "../payload.config.ts";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(dirname, "../..");
const RUTA_MANIFIESTO = path.join(RAIZ, "src/content/licencias-imagenes-cultivos.json");

type EntradaManifiesto = {
  cultivoSlug: string;
  archivoLocal: string;
  textoAlternativo: string;
  estadoVerificacion: string;
  usoComercial: boolean;
};

function baseEsLocal(): boolean {
  return /localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL ?? "");
}

async function main() {
  if (process.env.NODE_ENV === "production") {
    console.error("seed:fotos-cultivos no se ejecuta con NODE_ENV=production.");
    process.exit(1);
  }
  if (!baseEsLocal() && !process.argv.includes("--confirmar-base-remota")) {
    console.error(
      "DATABASE_URL no apunta a una base local. Si de verdad quieres cargar las fotos en esa " +
        "base, vuelve a ejecutar con --confirmar-base-remota.",
    );
    process.exit(1);
  }

  const manifiesto = JSON.parse(fs.readFileSync(RUTA_MANIFIESTO, "utf8")) as {
    imagenes: EntradaManifiesto[];
  };
  const payload = await getPayload({ config });

  let subidas = 0;
  let conservadas = 0;
  let sinCultivo = 0;
  let omitidas = 0;

  for (const entrada of manifiesto.imagenes) {
    if (entrada.estadoVerificacion !== "verificada" || !entrada.usoComercial) {
      omitidas++;
      continue;
    }

    const encontrados = await payload.find({
      collection: "cultivos",
      limit: 1,
      depth: 0,
      where: { slug: { equals: entrada.cultivoSlug } },
    });
    const cultivo = encontrados.docs[0];
    if (!cultivo) {
      sinCultivo++;
      continue;
    }
    if (cultivo.imagen) {
      conservadas++;
      continue;
    }

    const archivo = path.join(RAIZ, entrada.archivoLocal);
    const data = fs.readFileSync(archivo);
    const medio = await payload.create({
      collection: "medios",
      data: { alt: entrada.textoAlternativo },
      file: {
        data,
        mimetype: "image/webp",
        name: `cultivo-${entrada.cultivoSlug}.webp`,
        size: data.length,
      },
    });

    await payload.update({
      collection: "cultivos",
      id: cultivo.id,
      data: { imagen: medio.id },
      draft: false,
    });
    subidas++;
  }

  console.log(
    `Fotos subidas y asociadas: ${subidas}. Cultivos que ya tenían imagen (conservados): ${conservadas}. ` +
      `Sin cultivo en la base: ${sinCultivo}. Omitidas por verificación: ${omitidas}.`,
  );
  process.exit(0);
}

try {
  await main();
} catch (error: unknown) {
  console.error("Error en seed:fotos-cultivos");
  console.error(error);
  process.exit(1);
}

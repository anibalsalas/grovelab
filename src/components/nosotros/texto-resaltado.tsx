import { Fragment } from "react";

type TextoResaltadoProps = {
  texto: string;
  /** Fragmentos literales del texto que se destacan con `<strong>`. */
  resaltar: (string | null | undefined)[];
  claseResaltado?: string;
};

function escapar(fragmento: string): string {
  return fragmento.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Destaca fragmentos del texto del panel sin cambiar ni una palabra. */
export function TextoResaltado({ texto, resaltar, claseResaltado }: TextoResaltadoProps) {
  const fragmentos = resaltar.filter((f): f is string => Boolean(f?.trim()));
  if (fragmentos.length === 0) return <>{texto}</>;

  const patron = new RegExp(`(${fragmentos.map(escapar).join("|")})`, "g");
  return (
    <>
      {texto.split(patron).map((parte, indice) =>
        fragmentos.includes(parte) ? (
          <strong key={indice} className={claseResaltado}>
            {parte}
          </strong>
        ) : (
          <Fragment key={indice}>{parte}</Fragment>
        ),
      )}
    </>
  );
}

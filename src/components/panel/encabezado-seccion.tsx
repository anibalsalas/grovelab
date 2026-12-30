import estilos from "./formulario-producto.module.css";

type Props = {
  titulo: string;
  descripcion?: string;
};

/**
 * Título y ayuda al inicio de cada pestaña del formulario y de la tarjeta «Publicación».
 * Se registra como `Field` de un campo `ui` (ver `lib/panel/campo-encabezado.ts`).
 */
export function EncabezadoSeccion({ titulo, descripcion }: Props) {
  return (
    <div className={estilos.encabezado}>
      <h2 className={estilos.titulo}>{titulo}</h2>
      {descripcion ? <p className={estilos.descripcion}>{descripcion}</p> : null}
    </div>
  );
}

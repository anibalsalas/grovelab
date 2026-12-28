import estilos from "./detalle-pedido.module.css";

type Item = { nombreProducto?: unknown; presentacion?: unknown; cantidad?: unknown };
type Props = { data?: Record<string, unknown> };

const texto = (valor: unknown) => (typeof valor === "string" && valor.trim() ? valor : "—");

/**
 * Tabla de solo lectura con los productos de un pedido (nombre y presentación copiados al enviarlo,
 * no cambian si luego se edita el producto). Reemplaza la vista en filas del campo `items`, que sigue
 * en el formulario pero oculto: sus datos no se tocan.
 */
export function ProductosPedido({ data }: Props) {
  const items = Array.isArray(data?.items) ? (data.items as Item[]) : [];
  if (items.length === 0) {
    return <p className={estilos.vacio}>Este pedido no tiene productos.</p>;
  }
  return (
    <div className={estilos.tablaEnvoltura}>
      <table className={estilos.tabla}>
        <caption className={estilos.soloLectores}>Productos solicitados</caption>
        <thead>
          <tr>
            <th scope="col">Producto</th>
            <th scope="col">Presentación</th>
            <th scope="col" className={estilos.derecha}>
              Cantidad
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, indice) => (
            <tr key={indice}>
              <td>{texto(item.nombreProducto)}</td>
              <td>{texto(item.presentacion)}</td>
              <td className={estilos.derecha}>
                {typeof item.cantidad === "number" ? item.cantidad.toLocaleString("es-PE") : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

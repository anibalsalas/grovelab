import ficha from "@/styles/ficha-producto.module.css";

export type FilaComposicion = {
  id?: string | null;
  elemento: string;
  valor: string;
};

type TablaComposicionProps = {
  filas: FilaComposicion[];
  tituloId?: string;
  /** Dentro de pestañas el título lo da la pestaña. */
  conTitulo?: boolean;
};

export function TablaComposicion({
  filas,
  tituloId = "tabla-composicion",
  conTitulo = true,
}: TablaComposicionProps) {
  if (filas.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby={conTitulo ? tituloId : undefined}
      aria-label={conTitulo ? undefined : "Composición"}
    >
      {conTitulo ? (
        <h2 id={tituloId} className="font-titular text-xl text-marca">
          Composición
        </h2>
      ) : null}
      <div className={ficha.tablaDosisContenedor}>
        <table className={`${ficha.tablaDosis} ${ficha.tablaComposicion}`}>
          <caption className="sr-only">Composición del producto</caption>
          <thead>
            <tr>
              <th scope="col">Elemento</th>
              <th scope="col">Porcentaje o concentración</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((fila) => (
              <tr key={fila.id ?? `${fila.elemento}-${fila.valor}`}>
                <th scope="row">{fila.elemento}</th>
                <td>{fila.valor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

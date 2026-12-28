import estilos from "./esqueleto-pedido.module.css";

/**
 * Silueta de «Mi pedido» mientras el servidor prepara la página: filas del pedido y tarjeta
 * del formulario con las mismas medidas que las reales (sin saltos de diseño). Los bloques
 * son decorativos; el estado lo anuncia el texto accesible.
 */
export function EsqueletoPedido() {
  return (
    <div role="status" aria-busy="true" className={estilos.raiz}>
      <p className="sr-only">Cargando tu pedido…</p>

      <ul className={estilos.filas} aria-hidden="true">
        {[0, 1].map((i) => (
          <li key={i} className={estilos.fila}>
            <div className={estilos.textos}>
              <span className={`${estilos.bloque} ${estilos.titulo}`} />
              <span className={`${estilos.bloque} ${estilos.subtitulo}`} />
            </div>
            <span className={`${estilos.bloque} ${estilos.cantidad}`} />
          </li>
        ))}
      </ul>

      <div className={estilos.tarjeta} aria-hidden="true">
        <span className={`${estilos.bloque} ${estilos.tituloTarjeta}`} />
        <span className={`${estilos.bloque} ${estilos.campo}`} />
        <span className={`${estilos.bloque} ${estilos.campo}`} />
        <span className={`${estilos.bloque} ${estilos.boton}`} />
      </div>
    </div>
  );
}

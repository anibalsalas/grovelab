const SIZES_MARCO = [
  { minRem: 56, vw: 33 },
  { minRem: 40, vw: 50 },
];
const VW_MOVIL = 100;

/**
 * `sizes` de la foto de una tarjeta de producto: el marco es cuadrado pero la foto se
 * muestra completa (`object-contain`), así que su ancho real pintado es
 * `anchoFoto/altoFoto` del marco (casi siempre un envase, más alto que ancho). Sin esto,
 * `sizes` pedía el ancho del marco entero y sobrestimaba 2 a 3 veces (plan 08, F3-T03).
 */
export function sizesTarjetaProducto(
  width?: number | null,
  height?: number | null,
): string {
  const proporcion = width && height && height > 0 ? Math.min(1, width / height) : 1;
  const porMarco = (vw: number) => `${Math.round(vw * proporcion)}vw`;

  return [
    ...SIZES_MARCO.map(({ minRem, vw }) => `(min-width: ${minRem}rem) ${porMarco(vw)}`),
    porMarco(VW_MOVIL),
  ].join(", ");
}

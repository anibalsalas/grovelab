/** «1 unidad», «12 unidades». */
export function textoUnidades(total: number): string {
  return total === 1 ? "1 unidad" : `${total} unidades`;
}

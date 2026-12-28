import type { Where } from "payload";

/**
 * Lógica pura de los filtros en línea de los listados del panel (plan 07, F5 y F7).
 * Usa el mismo formato que el constructor de filtros nativo de Payload
 * (`and` → `or` → condición), así los dos conviven sin pisarse.
 */

type Nodo = Record<string, unknown>;

function esNodo(valor: unknown): valor is Nodo {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

/** Valor de la condición `operador` de un campo dentro del filtro, o cadena vacía si no hay. */
export function valorDeCondicion(where: Where | undefined, campo: string, operador: string): string {
  if (!esNodo(where)) {
    return "";
  }
  for (const [clave, valor] of Object.entries(where)) {
    if (clave === "and" || clave === "or") {
      if (Array.isArray(valor)) {
        for (const hijo of valor) {
          const encontrado = valorDeCondicion(hijo as Where, campo, operador);
          if (encontrado) {
            return encontrado;
          }
        }
      }
    } else if (clave === campo) {
      // `valor` es un `WhereField` de Payload; se lee como objeto genérico porque el operador llega por nombre.
      const condicion: unknown = valor;
      if (esNodo(condicion) && condicion[operador] !== undefined) {
        return String(condicion[operador]);
      }
    }
  }
  return "";
}

/** Valor `equals` de un campo dentro del filtro, o cadena vacía si no hay. */
export function valorDeFiltro(where: Where | undefined, campo: string): string {
  return valorDeCondicion(where, campo, "equals");
}

function quitarCondicion(nodo: unknown, campo: string, operador: string): Nodo | undefined {
  if (!esNodo(nodo)) {
    return undefined;
  }
  const salida: Nodo = {};
  for (const [clave, valor] of Object.entries(nodo)) {
    if (clave === "and" || clave === "or") {
      const hijos = Array.isArray(valor)
        ? valor.map((hijo) => quitarCondicion(hijo, campo, operador)).filter((hijo) => hijo !== undefined)
        : [];
      if (hijos.length > 0) {
        salida[clave] = hijos;
      }
    } else if (clave === campo && esNodo(valor) && Object.hasOwn(valor, operador)) {
      // Se quita solo este operador; si el campo tenía otros (p. ej. el otro extremo de un rango), se conservan.
      const resto = Object.fromEntries(Object.entries(valor).filter(([nombre]) => nombre !== operador));
      if (Object.keys(resto).length > 0) {
        salida[clave] = resto;
      }
    } else {
      salida[clave] = valor;
    }
  }
  return Object.keys(salida).length > 0 ? salida : undefined;
}

/**
 * Devuelve el filtro con la condición `campo operador valor` (o sin ella si `valor` está vacío),
 * conservando las demás condiciones que ya hubiera, incluidas otras del mismo campo con otro operador.
 */
export function conCondicion(where: Where | undefined, campo: string, operador: string, valor: string): Where {
  const resto = quitarCondicion(where, campo, operador);
  const existentes = Array.isArray(resto?.and) ? (resto.and as Where[]) : resto ? [resto as Where] : [];
  const condiciones = valor ? [...existentes, { or: [{ [campo]: { [operador]: valor } }] }] : existentes;
  return condiciones.length > 0 ? { and: condiciones } : {};
}

/** Igual que `conCondicion` con el operador `equals`. */
export function conFiltro(where: Where | undefined, campo: string, valor: string): Where {
  return conCondicion(where, campo, "equals", valor);
}

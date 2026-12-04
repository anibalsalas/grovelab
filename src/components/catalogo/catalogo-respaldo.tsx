import { paginar, type ProductoCatalogo } from "@/lib/catalogo-productos.ts";

import estilos from "./catalogo.module.css";
import respaldo from "./catalogo-respaldo.module.css";
import { TarjetaProductoCatalogo } from "./tarjeta-producto-catalogo";

/**
 * Lo que trae el HTML pregenerado de /productos mientras el catálogo interactivo se hidrata
 * (`useSearchParams` obliga a envolverlo en `<Suspense>`). Son los productos reales de la
 * primera página, con enlaces, así que buscadores y lectores de pantalla ven contenido, y
 * usa las mismas clases de diseño que el catálogo para que no haya salto al hidratar.
 * Sin filtros: aplicar los de la URL es trabajo del catálogo interactivo.
 */
export function CatalogoRespaldo({ productos }: { productos: ProductoCatalogo[] }) {
  const { items } = paginar(productos, 1);

  return (
    <div className={estilos.catalogo}>
      <div className={respaldo.barra} aria-hidden="true" />
      <div className={estilos.disposicion}>
        <aside className={estilos.lateral} aria-hidden="true" />
        <section className={estilos.resultados} aria-label="Productos">
          <ul className={estilos.rejilla}>
            {items.map((producto, indice) => (
              <li key={producto.id}>
                <TarjetaProductoCatalogo
                  producto={producto}
                  carga={indice < 4 ? "alta" : undefined}
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

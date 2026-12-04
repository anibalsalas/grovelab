import { CintaSeccion } from "@/components/layout/cinta-seccion";
import { EncabezadoPagina } from "@/components/ui/encabezado-pagina";

/** Franja de título de /pedido. La comparten la página y su `loading.tsx`: así no hay salto al cargar. */
export function EncabezadoPedido() {
  return (
    <CintaSeccion tono="verde">
      <EncabezadoPagina
        destacado="Pedido"
        titulo="Mi pedido"
        descripcion="Revisa los productos, las presentaciones y las cantidades antes de enviar tu pedido."
      />
    </CintaSeccion>
  );
}

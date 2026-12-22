import { exige } from '@/lib/exige';
import { q } from '@/lib/db';
import type { Producto } from '@/lib/precio';
import Productos from './productos';
export const dynamic = 'force-dynamic';
export default async function Page() {
  await exige();
  const [ps, [a]] = await Promise.all([
    q<Producto>(`select p.id::int,p.codigo,p.nombre,p.categoria_id,p.categoria,p.medida,p.detalle,p.costo::float8,p.margen::float8,p.margen_usado::float8,p.precio_fijo::float8,p.precio::float8,p.agotado,p.foto,
      (select count(*)::int from kisai.disenos d where d.producto_id=p.id and not d.agotado) disenos,(select coalesce(sum(cantidad),0)::int from kisai.compra_items i where i.producto_id=p.id) comprado
      from kisai.v_productos p where p.activo order by p.categoria_orden,p.id`),
    q<{ r: number; d: number }>('select redondeo::float8 r,descuento_frecuente::float8 d from kisai.ajustes')]);
  return <Productos ps={ps} redondeo={a.r} descuento={a.d} />;
}

import { exige } from '@/lib/exige';
import { q } from '@/lib/db';
import type { Categoria } from '@/lib/precio';
import Margenes from './margenes';
export const dynamic = 'force-dynamic';
export default async function Page() {
  await exige();
  const [cs, [a]] = await Promise.all([
    q<Categoria>(`select c.id,c.nombre,c.margen::float8,c.margen_recomendado::float8,count(p.id)::int n,coalesce(min(p.costo) filter(where p.margen is null and p.precio_fijo is null),min(p.costo))::float8 costo_min,coalesce(max(p.costo) filter(where p.margen is null and p.precio_fijo is null),max(p.costo))::float8 costo_max,count(*) filter(where p.margen is not null or p.precio_fijo is not null)::int propios from kisai.categorias c join kisai.productos p on p.categoria_id=c.id and p.activo group by c.id order by c.orden`),
    q<{ r: number; d: number }>('select redondeo::float8 r,descuento_frecuente::float8 d from kisai.ajustes')]);
  return <Margenes key={cs.map(c => c.margen).join()} cs={cs} redondeo={a.r} descuento={a.d} />;
}

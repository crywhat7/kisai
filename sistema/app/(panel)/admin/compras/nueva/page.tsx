import { exige } from '@/lib/exige';
import { q } from '@/lib/db';
import Nueva, { type P } from './nueva';
export const dynamic = 'force-dynamic';
export default async function Page() {
  await exige();
  const [ps, pv] = await Promise.all([q<P>('select id::int,codigo,nombre,medida,costo::float8,margen_usado::float8,precio_fijo::float8,precio::float8 from kisai.v_productos where activo order by categoria_orden,id'), q<{ nombre: string }>('select nombre from kisai.proveedores order by 1')]);
  return <Nueva ps={ps} proveedores={pv.map(x => x.nombre)} hoy={new Date().toLocaleDateString('en-CA', { timeZone: 'America/Tegucigalpa' })} />;
}

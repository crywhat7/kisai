import Link from 'next/link';
import { exige } from '@/lib/exige';
import { q } from '@/lib/db';
import { L } from '@/lib/precio';
import Borrar from './borrar';
export const dynamic = 'force-dynamic';
type C = { id: number; fecha: string; proveedor: string | null; referencia: string | null; flete: number; otros: number; notas: string | null; uds: number; total: number; venta: number; items: { codigo: string; nombre: string; cantidad: number; costo_unitario: number; costo_final: number }[] };
export default async function Page() {
  await exige();
  const cs = await q<C>(`select c.id::int,to_char(c.fecha,'DD/MM/YYYY') fecha,pr.nombre proveedor,c.referencia,c.flete::float8,c.otros::float8,c.notas,sum(i.cantidad)::int uds,(sum(i.cantidad*i.costo_unitario)+c.flete+c.otros)::float8 total,sum(i.cantidad*p.precio)::float8 venta,
    jsonb_agg(jsonb_build_object('codigo',p.codigo,'nombre',p.nombre,'cantidad',i.cantidad,'costo_unitario',i.costo_unitario,'costo_final',i.costo_final) order by i.id) items
    from kisai.compras c left join kisai.proveedores pr on pr.id=c.proveedor_id join kisai.compra_items i on i.compra_id=c.id join kisai.v_productos p on p.id=i.producto_id group by c.id,pr.nombre order by c.fecha desc,c.id desc`);
  const inv = cs.reduce((a, c) => a + c.total, 0), ven = cs.reduce((a, c) => a + c.venta, 0);
  return <><div className="tit"><h1>Compras</h1><Link className="btn" href="/admin/compras/nueva">Registrar compra</Link></div>
    {cs.length ? <><p className="nota">Has invertido <b>{L(inv)}</b>. Si vendes todo a precio actual entran <b>{L(ven)}</b> y ganas <b>{L(ven - inv)}</b>.</p>
      {cs.map(c => <details key={c.id} className="caja comp"><summary><b>{c.fecha}</b><span>{c.proveedor ?? 'Sin proveedor'}{c.referencia ? ` · ${c.referencia}` : ''}</span><span>{c.uds} unidades</span><b className="pv">{L(c.total)}</b></summary>
        <table><thead><tr><th>Producto</th><th className="n">Cantidad</th><th className="n">Costo</th><th className="n">Costo con envío</th></tr></thead><tbody>{c.items.map((i, k) => <tr key={k}><td><b>{i.nombre}</b><small>{i.codigo}</small></td><td className="n" data-l="Cantidad">{i.cantidad}</td><td className="n" data-l="Costo">{L(i.costo_unitario)}</td><td className="n" data-l="Con envío">{L(i.costo_final)}</td></tr>)}</tbody></table>
        <div className="pie"><span>Envío {L(c.flete)} · Otros {L(c.otros)}{c.notas ? ` · ${c.notas}` : ''}</span><Borrar id={c.id} /></div></details>)}</>
      : <p className="vacio">Aún no hay compras. Registra la primera para ver cuánto te cuesta cada producto ya con el envío incluido.</p>}</>;
}

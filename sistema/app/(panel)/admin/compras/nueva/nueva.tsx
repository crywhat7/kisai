'use client';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { registrarCompra } from '../../acciones';
import { L, pct, precio } from '@/lib/precio';
export type P = { id: number; codigo: string; nombre: string; medida: string | null; costo: number; margen_usado: number; precio_fijo: number | null; precio: number };
type I = { p: P; cantidad: string; costo: string };
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export default function Nueva({ ps, proveedores, hoy }: { ps: P[]; proveedores: string[]; hoy: string }) {
  const [d, setD] = useState({ fecha: hoy, proveedor: '', referencia: '', flete: '', otros: '', notas: '', actualizar_costo: true });
  const [its, setI] = useState<I[]>([]), [t, setT] = useState(''), [e, setE] = useState(''), [g, go] = useTransition(), r = useRouter();
  const w = norm(t).split(/\s+/).filter(Boolean), res = w.length ? ps.filter(p => w.every(x => norm(`${p.codigo} ${p.nombre} ${p.medida ?? ''}`).includes(x))).slice(0, 7) : [];
  const sub = its.reduce((a, i) => a + Number(i.cantidad || 0) * Number(i.costo || 0), 0), extra = Number(d.flete || 0) + Number(d.otros || 0), k = sub > 0 ? 1 + extra / sub : 1;
  const mete = (p: P) => { setT(''); if (!its.some(i => i.p.id === p.id)) setI([...its, { p, cantidad: '1', costo: String(p.costo) }]); };
  const camb = (n: number, x: Partial<I>) => setI(its.map((i, j) => j === n ? { ...i, ...x } : i));
  const c = (q: 'fecha' | 'proveedor' | 'referencia' | 'flete' | 'otros' | 'notas') => ({ value: d[q], onChange: (x: React.ChangeEvent<HTMLInputElement>) => setD({ ...d, [q]: x.target.value }) });
  return <form onSubmit={x => { x.preventDefault(); setE(''); go(async () => { const z = await registrarCompra({ ...d, items: its.map(i => ({ producto_id: i.p.id, cantidad: i.cantidad, costo: i.costo })) }); if (z.ok) r.push('/admin/compras'); else setE(z.error); }); }}>
    <div className="tit"><h1>Registrar compra</h1></div>
    <div className="caja pad campos"><label>Fecha<input type="date" required {...c('fecha')} /></label><label>Proveedor<input list="prov" placeholder="Escribe o elige" {...c('proveedor')} /><datalist id="prov">{proveedores.map(p => <option key={p} value={p} />)}</datalist></label><label>Factura o referencia<input {...c('referencia')} /></label>
      <label>Envío o flete<input inputMode="decimal" placeholder="0" {...c('flete')} /></label><label>Otros gastos<input inputMode="decimal" placeholder="0" {...c('otros')} /></label><label>Notas<input {...c('notas')} /></label></div>
    <div className="busca"><input type="search" placeholder="Agrega un producto por nombre o código" aria-label="Agregar producto" value={t} onChange={x => setT(x.target.value)} onKeyDown={x => { if (x.key === 'Enter') { x.preventDefault(); if (res[0]) mete(res[0]); } }} />
      {t && <ul>{res.length ? res.map(p => <li key={p.id}><button type="button" onClick={() => mete(p)}><b>{p.nombre}</b> <small>{p.codigo}{p.medida ? ` · ${p.medida}` : ''} · {L(p.costo)}</small></button></li>) : <li className="nada">Ningún producto coincide.</li>}</ul>}</div>
    {its.length > 0 && <div className="caja its"><table><thead><tr><th>Producto</th><th className="n">Cantidad</th><th className="n">Costo por unidad</th><th className="n">Con envío</th><th className="n">Precio de venta</th><th className="n opc">Margen</th><th /></tr></thead><tbody>{its.map((i, n) => {
      const cf = Math.round(Number(i.costo || 0) * k * 100) / 100, pv = i.p.precio_fijo ?? (d.actualizar_costo ? precio(cf, i.p.margen_usado) : i.p.precio);
      return <tr key={i.p.id}><td><b>{i.p.nombre}</b><small>{i.p.codigo}{i.p.medida ? ` · ${i.p.medida}` : ''}</small></td><td className="n" data-l="Cantidad"><input className="mg" inputMode="numeric" required aria-label={`Cantidad de ${i.p.codigo}`} value={i.cantidad} onChange={x => camb(n, { cantidad: x.target.value })} /></td><td className="n" data-l="Costo por unidad"><input className="mg" inputMode="decimal" required aria-label={`Costo de ${i.p.codigo}`} value={i.costo} onChange={x => camb(n, { costo: x.target.value })} /></td>
        <td className="n" data-l="Con envío">{L(cf)}</td><td className="n pv" data-l="Precio de venta">{L(pv)}{pv !== i.p.precio && <small>antes {L(i.p.precio)}</small>}</td><td className="n opc">{pv ? pct(1 - cf / pv) : '—'}</td><td className="n acc"><button type="button" className="lnk" onClick={() => setI(its.filter((_, j) => j !== n))} aria-label={`Quitar ${i.p.codigo}`}>Quitar</button></td></tr>;
    })}</tbody></table><div className="pie"><label className="chk"><input type="checkbox" checked={d.actualizar_costo} onChange={x => setD({ ...d, actualizar_costo: x.target.checked })} />Actualizar el costo de estos productos</label><span>Total <b className="pv">{L(Math.round((sub + extra) * 100) / 100)}</b></span></div></div>}
    {e && <p className="err" role="alert">{e}</p>}<button className="btn guardar" disabled={g || !its.length}>{g ? 'Guardando…' : 'Guardar compra'}</button></form>;
}

'use client';
import { useMemo, useState, useTransition } from 'react';
import { guardarProducto } from './acciones';
import { L, pct, precio, type Producto } from '@/lib/precio';
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export default function Productos({ ps, redondeo, descuento }: { ps: Producto[]; redondeo: number; descuento: number }) {
  const [t, setT] = useState(''), [c, setC] = useState(''), [ed, setEd] = useState<number | null>(null);
  const cats = useMemo(() => [...new Map(ps.map(p => [p.categoria_id, p.categoria]))], [ps]);
  const v = useMemo(() => { const w = norm(t).split(/\s+/).filter(Boolean); return ps.filter(p => (!c || p.categoria_id === c) && w.every(x => norm(`${p.codigo} ${p.nombre} ${p.categoria} ${p.medida ?? ''}`).includes(x))); }, [ps, t, c]);
  return <>
    <div className="tit"><h1>Productos</h1><a className="btn sec" href="/admin/catalogo.json" download>Descargar JSON con precios</a></div>
    <div className="filtros"><input type="search" placeholder="Busca por nombre o código" aria-label="Buscar producto" value={t} onChange={e => setT(e.target.value)} />
      <select aria-label="Categoría" value={c} onChange={e => setC(e.target.value)}><option value="">Todas las categorías</option>{cats.map(([i, n]) => <option key={i} value={i}>{n}</option>)}</select><span>{v.length} productos</span></div>
    {v.length ? <div className="caja prods"><table><thead><tr><th>Producto</th><th className="n">Costo</th><th className="n">Margen</th><th className="n">Precio de venta</th><th className="n">Ganas</th><th className="n opc">Ganas con {pct(descuento)} de descuento</th><th className="n opc">Comprados</th><th /></tr></thead>
      <tbody>{v.map(p => ed === p.id ? <Editar key={p.id} p={p} r={redondeo} fin={() => setEd(null)} /> : <tr key={p.id} className={p.agotado ? 'ago' : ''}>
        <td><div className="pr">{p.foto ? <img src={`/fotos/${p.foto}.jpg`} alt="" loading="lazy" /> : null}<div><b>{p.nombre}</b><small>{[p.codigo, p.medida, p.disenos ? `${p.disenos} diseños` : '', p.agotado ? 'Agotado' : ''].filter(Boolean).join(' · ')}</small></div></div></td>
        <td className="n" data-l="Costo">{L(p.costo)}</td><td className="n" data-l="Margen">{pct(1 - p.costo / p.precio)}{p.precio_fijo != null ? <small>precio fijo</small> : p.margen != null ? <small>margen propio</small> : null}</td><td className="n pv" data-l="Precio">{L(p.precio)}</td><td className="n" data-l="Ganas">{L(p.precio - p.costo)}</td>
        <td className="n opc">{L(Math.round(p.precio * (1 - descuento) - p.costo))}</td><td className="n opc">{p.comprado || ''}</td>
        <td className="n acc"><button className="lnk" onClick={() => setEd(p.id)} aria-label={`Editar ${p.codigo}`}>Editar</button></td></tr>)}</tbody></table></div>
      : <p className="vacio">Ningún producto coincide. Prueba con otra palabra o cambia la categoría.</p>}
  </>;
}
function Editar({ p, r, fin }: { p: Producto; r: number; fin: () => void }) {
  const [f, setF] = useState({ costo: String(p.costo), margen: p.margen == null ? '' : String(+(p.margen * 100).toFixed(2)), precio_fijo: p.precio_fijo == null ? '' : String(p.precio_fijo), agotado: p.agotado });
  const [e, setE] = useState(''), [g, go] = useTransition();
  const m = f.margen === '' ? p.precio_fijo != null || p.margen == null ? p.margen_usado : null : Number(f.margen) / 100;
  const pv = f.precio_fijo ? Number(f.precio_fijo) : m != null && m < .95 ? precio(Number(f.costo), m, r) : null;
  const set = (k: 'costo' | 'margen' | 'precio_fijo') => (x: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: x.target.value });
  return <tr className="ed"><td colSpan={8}><form onSubmit={x => { x.preventDefault(); go(async () => { const z = await guardarProducto(p.id, f); if (z.ok) fin(); else setE(z.error); }); }}>
    <div className="pr">{p.foto ? <img src={`/fotos/${p.foto}.jpg`} alt="" /> : null}<b>{p.codigo} · {p.nombre}</b></div><div className="campos">
      <label>Costo<input inputMode="decimal" autoFocus required value={f.costo} onChange={set('costo')} /></label>
      <label>Margen propio %<input inputMode="decimal" placeholder="El de su categoría" value={f.margen} onChange={set('margen')} /></label>
      <label>Precio fijo<input inputMode="decimal" placeholder="Calculado" value={f.precio_fijo} onChange={set('precio_fijo')} /></label>
      <label className="chk"><input type="checkbox" checked={f.agotado} onChange={x => setF({ ...f, agotado: x.target.checked })} />Agotado</label>
      <output>{pv && Number.isFinite(pv) ? <>Precio de venta <b>{L(pv)}</b></> : 'Se calcula al guardar'}</output>
      <button className="btn" disabled={g}>{g ? 'Guardando…' : 'Guardar'}</button><button type="button" className="btn sec" onClick={fin}>Cancelar</button></div>
    {e && <p className="err" role="alert">{e}</p>}</form></td></tr>;
}

'use client';
import { useState, useTransition } from 'react';
import { guardarMargenes } from '../acciones';
import { L, pct, precio, type Categoria } from '@/lib/precio';
export default function Margenes({ cs, redondeo, descuento }: { cs: Categoria[]; redondeo: number; descuento: number }) {
  const [m, setM] = useState<Record<string, string>>(Object.fromEntries(cs.map(c => [c.id, String(+(c.margen * 100).toFixed(2))])));
  const [msg, setMsg] = useState(''), [g, go] = useTransition();
  const cambio = cs.some(c => Math.abs(Number(m[c.id]) / 100 - c.margen) > 1e-6);
  const plan = (d: number) => { setMsg(''); setM(Object.fromEntries(cs.map(c => [c.id, String(Math.round(c.margen_recomendado * 100) + d)]))); };
  const es = (d: number) => cs.every(c => Number(m[c.id]) === Math.round(c.margen_recomendado * 100) + d);
  return <>
    <div className="tit fijo"><h1>Márgenes</h1><button className="btn" disabled={!cambio || g} onClick={() => go(async () => { const r = await guardarMargenes(cs.map(c => ({ id: c.id, margen: Number(m[c.id]) }))); setMsg(r.ok ? 'Márgenes guardados.' : r.error); })}>{g ? 'Guardando…' : 'Guardar márgenes'}</button></div>
    <p className="nota">El margen es la parte del precio que te queda. Con 50 %, algo que cuesta L 85 se vende en L 170. Un margen propio o un precio fijo en un producto manda sobre su categoría.</p>
    <div className="planes" role="group" aria-label="Empezar desde">{([[-10, 'Económico', '10 puntos menos'], [0, 'Recomendado', 'por tipo de producto'], [10, 'Premium', '10 puntos más']] as const).map(([d, n, x]) => <button key={n} aria-pressed={es(d)} onClick={() => plan(d)}><b>{n}</b><span>{x}</span></button>)}</div>
    {msg && <p role="status" className="ok">{msg}</p>}
    <div className="caja mgs"><table><thead><tr><th>Categoría</th><th className="n">Margen %</th><th className="n">El más barato</th><th className="n">El más caro</th><th className="n opc">Te queda con {pct(descuento)} de descuento</th></tr></thead><tbody>{cs.map(c => {
      const x = Number(m[c.id]) / 100, bien = m[c.id] !== '' && x >= 0 && x < .95;
      return <tr key={c.id}><td><b>{c.nombre}</b><small>{c.n} productos{c.propios ? `, ${c.propios} con precio propio` : ''}</small></td><td className="n"><input className="mg" inputMode="decimal" aria-label={`Margen de ${c.nombre}`} aria-invalid={!bien} value={m[c.id]} onChange={e => { setMsg(''); setM({ ...m, [c.id]: e.target.value }); }} /></td>
        {[c.costo_min, c.costo_max].map((k, i) => <td key={i} className="n" data-l={i ? 'El más caro' : 'El más barato'}>{bien ? <><b className="pv">{L(precio(k, x, redondeo))}</b><small>cuesta {L(k)}</small></> : '—'}</td>)}<td className="n opc">{bien ? pct(1 - (1 - x) / (1 - descuento)) : '—'}</td></tr>;
    })}</tbody></table></div></>;
}

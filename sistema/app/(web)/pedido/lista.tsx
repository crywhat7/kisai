'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { DM, lps, type Fila } from '@/lib/web';
import { cambia, reemplaza, usePedido } from '../pedido';
export default function Pedido() {
  const v = usePedido(), [ix, setIx] = useState<Map<string, number> | null>(null), [est, setEst] = useState<'' | 'copiado' | 'manual'>('');
  useEffect(() => { fetch('/indice.json').then(r => r.ok ? r.json() : Promise.reject()).then((fs: Fila[]) => { const m = new Map<string, number>(); for (const f of fs) { m.set(f.codigo, f.precio); m.set(f.pide, f.precio); for (const k in f.precios) m.set(k, f.precios[k]); } setIx(m); }).catch(() => {}); }, []);
  // los precios y la disponibilidad pueden haber cambiado desde que se agrego
  const ls = useMemo(() => v.map(x => ({ ...x, hay: !ix || ix.has(x.codigo), precio: ix?.get(x.codigo) ?? x.precio, cambio: !!ix?.has(x.codigo) && ix.get(x.codigo) !== x.precio })), [v, ix]);
  const van = ls.filter(x => x.hay), total = van.reduce((s, x) => s + x.n * x.precio, 0);
  const texto = `¡Hola, Kisai! Quiero pedir:\n\n${van.map(x => `${x.n} × ${x.titulo} (${x.codigo})${x.nota ? `: ${x.nota}` : ''} – ${lps(x.n * x.precio)}`).join('\n')}\n\nTotal: ${lps(total)}`;
  const copiar = async () => { try { await navigator.clipboard.writeText(texto); setEst('copiado'); } catch { setEst('manual'); } };
  if (!v.length) return <div className="vac"><p>Aún no agregas nada. Mira las categorías o busca tu personaje.</p><Link className="agr gr" href="/#categorias">Ver categorías</Link></div>;
  return <div className="ped"><ul>{ls.map((x, i) => <li key={x.codigo + (x.nota ?? '')} className={x.hay ? '' : 'no'}><Link href={x.url}><img src={x.foto} alt="" /></Link><div><h2><Link href={x.url}>{x.titulo}</Link></h2><p>{x.codigo}{x.nota ? ` · ${x.nota}` : ''}</p>{!x.hay ? <p className="av">Ya no está disponible.</p> : x.cambio ? <p className="av">El precio cambió.</p> : null}
      <div className="can">{x.hay ? <><button aria-label={`Quitar uno de ${x.titulo}`} onClick={() => cambia(i, x.n - 1)}>−</button><span aria-live="polite">{x.n}</span><button aria-label={`Agregar uno de ${x.titulo}`} onClick={() => cambia(i, x.n + 1)}>+</button></> : null}<button className="qui" onClick={() => cambia(i, 0)}>Quitar</button>{x.hay ? <b>{lps(x.n * x.precio)}</b> : null}</div></div></li>)}</ul>
    <aside><p className="tot"><span>Total</span><b>{lps(total)}</b></p><p>El envío se coordina por mensaje. Te confirmamos disponibilidad antes de pagar.</p>
      {est === 'copiado' ? <><p className="ok" role="status">Pedido copiado. Ábrelo en Instagram y pégalo en el chat.</p><a className="agr gr" href={DM} target="_blank" rel="noopener">Abrir chat de @kisai.hn</a><button className="mas" onClick={copiar}>Copiar otra vez</button></>
        : est === 'manual' ? <><p role="status">Copia este texto y pégalo en el chat:</p><textarea readOnly value={texto} rows={8} onFocus={e => e.target.select()} /><a className="agr gr" href={DM} target="_blank" rel="noopener">Abrir chat de @kisai.hn</a></>
        : <button className="agr gr" disabled={!van.length} onClick={copiar}>Copiar pedido</button>}
      <button className="qui" onClick={() => { if (confirm('¿Vaciar tu pedido?')) reemplaza([]); }}>Vaciar pedido</button></aside></div>;
}

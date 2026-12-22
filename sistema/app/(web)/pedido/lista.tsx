'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { UNIVERSIDADES, wa } from '@/lib/negocio';
import { DM, lps, type Fila } from '@/lib/web';
import { IcoWa } from '../iconos';
import { cambia, reemplaza, usePedido } from '../pedido';
const LUGAR = ['Envío a mi ciudad', ...UNIVERSIDADES, 'Otra universidad', 'Un punto en Tegucigalpa'];
export default function Pedido() {
  const v = usePedido(), [ix, setIx] = useState<Map<string, number> | null>(null), [est, setEst] = useState<'' | 'copiado' | 'manual'>(''), [lugar, setLugar] = useState(''), [det, setDet] = useState(''), [pago, setPago] = useState('');
  useEffect(() => { fetch('/indice.json').then(r => r.ok ? r.json() : Promise.reject()).then((fs: Fila[]) => { const m = new Map<string, number>(); for (const f of fs) { m.set(f.codigo, f.precio); m.set(f.pide, f.precio); for (const k in f.precios) m.set(k, f.precios[k]); } setIx(m); }).catch(() => {}); }, []);
  // los precios y la disponibilidad pueden haber cambiado desde que se agrego
  const ls = useMemo(() => v.map(x => ({ ...x, hay: !ix || ix.has(x.codigo), precio: ix?.get(x.codigo) ?? x.precio, cambio: !!ix?.has(x.codigo) && ix.get(x.codigo) !== x.precio })), [v, ix]);
  const van = ls.filter(x => x.hay), total = van.reduce((s, x) => s + x.n * x.precio, 0), envio = lugar === LUGAR[0], libre = envio || lugar.startsWith('Otra') || lugar.startsWith('Un punto');
  const pagos = ['Transferencia', ...(envio ? ['Contra entrega'] : lugar ? ['Efectivo al recibir'] : ['Efectivo al recibir', 'Contra entrega'])], pg = pagos.includes(pago) ? pago : '';
  const texto = [`¡Hola, Kisai! Quiero pedir:`, '', ...van.map(x => `• ${x.n} × ${x.titulo} (${x.codigo})${x.nota ? `: ${x.nota}` : ''} – ${lps(x.n * x.precio)}`), '', `*Total: ${lps(total)}* (sin envío)`, ...(lugar ? [`Entrega: ${lugar}${libre && det.trim() ? `: ${det.trim()}` : ''}`] : []), ...(pg ? [`Pago: ${pg}`] : [])].join('\n');
  const copiar = async () => { try { await navigator.clipboard.writeText(texto); setEst('copiado'); } catch { setEst('manual'); } };
  if (!v.length) return <div className="vac"><p>Aún no agregas nada. Mira las categorías o busca tu personaje.</p><Link className="agr gr" href="/categorias">Ver categorías</Link></div>;
  return <div className="ped"><ul>{ls.map((x, i) => <li key={x.codigo + (x.nota ?? '')} className={x.hay ? '' : 'no'}><Link href={x.url}><img src={x.foto} alt="" /></Link><div><h2><Link href={x.url}>{x.titulo}</Link></h2><p>{x.codigo}{x.nota ? ` · ${x.nota}` : ''}</p>{!x.hay ? <p className="av">Ya no está disponible.</p> : x.cambio ? <p className="av">El precio cambió.</p> : null}
      <div className="can">{x.hay ? <><button aria-label={`Quitar uno de ${x.titulo}`} onClick={() => cambia(i, x.n - 1)}>−</button><span aria-live="polite">{x.n}</span><button aria-label={`Agregar uno de ${x.titulo}`} onClick={() => cambia(i, x.n + 1)}>+</button></> : null}<button className="qui" onClick={() => cambia(i, 0)}>Quitar</button>{x.hay ? <b>{lps(x.n * x.precio)}</b> : null}</div></div></li>)}</ul>
    <div className="dat"><fieldset><legend>¿Dónde lo quieres recibir?</legend>{LUGAR.map(x => <label key={x}><input type="radio" name="lugar" checked={lugar === x} onChange={() => setLugar(x)} /><span>{x}</span></label>)}</fieldset>
      {libre ? <label className="nota">{envio ? '¿A qué ciudad?' : lugar.startsWith('Otra') ? '¿Cuál universidad?' : '¿En qué zona estás?'}<input value={det} maxLength={80} onChange={e => setDet(e.target.value)} autoComplete={envio ? 'address-level2' : 'off'} /></label> : null}
      <fieldset><legend>¿Cómo quieres pagar?</legend>{pagos.map(x => <label key={x}><input type="radio" name="pago" checked={pg === x} onChange={() => setPago(x)} /><span>{x}</span></label>)}</fieldset>
      <p>Confirmamos disponibilidad y costo de envío antes de que pagues.</p>
      <div className="otro"><button className="qui" onClick={copiar} disabled={!van.length}>Copiar y pedir por Instagram</button><button className="qui" onClick={() => { if (confirm('¿Vaciar tu pedido?')) reemplaza([]); }}>Vaciar pedido</button></div>
      {est === 'copiado' ? <p className="ok" role="status">Pedido copiado. <a href={DM} target="_blank" rel="noopener">Abre el chat de @kisai.hn</a> y pégalo.</p> : est === 'manual' ? <div><p role="status">Copia este texto y pégalo en el <a href={DM} target="_blank" rel="noopener">chat de @kisai.hn</a>:</p><textarea readOnly value={texto} rows={8} onFocus={e => e.target.select()} /></div> : null}</div>
    <div className="env"><p className="tot"><span>Total</span><b>{lps(total)}</b></p>{van.length ? <a className="wab gr" href={wa(texto)} target="_blank" rel="noopener"><IcoWa />Enviar por WhatsApp</a> : null}</div></div>;
}

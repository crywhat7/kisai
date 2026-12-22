'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { lps, type Tarjeta } from '@/lib/web';
import { Agregar } from './partes';
const PASO = 36;
const linea = (t: Tarjeta) => ({ codigo: t.pide, titulo: t.linea && t.linea !== t.titulo ? `${t.linea}${t.titulo !== t.codigo ? `, ${t.titulo}` : ''}` : t.titulo, precio: t.precio, foto: t.foto, url: t.url ?? `${location.pathname}#${t.codigo}` });
export default function Rejilla({ ts, filtro = 'Personaje' }: { ts: Tarjeta[]; filtro?: string }) {
  const [f, setF] = useState(''), [n, setN] = useState(PASO), [ver, setVer] = useState<number | null>(null), dlg = useRef<HTMLDialogElement>(null), x0 = useRef(0);
  const fs = useMemo(() => { const m = new Map<string, number>(); ts.forEach(t => t.fr.forEach(x => m.set(x, (m.get(x) ?? 0) + 1))); return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es')); }, [ts]);
  const v = useMemo(() => f ? ts.filter(t => t.fr.includes(f)) : ts, [ts, f]);
  // si llegan desde el buscador con #codigo, muestra ese diseno
  useEffect(() => {
    const va = () => { const h = decodeURIComponent(location.hash.slice(1)), i = ts.findIndex(t => t.codigo === h); if (i < 0) return; setF(''); setN(x => Math.max(x, i + 1 + PASO)); setTimeout(() => document.getElementById(h)?.scrollIntoView({ block: 'center' }), 60); };
    va(); addEventListener('hashchange', va); return () => removeEventListener('hashchange', va);
  }, [ts]);
  useEffect(() => { if (ver != null) dlg.current?.showModal(); }, [ver]);
  const t = ver == null ? null : v[ver];
  return <>
    {fs.length > 1 ? <div className="fil" role="group" aria-label={filtro}><button aria-pressed={!f} onClick={() => { setF(''); setN(PASO); }}>Todos</button>{fs.map(([x, c]) => <button key={x} aria-pressed={f === x} onClick={() => { setF(x); setN(PASO); }}>{x} <i>{c}</i></button>)}</div> : null}
    <div className="rej">{v.slice(0, n).map((t, i) => <article key={t.codigo} id={t.codigo} className="tj">
      {t.url ? <Link href={t.url} className="im"><img src={t.foto} alt={t.alt ?? t.titulo} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" /></Link> : <button type="button" className="im" onClick={() => setVer(i)} aria-label={`Ver ${t.titulo} en grande`}><img src={t.foto} alt={t.alt ?? t.titulo} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" /></button>}
      <div className="tx"><h3>{t.url ? <Link href={t.url}>{t.titulo}</Link> : t.titulo}</h3>{t.sub ? <p>{t.sub}</p> : null}{t.titulo !== t.codigo ? <small>{t.codigo}</small> : null}
        <div className="pie"><b>{t.desde ? <i>Desde </i> : null}{lps(t.precio)}</b>{t.directo ? <Suelto t={t} /> : <Link className="agr ver" href={t.url!}>{t.desde ? 'Elegir tamaño' : 'Ver'}</Link>}</div></div>
    </article>)}</div>
    {v.length > n ? <button className="mas" onClick={() => setN(n + PASO)}>Ver más ({v.length - n})</button> : null}
    <dialog ref={dlg} className="dlg" onClose={() => setVer(null)} onClick={e => { if (e.target === dlg.current) dlg.current.close(); }} aria-label={t?.titulo}>
      {t ? <div onTouchStart={e => { x0.current = e.changedTouches[0].clientX; }} onTouchEnd={e => { const d = e.changedTouches[0].clientX - x0.current; if (Math.abs(d) > 60) setVer(Math.min(v.length - 1, Math.max(0, ver! + (d < 0 ? 1 : -1)))); }}><img src={t.foto} alt={t.alt ?? t.titulo} /><div className="dt"><div><h3>{t.titulo}</h3><p>{[t.linea !== t.titulo ? t.linea : '', t.titulo !== t.codigo ? t.codigo : ''].filter(Boolean).join(' · ')}</p></div><b>{lps(t.precio)}</b></div><Suelto t={t} grande />
        <div className="nav"><button disabled={!ver} onClick={() => setVer(ver! - 1)}>Anterior</button><button onClick={() => dlg.current?.close()}>Cerrar</button><button disabled={ver! >= v.length - 1} onClick={() => setVer(ver! + 1)}>Siguiente</button></div></div> : null}
    </dialog>
  </>;
}
// la direccion se lee al tocar, no al dibujar en el servidor
function Suelto({ t, grande }: { t: Tarjeta; grande?: boolean }) { const [listo, setL] = useState(false); useEffect(() => setL(true), []); return <Agregar grande={grande} l={listo ? linea(t) : { codigo: t.pide, titulo: t.titulo, precio: t.precio, foto: t.foto, url: t.url ?? '' }} />; }

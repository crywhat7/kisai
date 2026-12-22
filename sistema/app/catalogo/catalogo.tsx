'use client';
import { useEffect, useMemo, useState } from 'react';
import type { Cat, Item } from '@/lib/catalogo';
const leer = async (ruta: string): Promise<Uint8Array | null> => {
  for (let i = 0; ; i++) {
    try { const r = await fetch(ruta); if (r.status === 404) return null; if (!r.ok) throw new Error(String(r.status)); return new Uint8Array(await r.arrayBuffer()); }
    catch (e) { if (i >= 3) throw e; await new Promise(f => setTimeout(f, 600 * 2 ** i)); }
  }
};
type Fin = { url: string; archivo: File; paginas: number };
export default function Catalogo({ items, cats }: { items: Item[]; cats: Cat[] }) {
  const [sel, setSel] = useState(() => new Set(cats.map(c => c.id)));
  const [precios, setPrecios] = useState(true);
  const [av, setAv] = useState<number | null>(null);
  const [fin, setFin] = useState<Fin | null>(null);
  const [err, setErr] = useState('');
  const n = useMemo(() => new Map(cats.map(c => { const p = items.filter(x => x.categoria === c.id); return [c.id, { p: p.length, d: p.reduce((s, x) => s + (x.disenos.length || 1), 0), foto: p[0]?.foto }]; })), [items, cats]);
  const tot = [...sel].reduce((s, k) => ({ p: s.p + n.get(k)!.p, d: s.d + n.get(k)!.d }), { p: 0, d: 0 });
  const ocupado = av != null;
  useEffect(() => () => { if (fin) URL.revokeObjectURL(fin.url); }, [fin]);
  const cambia = (f: () => void) => { setFin(null); setErr(''); f(); };
  const generar = async () => {
    setFin(null); setErr(''); setAv(0);
    const luz = await navigator.wakeLock?.request('screen').catch(() => null);
    try {
      const { crearPdf } = await import('@/lib/pdf');
      const cs = cats.filter(c => sel.has(c.id));
      const r = await crearPdf(items.filter(p => sel.has(p.categoria)), cs, { precios, leer, avance: (a, b) => setAv(Math.floor(a / b * 95)) });
      const archivo = new File([r.bytes as BlobPart], `Catalogo Kisai${cs.length === 1 ? ' - ' + cs[0].nombre : ''}.pdf`, { type: 'application/pdf' });
      setFin({ url: URL.createObjectURL(archivo), archivo, paginas: r.paginas });
    } catch (e) { console.error(e); setErr('No se pudo generar el PDF. Revisa tu conexión y vuelve a intentar. En el teléfono, prueba con menos categorías.'); }
    finally { setAv(null); luz?.release().catch(() => {}); }
  };
  const compartir = async () => { try { await navigator.share({ files: [fin!.archivo] }); } catch (e) { if ((e as Error).name !== 'AbortError') setErr('No se pudo compartir. Descárgalo y envíalo desde tus archivos.'); } };
  return <>
    <div className="tit"><h1>Catálogo en PDF</h1></div>
    <p className="nota">Elige qué incluir. Sale con los precios de venta de este momento y sin lo que marcaste como agotado. Tus costos no aparecen.</p>
    <div className="filtros">
      <button className="btn sec" disabled={ocupado} onClick={() => cambia(() => setSel(new Set(sel.size === cats.length ? [] : cats.map(c => c.id))))}>{sel.size === cats.length ? 'Quitar todas' : 'Elegir todas'}</button>
      <label className="chk"><input type="checkbox" checked={precios} disabled={ocupado} onChange={e => cambia(() => setPrecios(e.target.checked))} />Mostrar precios</label>
    </div>
    <div className="cats">{cats.map(c => { const x = n.get(c.id)!; return <label key={c.id} className="cat">
      <input type="checkbox" checked={sel.has(c.id)} disabled={ocupado} onChange={() => cambia(() => { const s = new Set(sel); if (!s.delete(c.id)) s.add(c.id); setSel(s); })} />
      {x.foto ? <img src={`/fotos/${x.foto}.jpg`} alt="" loading="lazy" /> : null}<span><b>{c.nombre}</b><small>{x.d === 1 ? '1 artículo' : `${x.d.toLocaleString('es-HN')} artículos`}</small></span></label>; })}</div>
    <div className="gen" aria-live="polite">
      {err ? <p className="err">{err}</p> : null}
      {ocupado ? <><b>{av < 95 ? `Cargando fotos, ${av} %` : 'Armando las páginas'}</b><progress max={100} value={av} /><small>No cierres esta pantalla.</small></>
        : fin ? <><b>Listo: {fin.paginas} páginas, {(fin.archivo.size / 1e6).toFixed(1)} MB</b><div className="acts"><a className="btn" href={fin.url} download={fin.archivo.name}>Descargar PDF</a>{typeof navigator.canShare === 'function' && navigator.canShare({ files: [fin.archivo] }) ? <button className="btn sec" onClick={compartir}>Compartir</button> : null}</div></>
        : <><span>{sel.size ? `${tot.d.toLocaleString('es-HN')} artículos en ${sel.size === 1 ? '1 categoría' : `${sel.size} categorías`}` : 'Elige al menos una categoría.'}</span><button className="btn" disabled={!sel.size} onClick={generar}>Generar PDF</button></>}
    </div>
  </>;
}

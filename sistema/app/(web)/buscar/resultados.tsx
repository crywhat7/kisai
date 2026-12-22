'use client';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { norm, type Fila } from '@/lib/web';
import Buscador from '../buscador';
import Rejilla from '../rejilla';
// una letra de mas, de menos o cambiada: "stich" encuentra "stitch"
const parecida = (a: string, b: string) => {
  if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (e++) return false; if (a.length >= b.length) i++; if (b.length >= a.length) j++; }
  return e + (a.length - i) + (b.length - j) <= 1;
};
export default function Resultados() {
  const q = useSearchParams().get('q')?.trim() ?? '', [ix, setIx] = useState<(Fila & { b: string; tt: string })[] | null>(null), [err, setErr] = useState(false), [vez, setVez] = useState(0);
  useEffect(() => { setErr(false); fetch('/indice.json').then(r => r.ok ? r.json() : Promise.reject()).then((v: Fila[]) => setIx(v.map(f => ({ ...f, tt: norm(f.titulo), b: norm([f.codigo, f.titulo, f.sub, f.linea, f.cat, ...f.fr, ...Object.keys(f.precios ?? {})].join(' ')) })))).catch(() => setErr(true)); }, [vez]);
  const v = useMemo(() => {
    // "peluches" tambien encuentra "peluche"
    const w = norm(q).split(/\s+/).filter(x => x && !['de', 'del', 'la', 'el', 'los', 'las', 'para', 'con'].includes(x)).map(x => x.length > 5 && x.endsWith('es') && !/[aeiou]es$/.test(x) ? x.slice(0, -2) : x.length > 4 && x.endsWith('s') ? x.slice(0, -1) : x);
    if (!ix || !w.length) return [];
    const r = ix.filter(f => w.every(x => f.b.includes(x))), casi = r.length ? r : ix.filter(f => { const ps = f.b.split(/[^a-z0-9]+/); return w.every(x => f.b.includes(x) || (x.length > 3 && ps.some(y => parecida(x, y)))); });
    return casi.map(f => ({ f, s: w.reduce((s, x) => s + (f.tt.startsWith(x) ? 2 : f.tt.includes(x) ? 1 : 0), 0) })).sort((a, b) => b.s - a.s).map(({ f }) => ({ ...f, fr: [f.cat] }));
  }, [ix, q]);
  return <><h1>{q ? `Resultados para “${q}”` : 'Buscar'}</h1><Buscador key={q} id="q" valor={q} />
    {err ? <p className="vac">No se pudo cargar la búsqueda. <button className="mas" onClick={() => setVez(vez + 1)}>Volver a intentar</button></p> : !q ? null : !ix ? <p className="baj">Buscando…</p> : v.length ? <><p className="baj" aria-live="polite">{v.length === 1 ? '1 artículo' : `${v.length} artículos`}</p><Rejilla key={q} ts={v} filtro="Categoría" /></> : <p className="vac" aria-live="polite">No encontramos “{q}”. Prueba con el nombre del anime, del personaje o del tipo de producto.</p>}</>;
}

'use client';
import { useState } from 'react';
import { lps } from '@/lib/web';
import { wa } from '@/lib/negocio';
import { IcoWa } from '../../iconos';
import { Agregar } from '../../partes';
type X = { codigo: string; titulo: string; precio: number; url: string; meta: string[]; elige: boolean; tallas: { codigo: string; medida: string; precio: number }[]; fotos: string[]; color: string };
export default function Ficha({ x, children }: { x: X; children: React.ReactNode }) {
  const [f, setF] = useState(0), [t, setT] = useState(0), [nota, setNota] = useState(''), ta = x.tallas[t], precio = ta?.precio ?? x.precio;
  return <div className="ficha"><div><div className="foto" style={{ background: x.color }}><img src={x.fotos[f]} alt={x.titulo} /></div>
    {x.fotos.length > 1 ? <div className="minis">{x.fotos.map((s, i) => <button key={s} aria-pressed={i === f} aria-label={`Foto ${i + 1} de ${x.fotos.length}`} onClick={() => setF(i)}><img src={s} alt="" loading="lazy" /></button>)}</div> : null}</div>
    <div className="info"><h1>{x.titulo}</h1>{x.meta.length ? <p>{x.meta.join(' · ')}</p> : null}<p className="cod">Código {ta?.codigo ?? x.codigo}</p><b className="gp" aria-live="polite">{lps(precio)}</b>
      {x.tallas.length > 1 ? <fieldset><legend>Tamaño</legend>{x.tallas.map((y, i) => <label key={y.codigo}><input type="radio" name="talla" checked={i === t} onChange={() => setT(i)} /><span>{y.medida}<small>{lps(y.precio)}</small></span></label>)}</fieldset> : x.tallas[0] ? <p>Tamaño: {x.tallas[0].medida}</p> : null}
      {x.elige ? <label className="nota">¿Cuál de la foto quieres?<input value={nota} maxLength={120} onChange={e => setNota(e.target.value)} placeholder="Por ejemplo: el azul de Stitch" /><small>El precio es por uno. Si quieres varios distintos, agrégalos uno por uno.</small></label> : null}
      <div className="pega"><b aria-hidden="true">{lps(precio)}</b><Agregar grande l={{ codigo: ta?.codigo ?? x.codigo, titulo: ta ? `${x.titulo}, ${ta.medida}` : x.titulo, precio, foto: x.fotos[f], url: x.url, ...(x.elige && nota.trim() ? { nota: nota.trim() } : {}) }} /></div><a className="wab" target="_blank" rel="noopener" href={wa(`¡Hola, Kisai! Me interesa ${x.titulo}${ta ? `, ${ta.medida}` : ''} (${ta?.codigo ?? x.codigo}) de ${lps(precio)}. ¿Está disponible?`)}><IcoWa />Preguntar por WhatsApp</a>{children}</div></div>;
}

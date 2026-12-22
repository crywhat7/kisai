import Link from 'next/link';
import { deProd, personajes, tienda } from '@/lib/tienda';
import { DM, lps, rutaFoto } from '@/lib/web';
import Buscador from './buscador';
import Rejilla from './rejilla';
export const revalidate = 3600;
export default async function Inicio() {
  const [{ ps, categorias }, prs] = await Promise.all([tienda(), personajes()]);
  const top = [...prs].sort((a, b) => b.n - a.n).slice(0, 16);
  // una figura por anime, para que la vitrina sea variada
  const vis = new Set<string>(), figs = ps.filter(p => p.categoria.startsWith('figuras') && p.precio > 0).reverse().filter(p => { const f = p.franquicias[0]; return f && !vis.has(f) && vis.add(f); }).slice(0, 8).map(deProd);
  return <>
    <section className="hero"><h1><span>KISAI</span><small>Anime, geek y accesorios con envíos a toda Honduras</small></h1>
      <div className="escena">{['goku', 'mario', 'luffy', 'tanjiro'].map(x => <img key={x} className={'stk ' + x} src={`/web/${x}.webp`} alt="" />)}
        <div className="letrero"><div className="cartel"><Buscador id="q-inicio" /></div><img src="/web/mascota-2.webp" alt="" width={1000} height={794} /></div></div></section>
    <section className="sec"><div className="tt"><h2>Tus favoritos</h2><Link href="/personajes">Ver los {prs.length}</Link></div>
      <div className="chips">{top.map(p => <Link key={p.slug} href={`/personajes/${p.slug}`}>{p.nombre} <i>{p.n}</i></Link>)}</div></section>
    <section className="sec" id="categorias"><h2>Categorías</h2>
      <div className="cats">{categorias.map(c => <Link key={c.id} href={`/c/${c.id}`} style={{ background: c.color }}><img src={rutaFoto(c.foto)} alt="" loading="lazy" decoding="async" /><span><b>{c.nombre}</b><small>Desde {lps(c.desde)}</small></span></Link>)}</div></section>
    {figs.length ? <section className="sec"><div className="tt"><h2>Para tu vitrina</h2><Link href="/c/figuras">Ver figuras</Link></div><Rejilla ts={figs.map(f => ({ ...f, fr: [] }))} /></section> : null}
    <section className="sec pasos" id="pedir"><h2>Cómo pedir</h2><ol><li><b>Arma tu pedido</b><p>Agrega lo que te guste. Se guarda en tu teléfono mientras decides.</p></li><li><b>Envíalo por Instagram</b><p>Copiamos la lista por ti; solo la pegas en el chat de @kisai.hn.</p></li><li><b>Recíbelo</b><p>Te confirmamos disponibilidad y coordinamos el envío a cualquier parte de Honduras.</p></li></ol><p className="fre">¿Eres cliente frecuente? Obtienes un 10 % de descuento. <a href={DM}>Pregúntanos</a></p></section>
  </>;
}

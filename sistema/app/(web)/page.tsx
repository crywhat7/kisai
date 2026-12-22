import Link from 'next/link';
import { deProd, personajes, tienda } from '@/lib/tienda';
import { PREGUNTAS, wa } from '@/lib/negocio';
import { Preguntas } from '@/lib/seo';
import Buscador from './buscador';
import Categorias from './cats';
import Comunidades from './ondas';
import Rejilla from './rejilla';
import type { Metadata } from 'next';
export const revalidate = 3600;
export const metadata: Metadata = { alternates: { canonical: '/' } };
export default async function Inicio() {
  const [{ ps }, prs] = await Promise.all([tienda(), personajes()]);
  const top = [...prs].sort((a, b) => b.n - a.n).slice(0, 16);
  // una figura por anime, para que la vitrina sea variada
  const vis = new Set<string>(), figs = ps.filter(p => p.categoria.startsWith('figuras') && p.precio > 0).reverse().filter(p => { const f = p.franquicias[0]; return f && !vis.has(f) && vis.add(f); }).slice(0, 8).map(deProd);
  return <>
    <section className="hero"><h1><span>KISAI</span><small>Tienda de anime y geek en Tegucigalpa, con envíos a toda Honduras</small></h1>
      <div className="escena">{['goku', 'mario', 'luffy', 'tanjiro'].map(x => <img key={x} className={'stk ' + x} src={`/web/${x}.webp`} alt="" loading="lazy" />)}
        <div className="letrero"><div className="cartel"><Buscador id="q-inicio" /></div><img src="/web/mascota-2.webp" alt="" width={1000} height={794} /></div></div></section>
    <section className="sec"><div className="tt"><h2>Tus favoritos</h2><Link href="/personajes">Ver los {prs.length}</Link></div>
      <div className="chips des">{top.map(p => <Link key={p.slug} href={`/personajes/${p.slug}`}>{p.nombre} <i>{p.n}</i></Link>)}</div></section>
    <section className="sec"><h2>Elige tu onda</h2><Comunidades /></section>
    <section className="sec" id="categorias"><h2>Categorías</h2><Categorias /></section>
    {figs.length ? <section className="sec"><div className="tt"><h2>Para tu vitrina</h2><Link href="/c/figuras">Ver figuras</Link></div><Rejilla ts={figs.map(f => ({ ...f, fr: [] }))} /></section> : null}
    <section className="sec pasos" id="pedir"><h2>Cómo pedir</h2><ol><li><b>Arma tu pedido</b><p>Agrega lo que te guste. Se guarda en tu teléfono mientras decides.</p></li><li><b>Envíalo por WhatsApp</b><p>El mensaje se escribe solo, con códigos y total. Tú solo tocas enviar.</p></li><li><b>Recíbelo</b><p>En la UNAH, en CEUTEC Centroamérica, en un punto de Tegucigalpa o por encomienda en cualquier ciudad de Honduras.</p></li></ol><p className="fre">¿Eres cliente frecuente? Obtienes un 10 % de descuento. <a href={wa('¡Hola, Kisai! Quiero saber del descuento para clientes frecuentes.')}>Pregúntanos</a></p></section>
    <section className="sec"><h2>Preguntas frecuentes</h2><Preguntas v={PREGUNTAS} /></section>
  </>;
}

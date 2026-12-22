import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deDiseno, deProd, tienda } from '@/lib/tienda';
import { lps, rutaFoto, slug } from '@/lib/web';
import Rejilla from '../../rejilla';
import Ficha from './ficha';
type P = { params: Promise<{ codigo: string }> };
export const revalidate = 3600;
export const generateStaticParams = async () => [];
const busca = async (p: P) => { const { codigo } = await p.params, { ps, categorias } = await tienda(), x = ps.find(y => y.url === '/p/' + codigo.toLowerCase()); if (!x) notFound(); return { x, ps, c: categorias.find(c => c.id === x.categoria)! }; };
export async function generateMetadata(p: P): Promise<Metadata> { const { x, c } = await busca(p); return { title: `${x.titulo}${x.disenos.length || x.elige ? '' : ` (${x.codigo})`}`, description: `${[x.titulo, ...x.meta, ...x.franquicias.slice(0, 3)].join(' · ')}. ${x.tallas.length > 1 ? 'Desde ' : ''}${lps(x.precio)} en Kisai. Envíos a toda Honduras.`, alternates: { canonical: x.url }, openGraph: { title: `${x.titulo} · ${c.nombre}`, images: [rutaFoto(x.fotos[0])] } }; }
export default async function Producto(p: P) {
  const { x, ps, c } = await busca(p);
  const miga = <p className="miga"><Link href={`/c/${c.id}`}>{c.nombre}</Link></p>;
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: x.titulo, sku: x.codigo, image: x.fotos.slice(0, 4).map(rutaFoto), category: c.nombre, offers: x.tallas.length > 1 ? { '@type': 'AggregateOffer', priceCurrency: 'HNL', lowPrice: x.precio, highPrice: Math.max(...x.tallas.map(t => t.precio)), offerCount: x.tallas.length } : { '@type': 'Offer', priceCurrency: 'HNL', price: x.precio, availability: 'https://schema.org/InStock' } };
  const script = <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />;
  if (x.disenos.length) return <section className="sec">{script}{miga}<div className="lt"><div><h1>{x.titulo}</h1><p>{[...x.meta, x.disenos.length === 1 ? '1 diseño' : `${x.disenos.length} diseños`].join(' · ')}</p></div><b className="gp">{lps(x.precio)}</b></div><Rejilla ts={x.disenos.map(d => deDiseno(x, d))} /></section>;
  const fr = x.franquicias, par = ps.filter(y => y !== x && !y.disenos.length && (y.franquicias.some(f => fr.includes(f)) || y.categoria === x.categoria)).sort((a, b) => +b.franquicias.some(f => fr.includes(f)) - +a.franquicias.some(f => fr.includes(f))).slice(0, 8);
  return <><section className="sec">{script}{miga}<Ficha x={{ codigo: x.codigo, titulo: x.titulo, precio: x.precio, url: x.url, meta: x.meta, elige: x.elige, tallas: x.tallas, fotos: x.fotos.map(rutaFoto), color: c.color }}>{fr.length ? <div className="chips">{fr.map(f => <Link key={f} href={`/personajes/${slug(f)}`}>{f}</Link>)}</div> : null}</Ficha></section>
    {par.length ? <section className="sec"><h2>También te puede gustar</h2><Rejilla ts={par.map(deProd).map(t => ({ ...t, fr: [] }))} /></section> : null}</>;
}

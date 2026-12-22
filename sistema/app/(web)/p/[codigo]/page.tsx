import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deDiseno, deProd, tienda } from '@/lib/tienda';
import { Entregas, Ld, Migas, nombreLargo, TIENDA } from '@/lib/seo';
import { base, lps, rutaFoto, slug } from '@/lib/web';
import Rejilla from '../../rejilla';
import Ficha from './ficha';
type P = { params: Promise<{ codigo: string }> };
export const revalidate = 3600;
export const generateStaticParams = async () => [];
const busca = async (p: P) => { const { codigo } = await p.params, { ps, categorias } = await tienda(), x = ps.find(y => y.url === '/p/' + codigo.toLowerCase()); if (!x) notFound(); return { x, ps, c: categorias.find(c => c.id === x.categoria)! }; };
export async function generateMetadata(p: P): Promise<Metadata> { const { x, c } = await busca(p); return { title: `${nombreLargo(x)} en Honduras${x.disenos.length || x.elige ? '' : ` (${x.codigo})`}`, description: `${[`${nombreLargo(x)} (${x.codigo})`, ...x.meta, ...x.franquicias.slice(0, 3)].join(' · ')}. ${x.tallas.length > 1 ? 'Desde ' : ''}${lps(x.precio)} en Kisai. Entrega en Tegucigalpa y la UNAH, y envíos a toda Honduras.`, alternates: { canonical: x.url }, openGraph: { title: `${x.titulo} · ${c.nombre}`, images: [rutaFoto(x.fotos[0])] } }; }
export default async function Producto(p: P) {
  const { x, ps, c } = await busca(p);
  const miga = <Migas v={[[c.nombre, `/c/${c.id}`], [x.titulo, x.url]]} />;
  const oferta = { priceCurrency: 'HNL', availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', url: base() + x.url, seller: TIENDA(), areaServed: 'HN' };
  const ld = { '@type': 'Product', name: nombreLargo(x), description: [nombreLargo(x), ...x.meta, x.disenos.length ? `${x.disenos.length} diseños` : null, ...x.franquicias.slice(0, 5)].filter(Boolean).join(' · '), url: base() + x.url, sku: x.codigo, image: x.fotos.slice(0, 4).map(f => base() + rutaFoto(f)), category: c.nombre, offers: x.tallas.length > 1 ? { '@type': 'AggregateOffer', ...oferta, lowPrice: x.precio, highPrice: Math.max(...x.tallas.map(t => t.precio)), offerCount: x.tallas.length } : { '@type': 'Offer', ...oferta, price: x.precio } };
  const script = <Ld d={ld} />;
  if (x.disenos.length) return <section className="sec">{script}{miga}<div className="lt"><div><h1>{x.titulo}</h1><p>{[...x.meta, x.disenos.length === 1 ? '1 diseño' : `${x.disenos.length} diseños`].join(' · ')}</p></div><b className="gp">{lps(x.precio)}</b></div><Rejilla ts={x.disenos.map(d => deDiseno(x, d))} /><Entregas que={x.titulo} /></section>;
  const fr = x.franquicias, par = ps.filter(y => y !== x && !y.disenos.length && (y.franquicias.some(f => fr.includes(f)) || y.categoria === x.categoria)).sort((a, b) => +b.franquicias.some(f => fr.includes(f)) - +a.franquicias.some(f => fr.includes(f))).slice(0, 8);
  return <><section className="sec">{script}{miga}<Ficha x={{ codigo: x.codigo, titulo: x.titulo, precio: x.precio, url: x.url, meta: x.meta, elige: x.elige, tallas: x.tallas, fotos: x.fotos.map(rutaFoto), color: c.color }}>{fr.length ? <div className="chips">{fr.map(f => <Link key={f} href={`/personajes/${slug(f)}`}>{f}</Link>)}</div> : null}</Ficha></section>
    {par.length ? <section className="sec"><h2>También te puede gustar</h2><Rejilla ts={par.map(deProd).map(t => ({ ...t, fr: [] }))} /></section> : null}<Entregas que={x.titulo} /></>;
}

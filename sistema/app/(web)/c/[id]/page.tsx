import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deProd, tienda } from '@/lib/tienda';
import { lps, rutaFoto } from '@/lib/web';
import Rejilla from '../../rejilla';
type P = { params: Promise<{ id: string }> };
export const revalidate = 3600;
export const generateStaticParams = async () => [];
const busca = async (p: P) => { const { id } = await p.params, { ps, categorias } = await tienda(), c = categorias.find(x => x.id === id); if (!c) notFound(); return { c, ps: ps.filter(x => x.categoria === id), categorias }; };
export async function generateMetadata(p: P): Promise<Metadata> { const { c } = await busca(p); return { title: c.nombre, description: `${c.texto} Desde ${lps(c.desde)}.`, alternates: { canonical: `/c/${c.id}` }, openGraph: { title: c.nombre, images: [rutaFoto(c.foto)] } }; }
export default async function Categoria(p: P) {
  const { c, ps, categorias } = await busca(p), li = ps.filter(x => x.disenos.length), so = ps.filter(x => !x.disenos.length);
  return <>
    <div className="cab" style={{ background: c.color }}><div><h1>{c.nombre}</h1><p>{c.texto}</p></div></div>
    <div className="otras"><nav aria-label="Categorías">{categorias.map(x => <Link key={x.id} href={`/c/${x.id}`} aria-current={x.id === c.id ? 'page' : undefined}>{x.nombre}</Link>)}</nav></div>
    {li.length ? <section className="sec lins">{li.map(x => <Link key={x.codigo} href={x.url} className="lin"><div className="tira">{x.disenos.filter((_, i, a) => i % Math.max(1, Math.floor(a.length / 4)) === 0).slice(0, 4).map(d => <img key={d.codigo} src={rutaFoto(d.foto)} alt="" loading="lazy" decoding="async" />)}</div><div className="tx"><h2>{x.titulo}</h2><p>{[...x.meta, x.disenos.length === 1 ? '1 diseño' : `${x.disenos.length} diseños`].join(' · ')}</p><b>{lps(x.precio)}</b></div></Link>)}</section> : null}
    {so.length ? <section className="sec"><Rejilla ts={so.map(deProd)} /></section> : null}
  </>;
}

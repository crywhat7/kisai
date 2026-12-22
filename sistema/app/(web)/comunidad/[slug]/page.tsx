import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { comunidades } from '@/lib/comunidades';
import { Entregas, LdLista, Migas } from '@/lib/seo';
import Comunidades from '../../ondas';
import Rejilla from '../../rejilla';
type P = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const generateStaticParams = async () => [];
const busca = async (p: P) => { const { slug } = await p.params, c = (await comunidades()).find(x => x.slug === slug); if (!c) notFound(); return c; };
export async function generateMetadata(p: P): Promise<Metadata> { const c = await busca(p); return { title: c.titulo, description: `${c.desc} Entrega en Tegucigalpa y envíos a toda Honduras.`, alternates: { canonical: `/comunidad/${c.slug}` }, openGraph: { title: c.titulo, images: [c.foto] } }; }
export default async function Comunidad(p: P) {
  const c = await busca(p);
  return <><div className="cab" style={{ background: c.color }}><div><Migas v={[[c.corto, `/comunidad/${c.slug}`]]} /><h1>{c.h1}</h1>{c.texto.map(t => <p key={t}>{t}</p>)}</div></div>
    <section className="sec"><Rejilla ts={c.ts} filtro="Categoría" /></section><LdLista nombre={c.titulo} ts={c.ts} />
    <section className="sec"><h2>Más ondas</h2><Comunidades menos={c.slug} /></section><Entregas que={c.corto} /></>;
}

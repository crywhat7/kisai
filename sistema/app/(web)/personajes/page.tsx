import type { Metadata } from 'next';
import Link from 'next/link';
import { Migas } from '@/lib/seo';
import { personajes } from '@/lib/tienda';
export const revalidate = 3600;
export const metadata: Metadata = { title: 'Anime, series y personajes en Honduras', description: 'Naruto, Hello Kitty, Marvel, Pokémon, BTS y más: elige tu favorito y mira todo lo que hay, con envíos a toda Honduras.', alternates: { canonical: '/personajes' } };
export default async function Todos() { const v = await personajes(); return <section className="sec"><Migas v={[['Personajes', '/personajes']]} /><h1>¿Qué te gusta?</h1><p className="baj">Elige tu anime, serie o personaje y mira todo lo que hay.</p><div className="chips gd">{v.map(p => <Link key={p.slug} href={`/personajes/${p.slug}`}>{p.nombre} <i>{p.n}</i></Link>)}</div></section>; }

import type { Metadata } from 'next';
import { Entregas, Migas } from '@/lib/seo';
import Categorias from '../cats';
import Comunidades from '../ondas';
export const revalidate = 3600;
export const metadata: Metadata = { title: 'Categorías: figuras, llaveros, peluches y más en Honduras', description: 'Figuras, llaveros, peluches, gorras, tazas, mochilas, fundas y papelería de anime y personajes, con envíos a toda Honduras.', alternates: { canonical: '/categorias' } };
export default function Page() { return <><section className="sec"><Migas v={[['Categorías', '/categorias']]} /><h1>Categorías</h1><Categorias /></section><section className="sec"><h2>Elige tu onda</h2><Comunidades /></section><Entregas que="Todo" /></>; }

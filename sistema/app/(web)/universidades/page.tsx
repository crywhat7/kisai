import type { Metadata } from 'next';
import Link from 'next/link';
import { wa } from '@/lib/negocio';
import { LdLista, Migas, Preguntas } from '@/lib/seo';
import { deProd, tienda } from '@/lib/tienda';
import { lps } from '@/lib/web';
import { IcoWa } from '../iconos';
import Rejilla from '../rejilla';
export const revalidate = 3600;
export const metadata: Metadata = { title: 'Anime y accesorios con entrega en la UNAH y CEUTEC', description: 'Mochilas, estuches, stickers, lanyards y llaveros de anime con entrega en la UNAH y CEUTEC Centroamérica, en Tegucigalpa.', alternates: { canonical: '/universidades' } };
const U: [string, string][] = [['UNAH', 'Ciudad Universitaria, Tegucigalpa'], ['CEUTEC', 'Sede Centroamérica, Tegucigalpa']];
export default async function Unis() {
  const { ps, categorias } = await tienda(), nom = new Map(categorias.map(c => [c.id, c.nombre]));
  const g = ['mochilas', 'papeleria', 'estuches', 'llaveros'].map(c => ps.filter(p => p.categoria === c)), ts = [];
  for (let i = 0; i < 12; i++) for (const v of g) if (v[i]) ts.push({ ...deProd(v[i]), fr: [nom.get(v[i].categoria)!] });
  return <><section className="sec"><Migas v={[['Universidades', '/universidades']]} /><h1>Te lo llevamos a la U</h1><p className="baj">Pide por WhatsApp y recibe entre clases. Coordinamos entregas en la UNAH y en CEUTEC Centroamérica, en Tegucigalpa.</p>
    <a className="wab gr" href={wa('¡Hola, Kisai! Quiero una entrega en mi universidad. Estudio en: ')} target="_blank" rel="noopener"><IcoWa />Coordinar entrega en mi U</a></section>
    <section className="sec"><h2>Universidades</h2><ul className="deps">{U.map(([n, d]) => <li key={n}><b>{n}</b> {d}</li>)}</ul><p className="baj">¿Estudias en otra? Acordamos <Link href="/tegucigalpa">un punto de Tegucigalpa</Link>. Si estás fuera de Tegucigalpa, te lo <Link href="/envios">enviamos a tu ciudad</Link>.</p></section>
    <section className="sec"><h2>Para la mochila y el escritorio</h2><p className="baj">Desde {lps(Math.min(...ts.map(t => t.precio)))}.</p><Rejilla ts={ts} filtro="Categoría" /></section><LdLista nombre="Para la universidad" ts={ts} />
    <section className="sec"><h2>Antes de pedir</h2><Preguntas v={[['¿Cómo pido una entrega en la UNAH o en CEUTEC?', 'Arma tu pedido, elige tu universidad como lugar de entrega y envíalo por WhatsApp. Ahí acordamos el punto, el día y la hora.'], ['¿Puedo pagar al recibir en la universidad?', 'Sí. En entregas en persona puedes pagar en efectivo, o con transferencia si lo prefieres.'], ['¿Kisai pertenece a alguna universidad?', 'No. Somos una tienda independiente que entrega en el campus.']]} /></section></>;
}

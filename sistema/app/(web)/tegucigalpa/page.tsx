import type { Metadata } from 'next';
import Link from 'next/link';
import { wa } from '@/lib/negocio';
import { Migas } from '@/lib/seo';
import Categorias from '../cats';
import { IcoWa } from '../iconos';
import Comunidades from '../ondas';
export const revalidate = 3600;
export const metadata: Metadata = { title: 'Tienda de anime en Tegucigalpa', description: 'Kisai es una tienda en línea de anime, geek y accesorios de Tegucigalpa. Pide por WhatsApp y recibe en la UNAH, otras universidades o un punto de la ciudad.', alternates: { canonical: '/tegucigalpa' } };
export default function Tegus() {
  return <><section className="sec"><Migas v={[['Tegucigalpa', '/tegucigalpa']]} /><h1>Tienda de anime en Tegucigalpa</h1><p className="baj">Kisai es de Tegus. Vendemos en línea y te entregamos en persona: eliges aquí, mandas tu pedido por WhatsApp y acordamos dónde y cuándo.</p>
    <a className="wab gr" href={wa('¡Hola, Kisai! Estoy en Tegucigalpa y quiero coordinar una entrega.')} target="_blank" rel="noopener"><IcoWa />Coordinar una entrega</a></section>
    <section className="sec"><h2>Cómo funciona en Tegus</h2><div className="trio"><div><h3>Punto acordado</h3><p>Escríbenos en qué zona de Tegucigalpa o Comayagüela estás y buscamos un punto que te quede bien.</p></div><div><h3>En tu universidad</h3><p>También entregamos en la UNAH y otras universidades. <Link href="/universidades">Ver cómo</Link></p></div><div><h3>Pagas como quieras</h3><p>Transferencia o efectivo al recibir. <Link href="/envios">Ver formas de pago</Link></p></div></div></section>
    <section className="sec"><h2>Elige tu onda</h2><Comunidades /></section><section className="sec"><h2>Qué puedes encontrar</h2><Categorias /></section></>;
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { DEPARTAMENTOS, PREGUNTAS, wa } from '@/lib/negocio';
import { Migas, Preguntas } from '@/lib/seo';
import { IcoWa } from '../iconos';
export const metadata: Metadata = { title: 'Envíos a toda Honduras, entregas y formas de pago', description: 'Enviamos anime, geek y accesorios a los 18 departamentos de Honduras. Entrega en Tegucigalpa, la UNAH y otras universidades. Transferencia, efectivo o contra entrega.', alternates: { canonical: '/envios' } };
export default function Envios() {
  return <><section className="sec"><Migas v={[['Envíos y pagos', '/envios']]} /><h1>Envíos a toda Honduras</h1><p className="baj">Estamos en Tegucigalpa y enviamos por encomienda a los 18 departamentos. Te confirmamos el costo y el tiempo por WhatsApp antes de que pagues.</p>
    <a className="wab gr" href={wa('¡Hola, Kisai! ¿Cuánto cuesta el envío a mi ciudad? Estoy en: ')} target="_blank" rel="noopener"><IcoWa />Preguntar por mi ciudad</a></section>
    <section className="sec"><h2>Dónde entregamos</h2><div className="trio"><div><h3>En la universidad</h3><p>Coordinamos entrega en la UNAH, UNITEC, UPNFM, UJCV y otras.</p><Link href="/universidades">Entregas en universidades</Link></div><div><h3>En Tegucigalpa</h3><p>Nos ponemos de acuerdo en un punto de la ciudad y te lo llevamos.</p><Link href="/tegucigalpa">Entregas en Tegucigalpa</Link></div><div><h3>En el resto del país</h3><p>Lo enviamos por encomienda a tu ciudad, desde Choluteca hasta Islas de la Bahía.</p></div></div></section>
    <section className="sec"><h2>Departamentos y ciudades</h2><ul className="deps">{DEPARTAMENTOS.map(([d, c]) => <li key={d}><b>{d}</b> {c}</li>)}</ul><p className="baj">¿Tu ciudad no aparece? Escríbenos: también enviamos ahí.</p></section>
    <section className="sec"><h2>Formas de pago</h2><div className="trio"><div><h3>Transferencia</h3><p>BAC, Atlántida o Davivienda. Te pasamos los datos por WhatsApp.</p></div><div><h3>Efectivo</h3><p>Cuando te entregamos en persona.</p></div><div><h3>Contra entrega</h3><p>Pagas cuando recibes tu paquete.</p></div></div></section>
    <section className="sec"><h2>Preguntas frecuentes</h2><Preguntas v={PREGUNTAS} /></section></>;
}

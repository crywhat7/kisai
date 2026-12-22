import Link from 'next/link';
import { base, IG, rutaFoto, type Tarjeta } from './web';
import { DEPARTAMENTOS, WHATSAPP } from './negocio';
import type { Prod } from './tienda';
// singular (para nombrar un producto) y frase (para "… de Naruto en Honduras")
const T: Record<string, [string, string]> = {
  figuras_mini: ['Figura mini', 'Figuras mini'], figuras: ['Figura', 'Figuras'], acrilicas: ['Figura acrílica', 'Figuras acrílicas'], alcancias: ['Alcancía', 'Alcancías'], peluches: ['Peluche', 'Peluches'], llaveros: ['Llavero', 'Llaveros'],
  carteras: ['Cartera', 'Carteras y monederos'], estuches: ['Estuche', 'Estuches'], celular: ['Accesorio de celular', 'Fundas y accesorios de celular'], ipad: ['Cover de iPad', 'Covers de iPad'], gamer: ['Soporte para control y celular', 'Soportes para control y celular'], bocinas: ['Bocina Bluetooth', 'Bocinas Bluetooth'],
  tumblers: ['Taza', 'Tumblers y tazas'], gorras: ['Gorra', 'Gorras y sombreros'], calcetas: ['Calcetas', 'Calcetas'], mochilas: ['Mochila', 'Mochilas y bolsas'], papeleria: ['Papelería', 'Papelería y accesorios de escritorio'], hogar: ['Hogar', 'Artículos para el hogar'], globos: ['Globo', 'Globos'],
};
const TITULO: Record<string, string> = { figuras_mini: 'Figuras de anime mini', figuras: 'Figuras de anime', acrilicas: 'Figuras acrílicas de anime', alcancias: 'Alcancías de personajes', peluches: 'Peluches de personajes', llaveros: 'Llaveros de anime y personajes', carteras: 'Carteras y monederos de personajes', estuches: 'Estuches de personajes', celular: 'Fundas de AirPods y accesorios de celular', ipad: 'Covers y estuches de iPad', gamer: 'Soportes gamer para control y celular', bocinas: 'Bocinas Bluetooth Bitty Boomers', tumblers: 'Tumblers y tazas de anime', gorras: 'Gorras y bucket hats de anime', calcetas: 'Calcetas de anime', mochilas: 'Mochilas y bolsas de anime', papeleria: 'Stickers y papelería de anime', hogar: 'Lámparas y decoración geek', globos: 'Globos de personajes' };
export const frase = (id: string, si: string) => T[id]?.[1] ?? si;
const CORTO: Record<string, string> = { celular: 'fundas', gorras: 'gorras', tumblers: 'tazas', papeleria: 'papelería', carteras: 'carteras', mochilas: 'mochilas', hogar: 'decoración', gamer: 'soportes', ipad: 'covers de iPad', bocinas: 'bocinas', figuras_mini: 'figuras mini', acrilicas: 'figuras acrílicas' };
export const breve = (id: string) => CORTO[id] ?? id;
export const tituloCat = (id: string, si: string) => TITULO[id] ?? si;
// "Naruto Uzumaki" en figuras se nombra "Figura Naruto Uzumaki"; "Taza Luna" ya se entiende sola
const claras = ['figuras_mini', 'figuras', 'acrilicas', 'alcancias', 'peluches', 'gamer', 'bocinas'];
export const nombreLargo = (p: Pick<Prod, 'categoria' | 'titulo'>) => { const s = T[p.categoria]?.[0]; return s && claras.includes(p.categoria) && !p.titulo.toLowerCase().includes(s.split(' ')[0].toLowerCase()) ? `${s} ${p.titulo}` : p.titulo; };
export const lista = (v: string[]) => v.length < 2 ? v.join('') : `${v.slice(0, -1).join(', ')} y ${v.at(-1)}`;
export const Ld = ({ d }: { d: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', ...d }).replace(/</g, '\\u003c') }} />;
export const TIENDA = () => ({ '@id': base() + '/#tienda' });
export const negocio = () => ({
  '@graph': [
    { '@type': 'OnlineStore', ...TIENDA(), name: 'Kisai', alternateName: ['Kisai HN', 'Kisai Honduras'], url: base(), logo: base() + '/web/icono-512.png', image: base() + '/web/icono-512.png', description: 'Tienda en línea de anime, geek y accesorios en Tegucigalpa, con envíos a toda Honduras.', telephone: '+' + WHATSAPP, sameAs: [IG], currenciesAccepted: 'HNL', paymentAccepted: 'Transferencia bancaria, efectivo, contra entrega',
      address: { '@type': 'PostalAddress', addressLocality: 'Tegucigalpa', addressRegion: 'Francisco Morazán', addressCountry: 'HN' }, areaServed: [{ '@type': 'Country', name: 'Honduras' }, ...DEPARTAMENTOS.map(([d]) => ({ '@type': 'AdministrativeArea', name: d }))],
      contactPoint: { '@type': 'ContactPoint', telephone: '+' + WHATSAPP, contactType: 'sales', areaServed: 'HN', availableLanguage: 'es' } },
    { '@type': 'WebSite', '@id': base() + '/#web', name: 'Kisai', url: base(), inLanguage: 'es-HN', publisher: TIENDA() },
  ],
});
// migas visibles + datos para Google
export function Migas({ v }: { v: [string, string][] }) {
  return <><nav className="miga" aria-label="Ruta"><Link href="/">Inicio</Link>{v.map(([n, u], i) => i === v.length - 1 ? <span key={u} aria-current="page">{n}</span> : <Link key={u} href={u}>{n}</Link>)}</nav>
    <Ld d={{ '@type': 'BreadcrumbList', itemListElement: [['Inicio', '/'], ...v].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: base() + u })) }} /></>;
}
export const LdLista = ({ nombre, ts }: { nombre: string; ts: Tarjeta[] }) => { const v = ts.filter(t => t.url).slice(0, 30); return v.length ? <Ld d={{ '@type': 'ItemList', name: nombre, numberOfItems: v.length, itemListElement: v.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: base() + t.url, name: t.alt ?? t.titulo })) }} /> : null; };
export const Preguntas = ({ v }: { v: [string, string][] }) => <><div className="faq">{v.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div><Ld d={{ '@type': 'FAQPage', mainEntity: v.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) }} /></>;
export const Entregas = ({ que }: { que: string }) => <section className="sec entre"><h2>{que} con entrega en toda Honduras</h2><p>Somos una tienda en línea de Tegucigalpa. Coordinamos entregas en la <Link href="/universidades">UNAH y en CEUTEC Centroamérica</Link>, en <Link href="/tegucigalpa">puntos de Tegucigalpa</Link> y <Link href="/envios">envíos a los 18 departamentos</Link>. Pagas con transferencia, en efectivo o contra entrega.</p></section>;
export const fotoOg = (f?: string) => f ? [rutaFoto(f)] : undefined;

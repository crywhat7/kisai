import type { Metadata, Viewport } from 'next';
import { Baloo_2, Gasoek_One } from 'next/font/google';
import Link from 'next/link';
import { comunidades } from '@/lib/comunidades';
import { SALUDO, wa, WHATSAPP_VISIBLE } from '@/lib/negocio';
import { Ld, negocio } from '@/lib/seo';
import { base, IG } from '@/lib/web';
import { IcoLupa } from './iconos';
import { Barra, Cuenta, Pestanas } from './partes';
import './web.css';
const b = Baloo_2({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--b' });
const g = Gasoek_One({ subsets: ['latin'], weight: '400', variable: '--g' });
export const metadata: Metadata = {
  metadataBase: new URL(base()), title: { default: 'Kisai: tienda de anime y geek en Tegucigalpa, Honduras', template: '%s · Kisai' },
  description: 'Figuras, llaveros, peluches, gorras y accesorios de anime, Sanrio, Marvel y K-pop. Pide por WhatsApp: entrega en Tegucigalpa y la UNAH, y envíos a toda Honduras.',
  applicationName: 'Kisai', manifest: '/manifest.webmanifest', formatDetection: { telephone: false }, appleWebApp: { title: 'Kisai', capable: true }, icons: { icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/web/favicon-192.png', sizes: '192x192', type: 'image/png' }], apple: '/web/icono-180.png' }, other: { 'geo.region': 'HN-FM', 'geo.placename': 'Tegucigalpa' },
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  openGraph: { siteName: 'Kisai', locale: 'es_HN', type: 'website' }, twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#599DDA', width: 'device-width', initialScale: 1, viewportFit: 'cover' };
export default async function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es-HN" className={`${b.variable} ${g.variable}`}><body>
    <a className="salta" href="#contenido">Ir al contenido</a>
    <header className="top"><Link href="/" className="logo">KISAI</Link><nav><Link href="/categorias" className="esc">Categorías</Link><Link href="/personajes" className="esc">Personajes</Link><Link href="/envios" className="esc">Envíos</Link><Link href="/buscar" className="lupa"><IcoLupa />Buscar</Link><Cuenta /></nav></header>
    <main id="contenido">{children}</main>
    <footer><div className="ft"><div><b className="logo">KISAI</b><p>Tienda en línea de anime, geek y accesorios de Tegucigalpa. Envíos a toda Honduras.</p><a href={wa(SALUDO)}>WhatsApp {WHATSAPP_VISIBLE}</a><a href={IG}>Instagram @kisai.hn</a></div>
      <nav aria-label="Comunidades"><b>Elige tu onda</b>{(await comunidades()).map(c => <Link key={c.slug} href={`/comunidad/${c.slug}`}>{c.corto}</Link>)}</nav>
      <nav aria-label="Ayuda"><b>Comprar</b><Link href="/categorias">Categorías</Link><Link href="/personajes">Personajes</Link><Link href="/envios">Envíos y pagos</Link><Link href="/tegucigalpa">Entregas en Tegucigalpa</Link><Link href="/universidades">Entregas en UNAH y CEUTEC</Link></nav>
      <img src="/web/mascota-1.webp" alt="" width={1000} height={508} loading="lazy" /></div></footer>
    <Barra /><Pestanas /><Ld d={negocio()} />
  </body></html>;
}

import type { Metadata, Viewport } from 'next';
import { Baloo_2, Gasoek_One } from 'next/font/google';
import Link from 'next/link';
import { base, DM, IG } from '@/lib/web';
import { Barra, Cuenta } from './partes';
import './web.css';
const b = Baloo_2({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--b' });
const g = Gasoek_One({ subsets: ['latin'], weight: '400', variable: '--g' });
export const metadata: Metadata = {
  metadataBase: new URL(base()), title: { default: 'Kisai · Anime, geek y accesorios en Honduras', template: '%s · Kisai' },
  description: 'Figuras, peluches, llaveros, carteras, fundas y más de tus personajes favoritos. Envíos a toda Honduras.',
  openGraph: { siteName: 'Kisai', locale: 'es_HN', type: 'website' }, twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#599DDA' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es-HN" className={`${b.variable} ${g.variable}`}><body>
    <a className="salta" href="#contenido">Ir al contenido</a>
    <header className="top"><Link href="/" className="logo">KISAI</Link><nav><Link href="/#categorias" className="esc">Categorías</Link><Link href="/personajes" className="esc">Personajes</Link><Link href="/buscar">Buscar</Link><Cuenta /></nav></header>
    <main id="contenido">{children}</main>
    <footer><div className="ft"><div><b className="logo">KISAI</b><p>Anime, geek y accesorios. Envíos a toda Honduras.</p></div><nav><Link href="/#categorias">Categorías</Link><Link href="/personajes">Personajes</Link><Link href="/#pedir">Cómo pedir</Link><a href={IG}>Instagram @kisai.hn</a><a href={DM}>Escríbenos</a></nav><img src="/web/mascota-1.webp" alt="" width={1000} height={508} loading="lazy" /></div></footer>
    <Barra />
  </body></html>;
}

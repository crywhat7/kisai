import type { Metadata } from 'next';
import { Baloo_2, Gasoek_One } from 'next/font/google';
import Nav from './nav';
import './estilo.css';
const b = Baloo_2({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--b' });
const g = Gasoek_One({ subsets: ['latin'], weight: '400', variable: '--g' });
export const metadata: Metadata = { title: 'Kisai · Costos y compras', robots: { index: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es" className={`${b.variable} ${g.variable}`}><body><header className="top"><b className="logo">KISAI</b><Nav /></header><main>{children}</main></body></html>;
}

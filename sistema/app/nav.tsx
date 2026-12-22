'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export default function Nav() {
  const p = usePathname();
  return <nav>{[['/', 'Productos'], ['/margenes', 'Márgenes'], ['/compras', 'Compras'], ['/catalogo', 'Catálogo']].map(([h, t]) =>
    <Link key={h} href={h} aria-current={(h === '/' ? p === '/' : p.startsWith(h)) ? 'page' : undefined}>{t}</Link>)}</nav>;
}

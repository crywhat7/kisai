'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export default function Nav() {
  const p = usePathname();
  return <nav>{[['/admin', 'Productos'], ['/admin/margenes', 'Márgenes'], ['/admin/compras', 'Compras'], ['/admin/catalogo', 'Catálogo']].map(([h, t]) =>
    <Link key={h} href={h} aria-current={(h === '/admin' ? p === h : p.startsWith(h)) ? 'page' : undefined}>{t}</Link>)}</nav>;
}

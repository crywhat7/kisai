'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SALUDO, wa } from '@/lib/negocio';
import { lps } from '@/lib/web';
import { IcoBolsa, IcoCasa, IcoCats, IcoLupa, IcoWa } from './iconos';
import { agrega, usePedido, type Linea } from './pedido';
const suma = (v: Linea[]) => v.reduce((s, x) => s + x.n, 0);
export function Cuenta() { const n = suma(usePedido()); return <Link href="/pedido" className="mio esc">Mi pedido{n ? <b>{n}</b> : null}</Link>; }
// En computadora
export function Barra() {
  const v = usePedido(), p = usePathname(), n = suma(v); if (p === '/pedido') return null;
  return <div className="flota"><a className="wag" href={wa(SALUDO)} target="_blank" rel="noopener"><IcoWa />Escríbenos</a>{n ? <Link href="/pedido" className="barra"><span>{n === 1 ? '1 artículo' : `${n} artículos`} · {lps(v.reduce((s, x) => s + x.n * x.precio, 0))}</span><b>Ver mi pedido</b></Link> : null}</div>;
}
// En telefono: todo a un toque del pulgar
export function Pestanas() {
  const n = suma(usePedido()), p = usePathname(), a = (x: boolean) => x ? 'page' as const : undefined;
  return <nav className="tabs" aria-label="Principal">
    <Link href="/" aria-current={a(p === '/')}><IcoCasa />Inicio</Link>
    <Link href="/categorias" aria-current={a(p === '/categorias' || p.startsWith('/c/'))}><IcoCats />Categorías</Link>
    <Link href="/buscar" aria-current={a(p === '/buscar')}><IcoLupa />Buscar</Link>
    <a href={wa(SALUDO)} target="_blank" rel="noopener"><IcoWa />WhatsApp</a>
    <Link href="/pedido" aria-current={a(p === '/pedido')} aria-label={n ? `Mi pedido, ${n} artículos` : 'Mi pedido'}><IcoBolsa />Pedido{n ? <b>{n}</b> : null}</Link></nav>;
}
export function Agregar({ l, grande }: { l: Omit<Linea, 'n'>; grande?: boolean }) {
  const n = usePedido().filter(x => x.codigo === l.codigo).reduce((s, x) => s + x.n, 0);
  return <button type="button" className={'agr' + (grande ? ' gr' : '') + (n ? ' ya' : '')} onClick={() => agrega(l)} aria-label={`Agregar ${l.titulo} (${l.codigo}) al pedido`}>{n ? `Agregado: ${n}` : grande ? 'Agregar a mi pedido' : 'Agregar'}</button>;
}

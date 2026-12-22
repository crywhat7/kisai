'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { lps } from '@/lib/web';
import { agrega, usePedido, type Linea } from './pedido';
const suma = (v: Linea[]) => v.reduce((s, x) => s + x.n, 0);
export function Cuenta() { const n = suma(usePedido()); return <Link href="/pedido" className="mio">Mi pedido{n ? <b>{n}</b> : null}</Link>; }
export function Barra() {
  const v = usePedido(), p = usePathname(), n = suma(v); if (!n || p === '/pedido') return null;
  return <Link href="/pedido" className="barra" aria-live="polite"><span>{n === 1 ? '1 artículo' : `${n} artículos`} · {lps(v.reduce((s, x) => s + x.n * x.precio, 0))}</span><b>Ver mi pedido</b></Link>;
}
export function Agregar({ l, grande }: { l: Omit<Linea, 'n'>; grande?: boolean }) {
  const n = usePedido().filter(x => x.codigo === l.codigo).reduce((s, x) => s + x.n, 0);
  return <button type="button" className={'agr' + (grande ? ' gr' : '') + (n ? ' ya' : '')} onClick={() => agrega(l)} aria-label={`Agregar ${l.titulo} (${l.codigo}) al pedido`}>{n ? `Agregado: ${n}` : grande ? 'Agregar a mi pedido' : 'Agregar'}</button>;
}

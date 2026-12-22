'use client';
import { useSyncExternalStore } from 'react';
// El pedido vive en el navegador del cliente; no se guarda nada en el servidor.
export type Linea = { codigo: string; titulo: string; precio: number; foto: string; url: string; n: number; nota?: string };
const K = 'kisai-pedido', nada: Linea[] = [], oyen = new Set<() => void>();
let crudo: string | null = null, mem: Linea[] = nada;
const lee = () => {
  let s: string | null = null; try { s = localStorage.getItem(K); } catch { return mem; }
  if (s !== crudo) { crudo = s; try { const v = JSON.parse(s ?? '[]'); mem = Array.isArray(v) ? v.filter(x => x && typeof x.codigo === 'string' && typeof x.precio === 'number' && x.n > 0) : nada; } catch { mem = nada; } }
  return mem;
};
const pon = (v: Linea[]) => { const s = JSON.stringify(v); try { localStorage.setItem(K, s); crudo = s; } catch {} mem = v; oyen.forEach(f => f()); };
const oye = (f: () => void) => { oyen.add(f); addEventListener('storage', f); return () => { oyen.delete(f); removeEventListener('storage', f); }; };
export const usePedido = () => useSyncExternalStore(oye, lee, () => nada);
export const agrega = (l: Omit<Linea, 'n'>) => { const v = lee(), i = v.findIndex(x => x.codigo === l.codigo && (x.nota ?? '') === (l.nota ?? '')); pon(i < 0 ? [...v, { ...l, n: 1 }] : v.map((x, j) => j === i ? { ...x, ...l, n: Math.min(99, x.n + 1) } : x)); };
export const cambia = (i: number, n: number) => { const v = lee(); pon(n < 1 ? v.filter((_, j) => j !== i) : v.map((x, j) => j === i ? { ...x, n: Math.min(99, n) } : x)); };
export const reemplaza = pon;

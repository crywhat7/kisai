import type { Metadata } from 'next';
import Pedido from './lista';
export const metadata: Metadata = { title: 'Mi pedido', robots: { index: false } };
export default function Page() { return <section className="sec"><h1>Mi pedido</h1><Pedido /></section>; }

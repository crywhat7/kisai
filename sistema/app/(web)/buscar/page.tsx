import type { Metadata } from 'next';
import { Suspense } from 'react';
import Resultados from './resultados';
export const metadata: Metadata = { title: 'Buscar', robots: { index: false } };
export default function Page() { return <section className="sec"><Suspense><Resultados /></Suspense></section>; }

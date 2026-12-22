import Link from 'next/link';
import { tienda } from '@/lib/tienda';
import { lps, rutaFoto } from '@/lib/web';
export default async function Categorias() { const { categorias } = await tienda(); return <div className="cats">{categorias.map(c => <Link key={c.id} href={`/c/${c.id}`} style={{ background: c.color }}><img src={rutaFoto(c.foto)} alt="" loading="lazy" decoding="async" /><span><b>{c.nombre}</b><small>Desde {lps(c.desde)}</small></span></Link>)}</div>; }

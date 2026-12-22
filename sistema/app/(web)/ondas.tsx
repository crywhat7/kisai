import Link from 'next/link';
import { comunidades } from '@/lib/comunidades';
export default async function Comunidades({ menos }: { menos?: string }) { return <div className="ondas">{(await comunidades()).filter(c => c.slug !== menos).map(c => <Link key={c.slug} href={`/comunidad/${c.slug}`} style={{ background: c.color }}><b>{c.corto}</b><img src={c.foto} alt="" loading="lazy" decoding="async" /></Link>)}</div>; }

import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { estilo, type Diseno, type Item } from './catalogo';
import { traerItems } from './items';
import { frase, nombreLargo } from './seo';
import { rutaFoto, slug, type Fila, type Tarjeta } from './web';

export type Prod = Omit<Item, 'foto' | 'extra'> & { titulo: string; fotos: string[]; tallas: { codigo: string; medida: string; precio: number }[]; meta: string[]; elige: boolean; url: string };
// Una consulta por hora como maximo; guardar en el panel la renueva al instante.
const items = unstable_cache(traerItems, ['tienda', process.env.VERCEL_GIT_COMMIT_SHA ?? ''], { tags: ['tienda'], revalidate: 3600 });

export const tienda = cache(async () => {
  const { items: is, cats } = await items(), ps: Prod[] = [];
  for (const p of is) {
    const m = p.categoria === 'peluches' ? p.codigo.match(/^(.+-\d+)-[A-Z]$/) : null, base = m ? m[1] : p.codigo;
    const talla = m ? { codigo: p.codigo, medida: p.medida ?? 'Único', precio: p.precio } : null, ya = talla && ps.find(x => x.codigo === base);
    if (ya) { ya.tallas.push(talla!); ya.precio = Math.min(ya.precio, p.precio); continue; }
    const { extra, foto, ...r } = p, tum = p.categoria === 'tumblers' && p.disenos.length > 0 && !p.nombre.startsWith('Vaso');
    const fotos = extra.fotos?.length && !p.disenos.length ? extra.fotos : foto ? [foto] : p.disenos[0] ? [p.disenos[0].foto] : [];
    ps.push({ ...r, codigo: base, titulo: tum ? 'Tumbler ' + p.nombre[0].toLowerCase() + p.nombre.slice(1) : p.nombre, fotos, tallas: talla ? [talla] : [],
      meta: [p.detalle, m ? null : p.medida, extra.piezas, extra.con_caja ? 'con caja' : null].filter((x): x is string => !!x), elige: extra.tipo === 'surtido' || p.categoria === 'calcetas', url: '/p/' + base.toLowerCase() });
  }
  const categorias = cats.map(c => {
    const v = ps.filter(p => p.categoria === c.id), e = estilo(c), todas = v.flatMap(p => p.disenos.length ? p.disenos.map(d => d.foto) : p.fotos);
    return { ...c, color: e.color, texto: e.texto, n: v.reduce((s, p) => s + (p.disenos.length || 1), 0), desde: Math.min(...v.map(p => p.precio)), foto: e.portada.find(f => todas.includes(f)) ?? todas[0] };
  });
  return { ps, categorias };
});
export const deProd = (p: Prod): Tarjeta => ({ codigo: p.codigo, titulo: p.titulo, alt: nombreLargo(p), sub: [p.tallas.length > 1 ? `${p.tallas.length} tamaños` : p.tallas[0]?.medida, p.disenos.length ? `${p.disenos.length} diseños` : null, p.tallas.length || p.disenos.length ? null : p.meta.join(' · ')].filter(Boolean).join(' · '), precio: p.precio, desde: p.tallas.length > 1, foto: rutaFoto(p.fotos[0]), url: p.url, fr: p.franquicias, directo: !p.disenos.length && !p.elige && p.tallas.length < 2, pide: p.tallas.length === 1 ? p.tallas[0].codigo : p.codigo });
export const deDiseno = (p: Prod, d: Diseno, conLinea = false): Tarjeta => ({ codigo: d.codigo, titulo: d.nombre || (conLinea ? p.titulo : d.codigo), sub: conLinea && d.nombre ? p.titulo : '', precio: p.precio, desde: false, foto: rutaFoto(d.foto), url: null, fr: d.franquicia ? [d.franquicia] : [], directo: true, pide: d.codigo, linea: p.titulo, alt: [nombreLargo(p), d.nombre, d.franquicia && d.franquicia !== d.nombre ? d.franquicia : null, d.nombre ? null : d.codigo].filter(Boolean).join(' ') });
export const personajes = cache(async () => {
  const { ps } = await tienda(), m = new Map<string, { nombre: string; slug: string; n: number }>();
  const suma = (f: string | null) => { if (!f) return; const x = m.get(f) ?? { nombre: f, slug: slug(f), n: 0 }; x.n++; m.set(f, x); };
  for (const p of ps) if (p.disenos.length) p.disenos.forEach(d => suma(d.franquicia)); else p.franquicias.forEach(suma);
  return [...m.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
});
// Indice para el buscador y para revisar el pedido
export const indice = cache(async (): Promise<Fila[]> => {
  const { ps, categorias } = await tienda(), cat = new Map(categorias.map(c => [c.id, c.nombre])), o: Fila[] = [];
  for (const p of ps) {
    const t = deProd(p);
    o.push({ ...t, cat: cat.get(p.categoria)!, precios: p.tallas.length ? Object.fromEntries(p.tallas.map(x => [x.codigo, x.precio])) : undefined });
    for (const d of p.disenos) if (d.nombre || d.franquicia) o.push({ ...deDiseno(p, d, true), cat: cat.get(p.categoria)!, url: `${p.url}#${d.codigo}` });
    const mudos = p.disenos.filter(d => !d.nombre && !d.franquicia); if (mudos.length) o[o.length - 1 - (p.disenos.length - mudos.length)].precios = Object.fromEntries(mudos.map(d => [d.codigo, p.precio]));
  }
  return o.map(({ alt, ...f }) => f);
});
// Todo lo de un personaje, con la categoria como filtro
export const dePersonaje = cache(async (nombre: string) => {
  const { ps, categorias } = await tienda();
  return categorias.map(c => {
    const de = ps.filter(y => y.categoria === c.id);
    const ts = de.flatMap(y => (y.disenos.length ? y.disenos.filter(d => d.franquicia === nombre).map(d => deDiseno(y, d, true)) : y.franquicias.includes(nombre) ? [deProd(y)] : []).map(t => ({ ...t, fr: [c.nombre] })));
    return { id: c.id, nombre: c.nombre, frase: frase(c.id, c.nombre), ts, desde: Math.min(...ts.map(t => t.precio)) };
  }).filter(c => c.ts.length);
});
// Paginas "Llaveros de Naruto": solo cuando hay suficiente para que valga la pena
export const MINIMO = 6;
export const cruces = cache(async () => (await Promise.all((await personajes()).map(async p => (await dePersonaje(p.nombre)).filter(c => c.ts.length >= MINIMO).map(c => ({ p, c }))))).flat());

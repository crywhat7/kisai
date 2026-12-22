'use server';
import { revalidatePath, updateTag } from 'next/cache';
import { exige } from '@/lib/exige';
import { pool, q } from '@/lib/db';
export type R = { ok: true; id?: number } | { ok: false; error: string };
const num = (v: unknown, min: number, max: number) => { const n = Number(v); if (v === '' || v == null || !Number.isFinite(n) || n < min || n > max) throw new Error('Revisa el número que escribiste.'); return n; };
const intento = async (f: () => Promise<number | void>): Promise<R> => {
  try { await exige(); const id = await f(); updateTag('tienda'); revalidatePath('/(panel)/admin', 'layout'); return { ok: true, id: id ?? undefined }; }
  catch (e) { console.error(e); return { ok: false, error: e instanceof Error && /^(Revisa|La compra|Agrega|Elige)/.test(e.message) ? e.message : 'No se guardó. Revisa tu conexión y vuelve a intentar.' }; }
};
export async function guardarProducto(id: number, c: { costo: string; margen: string; precio_fijo: string; agotado: boolean }) {
  return intento(async () => {
    await q('update kisai.productos set costo=$2, margen=$3, precio_fijo=$4, agotado=$5 where id=$1', [num(id, 1, 1e12), num(c.costo, 0, 1e6),
      c.margen.trim() === '' ? null : num(c.margen, 0, 94) / 100, c.precio_fijo.trim() === '' ? null : num(c.precio_fijo, 1, 1e6), !!c.agotado]);
  });
}
export async function guardarMargenes(m: { id: string; margen: number }[]) {
  return intento(async () => {
    const v = m.map(x => ({ id: String(x.id), margen: num(x.margen, 0, 94) / 100 }));
    await q('update kisai.categorias c set margen=x.margen from jsonb_to_recordset($1) x(id text,margen numeric) where c.id=x.id', [JSON.stringify(v)]);
  });
}
export async function registrarCompra(d: { fecha: string; proveedor: string; referencia: string; flete: string; otros: string; notas: string; actualizar_costo: boolean; items: { producto_id: number; cantidad: string; costo: string }[] }) {
  return intento(async () => {
    if (!d.items.length) throw new Error('Agrega al menos un producto a la compra.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha)) throw new Error('Elige la fecha de la compra.');
    const items = d.items.map(i => ({ producto_id: num(i.producto_id, 1, 1e12), cantidad: Math.trunc(num(i.cantidad, 1, 1e6)), costo: num(i.costo, 0, 1e6) }));
    const r = await pool.query('select kisai.registrar_compra($1) id', [JSON.stringify({ ...d, flete: num(d.flete || 0, 0, 1e7), otros: num(d.otros || 0, 0, 1e7), items })]);
    return Number(r.rows[0].id);
  });
}
export async function borrarCompra(id: number) { return intento(async () => { await q('delete from kisai.compras where id=$1', [num(id, 1, 1e12)]); }); }

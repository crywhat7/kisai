import { exige } from '@/lib/exige';
import { q } from '@/lib/db';
export const dynamic = 'force-dynamic';
// Para la pagina web: precios de venta, sin costos ni margenes.
export async function GET() {
  await exige();
  const productos = await q(`select p.codigo,p.nombre,p.categoria_id categoria,p.detalle,p.medida,p.franquicias,p.precio::float8,p.agotado,p.foto,
    p.datos-'nota_stock'-'columnas' extra,
    coalesce((select jsonb_agg(jsonb_build_object('codigo',d.codigo,'nombre',d.nombre,'franquicia',d.franquicia,'agotado',d.agotado,'foto',d.foto) order by d.orden) from kisai.disenos d where d.producto_id=p.id),'[]') disenos
    from kisai.v_productos p where p.activo order by p.categoria_orden,p.id`);
  const categorias = await q('select id,nombre from kisai.categorias order by orden');
  return Response.json({ moneda: 'HNL', generado: new Date().toISOString(), categorias, productos }, { headers: { 'Content-Disposition': 'attachment; filename="catalogo-kisai.json"', 'Cache-Control': 'no-store' } });
}

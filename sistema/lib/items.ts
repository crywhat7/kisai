import 'server-only';
import { q } from './db';
import type { Cat, Item } from './catalogo';
// Lo disponible, con precio de venta. Aqui nunca van costos ni margenes: lo usan la tienda y el PDF.
export async function traerItems() {
  const [items, cats] = await Promise.all([
    q<Item>(`select p.codigo,p.nombre,p.categoria_id categoria,p.detalle,p.medida,p.franquicias,p.precio::float8,p.foto,p.datos-'nota_stock'-'columnas' extra,
      coalesce((select jsonb_agg(jsonb_build_object('codigo',d.codigo,'nombre',d.nombre,'franquicia',d.franquicia,'foto',d.foto) order by d.orden) from kisai.disenos d where d.producto_id=p.id and not d.agotado),'[]') disenos
      from kisai.v_productos p where p.activo and not p.agotado and not (p.datos->>'tipo'='linea' and not exists(select 1 from kisai.disenos d where d.producto_id=p.id and not d.agotado)) order by p.categoria_orden,p.id`),
    q<Cat>('select id,nombre from kisai.categorias order by orden')]);
  return { items, cats: cats.filter(c => items.some(p => p.categoria === c.id)) };
}

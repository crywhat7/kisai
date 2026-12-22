export const precio = (costo: number, margen: number, r = 5) => Math.ceil(+(costo / (1 - margen) / r).toFixed(4)) * r;
export const L = (n: number) => 'L ' + n.toLocaleString('es-HN', { maximumFractionDigits: 2 });
export const pct = (n: number) => Math.round(n * 1000) / 10 + ' %';
export type Producto = { id: number; codigo: string; nombre: string; categoria_id: string; categoria: string; medida: string | null; detalle: string | null; costo: number; margen: number | null; margen_usado: number; precio_fijo: number | null; precio: number; agotado: boolean; foto: string | null; disenos: number; comprado: number };
export type Categoria = { id: string; nombre: string; margen: number; margen_recomendado: number; n: number; costo_min: number; costo_max: number; propios: number };

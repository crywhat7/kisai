// Compartido entre servidor y navegador
export type Tarjeta = { codigo: string; titulo: string; sub: string; precio: number; desde: boolean; foto: string; url: string | null; fr: string[]; directo: boolean; pide: string; linea?: string; alt?: string };
export type Fila = Tarjeta & { cat: string; precios?: Record<string, number> };
// Las fotos se guardan un dia en el navegador: al cambiarlas con el mismo nombre, subir este numero.
const VF = 2;
export const rutaFoto = (n: string) => `/${/^(alc|gam|pel|pvc|tum)-/.test(n) ? 'pdf' : 'fotos'}/${n}.jpg?v=${VF}`;
export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const slug = (s: string) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const lps = (n: number) => 'L ' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
export const DM = 'https://ig.me/m/kisai.hn', IG = 'https://www.instagram.com/kisai.hn/';
export const base = () => { const h = process.env.KISAI_DOMINIO ?? process.env.VERCEL_PROJECT_PRODUCTION_URL; return h ? `https://${h}` : 'http://localhost:3210'; };

export type Diseno = { codigo: string; nombre: string | null; franquicia: string | null; foto: string };
export type Item = { codigo: string; nombre: string; categoria: string; detalle: string | null; medida: string | null; franquicias: string[]; precio: number; foto: string | null; extra: { tipo?: string; grupo?: string; piezas?: string; con_caja?: boolean; fotos?: string[] }; disenos: Diseno[] };
export type Cat = { id: string; nombre: string };
type Estilo = { corto: string; color: string; texto: string; portada: string[] };
// Color, nombre corto y texto de portada de cada categoria en el PDF.
const E: Record<string, Estilo> = {
  figuras_mini: { corto: 'Figuras mini', color: '#CFC2F0', texto: 'Figuras de PVC de 8 a 12 cm, perfectas para empezar tu colección.', portada: ['pvc-02-3', 'pvc-08-6', 'pvc-03-2'] },
  figuras: { corto: 'Figuras', color: '#CFC2F0', texto: 'Figuras de PVC con detalle de vitrina, de 14 cm en adelante.', portada: ['pvc-15-5', 'pvc-11-4', 'pvc-12-2'] },
  acrilicas: { corto: 'Acrílicas', color: '#D9D2F7', texto: 'Figuras armables de acrílico con base, de tus animes favoritos.', portada: ['ACX-04', 'ACP-10', 'ACX-08'] },
  alcancias: { corto: 'Alcancías', color: '#F9E3A0', texto: 'Tus personajes favoritos, listos para guardar tus ahorros.', portada: ['alc-02-6', 'alc-01-10', 'alc-02-4'] },
  peluches: { corto: 'Peluches', color: '#F8C9D6', texto: 'Suavecitos y en varios tamaños.', portada: ['pel-02-6', 'pel-04-1', 'pel-04-6'] },
  llaveros: { corto: 'Llaveros', color: '#FCD3DD', texto: 'En 3D y de peluche, para llaves, mochilas y carteras.', portada: ['L3D-005', 'LPX-28', 'L3D-070'] },
  carteras: { corto: 'Carteras', color: '#F5C6E4', texto: 'De silicón, peluche y cuerina, con tus personajes.', portada: ['CSG-01', 'CPE-01', 'CSG-11'] },
  estuches: { corto: 'Estuches', color: '#CDE9C4', texto: 'Rígidos y con zíper, para audífonos, cables, consola y más.', portada: ['ETP-28', 'ETM-10', 'ETG-24'] },
  celular: { corto: 'Celular', color: '#C4E0F7', texto: 'Fundas para AirPods, ventosas, protectores y accesorios de carga.', portada: ['APP-20', 'PCI-04', 'AP2-54'] },
  ipad: { corto: 'iPad', color: '#CBD8F5', texto: 'Covers y estuches para llevar tu iPad segura.', portada: ['EIM-02', 'EIG-07', 'EIM-07'] },
  gamer: { corto: 'Soportes', color: '#FBCFB2', texto: 'Figuras de PVC que sostienen tu celular o tu control en el escritorio.', portada: ['gam-02-4', 'gam-20-1', 'gam-08-1'] },
  bocinas: { corto: 'Bocinas', color: '#F9DDA8', texto: 'Bocinas Bluetooth de tus personajes favoritos.', portada: ['BIT-17', 'BIX-01', 'BIT-16'] },
  tumblers: { corto: 'Tazas', color: '#BFE6DE', texto: 'Tumblers que mantienen más de 7 horas el agua helada, tazas en 3D y accesorios.', portada: ['tum-04-9', 'tum-10-2', 'tum-02-5'] },
  gorras: { corto: 'Gorras', color: '#FFE08A', texto: 'Gorras y bucket hats de anime, series y superhéroes.', portada: ['GOR-27', 'BUC-01', 'GOR-70'] },
  calcetas: { corto: 'Calcetas', color: '#C4E0F7', texto: 'Largas y cortas, de anime, series, videojuegos y superhéroes.', portada: [] },
  mochilas: { corto: 'Mochilas', color: '#D5E8B0', texto: 'Para la U, el trabajo o el súper, con diseño completo.', portada: ['MOC-22', 'BOL-10', 'MOC-31'] },
  papeleria: { corto: 'Papelería', color: '#FBD0C3', texto: 'Stickers, naipes, mousepads, calculadoras y portacarnets.', portada: ['STI-39', 'NAI-04', 'MXL-02'] },
  hogar: { corto: 'Hogar', color: '#D3E7E4', texto: 'Lámparas, portallaves, alfombras y organizadores.', portada: ['ALF-01', 'LAM-01', 'ORG-11'] },
  globos: { corto: 'Globos', color: '#FBC4C0', texto: 'Globos metálicos de personajes para tu fiesta.', portada: ['GMX-f1', 'GLR-f1', 'GBX-f1'] },
};
export const estilo = (c: Cat): Estilo => E[c.id] ?? { corto: c.nombre, color: '#C4E0F7', texto: '', portada: [] };

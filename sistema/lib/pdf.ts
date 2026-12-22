import { PDFDocument, PDFFont, PDFImage, PDFName, PDFPage, PDFRef, PDFString, PDFHexString, rgb, pushGraphicsState as q, popGraphicsState as Q, moveTo, lineTo, appendBezierCurve as cur, closePath, clip, endPath, fill, setFillingRgbColor, concatTransformationMatrix } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { estilo, type Cat, type Diseno, type Item } from './catalogo';

// Medidas en px de una pantalla de 1080 x 1920, con y hacia abajo. K las pasa a puntos.
const K = 0.75, W = 1080, H = 1920, X = 40, AN = 1000, TOPE = 1810;
const AZUL = '#2F6FBA', TINTA = '#17365C', GRIS = '#48627F', BLANCO = '#FFFFFF', SOMBRA = '#3F7FC0';
const TRES = new Set(['CSP', 'CSM', 'POR', 'VED', 'VES', 'VEC', 'VEM']);
const DM = 'https://ig.me/m/kisai.hn', IG = 'https://www.instagram.com/kisai.hn/';
const L = (n: number) => 'L ' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];

export type Opciones = { precios: boolean; leer: (ruta: string) => Promise<Uint8Array | null>; avance?: (hecho: number, total: number) => void };
type Letra = 'm' | 'b' | 'x' | 't';
type Hoja = { id: string; cat: string | null; fotos: string[]; dibuja: () => void };
type Prod = Item & { tallas?: { medida: string | null; precio: number }[] };

export async function crearPdf(items: Item[], cats: Cat[], o: Opciones): Promise<{ bytes: Uint8Array; paginas: number }> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle('Catálogo Kisai'); doc.setAuthor('Kisai'); doc.setLanguage('es-HN');
  const debe = async (r: string) => { const b = await o.leer(r); if (!b) throw new Error(`No se encontró ${r}`); return b; };
  const [fm, fb, fx, ft, fondo, m1, m2] = await Promise.all(['b500.ttf', 'b700.ttf', 'b800.ttf', 'titulo.ttf', 'fondo.jpg', 'masc-1.png', 'masc-2.png'].map(f => debe('/pdf/' + f)));
  const letra = (b: Uint8Array) => doc.embedFont(b, { features: { liga: false } }); // sin ligaduras: separan la fi
  const F: Record<Letra, PDFFont> = { m: await letra(fm), b: await letra(fb), x: await letra(fx), t: await letra(ft) };
  const imFondo = await doc.embedJpg(fondo), masc = [await doc.embedPng(m1), await doc.embedPng(m2)];

  // ---- fotos
  const fotos = new Map<string, Promise<PDFImage>>();
  const foto = (n: string) => {
    let p = fotos.get(n);
    if (!p) fotos.set(n, p = (async () => {
      const b = (/^(alc|gam|pel|pvc|tum)-/.test(n) ? await o.leer(`/pdf/${n}.jpg`) : null) ?? await debe(`/fotos/${n}.jpg`);
      return doc.embedJpg(b);
    })());
    return p;
  };
  const lista = new Map<string, PDFImage>();

  // ---- dibujo
  let pg!: PDFPage;
  const ancho = (s: string, t: number, f: Letra) => F[f].widthOfTextAtSize(s, t);
  const camino = (x: number, y: number, w: number, h: number, r: number) => {
    r = Math.min(r, w / 2, h / 2);
    const a = x * K, b = (x + w) * K, t = (H - y) * K, d = (H - y - h) * K, s = r * K, c = s * 0.4477;
    return [moveTo(a + s, d), lineTo(b - s, d), cur(b - c, d, b, d + c, b, d + s), lineTo(b, t - s), cur(b, t - c, b - c, t, b - s, t), lineTo(a + s, t), cur(a + c, t, a, t - c, a, t - s), lineTo(a, d + s), cur(a, d + c, a + c, d, a + s, d), closePath()];
  };
  const caja = (x: number, y: number, w: number, h: number, r: number, c: string) => pg.pushOperators(q(), setFillingRgbColor(...hex(c)), ...camino(x, y, w, h, r), fill(), Q());
  const tarjeta = (x: number, y: number, w: number, h: number, r: number) => { caja(x + 4, y + 5, w, h, r, SOMBRA); caja(x, y, w, h, r, BLANCO); };
  const pon = (i: PDFImage, x: number, y: number, w: number, h: number) => pg.drawImage(i, { x: x * K, y: (H - y - h) * K, width: w * K, height: h * K });
  // recorte: [x, y, w, h, radio]; modo "llena" cubre la caja, "entera" muestra toda la foto
  const imagen = (n: string, x: number, y: number, w: number, h: number, r: number, modo: 'llena' | 'entera' = 'llena', abajo = false, alto = h) => {
    const i = lista.get(n)!; const s = (modo === 'llena' ? Math.max : Math.min)(w / i.width, h / i.height), a = i.width * s, b = i.height * s;
    // "alto" deja redondas solo las esquinas de arriba cuando la foto va sobre el texto de su tarjeta
    pg.pushOperators(q(), ...camino(x, y, w, alto, r), clip(), endPath(), ...camino(x, y, w, h, 0), clip(), endPath());
    pon(i, x + (w - a) / 2, abajo ? y + h - b : y + (h - b) / 2, a, b);
    pg.pushOperators(Q());
  };
  const cabe = (s: string, t: number, f: Letra, w: number) => { while (t > 20 && ancho(s, t, f) > w) t -= 1; return t; };
  const corta = (s: string, t: number, f: Letra, w: number) => { if (ancho(s, t, f) <= w) return s; while (s && ancho(s + '…', t, f) > w) s = s.slice(0, -1).trimEnd(); return s + '…'; };
  // y es la linea base
  const texto = (s: string, x: number, y: number, t: number, f: Letra, c = TINTA, al: 'i' | 'c' | 'd' = 'i') => {
    if (!s) return; const w = ancho(s, t, f);
    pg.drawText(s, { x: (al === 'c' ? x - w / 2 : al === 'd' ? x - w : x) * K, y: (H - y) * K, size: t * K, font: F[f], color: rgb(...hex(c)) });
  };
  const titulo = (s: string, x: number, y: number, t: number, al: 'i' | 'c' = 'i') => { const d = Math.max(4, t * 0.045); texto(s, x + d, y + d, t, 't', AZUL, al); texto(s, x, y, t, 't', BLANCO, al); };
  const lineas = (s: string, t: number, f: Letra, w: number) => {
    const r: string[] = []; let a = '';
    for (const p of s.split(/\s+/)) { const b = a ? a + ' ' + p : p; if (a && ancho(b, t, f) > w) { r.push(a); a = p; } else a = b; }
    if (a) r.push(a); return r;
  };
  const parrafo = (s: string, x: number, y: number, t: number, f: Letra, w: number, alto: number, c = TINTA, max = 99) => { const l = lineas(s, t, f, w); l.slice(0, max).forEach((v, i) => texto(i === max - 1 && l.length > max ? corta(v + ' ' + l[i + 1], t, f, w) : v, x, y + i * alto, t, f, c)); return Math.min(l.length, max); };

  // ---- enlaces
  const hojas: Hoja[] = [], num = new Map<string, number>(), refs: PDFRef[] = [];
  const enlace = (x: number, y: number, w: number, h: number, a: string) => {
    const base = { Type: 'Annot', Subtype: 'Link', Rect: [x * K, (H - y - h) * K, (x + w) * K, (H - y) * K], Border: [0, 0, 0] };
    const n = num.get(a);
    if (!a.startsWith('http') && n == null) throw new Error('Enlace sin página: ' + a);
    pg.node.addAnnot(doc.context.register(doc.context.obj(n != null ? { ...base, Dest: [refs[n], 'Fit'] } : { ...base, A: { Type: 'Action', S: 'URI', URI: PDFString.of(a) } })));
  };
  const pastilla = (s: string, x: number, y: number, t: number, h: number, pad: number, a: string, fondo = BLANCO, tinta = TINTA, sombra = false) => {
    const w = ancho(s, t, 'b') + pad * 2; if (sombra) caja(x + 3, y + 4, w, h, h / 2, SOMBRA); caja(x, y, w, h, h / 2, fondo); texto(s, x + pad, y + h / 2 + t * 0.32, t, 'b', tinta); enlace(x, y, w, h, a); return w;
  };
  // coloca pastillas en filas; devuelve [x, y] de cada una y el alto total
  const filas = (ss: string[], t: number, h: number, pad: number, gx: number, gy: number, w: number) => {
    let x = 0, y = 0; const p = ss.map(s => { const a = ancho(s, t, 'b') + pad * 2; if (x && x + a > w) { x = 0; y += h + gy; } const r: [number, number] = [x, y]; x += a + gx; return r; });
    return { p, alto: p.length ? y + h : 0 };
  };

  // ---- datos
  const C = cats.filter(c => items.some(p => p.categoria === c.id)), varias = C.length > 1;
  const E = new Map(C.map(c => [c.id, estilo(c)]));
  const fr = new Map<string, Map<string, string>>(); // personaje -> categoria -> hoja
  const marca = (fs: (string | null | undefined)[], cat: string, id: string) => { for (const f of fs) if (f) { const m = fr.get(f) ?? new Map(); if (!m.has(cat)) m.set(cat, id); fr.set(f, m); } };
  const chips = new Map<string, [string, string][]>(C.map(c => [c.id, []]));
  const cuerpo = new Map<string, Hoja[]>(C.map(c => [c.id, []]));
  const nueva = (cat: string, fotos: string[], dibuja: () => void) => { const l = cuerpo.get(cat)!; const id = `${cat}-${l.length + 1}`; l.push({ id, cat, fotos, dibuja }); return id; };
  const cabeza = (t: string, der = '', arriba = '') => {
    if (arriba) texto(arriba, X + 4, 62, 32, 'b', BLANCO);
    titulo(t, X, arriba ? 134 : 124, cabe(t, 72, 't', 800));
    if (der.startsWith('L ')) { const w = ancho(der, 58, 't') + 72; tarjeta(X + AN - w, 48, w, 92, 46); texto(der, X + AN - w / 2, 115, 58, 't', AZUL, 'c'); } else texto(der, X + AN, 128, 32, 'b', BLANCO, 'd');
  };
  const de = (i: number, n: number) => n > 1 ? `${i} de ${n}` : '';
  const troza = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
  const f0 = (p: Prod) => p.foto ?? p.extra.fotos?.[0] ?? '';
  const pie = (p: Prod, x: number, y: number, w: number, t = 52) => { // y: linea base
    if (o.precios) { texto(L(p.precio), x, y, t, 't', AZUL); texto(p.codigo, x + w, y - 4, 28, 'b', GRIS, 'd'); } else texto(p.codigo, x, y - 4, 32, 'b', AZUL);
  };

  // cuadricula de tarjetas: 4 grandes o 6 medianas por hoja
  const grandes = (cat: string, tit: string, ps: Prod[], arriba: string, conFr: boolean) => {
    const ts = troza(ps, 4);
    ts.forEach((t, i) => { const id = nueva(cat, t.map(f0), () => {
      cabeza(tit, de(i + 1, ts.length), arriba);
      t.forEach((p, j) => {
        const x = X + (j % 2) * 509, y = 170 + (j >> 1) * 820, w = 491, h = 806, tl = p.tallas, ih = tl ? 540 : 614; tarjeta(x, y, w, h, 30); imagen(f0(p), x, y, w, ih, 30, 'llena', false, h);
        texto(corta(p.nombre, 36, 'b', w - 44), x + 22, y + ih + 44, 36, 'b');
        if (tl) {
          const paso = Math.min(42, 158 / tl.length);
          tl.forEach((s, k) => { const b = y + ih + 88 + k * paso; texto(s.medida ?? 'Precio', x + 22, b, 31, 'm'); if (o.precios) texto(L(s.precio), x + w - 22, b, 35, 'x', AZUL, 'd'); });
          texto(p.codigo, x + 22, y + h - 14, 28, 'b', GRIS);
        } else {
          const meta = [p.medida, p.extra.piezas, p.extra.con_caja ? 'con caja' : null].filter(Boolean).join(' · ');
          let b = y + ih + 78; if (conFr && p.franquicias[0]) { texto(corta(p.franquicias[0], 28, 'm', w - 44), x + 22, b, 28, 'm', GRIS); b += 31; }
          texto(corta(meta, 28, 'm', w - 44), x + 22, b, 28, 'm', GRIS); pie(p, x + 22, y + h - 20, w - 44);
        }
      });
    }); t.forEach(p => marca(p.franquicias, cat, id)); if (!i && arriba) chips.get(cat)!.push([tit, id]); });
  };
  const medianas = (cat: string, tit: string, ps: Prod[]) => {
    const ts = troza(ps, 6);
    ts.forEach((t, i) => { const id = nueva(cat, t.map(f0), () => {
      cabeza(tit, de(i + 1, ts.length));
      t.forEach((p, j) => {
        const x = X + (j % 2) * 509, y = 170 + Math.floor(j / 2) * 548, w = 491, h = 530, ih = 370; tarjeta(x, y, w, h, 30); imagen(f0(p), x, y, w, ih, 30, 'llena', false, h);
        texto(corta(p.nombre.replace(/^Taza /, ''), 36, 'b', w - 44), x + 22, y + ih + 44, 36, 'b'); texto(corta([p.franquicias[0], p.medida].filter(Boolean).join(' · '), 28, 'm', w - 44), x + 22, y + ih + 78, 28, 'm', GRIS); pie(p, x + 22, y + h - 18, w - 44, 50);
      });
    }); t.forEach(p => marca(p.franquicias, cat, id)); if (!i && tit === 'Tazas') chips.get(cat)!.push([tit, id]); });
  };
  const soportes = (cat: string, tit: string, ps: Prod[]) => {
    const ts = troza(ps, 2);
    ts.forEach((t, i) => { const id = nueva(cat, t.flatMap(p => p.extra.fotos!.slice(0, 4)), () => {
      cabeza(tit, de(i + 1, ts.length));
      t.forEach((p, j) => {
        const y = 170 + j * 820, f = p.extra.fotos!; tarjeta(X, y, AN, 806, 30); imagen(f[0], X + 14, y + 14, 746, 660, 20); f.slice(1, 4).forEach((n, k) => imagen(n, X + 774, y + 14 + k * 224, 212, 212, 20));
        texto(corta(p.nombre, 40, 'b', 600), X + 26, y + 726, 40, 'b'); texto(corta([...p.franquicias, p.medida].filter(Boolean).join(' · '), 29, 'm', 600), X + 26, y + 766, 29, 'm', GRIS);
        if (o.precios) texto(L(p.precio), X + AN - 26, y + 736, 56, 't', AZUL, 'd'); texto(p.codigo, X + AN - 26, y + (o.precios ? 776 : 736), o.precios ? 28 : 36, 'b', GRIS, 'd');
      });
    }); t.forEach(p => marca(p.franquicias, cat, id)); });
  };
  const lotes = (cat: string, ps: Prod[]) => { const v = new Map<string, number>(); for (const p of ps) {
    const nom = p.nombre.split(' · ')[0], n = (v.get(nom) ?? 0) + 1; v.set(nom, n);
    const id = nueva(cat, [f0(p)], () => { cabeza(nom, o.precios ? L(p.precio) : '', `Foto ${n}`); tarjeta(X, 170, AN, 1640, 30); imagen(f0(p), X + 14, 184, AN - 28, 1450, 18, 'entera'); texto(p.codigo, X + 26, 1684, 34, 'x', AZUL); parrafo(p.franquicias.join(' · '), X + 26, 1728, 34, 'm', AN - 52, 40, TINTA, 2); });
    marca(p.franquicias, cat, id); if (n === 1) chips.get(cat)!.push([nom, id]);
  } };

  // secciones corridas: lineas con muchos disenos y lotes surtidos
  const SH = 126, G = 14, MAX = 1740;
  const corrido = (cat: string) => {
    let h = 0, fs: string[] = [], ds: (() => void)[] = [];
    const sigue = () => `${cat}-${cuerpo.get(cat)!.length + 1}`;
    const cierra = () => { if (!ds.length) return; const d = ds; nueva(cat, fs, () => d.forEach(f => f())); h = 0; fs = []; ds = []; };
    const seccion = (p: Prod, nom: string, det: string, alto: number, fl: { fotos: string[]; fr: (string | null)[]; dibuja: (y: number) => void }[]) => {
      let i = 0, prim = true;
      while (i < fl.length) {
        const n = Math.floor((MAX - h - SH) / (alto + G)), resta = fl.length - i, pide = resta === 1 || alto > 300 ? 1 : 2;
        if (n < Math.min(pide, resta) && ds.length) { cierra(); continue; }
        const t = fl.slice(i, i + Math.max(1, n)), y = 36 + h, id = sigue(), pr = prim;
        if (pr) { chips.get(cat)!.push([nom, id]); marca(p.franquicias, cat, id); }
        ds.push(() => {
          tarjeta(X, y, AN, 112, 28); const pw = o.precios ? ancho(L(p.precio), 60, 't') : 0; if (pw) texto(L(p.precio), X + AN - 28, y + 78, 60, 't', AZUL, 'd');
          const cx = X + AN - 28 - (pw ? pw + 20 : 0); texto(p.codigo, cx, y + 68, 29, 'b', GRIS, 'd'); const w = cx - ancho(p.codigo, 29, 'b') - 20 - X - 28, sub = pr ? det : 'Más diseños';
          const ln = lineas(nom, 35, 'b', w); if (ln.length > 1) { parrafo(nom, X + 28, y + 48, 32, 'b', w, 36, TINTA, 2); } else { texto(nom, X + 28, y + (sub ? 52 : 68), 35, 'b'); texto(corta(sub, 27, 'm', w), X + 28, y + 86, 27, 'm', GRIS); }
          t.forEach((f, k) => f.dibuja(y + SH + k * (alto + G)));
        });
        t.forEach(f => { fs.push(...f.fotos); marca(f.fr, cat, id); }); h += SH + t.length * (alto + G); i += t.length; prim = false;
      }
    };
    return { cierra, seccion };
  };
  const aspecto = async (ns: string[]) => { const k = Math.min(5, ns.length), a = await Promise.all(Array.from({ length: k }, (_, i) => foto(ns[Math.floor(i * ns.length / k)]))); return a.map(i => i.width / i.height).sort((x, y) => x - y)[k >> 1]; };
  const linea = async (S: ReturnType<typeof corrido>, p: Prod) => {
    const tum = p.extra.tipo === 'producto', ds = p.disenos, c = tum || TRES.has(p.codigo) ? 3 : 2, w = (AN - G * (c - 1)) / c, a = await aspecto(ds.map(d => d.foto));
    const con = ds.some(d => d.nombre), cap = con ? 84 : 46; let ih = 0; for (let r = 2; r < 9; r++) { ih = Math.floor((MAX - SH) / r - G - cap); if (ih <= w / a * 1.03) break; }
    const nom = tum && p.categoria === 'tumblers' && !p.nombre.startsWith('Vaso') ? 'Tumbler ' + p.nombre[0].toLowerCase() + p.nombre.slice(1) : p.nombre;
    S.seccion(p, nom, (tum ? p.medida : p.detalle) ?? '', ih + cap, troza(ds, c).map((t: Diseno[]) => ({ fotos: t.map(d => d.foto), fr: t.map(d => d.franquicia), dibuja: y => t.forEach((d, j) => {
      const x = X + j * (w + G); tarjeta(x, y, w, ih + cap, 24); imagen(d.foto, x, y, w, ih, 24, p.codigo === 'CSG' || p.codigo === 'BIX' ? 'entera' : 'llena', p.codigo === 'CSP' || p.codigo === 'CSM', ih + cap);
      if (con && d.nombre) texto(corta(d.nombre, 32, 'b', w - 20), x + w / 2, y + ih + 38, 32, 'b', TINTA, 'c'); texto(d.codigo, x + w / 2, y + ih + cap - 13, 28, 'b', GRIS, 'c');
    }) })));
  };
  const surtido = async (S: ReturnType<typeof corrido>, p: Prod) => {
    const fs = p.extra.fotos?.length ? p.extra.fotos : [f0(p)], n = fs.length, a = await aspecto(fs), c = a < 0.95 && n > 1 ? 2 : 1, h = Math.floor(c === 2 ? Math.min(760, 493 / a + 14) : Math.min(n === 1 ? 980 : 760, AN / a));
    S.seccion(p, p.nombre, p.detalle ?? '', h, troza(fs, c).map(t => ({ fotos: t, fr: [], dibuja: y => t.forEach((f, j) => {
      const i = lista.get(f)!, w = c === 2 ? 493 : Math.min(AN, h * i.width / i.height), x = t.length === 2 ? X + j * 507 : X + (AN - w) / 2; tarjeta(x, y, w, h, 24); imagen(f, x + 8, y + 8, w - 16, h - 16, 18, c === 2 ? 'llena' : 'entera');
    }) })));
  };

  for (const c of C) {
    const ps: Prod[] = [];
    for (const p of items.filter(p => p.categoria === c.id)) { // junta los tamanos de un mismo peluche
      const m = c.id === 'peluches' ? p.codigo.match(/^(.+-\d+)(-[A-Z])?$/) : null;
      if (!m) { ps.push(p); continue; }
      const y = ps.find(x => x.codigo === m[1]), t = { medida: p.medida, precio: p.precio };
      if (y) y.tallas!.push(t); else ps.push({ ...p, codigo: m[1], tallas: [t] });
    }
    const con = ps.filter(p => p.disenos.length), sur = ps.filter(p => !p.disenos.length && p.extra.tipo === 'surtido'), solos = ps.filter(p => !p.disenos.length && p.extra.tipo !== 'surtido');
    const S1 = corrido(c.id);
    for (const p of con.filter(p => p.extra.tipo === 'producto').sort((a, b) => +(a.medida !== '40 oz') - +(b.medida !== '40 oz'))) await linea(S1, p);
    S1.cierra();
    if (c.id === 'tumblers' && chips.get(c.id)!.length) chips.set(c.id, [['Tumblers', `${c.id}-1`]]);
    if (c.id.startsWith('figuras')) {
      const n = (f?: string) => solos.filter(p => p.franquicias[0] === f).length, g = new Map<string, Prod[]>();
      for (const p of solos) { const f = p.franquicias[0], k = f && n(f) >= 5 ? f : 'Más anime'; g.set(k, [...g.get(k) ?? [], p]); }
      for (const [k, v] of [...g].sort((a, b) => +(a[0] === 'Más anime') - +(b[0] === 'Más anime'))) grandes(c.id, k, v, c.nombre, k === 'Más anime');
    } else if (c.id === 'peluches') grandes(c.id, c.nombre, solos, '', false);
    else if (c.id === 'calcetas') lotes(c.id, solos);
    else {
      const va = solos.filter(p => (p.extra.fotos?.length ?? 0) > 1), tz = solos.filter(p => p.extra.grupo === 'tazas'), ot = solos.filter(p => !va.includes(p) && !tz.includes(p));
      if (va.length) soportes(c.id, c.nombre, va); if (tz.length) medianas(c.id, 'Tazas', tz); if (ot.length) medianas(c.id, c.nombre, ot);
    }
    const S2 = corrido(c.id);
    for (const p of con.filter(p => p.extra.tipo !== 'producto')) await linea(S2, p);
    for (const p of sur) await surtido(S2, p);
    S2.cierra();
    if (!chips.get(c.id)!.length) chips.set(c.id, [...fr].filter(([, m]) => m.has(c.id)).map(([f, m]) => [f, m.get(c.id)!] as [string, string]).sort((a, b) => +a[1].split('-').pop()! - +b[1].split('-').pop()!).slice(0, 14));
  }

  // ---- hojas fijas
  const desde = (c: string) => L(Math.min(...items.filter(p => p.categoria === c).map(p => p.precio)));
  const portadas = new Map(C.map(c => {
    const t = [...new Set(items.filter(p => p.categoria === c.id).flatMap(p => p.disenos.length ? p.disenos.map(d => d.foto) : p.extra.tipo === 'surtido' ? p.extra.fotos ?? [] : p.foto ? [p.foto] : []))];
    const e = E.get(c.id)!.portada.filter(f => t.includes(f)); for (let i = 0; e.length < 3 && i < t.length; i += Math.max(1, Math.floor(t.length / 3))) if (!e.includes(t[i])) e.push(t[i]);
    return [c.id, e.slice(0, c.id === 'calcetas' ? 1 : 3)];
  }));
  const nombres = [...fr.keys()].sort((a, b) => a.localeCompare(b, 'es')), conFr = varias && nombres.length > 1;
  const boton = (s: string, y: number, a: string, claro: boolean) => { caja(164, y + 6, 760, 112, 56, claro ? SOMBRA : '#24599A'); caja(160, y, 760, 112, 56, claro ? BLANCO : AZUL); texto(s, W / 2, y + 72, 44, 't', claro ? AZUL : BLANCO, 'c'); enlace(160, y, 760, 112, a); };
  hojas.push({ id: 'inicio', cat: null, fotos: [], dibuja: () => {
    titulo('Catálogo de', W / 2, 196, 78, 'c'); titulo('KISAI', W / 2, 500, 315, 'c');
    const uno = C.length === 1 ? C[0].nombre : 'Anime · Geek · Accesorios'; texto(uno, W / 2, 592, 48, 'b', BLANCO, 'c');
    boton(varias ? 'Ver categorías' : 'Ver productos', 650, varias ? 'indice' : C[0].id, true); if (conFr) boton('Buscar por personaje', 790, 'anime', false); else boton('Haz tu pedido', 790, 'pedir', false);
    const m = masc[1], mh = 1000 * m.height / m.width; caja(170, 1258, 650 + 90, 330, 6, TINTA); caja(174, 1262, 732, 322, 4, BLANCO); texto('Envíos a toda', W / 2, 1356, 52, 'b', AZUL, 'c'); texto('Honduras', W / 2, 1462, 98, 't', AZUL, 'c');
    pon(m, 40, H - mh, 1000, mh);
  } });
  if (varias) hojas.push({ id: 'indice', cat: null, fotos: C.map(c => portadas.get(c.id)![0]).filter(Boolean), dibuja: () => {
    cabeza('Categorías');
    C.forEach((c, i) => {
      const x = X + (i % 2) * 508, y = 170 + (i >> 1) * 164, w = 492, f = portadas.get(c.id)![0]; tarjeta(x, y, w, 150, 26); if (f) imagen(f, x, y, 150, 150, 26, 'llena');
      const ln = lineas(c.nombre, 34, 'b', w - 180), a = y + 62 - (ln.length - 1) * 20; ln.slice(0, 2).forEach((s, k) => texto(s, x + 168, a + k * 36, 34, 'b')); const b = a + (Math.min(2, ln.length) - 1) * 36 + 40;
      if (o.precios) { texto('Desde ', x + 168, b, 27, 'm', GRIS); texto(desde(c.id), x + 168 + ancho('Desde ', 27, 'm'), b, 27, 'x', AZUL); } else texto(`Página ${num.get(c.id)! + 1}`, x + 168, b, 27, 'm', GRIS);
      enlace(x, y, w, 150, c.id);
    });
  } });
  if (conFr) {
    const alto = (f: string) => 50 + filas([...fr.get(f)!.keys()].map(k => E.get(k)!.corto + ' 000'), 30, 56, 20, 10, 10, 930).alto + 26;
    const pags: string[][] = [[]]; let a = 0; for (const f of nombres) { const h = alto(f); if (a + h > 1580) { pags.push([]); a = 0; } pags.at(-1)!.push(f); a += h; }
    const donde = new Map(pags.flatMap((p, i) => p.map(f => [f, `anime-${i + 1}`] as const)));
    let t = 33, hh = 72; while (filas(nombres, t, hh, 26, 12, 14, AN).alto > 1630 && t > 20) { t--; hh -= 2; }
    hojas.push({ id: 'anime', cat: null, fotos: [], dibuja: () => { cabeza('¿Qué te gusta?', '', 'Toca tu anime, serie o personaje'); filas(nombres, t, hh, 26, 12, 14, AN).p.forEach(([x, y], i) => pastilla(nombres[i], X + x, 170 + y, t, hh, 26, donde.get(nombres[i])!, BLANCO, TINTA, true)); } });
    pags.forEach((p, i) => hojas.push({ id: `anime-${i + 1}`, cat: null, fotos: [], dibuja: () => {
      cabeza('¿Qué te gusta?', de(i + 1, pags.length), 'Busca por anime, serie o personaje'); tarjeta(X, 170, AN, 1640, 30); let y = 196;
      for (const f of p) { texto(f, X + 30, y + 36, 36, 'x'); const ks = [...fr.get(f)!], ss = ks.map(([k, id]) => `${E.get(k)!.corto} ${num.get(id)! + 1}`), r = filas(ss, 30, 56, 20, 10, 10, 930); r.p.forEach(([a, b], j) => pastilla(ss[j], X + 30 + a, y + 50 + b, 30, 56, 20, ks[j][1], E.get(ks[j][0])!.color)); y += alto(f); }
    } }));
  }
  for (const c of C) {
    const e = E.get(c.id)!, fs = portadas.get(c.id)!, ch = chips.get(c.id)!;
    hojas.push({ id: c.id, cat: c.id, fotos: fs, dibuja: () => {
      const tt = Math.min(118, ...c.nombre.split(' ').map(s => cabe(s, 118, 't', AN))), ln = lineas(c.nombre, tt, 't', AN); ln.forEach((s, i) => titulo(s, X, 170 + i * 122, tt));
      let y = 170 + (ln.length - 1) * 122 + 76; y += (parrafo(e.texto, X, y, 42, 'b', AN, 50, BLANCO) - 1) * 50 + 40;
      if (o.precios) { const d = desde(c.id), w = ancho('Desde ', 38, 'b') + ancho(d, 64, 't') + 84; tarjeta(X + AN - w, y, w, 108, 54); texto('Desde ', X + AN - w + 40, y + 74, 38, 'b'); texto(d, X + AN - 40, y + 78, 64, 't', AZUL, 'd'); y += 108; }
      let t = 32, r = filas(ch.map(x => x[0]), t, 68, 26, 12, 14, AN); if (r.alto > 420) { t = 28; r = filas(ch.map(x => x[0]), t, 60, 22, 10, 12, AN); }
      const y2 = TOPE - 20 - r.alto; if (ch.length) texto('Ir directo a', X, y2 - 22, 36, 'b', BLANCO); r.p.forEach(([a, b], i) => pastilla(ch[i][0], X + a, y2 + b, t, t === 32 ? 68 : 60, t === 32 ? 26 : 22, ch[i][1], BLANCO, TINTA, true));
      // fotos inclinadas en el espacio que queda
      const alto = y2 - 70 - y - 40, dos = fs.length === 3 && alto > 800, ph = dos ? Math.min(520, alto / 2 - 10) : Math.min(560, alto), pos = fs.length === 1 ? [[0, 0]] : dos ? [[-245, -ph / 2 - 5], [245, -ph / 2 + 5], [0, ph / 2 + 5]] : fs.map((_, i) => [(i - (fs.length - 1) / 2) * 330, i % 2 ? -16 : 10]);
      fs.forEach((f, i) => {
        const im = lista.get(f)!, w = fs.length === 1 ? Math.min(AN - 60, (ph - 32) * im.width / im.height + 32) : dos ? Math.min(460, ph) : 340, cx = (W / 2 + pos[i][0]) * K, cy = (H - (y + 40 + alto / 2 + pos[i][1])) * K, g = [-4, 4, -2][i] * Math.PI / 180, x = W / 2 + pos[i][0] - w / 2, yy = y + 40 + alto / 2 + pos[i][1] - ph / 2, s = Math.sin(g), k = Math.cos(g);
        pg.pushOperators(q(), concatTransformationMatrix(k, s, -s, k, cx - k * cx + s * cy, cy - s * cx - k * cy)); tarjeta(x, yy, w, ph, 18); imagen(f, x + 16, yy + 16, w - 32, ph - 32, 8, 'llena'); pg.pushOperators(Q());
      });
    } });
    hojas.push(...cuerpo.get(c.id)!);
  }
  const ej = items.map(p => p.disenos[0]?.codigo ?? p.codigo), ej2 = [ej[0], ej[Math.floor(ej.length / 2)]].filter((v, i, a) => a.indexOf(v) === i).join(' o ');
  hojas.push({ id: 'pedir', cat: null, fotos: [], dibuja: () => {
    titulo('Haz tu pedido', W / 2, 190, 118, 'c'); let y = 260;
    for (const [t, s] of [['Elige', `Anota el código que está debajo de cada foto, por ejemplo ${ej2}. Si hay varios tamaños, dinos cuál quieres.`], ['Escríbenos', 'Mándanos los códigos por mensaje directo en Instagram, a @kisai.hn. Te confirmamos si está disponible.'], ['Recibe', 'Hacemos envíos a toda Honduras.']]) {
      const n = lineas(s, 38, 'm', AN - 76).length, h = 118 + n * 48; tarjeta(X, y, AN, h, 30); texto(t, X + 38, y + 76, 52, 't', AZUL); parrafo(s, X + 38, y + 130, 38, 'm', AN - 76, 48); y += h + 22;
    }
    boton('Escribir por Instagram', y + 20, DM, true); boton('Ver @kisai.hn', y + 158, IG, false); texto('¿Eres cliente frecuente? Obtienes un 10 % de descuento.', W / 2, y + 340, 38, 'b', BLANCO, 'c');
    const m = masc[0], mw = 640, mh = mw * m.height / m.width; pon(m, (W - mw) / 2, 1802 - mh, mw, mh);
  } });

  // ---- escribir
  hojas.forEach((h, i) => { num.set(h.id, i); refs.push(doc.addPage([W * K, H * K]).ref); });
  const pags = doc.getPages(), menu: [string, string][] = [['Inicio', 'inicio'], ...(varias ? [['Categorías', 'indice'] as [string, string]] : []), ...(conFr ? [['Personajes', 'anime'] as [string, string]] : [])];
  const todas = [...new Set(hojas.flatMap(h => h.fotos))]; let sig = 0, hechas = 0;
  await Promise.all(Array.from({ length: 10 }, async () => { while (sig < todas.length) { const n = todas[sig++], i = await foto(n); await i.embed(); lista.set(n, i); o.avance?.(++hechas, todas.length); } }));
  for (const [i, h] of hojas.entries()) {
    pg = pags[i]; pg.drawImage(imFondo, { x: 0, y: 0, width: W * K, height: H * K }); caja(0, 14, W, 10, 0, BLANCO); if (h.id !== 'inicio') caja(0, 1890, W, 10, 0, BLANCO);
    h.dibuja();
    if (h.id !== 'inicio') {
      let x = X; const it: [string, string][] = [...menu, ...(h.cat ? [[E.get(h.cat)!.corto, h.cat] as [string, string]] : []), ['Pedir', 'pedir']];
      for (const [s, a] of it) { const on = a === h.id || a === h.cat || (a === 'anime' && h.id.startsWith('anime')); x += pastilla(s, x, 1826, 31, 70, 24, a, on ? BLANCO : AZUL, on ? AZUL : BLANCO) + 12; }
      texto(String(i + 1), X + AN, 1874, 36, 't', BLANCO, 'd');
    }
    if (i % 20 === 19) await new Promise(r => setTimeout(r));
  }

  // ---- marcadores
  const ctx = doc.context, raiz = ctx.nextRef(), marcas: [string, string, [string, string][]][] = [...menu.map(([t, a]) => [t, a, []] as [string, string, []]), ...C.map(c => [c.nombre, c.id, chips.get(c.id)!] as [string, string, [string, string][]]), ['Haz tu pedido', 'pedir', []]];
  const arbol = (l: [string, string, [string, string][]][], padre: PDFRef): { a: PDFRef; z: PDFRef } => {
    const r = l.map(() => ctx.nextRef());
    l.forEach(([t, a, hs], i) => { const h = hs.length ? arbol(hs.map(([x, y]) => [x, y, []]), r[i]) : null;
      ctx.assign(r[i], ctx.obj({ Title: PDFHexString.fromText(t), Parent: padre, Dest: [refs[num.get(a)!], 'Fit'], ...(i ? { Prev: r[i - 1] } : {}), ...(i < l.length - 1 ? { Next: r[i + 1] } : {}), ...(h ? { First: h.a, Last: h.z, Count: -hs.length } : {}) })); });
    return { a: r[0], z: r.at(-1)! };
  };
  const b = arbol(marcas, raiz); ctx.assign(raiz, ctx.obj({ Type: 'Outlines', First: b.a, Last: b.z, Count: marcas.length })); doc.catalog.set(PDFName.of('Outlines'), raiz);
  return { bytes: await doc.save({ objectsPerTick: 100 }), paginas: hojas.length };
}

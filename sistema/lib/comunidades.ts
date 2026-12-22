import 'server-only';
import { cache } from 'react';
import { deDiseno, deProd, tienda, type Prod } from './tienda';
import type { Diseno } from './catalogo';
import type { Tarjeta } from './web';
const ANIME = ['Naruto', 'Dragon Ball', 'One Piece', 'Demon Slayer', 'Sailor Moon', 'Hunter x Hunter', 'Attack on Titan', 'My Hero Academia', 'Death Note', 'Bleach', 'Cardcaptor Sakura', 'Slam Dunk', 'Spy x Family', 'Jujutsu Kaisen', 'Chainsaw Man', 'Tokyo Ghoul', "JoJo's Bizarre Adventure", 'Los Caballeros del Zodiaco', 'Fullmetal Alchemist', 'Bungo Stray Dogs', 'Haikyuu!!', 'Re:Zero', 'Fairy Tail', 'Studio Ghibli', 'Vocaloid', 'Doraemon'];
type C = { slug: string; corto: string; titulo: string; h1: string; desc: string; texto: string[]; color: string; portada?: RegExp; va: (f: string | null, nombre: string, p: Prod) => boolean };
const en = (v: string[]) => (f: string | null) => !!f && v.includes(f);
export const COMUNIDADES: C[] = [
  { slug: 'otaku', corto: 'Otaku', color: '#CFC2F0', titulo: 'Tienda otaku en Honduras', h1: 'Para otakus', desc: 'Figuras, llaveros, gorras y tazas de Naruto, One Piece, Demon Slayer, Dragon Ball y más anime.', texto: ['Merch de anime para la comunidad otaku de Honduras: figuras para tu vitrina, llaveros para la mochila, gorras, tazas, stickers y fundas de las series que sigues.', 'Si vas a una convención, buscas detalles para tu cosplay o apenas empiezas tu colección, filtra por tu anime y arma tu pedido.'], portada: /^pvc-15-5/, va: en(ANIME) },
  { slug: 'gotico', corto: 'Gótico y dark', color: '#C9C3D9', titulo: 'Accesorios góticos y dark en Honduras', h1: 'Para góticas, góticos y emos', desc: 'Kuromi, Jack Skellington, Death Note, Tokyo Ghoul y todo lo oscurito, en llaveros, fundas, bolsos y más.', texto: ['Una selección para la onda gótica, emo y dark: Kuromi con sus calaveritas, El extraño mundo de Jack, Death Note, Tokyo Ghoul y Chainsaw Man.', 'Hay llaveros, fundas, estuches, monederos y decoración para llevar tu estilo a la U, al trabajo o a tu cuarto.'], portada: /jack/i, va: (f, n) => en(['El extraño mundo de Jack', 'Death Note', 'Tokyo Ghoul', 'Chainsaw Man', 'Stranger Things'])(f) || /kuromi|badtz|jack skellington|sally|calaver/i.test(n) },
  { slug: 'kawaii', corto: 'Kawaii', color: '#FCD3DD', titulo: 'Tienda kawaii en Honduras', h1: 'Todo kawaii', desc: 'Hello Kitty, Kuromi, Cinnamoroll, My Melody, BT21, Totoro y más cositas tiernas.', texto: ['Hello Kitty, Kuromi, Cinnamoroll, My Melody, Pompompurin, BT21, Totoro y Sailor Moon en llaveros, peluches, tazas, monederos y papelería.', 'Perfecto para tu setup rosado, tu mochila o para regalarle algo tierno a alguien.'], portada: /hello kitty|kuromi|cinnamoroll/i, va: en(['Sanrio', 'BT21', 'LINE Friends', 'Studio Ghibli', 'Cardcaptor Sakura', 'Sailor Moon', 'Osos Escandalosos', 'Kirby']) },
  { slug: 'gamer', corto: 'Gamer', color: '#BFE6DE', titulo: 'Tienda gamer en Honduras: soportes y accesorios', h1: 'Para gamers', desc: 'Soportes para control, Pokémon, Super Mario, Kirby, Sonic, Zelda y más para tu setup.', texto: ['Dale vida a tu setup: soportes que sostienen tu control o tu celular, mousepads, llaveros, tazas y estuches de tus videojuegos favoritos.', 'Hay Pokémon, Super Mario, Kirby, Sonic, Among Us, Fortnite, Zelda y más.'], va: (f, _, p) => p.categoria === 'gamer' || en(['Pokémon', 'Super Mario', 'Kirby', 'Sonic', 'Among Us', 'Fortnite', 'Roblox', 'Zelda', 'Halo', 'Call of Duty', 'Street Fighter'])(f) },
  { slug: 'kpop', corto: 'K-pop', color: '#F5C6E4', titulo: 'Tienda K-pop en Honduras: BTS, BT21 y BLACKPINK', h1: 'Para fans del K-pop', desc: 'Merch de BTS, BT21 y BLACKPINK: llaveros, fundas, estuches y más.', texto: ['Para ARMY, BLINK y todo el fandom de Honduras: llaveros de BTS, accesorios de BT21 con Cooky, Tata, Chimmy y compañía, y detalles de BLACKPINK.'], va: en(['BTS', 'BT21', 'BLACKPINK']) },
  { slug: 'geek', corto: 'Geek', color: '#C4E0F7', titulo: 'Tienda geek en Honduras: Marvel, DC, Star Wars y Harry Potter', h1: 'Geek, series y cómics', desc: 'Marvel, DC, Star Wars, Harry Potter, Game of Thrones, Rick and Morty y más.', texto: ['Superhéroes, magia y galaxias muy lejanas: gorras, tazas, bocinas, llaveros y figuras de Marvel, DC, Star Wars, Harry Potter, Game of Thrones y Rick and Morty.'], va: en(['Marvel', 'DC', 'Star Wars', 'Harry Potter', 'Game of Thrones', 'Rick and Morty', 'Stranger Things']) },
  { slug: 'regalos', corto: 'Regalos hasta L\u00a0200', color: '#FFE08A', titulo: 'Regalos originales en Honduras hasta L 200', h1: 'Regalos hasta L 200', desc: 'Ideas de regalo de anime, Sanrio, Marvel y más, hasta L 200 cada una.', texto: ['¿Cumpleaños, amigo secreto, aniversario o un detalle porque sí? Aquí todo cuesta L 200 o menos y viene de algo que esa persona ya ama.', 'Filtra por categoría y, si no sabes qué elegir, escríbenos por WhatsApp y te ayudamos.'], va: (_, __, p) => p.precio <= 200 && ['llaveros', 'figuras_mini', 'peluches', 'carteras', 'tumblers', 'calcetas', 'acrilicas', 'papeleria', 'alcancias'].includes(p.categoria) },
];
export const comunidades = cache(async () => {
  const { ps, categorias } = await tienda();
  const orden = new Map(categorias.map((c, i) => [c.id, i])), nom = new Map(categorias.map(c => [c.id, c.nombre]));
  return COMUNIDADES.map(c => {
    const ts: Tarjeta[] = [];
    for (const p of [...ps].sort((a, b) => orden.get(a.categoria)! - orden.get(b.categoria)!)) {
      const cat = { fr: [nom.get(p.categoria)!] };
      if (c.slug === 'regalos') { if (c.va(null, p.titulo, p)) ts.push({ ...deProd(p), ...cat }); continue; }
      if (p.disenos.length) { const v = p.disenos.filter((d: Diseno) => c.va(d.franquicia, d.nombre ?? '', p)); ts.push(...v.map(d => ({ ...deDiseno(p, d, true), ...cat }))); }
      else if (p.franquicias.some(f => c.va(f, p.titulo, p)) || c.va(null, p.titulo, p)) ts.push({ ...deProd(p), ...cat });
    }
    const { va, portada, ...r } = c;
    // La portada prefiere una foto recortada; mezcla categorias para que la primera pantalla sea variada.
    const g = new Map<string, Tarjeta[]>(); ts.forEach(t => g.set(t.fr[0], [...(g.get(t.fr[0]) ?? []), t]));
    const mez: Tarjeta[] = [], gs = [...g.values()]; for (let i = 0; mez.length < ts.length; i++) for (const v of gs) if (v[i]) mez.push(v[i]);
    return { ...r, ts: mez, foto: (portada && ts.find(t => portada.test(t.foto.split('/').pop()!) || portada.test(t.titulo)))?.foto ?? ts.find(t => t.foto.startsWith('/pdf/'))?.foto ?? ts[0]?.foto };
  }).filter(c => c.ts.length);
});
export const DE_ANIME = new Set(ANIME);

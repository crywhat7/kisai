// Crea el esquema (si esta vacio) y carga datos/catalogo-costos.json. Uso: npm run db:cargar
import fs from 'node:fs'; import pg from 'pg';
const k=new pg.Client({connectionString:process.env.KISAI_DB_URL,ssl:{rejectUnauthorized:false}}); await k.connect();
const M=JSON.parse(fs.readFileSync(new URL('./catalogo-costos.json',import.meta.url)));
try{ await k.query('begin');
 const {rows:[{n}]}=await k.query("select count(*)::int n from information_schema.tables where table_schema='kisai'");
 if(n>0) throw new Error('El esquema kisai ya tiene '+n+' tablas; no toco nada.');
 await k.query(fs.readFileSync(new URL('./001_esquema.sql',import.meta.url),'utf8'));
 let o=0; for(const c of M.categorias) await k.query('insert into kisai.categorias values($1,$2,$3,$4,$4)',[c.id,c.nombre,++o,c.margen]);
 const filas=[],dis=[];
 for(const p of M.productos){
  const extra={}; for(const q of ['tipo','grupo','piezas','con_caja','material','nota_stock','columnas','fotos']) if(p[q]!=null) extra[q]=p[q];
  const base={categoria_id:p.categoria,detalle:p.detalle||null,franquicias:p.franquicias||[],margen:p.margen,precio_fijo:p.precio_fijo,agotado:p.agotado,foto:p.fotos?.[0]||p.disenos?.[0]?.foto||null,archivo:p.archivo,pagina:p.pagina,datos:extra};
  if(p.tallas) for(const t of p.tallas) filas.push({...base,codigo:t.sku,nombre:p.nombre,medida:t.medida,costo:t.costo});
  else filas.push({...base,codigo:p.codigo,nombre:p.nombre,medida:p.medida||null,costo:p.costo});
  (p.disenos||[]).forEach((d,i)=>dis.push({p:p.codigo,codigo:d.codigo,nombre:d.nombre,franquicia:d.franquicia,foto:d.foto,agotado:d.agotado,orden:i+1}));
 }
 await k.query(`insert into kisai.productos(codigo,nombre,categoria_id,detalle,medida,franquicias,costo,margen,precio_fijo,agotado,foto,archivo,pagina,datos)
  select codigo,nombre,categoria_id,detalle,medida,franquicias,costo,margen,precio_fijo,agotado,foto,archivo,pagina,datos from jsonb_to_recordset($1) x(codigo text,nombre text,categoria_id text,detalle text,medida text,franquicias text[],costo numeric,margen numeric,precio_fijo numeric,agotado boolean,foto text,archivo text,pagina int,datos jsonb)`,[JSON.stringify(filas)]);
 await k.query(`insert into kisai.disenos(producto_id,codigo,nombre,franquicia,foto,agotado,orden) select p.id,x.codigo,x.nombre,x.franquicia,x.foto,x.agotado,x.orden from jsonb_to_recordset($1) x(p text,codigo text,nombre text,franquicia text,foto text,agotado boolean,orden int) join kisai.productos p on p.codigo=x.p`,[JSON.stringify(dis)]);
 await k.query('commit'); console.log('Listo:',filas.length,'productos,',dis.length,'diseños');
}catch(e){await k.query('rollback');console.error('Sin cambios:',e.message);process.exitCode=1}finally{await k.end()}

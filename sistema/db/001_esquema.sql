-- Kisai: productos, margenes y compras. Todo vive dentro del esquema kisai.
create table kisai.ajustes(
  id boolean primary key default true check(id),
  redondeo numeric not null default 5 check(redondeo>0),
  descuento_frecuente numeric not null default 0.10 check(descuento_frecuente>=0 and descuento_frecuente<1));
insert into kisai.ajustes default values;

create table kisai.categorias(
  id text primary key, nombre text not null, orden int not null,
  margen numeric not null check(margen>=0 and margen<0.95),
  margen_recomendado numeric not null check(margen_recomendado>=0 and margen_recomendado<0.95));

create table kisai.productos(
  id bigint generated always as identity primary key,
  codigo text not null unique, nombre text not null,
  categoria_id text not null references kisai.categorias(id),
  detalle text, medida text, franquicias text[] not null default '{}',
  costo numeric not null check(costo>=0),
  margen numeric check(margen>=0 and margen<0.95),   -- si es null usa el de la categoria
  precio_fijo numeric check(precio_fijo>0),          -- si existe, manda sobre el margen
  agotado boolean not null default false, activo boolean not null default true,
  foto text, archivo text, pagina int, datos jsonb not null default '{}',
  creado timestamptz not null default now(), actualizado timestamptz not null default now());
create index on kisai.productos(categoria_id);

create table kisai.disenos(
  id bigint generated always as identity primary key,
  producto_id bigint not null references kisai.productos(id) on delete cascade,
  codigo text not null unique, nombre text, franquicia text, foto text,
  agotado boolean not null default false, orden int not null);
create index on kisai.disenos(producto_id);

create table kisai.proveedores(
  id bigint generated always as identity primary key,
  nombre text not null unique, contacto text, notas text, creado timestamptz not null default now());

create table kisai.compras(
  id bigint generated always as identity primary key,
  fecha date not null default current_date, proveedor_id bigint references kisai.proveedores(id),
  referencia text, flete numeric not null default 0 check(flete>=0), otros numeric not null default 0 check(otros>=0),
  notas text, creado timestamptz not null default now());

create table kisai.compra_items(
  id bigint generated always as identity primary key,
  compra_id bigint not null references kisai.compras(id) on delete cascade,
  producto_id bigint not null references kisai.productos(id),
  cantidad int not null check(cantidad>0),
  costo_unitario numeric not null check(costo_unitario>=0),
  costo_final numeric not null check(costo_final>=0)); -- unitario + su parte de flete y otros
create index on kisai.compra_items(compra_id); create index on kisai.compra_items(producto_id);

create table kisai.historial_costos(
  id bigint generated always as identity primary key,
  producto_id bigint not null references kisai.productos(id) on delete cascade,
  costo_anterior numeric not null, costo_nuevo numeric not null, fecha timestamptz not null default now());
create index on kisai.historial_costos(producto_id);

create function kisai.precio(costo numeric, margen numeric, redondeo numeric) returns numeric
language sql immutable set search_path='' as $$ select ceil(round(costo/(1-margen)/redondeo,4))*redondeo $$;

create function kisai.al_cambiar_producto() returns trigger language plpgsql set search_path='' as $$
begin
  new.actualizado:=now();
  if new.costo is distinct from old.costo then
    insert into kisai.historial_costos(producto_id,costo_anterior,costo_nuevo) values(old.id,old.costo,new.costo);
  end if;
  return new;
end $$;
create trigger productos_cambio before update on kisai.productos for each row execute function kisai.al_cambiar_producto();

create view kisai.v_productos with(security_invoker=true) as
select x.*, x.precio-x.costo as ganancia,
  case when x.precio>0 then round(1-x.costo/x.precio,4) end as margen_real,
  case when x.precio>0 then round(1-x.costo/(x.precio*(1-x.descuento_frecuente)),4) end as margen_con_descuento
from (select p.*, c.nombre as categoria, c.orden as categoria_orden, coalesce(p.margen,c.margen) as margen_usado, a.descuento_frecuente,
        coalesce(p.precio_fijo, kisai.precio(p.costo,coalesce(p.margen,c.margen),a.redondeo)) as precio
      from kisai.productos p join kisai.categorias c on c.id=p.categoria_id cross join kisai.ajustes a) x;

-- Registra la compra completa o nada. Reparte flete y otros segun el valor de cada producto.
create function kisai.registrar_compra(d jsonb) returns bigint language plpgsql set search_path='' as $$
declare cid bigint; pid bigint; sub numeric; extra numeric; uds numeric;
begin
  if jsonb_array_length(coalesce(d->'items','[]'))=0 then raise exception 'La compra no tiene productos'; end if;
  if nullif(trim(d->>'proveedor'),'') is not null then
    insert into kisai.proveedores(nombre) values(trim(d->>'proveedor')) on conflict(nombre) do update set nombre=excluded.nombre returning id into pid;
  end if;
  insert into kisai.compras(fecha,proveedor_id,referencia,flete,otros,notas)
  values(coalesce((d->>'fecha')::date,current_date),pid,nullif(d->>'referencia',''),coalesce((d->>'flete')::numeric,0),coalesce((d->>'otros')::numeric,0),nullif(d->>'notas',''))
  returning id, flete+otros into cid, extra;
  select sum((i->>'cantidad')::int*(i->>'costo')::numeric), sum((i->>'cantidad')::int) into sub,uds from jsonb_array_elements(d->'items') i;
  insert into kisai.compra_items(compra_id,producto_id,cantidad,costo_unitario,costo_final)
  select cid,(i->>'producto_id')::bigint,(i->>'cantidad')::int,(i->>'costo')::numeric,
    round(case when sub>0 then (i->>'costo')::numeric*(1+extra/sub) else extra/uds end,2)
  from jsonb_array_elements(d->'items') i;
  if coalesce((d->>'actualizar_costo')::boolean,false) then
    update kisai.productos p set costo=t.c from (
      select producto_id, round(sum(cantidad*costo_final)/sum(cantidad),2) c from kisai.compra_items where compra_id=cid group by 1) t where p.id=t.producto_id;
  end if;
  return cid;
end $$;

-- Privado: nada de esto se puede leer con la llave publica de Supabase.
do $$ declare t text; begin
  foreach t in array array['ajustes','categorias','productos','disenos','proveedores','compras','compra_items','historial_costos'] loop
    execute format('alter table kisai.%I enable row level security',t); end loop; end $$;
revoke all on all tables in schema kisai from public, anon, authenticated;
revoke all on all functions in schema kisai from public, anon, authenticated;

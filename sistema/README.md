# Kisai: tienda y panel

- **Tienda pública** en `/`: categorías, personajes, buscador y pedido por Instagram. Muestra lo disponible con su precio de venta; nunca costos.
- **Panel privado** en `/admin`: productos, márgenes, compras y catálogo en PDF. Pide el usuario `kisai` y tu `KISAI_CLAVE`.

Los datos públicos (WhatsApp, universidades, ciudades y preguntas frecuentes) están en `lib/negocio.ts`; las comunidades (otaku, gótico, kawaii…), en `lib/comunidades.ts`.
Para verificar el sitio en Google Search Console, agrega `GOOGLE_SITE_VERIFICATION` en Vercel con el código que te da Google.

Al guardar un cambio en el panel publicado, la tienda se actualiza sola. Si lo guardas desde el panel de tu computadora, la tienda publicada puede tardar hasta una hora.

Requiere Node 20.9 o más nuevo.

```bash
npm install
npm run dev
```

La tienda se abre en http://127.0.0.1:3210 y el panel en http://127.0.0.1:3210/admin.

- **Productos**: costo, margen y precio de cada producto. Un margen propio o un precio fijo gana sobre el de la categoría.
- **Márgenes**: margen por categoría.
- **Compras**: registra una compra. El flete y otros gastos se reparten según el valor de cada producto, y puedes actualizar el costo.
- **Catálogo**: genera el PDF para clientes con los precios de venta actuales. Puedes elegir categorías y ocultar los precios. Lo agotado no sale. Se arma en tu teléfono o computadora, no en el servidor.
- **/admin/catalogo.json**: copia de los productos en JSON, con precios de venta y sin costos.

Precio = costo / (1 - margen), redondeado hacia arriba a múltiplos de L 5. No incluye ISV ni envío al cliente.

## Desde el teléfono

1. Agrega `KISAI_CLAVE=tu-clave` en `.env.local`.
2. Corre `npm run telefono`.
3. En el teléfono, con el mismo wifi, abre la dirección que aparece. El usuario es `kisai`.

Funciona mientras la computadora esté encendida. No lo uses en redes públicas: la conexión no va cifrada.

## Datos

Todo está en Supabase, en el esquema `kisai`. La conexión está en `.env.local` (`KISAI_DB_URL`); no la compartas ni la subas a git.
`db/catalogo-costos.json` contiene tus costos: tampoco lo publiques.
`npm run db:cargar` solo carga datos si el esquema `kisai` está vacío.

## Publicarlo en Vercel

1. Importa el repo y en **Root Directory** elige `sistema`.
2. Agrega dos variables de entorno:
   - `KISAI_DB_URL`: la misma de tu `.env.local`, pero con el puerto `6543` en lugar de `5432` (es el indicado para Vercel).
   - `KISAI_CLAVE`: una clave larga. El sistema la pide junto con el usuario `kisai`.
3. Publica. Sin `KISAI_CLAVE` el panel responde 503 para no mostrar tus costos; la tienda sí abre.
4. Cuando tengas dominio propio, ponlo como principal en Vercel. Si los enlaces compartidos no lo usan, agrega `KISAI_DOMINIO=tudominio.com`.

Cada cambio en `main` se publica solo.

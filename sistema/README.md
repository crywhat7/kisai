# Kisai: compras, costos y precios

Requiere Node 20.9 o más nuevo.

```bash
npm install
npm run dev
```

Se abre en http://127.0.0.1:3210.

- **Productos**: costo, margen y precio de cada producto. Un margen propio o un precio fijo gana sobre el de la categoría.
- **Márgenes**: margen por categoría.
- **Compras**: registra una compra. El flete y otros gastos se reparten según el valor de cada producto, y puedes actualizar el costo.
- **Catálogo**: genera el PDF para clientes con los precios de venta actuales. Puedes elegir categorías y ocultar los precios. Lo agotado no sale. Se arma en tu teléfono o computadora, no en el servidor.
- **/catalogo.json**: catálogo para la página web, con precios de venta y sin costos.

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
3. Publica. Sin `KISAI_CLAVE` el sitio responde 503 para no mostrar tus costos.

Cada cambio en `main` se publica solo.

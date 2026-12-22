import 'server-only';
import { headers } from 'next/headers';
import { acceso } from './clave';
// Segunda revision, ademas de proxy.ts: las acciones se pueden llamar desde cualquier ruta.
export async function exige() {
  const h = await headers();
  if (acceso(h.get('authorization'), h.get('host')) !== 'si') throw new Error('Sin acceso');
}

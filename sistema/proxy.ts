import { NextResponse, type NextRequest } from 'next/server';
import { acceso } from './lib/clave';
// La tienda es publica; todo lo de /admin pide clave.
export function proxy(req: NextRequest) {
  const a = acceso(req.headers.get('authorization'), req.headers.get('host'));
  if (a === 'si') { const r = NextResponse.next(); r.headers.set('X-Robots-Tag', 'noindex'); r.headers.set('Cache-Control', 'private, no-store'); return r; }
  if (a === 'falta') return new NextResponse('Falta configurar KISAI_CLAVE para abrir el panel fuera de esta computadora.', { status: 503 });
  return new NextResponse('Escribe tu clave', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Kisai"' } });
}
export const config = { matcher: ['/admin/:path*'] };

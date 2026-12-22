import { NextResponse, type NextRequest } from 'next/server';
// Con KISAI_CLAVE pide usuario "kisai" y esa clave. Sin clave, solo abre en esta computadora.
export function proxy(req: NextRequest) {
  const clave = process.env.KISAI_CLAVE;
  if (clave) {
    let dado = '';
    try { dado = atob((req.headers.get('authorization') ?? '').replace(/^Basic /, '')); } catch {}
    if (dado === `kisai:${clave}`) return NextResponse.next();
    return new NextResponse('Escribe tu clave', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Kisai"' } });
  }
  const host = (req.headers.get('host') ?? '').split(':')[0];
  if (!process.env.VERCEL && (host === '127.0.0.1' || host === 'localhost')) return NextResponse.next();
  return new NextResponse('Falta configurar KISAI_CLAVE para abrir el sistema fuera de esta computadora.', { status: 503 });
}
export const config = { matcher: ['/((?!_next/static|patron.jpg).*)'] };

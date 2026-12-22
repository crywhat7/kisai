// Usuario "kisai" y KISAI_CLAVE. Sin clave configurada, el panel solo abre en esta computadora.
export function acceso(autorizacion: string | null, host: string | null): 'si' | 'no' | 'falta' {
  const clave = process.env.KISAI_CLAVE;
  if (!clave) { const h = (host ?? '').split(':')[0]; return !process.env.VERCEL && (h === '127.0.0.1' || h === 'localhost') ? 'si' : 'falta'; }
  let dado = ''; try { dado = atob((autorizacion ?? '').replace(/^Basic /i, '')); } catch {}
  const a = new TextEncoder().encode(dado), b = new TextEncoder().encode(`kisai:${clave}`);
  let d = a.length ^ b.length; for (let i = 0; i < b.length; i++) d |= (a[i] ?? 0) ^ b[i];
  return d === 0 ? 'si' : 'no';
}

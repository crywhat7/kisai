'use client';
import { useState, useTransition } from 'react';
import { borrarCompra } from '../acciones';
export default function Borrar({ id }: { id: number }) {
  const [s, setS] = useState(false), [e, setE] = useState(''), [g, go] = useTransition();
  if (!s) return <button className="lnk" onClick={() => setS(true)}>Borrar compra</button>;
  return <span>{e || 'Los costos de los productos no cambian.'} <button className="lnk rojo" disabled={g} onClick={() => go(async () => { const r = await borrarCompra(id); if (!r.ok) setE(r.error); })}>Sí, borrar</button> <button className="lnk" onClick={() => setS(false)}>Cancelar</button></span>;
}

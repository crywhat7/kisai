import Form from 'next/form';
export default function Buscador({ valor, id }: { valor?: string; id: string }) {
  return <Form action="/buscar" className="busq" role="search"><label htmlFor={id}>¿Qué te gusta?</label><div><input id={id} name="q" type="search" defaultValue={valor} placeholder="Kuromi, Naruto…" autoComplete="off" enterKeyHint="search" required /><button>Buscar</button></div></Form>;
}

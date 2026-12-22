import { exige } from '@/lib/exige';
import { traerItems } from '@/lib/items';
import Catalogo from './catalogo';
export const dynamic = 'force-dynamic';
export default async function Page() {
  await exige();
  const { items, cats } = await traerItems();
  return <Catalogo items={items} cats={cats} />;
}

import { igra } from './stanje';
import type { ImeMjesta } from './mjesta';
import type { Stanje } from './pravila';
import { MJESTO, oznaka, PECAT, RATNIK, type Oznaka } from './trag';
import { imaVoznju } from './voznje';

export const ima = (o: Oznaka, stanje: Pick<Stanje, 'obavljeno'> = igra.sada): boolean => stanje.obavljeno.includes(oznaka(o));
export const zapamti = (o: Oznaka): void => igra.zabiljezi(MJESTO, o);

/** Ratnik se odaziva samo onome tko nosi stari pečat s Fujija. */
export const imaPecat = (): boolean => igra.sada.suveniri.includes(PECAT);

/** Koliko se puta Mate naklonio pravom ratniku, najviše tri. */
export const naklona = (): number => (['naklon-1', 'naklon-2', 'naklon-3'] as const).filter((o) => ima(o)).length;

/** Kamo nakon mini igre nekog mjesta. Na isto mjesto vraća i nastavak spremljene igre. */
export function nakonMiniIgre(mjesto: ImeMjesta): [scena: string, ulaz: object] {
  if (!imaVoznju(mjesto)) return ['Trk', {}];
  if (mjesto === RATNIK && ima('naklon-3') && !ima('gotovo') && !ima('odbio')) {
    return ima('usao') ? ['Dvor', {}] : ['Lampion', { smjer: 'odlazak' }];
  }
  return ['Karta', { iz: mjesto }];
}

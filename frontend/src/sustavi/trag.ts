import karta from '../podaci/karta.json';
import type { Zapis } from './spremanje';

/**
 * Tajni level: dvor cara, 210. pr. Kr. Sve što vodi do njega pamti se među obavljenim stvarima,
 * pod "tajna/...", pa ne ulazi u obične brojače suvenira, poziva i mini igara.
 */
export type Oznaka = 'naklon-1' | 'naklon-2' | 'naklon-3' | 'usao' | 'odbio' | 'hua' | 'wen' | 'jozo' | 'car' | 'mama' | 'slozeno' | 'cijel' | 'krivo' | 'kulen' | 'gotovo';

export const MJESTO = 'tajna';
export const oznaka = (o: Oznaka) => `${MJESTO}/${o}`;
/** Gdje se uzme pečat i gdje stoji ratnik koji ga prepozna. */
export const PECAT = 'fuji';
export const RATNIK = 'xian';
/** Pod ovim se imenom u vitrini pamti predmet iz tajnog levela. */
export const DVOR = 'dvor';

export interface Trag {
  /** Pečat, tri naklona, lampion. */
  koraci: [boolean, boolean, boolean];
  /** Može li se do dvora još stići u spremljenoj igri. */
  jos: boolean;
}

const redni = (mjesto: string) => karta.ruta.findIndex((m) => m.mjesto === mjesto);

/** Dokle je spremljena igra stigla prema dvoru; ako je prilika prošla, sve kreće od početka. */
export function tragDoTajne(zapis: Zapis): Trag {
  const ispocetka: Trag = { koraci: [false, false, false], jos: false };
  if (zapis.vrsta !== 'igra') return ispocetka;
  const { mjesto, gotovaMiniIgra, stanje } = zapis;
  const ima = (o: Oznaka) => stanje.obavljeno.includes(oznaka(o));
  const pecat = stanje.suveniri.includes(PECAT);
  const naklonio = ima('naklon-3');
  // Na mjestu gdje treba nešto napraviti ima se vremena samo do mini igre.
  const stize = (cilj: string) => redni(mjesto) < redni(cilj) || (mjesto === cilj && !gotovaMiniIgra);
  const ceka = mjesto === RATNIK && naklonio && !ima('odbio') && !ima('gotovo');
  if (!ceka && !stize(pecat ? RATNIK : PECAT)) return ispocetka;
  return { koraci: [pecat, naklonio, ima('usao')], jos: true };
}

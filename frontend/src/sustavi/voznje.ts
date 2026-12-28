import type { VrstaVozila } from '../grafika/Vozilo';
import karta from '../podaci/karta.json';
import pravila from '../podaci/pravila.json';
import voznje from '../podaci/voznje.json';
import { MJESTA, type ImeMjesta } from './mjesta';
import type { Ucinak } from './pravila';
import type { Redak } from './razgovori';

/** Što se usput vidi kroz prozor ili uz cestu. */
export type DogadajVoznje = 'stanica-izlaz' | 'planina-fuji' | 'lignjari' | 'sangaj-obris' | 'vjetrenjace' | 'baka-bicikl' | 'koze' | 'mei-trci' | 'selo-lampiona' | 'majmuni' | 'dnevna-soba';

export type Krajolik = 'tunel' | 'polja' | 'snijeg' | 'brda' | 'bambus' | 'predgrade' | 'more' | 'ravnica' | 'zid-brda' | 'padina' | 'terase' | 'sume' | 'krs' | 'grad-magla' | 'stupovi';

/** Usred puta se prijeđe u drugo vozilo; `opis` piše dok je mrak. */
export interface Presjedanje {
  vozilo: VrstaVozila;
  krajolik: Krajolik;
  brzina: number;
  /** Koliko je minuta prošlo dotad; sat na traci ih odmah pokaže, a ukupno trajanje ostaje isto. */
  minute: number;
  opis: string;
}

export interface Voznja {
  vozi: string;
  vozilo: VrstaVozila;
  /** Koliko brzo prolazi krajolik, u pikselima u sekundi. */
  brzina: number;
  krajolik: Krajolik;
  snijeg?: boolean;
  kisa?: boolean;
  /** Razgovor po dijelovima; svaki može početi nečim što se vidi vani. */
  dijelovi: { dogadaj?: DogadajVoznje; presjedanje?: Presjedanje; redci: Redak[] }[];
  pitanje: string;
  odgovori: { natpis: string; ucinak: Ucinak; poslije: Redak[] }[];
  dolazak: string;
}

/** Mjesta iz kojih se nekamo vozi, dakle sva osim zadnjeg. */
export type PocetakVoznje = keyof typeof pravila.voznje;

/** Iz zadnjeg mjesta nema vožnje: tamo Mate trči do broda. */
export const imaVoznju = (mjesto: string): mjesto is PocetakVoznje => Object.hasOwn(pravila.voznje, mjesto);

/** Trajanja su u pravilima, jer o njima ovisi rok; ovdje su i za vožnje koje još nisu napravljene. */
export const trajanjeVoznje = (iz: PocetakVoznje): number => pravila.voznje[iz];

export const iduceMjesto = (mjesto: ImeMjesta): ImeMjesta => MJESTA[MJESTA.indexOf(mjesto) + 1]!;

export function voznjaIz(mjesto: PocetakVoznje): Voznja {
  const voznja = (voznje as Partial<Record<PocetakVoznje, unknown>>)[mjesto];
  if (!voznja) throw new Error(`Vožnja iz mjesta "${mjesto}" još nije napravljena.`);
  return voznja as Voznja;
}

export function nazivMjesta(mjesto: string): string {
  return karta.ruta.find((m) => m.mjesto === mjesto)?.naziv ?? mjesto;
}

/** Scena koja se otvori kad Mate stigne u mjesto. */
export function dolazakU(ime: ImeMjesta, ulaz: object = {}): [scena: string, ulaz: object] {
  return ['Mjesto', { ime, ...ulaz }];
}

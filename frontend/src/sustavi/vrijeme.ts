import pravila from '../podaci/pravila.json';
import sucelje from '../podaci/sucelje.json';
import type { Stanje } from './pravila';
import { MJESTA, type ImeMjesta } from './mjesta';
import { popuni } from './tekst';

const DAN = 24 * 60;

export type DobaDana = 'zalazak' | 'noc' | 'zora' | 'dan' | 'kisa';

/** Rok koji vrijedi na kraju: svatko tko stigne u Hong Kong prošao je Guilin. */
export const KONACNI_ROK = pravila.noviRok;
/** Pod ovim se imenom pamti da je stigla poruka o tajfunu; dolazi odmah nakon Chengdua. */
export const PORUKA_O_ROKU = ['chongqing', 'rok'] as const;
/** Prije novih levela stizala je u Guilin; stare spremljene igre pamte je tako. */
const STARA_PORUKA = 'guilin/rok';

/** Dolazak na brod uvijek se piše po satu u Hong Kongu. */
export const KRAJ_PUTA = MJESTA.at(-1)!;

/** Od poruke o tajfunu brod kreće dva sata kasnije. */
export function vazeciRok({ obavljeno }: Pick<Stanje, 'obavljeno'>): number {
  return obavljeno.includes(PORUKA_O_ROKU.join('/')) || obavljeno.includes(STARA_PORUKA) ? pravila.noviRok : pravila.rok;
}

const redni = (mjesto: string) => MJESTA.indexOf(mjesto as ImeMjesta);

/** Minute od početka po satu koji visi na zidu: u Kini se vrati jedan sat, iako je prošlo jednako. */
function poSatu(minute: number, mjesto: string): number {
  return minute + (redni(mjesto) >= redni(pravila.kina.od) ? pravila.kina.pomak : 0);
}

/** Minute od ponoći za trenutak u igri. */
function odPonoci(minute: number, mjesto: string): number {
  return (pravila.polazakMinuta + poSatu(minute, mjesto)) % DAN;
}

export function sat(minute: number, mjesto = ''): { sati: number; minute: number } {
  const m = odPonoci(minute, mjesto);
  return { sati: Math.floor(m / 60), minute: m % 60 };
}

/** Npr. "8.1. 09:00", po satu zadanog mjesta; bez mjesta po japanskom. */
export function danISat(minute: number, mjesto = ''): string {
  const dan = Math.floor((pravila.polazakMinuta + poSatu(minute, mjesto)) / DAN);
  const { dan: prvi, mjesec } = pravila.prviDan;
  // Godina služi samo da kalendar zna koliko mjesec ima dana.
  const datum = new Date(Date.UTC(2027, mjesec - 1, prvi + dan));
  const s = sat(minute, mjesto);
  const dvije = (n: number) => String(n).padStart(2, '0');
  return `${datum.getUTCDate()}.${datum.getUTCMonth() + 1}. ${dvije(s.sati)}:${dvije(s.minute)}`;
}

/** Npr. "22 h 5 min", "3 h" ili "45 min". */
export function trajanje(minute: number): string {
  const h = Math.floor(minute / 60);
  const m = minute % 60;
  return [h ? `${h} h` : '', m || !h ? `${m} min` : ''].filter(Boolean).join(' ');
}

export function naVrijeme(minute: number, rok = KONACNI_ROK): boolean {
  return minute <= rok;
}

/** Koliko je ostalo do polaska broda ili koliko Mate već kasni. */
export function doBroda(minute: number, rok = KONACNI_ROK): string {
  return naVrijeme(minute, rok)
    ? popuni(sucelje.rok.ostalo, { trajanje: trajanje(rok - minute) })
    : popuni(sucelje.rok.kasni, { trajanje: trajanje(minute - rok) });
}

export function dobaDana(minute: number, mjesto = ''): DobaDana {
  const m = odPonoci(minute, mjesto);
  return pravila.dobaDana.findLast((d) => m >= d.od)!.doba as DobaDana;
}

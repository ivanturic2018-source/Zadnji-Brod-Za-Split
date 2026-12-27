import podaci from '../podaci/zavrseci.json';
import mjesta from '../podaci/mjesta.json';
import pravila from '../podaci/pravila.json';
import { MJESTA } from './mjesta';
import type { Kraj } from './melodija';
import type { Stanje } from './pravila';
import type { ImeLika, Redak } from './razgovori';
import type { Zvuk } from './sinteza';
import { popuni } from './tekst';
import { naVrijeme } from './vrijeme';

interface Polozaj {
  x: number;
  y: number;
  /** Gleda ulijevo. */
  lijevo?: boolean;
  dubina?: number;
}

export interface Predmet {
  slika: string;
  x: number;
  y: number;
  /** Broj kadra, ili "kulen": kadar ovisi o tome koliko ga je ostalo. */
  kadar?: number | 'kulen';
  animacija?: string;
  dubina?: number;
  /** Pojavi se tek kad ga neki dio priče pokaže. */
  skriveno?: boolean;
}

/** Tko i što se vidi u jednom prizoru bez hodanja. */
export interface PodaciPozornice {
  /** Noć uz sve upaljene lampe svjetlija je od obične; bez ovoga je svjetlo neutralno. */
  svjetlo?: 'svecano';
  glazba: Kraj;
  /** Koliko je sati, npr. "10.2. 13:00"; brod je tada već isplovio, pa se rok ne piše. */
  sat: string;
  /** Slike preko cijelog ekrana, od najudaljenije. */
  slojevi: string[];
  predmeti: Predmet[];
  /** Predmeti ispred likova, npr. stol. */
  ispred?: Predmet[];
  mate: Polozaj;
  jozo: Polozaj;
  /** Kulen je na stolu ili na kotačima, pa ne viri iz ruksaka. */
  bezKulena?: boolean;
  glumci: (Polozaj & { lik: ImeLika })[];
  /** U pozadini stoje svi likovi s puta. */
  svi?: boolean;
}

/** Jedan dio priče. Sve što je navedeno dogodi se prije razgovora, redom kako ovdje piše. */
export interface DioPrice {
  odlazi?: { lik: ImeLika; x: number };
  /** Predmet otklizi na drugo mjesto; razgovor ga ne čeka ako to ne piše. */
  klizi?: { slika: string; x: number; y?: number; od?: number; trajanje: number; zvuk?: Zvuk; cekaj?: boolean };
  /** Netko uđe na pozornicu i stane na zadano mjesto. */
  ulazi?: { lik: ImeLika; x: number; od?: number; y?: number };
  /** Prije nego što itko išta kaže, nebo iznad Rive dobije svoje. */
  vatromet?: boolean;
  makni?: string[];
  pokazi?: string[];
  /** Dok traje ovaj dio razgovora, svi skaču i plješću. */
  slavlje?: boolean;
  redci: Redak[];
}

export interface Prizor {
  /** Piše u mraku prije nego što se prizor otvori, npr. koliko je vremena prošlo. */
  natpis?: string;
  pozornica: PodaciPozornice;
  dijelovi: DioPrice[];
}

export interface Zavrsetak {
  id: string;
  naziv: string;
  /** Što u vitrini piše dok završetak nije otključan. */
  trag: string;
  uvjet: { naVrijeme: boolean; kulen: number; suvenira?: number; mamaPoziva?: number };
  prizori: Prizor[];
  /** Što piše na kraju i u vitrini kad je otključan. */
  kartica: string;
}

export const zavrseci = podaci.zavrseci as Zavrsetak[];
/**
 * Prvi obrat. Tko stigne na vrijeme, na brodu sazna tko ga vozi i tko je u susjednoj kabini.
 * Tko zakasni, mamu sretne na molu, a po njega se kapetan vrati na kraju završetka.
 */
export const obrat = (stigao: boolean): Prizor[] => podaci[stigao ? 'stigao' : 'kasno'] as Prizor[];

/** Mama zove u svakom mjestu osim u Hong Kongu. */
const zove = (mjesto: string): boolean => !pravila.bezMaminaPoziva.includes(mjesto);
export const MAMINIH_POZIVA = MJESTA.filter(zove).length;

/** Koliko se kulena vidi: 0 gotovo cijeli, 1 upola, 2 samo vrh, 3 samo špaga. */
export const kulenKadar = (kulen: number): number => (kulen >= 60 ? 0 : kulen >= 20 ? 1 : kulen > 0 ? 2 : 3);

/** Svi koje je Mate putem upoznao, redom. */
export const suputnici = (): string[] => [...new Set(Object.values(mjesta).flatMap(({ likovi }) => likovi.map(({ lik }) => lik)))];

type Ishod = Pick<Stanje, 'minute' | 'kulen' | 'suveniri' | 'mamaPozivi'>;

/** Prvi završetak s popisa čiji su uvjeti ispunjeni. */
export function odaberiZavrsetak({ minute, kulen, suveniri, mamaPozivi }: Ishod): Zavrsetak {
  return zavrseci.find(
    ({ uvjet }) =>
      uvjet.naVrijeme === naVrijeme(minute) &&
      kulen >= uvjet.kulen &&
      suveniri.length >= (uvjet.suvenira ?? 0) &&
      mamaPozivi.length >= (uvjet.mamaPoziva ?? 0),
  )!;
}

/** Mamina dodatna rečenica, ako je propušteno previše poziva. */
export function mamaPamti({ mamaPozivi }: Pick<Stanje, 'mamaPozivi'>): Redak[] {
  const { propustenihOd, redak } = podaci.mama;
  const propusteno = MAMINIH_POZIVA - mamaPozivi.length;
  if (propusteno < propustenihOd) return [];
  return [{ ...(redak as Redak), tekst: popuni(redak.tekst, { broj: propusteno, ukupno: MAMINIH_POZIVA }) }];
}

import podaci from '../podaci/zavrseci.json';
import mjesta from '../podaci/mjesta.json';
import pravila from '../podaci/pravila.json';
import { MJESTA, type ImeMjesta } from './mjesta';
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

/** Gospodin s novinama: spava na svojoj podlozi, a kad se probudi, stoji pokraj nje. */
export interface Gospodin {
  slika: string;
  /** Sredina podloge. */
  x: number;
  y: number;
  budan?: boolean;
}

/** Tko i što se vidi u jednom prizoru bez hodanja. */
export interface PodaciPozornice {
  /** Noć uz sve upaljene lampe svjetlija je od obične; bez ovoga je svjetlo neutralno. */
  svjetlo?: 'svecano';
  /** Bez melodije (null) prizor teče u tišini. */
  glazba: Kraj | null;
  /** Koliko je sati, npr. "10.2. 13:00"; brod je tada već isplovio, pa se rok ne piše. */
  sat: string;
  /** Slike preko cijelog ekrana, od najudaljenije. */
  slojevi: string[];
  predmeti: Predmet[];
  /** Predmeti ispred likova, npr. stol. */
  ispred?: Predmet[];
  gospodin?: Gospodin;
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
  /** Predmet promijeni kadar, npr. čamac iz kojeg je netko izašao. */
  kadar?: { slika: string; kadar: number };
  /** Gospodin s novinama se probudi ili opet zaspi. */
  gospodin?: 'budan' | 'spava';
  /** Glazba stane usred takta ili krene ispočetka. */
  glazba?: Kraj | null;
  /** Gospodin u snu digne pečat. */
  pecat?: boolean;
  /** Mate sjedne na pod. */
  sjedni?: boolean;
  /** Koliko milisekundi nitko ništa ne kaže. */
  stanka?: number;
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

/** Mjesto s puta, ili slika koju je igrač već jednom vidio. */
export interface SlikaPovrata {
  mjesto?: ImeMjesta;
  slika?: string;
  opis?: string;
  kisa?: boolean;
  /** Mate prolazi na prstima umjesto da stoji. */
  prstima?: boolean;
}

/** Kratak povrat: nekoliko slika, jedna za drugom. */
export interface Povrat {
  povrat: SlikaPovrata[];
}

/** Pečat udari po onome što je od kulena ostalo. */
export interface Izbliza {
  izbliza: 'kulen' | 'ruksak';
}

export type Korak = Prizor | Povrat | Izbliza;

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
interface Strana {
  pozornica: PodaciPozornice;
  gospodin: Gospodin;
  /** Do mamine rečenice o Splitu, i od nje do buđenja. */
  otkrivanje: DioPrice[];
  budjenje: DioPrice[];
  /** Tko gdje stoji nakon povrata. */
  poslije: Partial<PodaciPozornice>;
}

type Zajednicko = Record<'razgovor' | 'glas' | 'pristojno' | 'hrana' | 'hranaMalo' | 'kraj', DioPrice[]> & Record<'polazak' | 'stolac' | 'putem', SlikaPovrata[]>;

/** Ispod ovoga nema se što pečatirati, pa pečat dobije ruksak. */
const MALO_KULENA = 20;

/**
 * Zadnji prizori prije završetka. Počnu na palubi, a tko zakasni, na praznom molu;
 * od trenutka kad se gospodin probudi, priča je svima ista.
 */
export function obrat(stigao: boolean, kulen: number): Korak[] {
  const o = podaci.obrat as unknown as Zajednicko;
  const { pozornica, gospodin, otkrivanje, budjenje, poslije } = podaci.obrat[stigao ? 'stigao' : 'kasno'] as unknown as Strana;
  const nakon: PodaciPozornice = { ...pozornica, ...poslije, gospodin };
  const budan: PodaciPozornice = { ...nakon, glazba: null, gospodin: { ...gospodin, budan: true } };
  const malo = kulen < MALO_KULENA;
  return [
    { pozornica: { ...pozornica, gospodin }, dijelovi: otkrivanje },
    { povrat: o.polazak },
    { pozornica: nakon, dijelovi: [...budjenje, ...o.razgovor] },
    { povrat: o.stolac },
    { pozornica: budan, dijelovi: o.glas },
    { povrat: o.putem },
    { pozornica: budan, dijelovi: o.pristojno },
    { izbliza: malo ? 'ruksak' : 'kulen' },
    { pozornica: budan, dijelovi: [...(malo ? o.hranaMalo : o.hrana), ...o.kraj] },
  ];
}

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

/** Mamina dodatna rečenica, ako je propušteno previše poziva. Mjesta kroz koja Mate nije prošao se ne broje. */
export function mamaPamti({ mamaPozivi, odluke }: Pick<Stanje, 'mamaPozivi' | 'odluke'>): Redak[] {
  const { propustenihOd, redak } = podaci.mama;
  const ukupno = Object.keys(odluke).filter(zove).length;
  const propusteno = ukupno - mamaPozivi.length;
  if (propusteno < propustenihOd) return [];
  return [{ ...(redak as Redak), tekst: popuni(redak.tekst, { broj: propusteno, ukupno }) }];
}

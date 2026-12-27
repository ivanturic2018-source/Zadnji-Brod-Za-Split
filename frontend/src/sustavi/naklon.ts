/** Odrasli jelen traži naklon, a preko laneta koje spava se skače. */
export type VrstaJelena = 'jelen' | 'lane';

export interface Susret {
  x: number;
  vrsta: VrstaJelena;
  stanje: 'ceka' | 'prosao' | 'uvrijeden';
}

interface Raspon {
  od: number;
  do: number;
}

export interface BrojkeNaklona {
  trajanje: number;
  put: number;
  brzina: number;
  /** Koliko je na kraju puta sve brže nego na početku. */
  ubrzanje: number;
  /** Udio brzine dok se Mate klanja. */
  uNaklonu: number;
  razmak: Raspon;
  lanadi: number;
  /** Krdo iza Mate: koliko brzo trči, koliko je daleko na početku i koliko se najviše odmakne. */
  krdo: { brzina: number; pocetak: number; najvise: number };
  /** Koliko sekundi Mate posrće nakon ugriza ili spoticanja. */
  posrce: number;
}

/** Koliko ispred jelena se gleda je li se Mate naklonio i koliko dugo prije toga to mora trajati. */
export const PRED_JELENOM = 15;
const NAJKRACI_NAKLON = 0.14;
/** Skok: početna brzina i sila teža, u pikselima; na vrhu je dovoljno visok za lane. */
const SKOK = 150;
const TEZA = 520;
const VISINA_LANETA = 9;
const DODIR_LANETA = 9;

export type DogadajNaklona = 'naklonio' | 'preskocio' | 'ugriz' | 'spoticanje' | 'sustigli' | undefined;
export interface NaredbaNaklona {
  klanja: boolean;
  skok: boolean;
}

/** Pravila mini igre "Naklon", bez crtanja, da ih može odigrati i automatski igrač. */
export class Naklon {
  readonly susreti: Susret[] = [];
  vrijeme = 0;
  x = 0;
  y = 0;
  private vy = 0;
  /** Koliko dugo je već u naklonu. */
  naklon = 0;
  krdo: number;
  posrce = 0;
  ugriza = 0;

  constructor(
    private readonly brojke: BrojkeNaklona,
    slucaj: () => number = Math.random,
  ) {
    const { put, razmak, lanadi, krdo, ubrzanje } = brojke;
    this.krdo = krdo.pocetak;
    for (let x = 150; x < put - 60; x += (razmak.od + (razmak.do - razmak.od) * slucaj()) * (1 + (ubrzanje * x) / put)) {
      // Razmak raste s brzinom, inače bi drugi skok došao prije nego što prvi završi.
      // Prva dva su uvijek jelen pa lane, da se odmah vidi što je što.
      const i = this.susreti.length;
      this.susreti.push({ x, vrsta: i < 2 ? (i ? 'lane' : 'jelen') : slucaj() < lanadi ? 'lane' : 'jelen', stanje: 'ceka' });
    }
  }

  get stigao(): boolean {
    return this.x >= this.brojke.put;
  }

  get gotovo(): boolean {
    return this.stigao || this.vrijeme >= this.brojke.trajanje;
  }

  /** Koliko je sada sve brže nego na početku. */
  get tempo(): number {
    return 1 + (this.brojke.ubrzanje * this.x) / this.brojke.put;
  }

  get uZraku(): boolean {
    return this.y > 0;
  }

  osvjezi(dt: number, { klanja, skok }: NaredbaNaklona): DogadajNaklona {
    if (this.gotovo) return undefined;
    const { brzina, uNaklonu, krdo } = this.brojke;
    this.vrijeme += dt;
    this.posrce = Math.max(0, this.posrce - dt);
    if (skok && !this.uZraku && !this.posrce) this.vy = SKOK;
    if (this.vy || this.uZraku) {
      this.y += this.vy * dt;
      this.vy -= TEZA * dt;
      if (this.y <= 0) this.y = this.vy = 0;
    }
    this.naklon = klanja && !this.uZraku && !this.posrce ? this.naklon + dt : 0;

    const prije = this.x;
    const korak = this.posrce ? 0.3 : this.naklon ? uNaklonu : 1;
    this.x += brzina * this.tempo * korak * dt;
    this.krdo = Math.min(krdo.najvise, this.krdo + (this.x - prije) - krdo.brzina * this.tempo * dt);

    for (const susret of this.susreti) {
      if (susret.stanje !== 'ceka') continue;
      const dogadaj = susret.vrsta === 'jelen' ? this.predJelenom(susret) : this.nadLanetom(susret);
      if (dogadaj) return dogadaj;
    }
    if (this.krdo > 0) return undefined;
    this.krdo = krdo.pocetak;
    this.ugriza++;
    return 'sustigli';
  }

  private predJelenom(susret: Susret): DogadajNaklona {
    if (this.x < susret.x - PRED_JELENOM) return undefined;
    if (this.naklon >= NAJKRACI_NAKLON) {
      susret.stanje = 'prosao';
      return 'naklonio';
    }
    return this.uvrijedi(susret, 'ugriz');
  }

  private nadLanetom(susret: Susret): DogadajNaklona {
    if (this.x > susret.x + DODIR_LANETA) {
      susret.stanje = 'prosao';
      return 'preskocio';
    }
    if (this.x < susret.x - DODIR_LANETA || this.y >= VISINA_LANETA) return undefined;
    return this.uvrijedi(susret, 'spoticanje');
  }

  private uvrijedi(susret: Susret, dogadaj: 'ugriz' | 'spoticanje'): DogadajNaklona {
    susret.stanje = 'uvrijeden';
    this.ugriza++;
    this.posrce = this.brojke.posrce;
    return dogadaj;
  }
}

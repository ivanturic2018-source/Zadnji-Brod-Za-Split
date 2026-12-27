export interface BrojkeRavnoteze {
  /** Koliko brzo se nagib sam pojačava. */
  prevrce: number;
  /** Koliko jako ispravlja igrač i koliko nagib koči zrak. */
  ispravlja: number;
  koci: number;
  /** Naleti: koliko su jaki i koliko sekundi je između njih. */
  nalet: { jacina: number; svakih: { od: number; do: number } };
  /** Od kojeg nagiba klizi bambus i koliko često pada po jedan. */
  granica: number;
  klizi: number;
}

/** Nagib koji ne može biti veći: dalje od ovoga Mate se već oslanja na zid. */
export const NAJVECI_NAGIB = 1;

/** Teret na ramenu: sam od sebe pada, a igrač ga vraća. Bez crtanja, za posao u Chengduu. */
export class Ravnoteza {
  nagib = 0;
  private brzina = 0;
  private doNaleta: number;
  private kliznulo = 0;

  constructor(
    private readonly brojke: BrojkeRavnoteze,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.doNaleta = 0.7;
  }

  /** Vraća `true` u trenutku kad spadne jedan bambus. */
  osvjezi(dt: number, smjer: number): boolean {
    const { prevrce, ispravlja, koci, nalet, granica, klizi } = this.brojke;
    this.doNaleta -= dt;
    if (this.doNaleta <= 0) {
      this.doNaleta = nalet.svakih.od + (nalet.svakih.do - nalet.svakih.od) * this.slucaj();
      this.brzina += (this.slucaj() < 0.5 ? -1 : 1) * nalet.jacina;
    }
    this.brzina += (this.nagib * prevrce + smjer * ispravlja) * dt;
    this.brzina *= Math.exp(-koci * dt);
    this.nagib += this.brzina * dt;
    if (Math.abs(this.nagib) > NAJVECI_NAGIB) {
      this.nagib = Math.sign(this.nagib) * NAJVECI_NAGIB;
      this.brzina = 0;
    }
    if (Math.abs(this.nagib) < granica) {
      this.kliznulo = 0;
      return false;
    }
    this.kliznulo += dt;
    if (this.kliznulo < klizi) return false;
    this.kliznulo = 0;
    return true;
  }
}

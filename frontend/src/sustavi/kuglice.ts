/** Koliko je tijesto pečeno na strani koja je trenutno dolje. */
export type Pecenost = 'sirovo' | 'zlatno' | 'zagorjelo';

export interface Rupa {
  /** Sekunde do novog tijesta; dok broji, rupa je prazna. */
  prazna: number;
  /** Koliko se peče sadašnja strana. */
  pece: number;
  /** Prva strana se okrene, a druga ide na tanjur. */
  strana: 0 | 1;
  /** Ploča ne grije svugdje jednako, a i svaka je kuglica malo drukčija. */
  toplina: number;
}

interface Raspon {
  od: number;
  do: number;
}

export interface BrojkeKuglica {
  trajanje: number;
  stupaca: number;
  redaka: number;
  /** Koliko rupa ima tijesta na početku i na kraju. */
  puno: Raspon;
  /** Kad strana postane zlatna i koliko dugo to ostane, u sekundama. */
  peceno: number;
  zlatno: number;
  /** Koliko se toplina razlikuje od kuglice do kuglice. */
  hirovitost: number;
}

export type DogadajKuglica = 'okrenuta' | 'gotova' | 'kasa' | 'ugljen' | undefined;

/** Pravila mini igre "Kuglice", bez crtanja, da ih može odigrati i automatski igrač. */
export class Kuglice {
  readonly rupe: Rupa[];
  vrijeme = 0;
  gotovih = 0;
  /** Kaša ili ugljen: sve što nije završilo na tanjuru. */
  upropasteno = 0;

  constructor(
    private readonly brojke: BrojkeKuglica,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.rupe = Array.from({ length: brojke.stupaca * brojke.redaka }, () => ({ prazna: Infinity, pece: 0, strana: 0 as const, toplina: 1 }));
    // Tijesto se ne ulije odjednom, inače bi sve bilo gotovo u istom trenutku.
    for (let i = 0; i < brojke.puno.od; i++) this.ulij(0.2 + i * 0.75);
  }

  get gotovo(): boolean {
    return this.vrijeme >= this.brojke.trajanje;
  }

  /** Udio vremena do zlatnog; 1 je početak zlatnog, a `zagori` početak ugljena. */
  koliko({ pece, toplina }: Rupa): number {
    return (pece * toplina) / this.brojke.peceno;
  }

  get zagori(): number {
    return 1 + this.brojke.zlatno / this.brojke.peceno;
  }

  stanje(rupa: Rupa): Pecenost | undefined {
    if (rupa.prazna > 0) return undefined;
    const koliko = this.koliko(rupa);
    return koliko < 1 ? 'sirovo' : koliko < this.zagori ? 'zlatno' : 'zagorjelo';
  }

  osvjezi(dt: number): void {
    if (this.gotovo) return;
    this.vrijeme += dt;
    for (const rupa of this.rupe) {
      if (rupa.prazna > 0) rupa.prazna = Math.max(0, rupa.prazna - dt);
      else rupa.pece += dt;
    }
    const { od, do: najvise } = this.brojke.puno;
    const treba = Math.round(od + (najvise - od) * Math.min(1, this.vrijeme / (this.brojke.trajanje * 0.7)));
    if (this.rupe.filter((r) => r.prazna !== Infinity).length < treba) this.ulij(0.45 + this.slucaj() * 0.5);
  }

  /** Štapićem u zadanu rupu: okrene, skine s ploče ili očisti ugljen. */
  okreni(i: number): DogadajKuglica {
    const rupa = this.rupe[i];
    const stanje = rupa && this.stanje(rupa);
    if (!rupa || !stanje || this.gotovo) return undefined;
    if (stanje === 'zlatno' && rupa.strana === 0) {
      rupa.strana = 1;
      rupa.pece = 0;
      return 'okrenuta';
    }
    rupa.prazna = Infinity;
    if (stanje === 'zlatno') {
      this.gotovih++;
      return 'gotova';
    }
    this.upropasteno++;
    return stanje === 'sirovo' ? 'kasa' : 'ugljen';
  }

  private ulij(za: number): void {
    const slobodne = this.rupe.filter((r) => r.prazna === Infinity);
    const rupa = slobodne[Math.floor(this.slucaj() * slobodne.length)];
    if (!rupa) return;
    rupa.prazna = za;
    rupa.pece = 0;
    rupa.strana = 0;
    rupa.toplina = 1 + (this.slucaj() * 2 - 1) * this.brojke.hirovitost;
  }
}

/** Dijelovi ratnika redom kojim se slažu, odozdo prema gore. */
export const DIJELOVI = ['noge', 'trup', 'glava'] as const;
export const OBLIKA = 3;
export const BOJA = 3;

export interface Dio {
  /** Redni broj u DIJELOVI. */
  sto: number;
  oblik: number;
  boja: number;
}

export interface Komad extends Dio {
  x: number;
  /** Donji rub komada, od ruba skele prema dolje. */
  y: number;
  /** Koliko ga šegrt još drži nad rubom. */
  drzi: number;
}

export interface BrojkeSlaganja {
  trajanje: number;
  /** Ratnici redom: brzina pada, razmak između dva komada i koliko su krivi komadi slični pravome. */
  ratnici: { pada: number; razmak: number; slicnih: number }[];
  /** Brzina kolica i koliko komad smije biti u stranu da još sjedne. */
  kolica: number;
  hvata: number;
  /** Koliko šegrt komad drži nad rubom prije nego što ga pusti. */
  najava: number;
  /** Udio komada koji su baš oni koji trebaju, i nakon koliko krivih pravi sigurno dođe. */
  pravih: number;
  najviseKrivih: number;
  /** Koliko kolica stoje nakon krivog komada i koliko traje odlazak složenog ratnika. */
  kazna: number;
  odlazak: number;
}

export type DogadajSlaganja = { vrsta: 'sjeo' | 'krivi' | 'gotov' | 'razbio'; komad: Komad } | { vrsta: 'novi' } | undefined;

/** Kolica voze lijevo i desno od sredine; pod je ispod skele. */
export const DOSEG = 96;
export const POD = 124;
/** Gdje je rub skele na ekranu. */
export const SKELA_Y = 42;
export const VISINA_KOLICA = 12;
/** Koliko pojedini dio podigne ratnika. */
export const VISINE = [17, 17, 15] as const;

const isti = (a: Dio, b: Dio): boolean => a.sto === b.sto && a.oblik === b.oblik && a.boja === b.boja;

/** Pravila mini igre "Slaganje ratnika", bez crtanja, da ih može odigrati i automatski igrač. */
export class Slaganje {
  x = 0;
  vrijeme = 0;
  gresaka = 0;
  slozeno = 0;
  /** Kakav ratnik treba: po jedan dio svake vrste. */
  nalog: Dio[] = [];
  /** Što je već na kolicima i koliko je pritom sjelo ukrivo. */
  naKolicima: { dio: Dio; pomak: number }[] = [];
  komadi: Komad[] = [];
  /** Kolica stoje: krivi komad ili odlazak složenog ratnika. */
  ceka = 0;
  odlazi = false;
  private doIduceg = 0.5;
  private krivih = 0;

  constructor(
    private readonly brojke: BrojkeSlaganja,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.naruci();
  }

  get ukupno(): number {
    return this.brojke.ratnici.length;
  }

  get stigao(): boolean {
    return this.slozeno === this.ukupno;
  }

  get gotovo(): boolean {
    return this.stigao || this.vrijeme >= this.brojke.trajanje;
  }

  /** Dio koji je sada na redu. */
  get treba(): Dio | undefined {
    return this.nalog[this.naKolicima.length];
  }

  /** Visina na kojoj komad sjedne: vrh onoga što je već složeno. */
  get vrh(): number {
    return POD - VISINA_KOLICA - this.naKolicima.reduce((zbroj, { dio }) => zbroj + VISINE[dio.sto]!, 0);
  }

  osvjezi(dt: number, smjer: number): DogadajSlaganja {
    if (this.gotovo) return undefined;
    this.vrijeme += dt;
    if (this.ceka) {
      this.ceka = Math.max(0, this.ceka - dt);
      if (!this.ceka && this.odlazi) {
        this.odlazi = false;
        this.naruci();
        return { vrsta: 'novi' };
      }
    } else {
      this.x = Math.max(-DOSEG, Math.min(DOSEG, this.x + smjer * this.brojke.kolica * dt));
    }
    if (this.odlazi) return undefined;

    this.doIduceg -= dt;
    if (this.doIduceg <= 0) {
      this.doIduceg = this.ratnik.razmak;
      this.komadi.push(this.novi());
    }
    return this.spusti(dt);
  }

  private get ratnik(): BrojkeSlaganja['ratnici'][number] {
    return this.brojke.ratnici[Math.min(this.slozeno, this.ukupno - 1)]!;
  }

  private naruci(): void {
    const { slucaj } = this;
    this.nalog = DIJELOVI.map((_, sto) => ({ sto, oblik: Math.floor(slucaj() * OBLIKA), boja: Math.floor(slucaj() * BOJA) }));
    this.naKolicima = [];
    this.komadi = [];
    this.krivih = 0;
    this.doIduceg = 0.5;
  }

  /** Pravi komad dolazi dovoljno često, a krivi su mu to sličniji što je ratnik kasniji. */
  private novi(): Komad {
    const { slucaj } = this;
    const { pravih, najviseKrivih, najava } = this.brojke;
    const treba = this.treba!;
    // Dok pravi još pada, drugi takav ne dolazi: mora ga se uhvatiti, a ne čekati idući.
    const vecPada = this.komadi.some((k) => isti(k, treba));
    const pravi = !vecPada && (this.krivih >= najviseKrivih || slucaj() < pravih);
    this.krivih = pravi ? 0 : this.krivih + 1;
    // Nikad dva komada jedan iznad drugoga, da se pravi uvijek može uhvatiti bez krivoga.
    const zadnji = this.komadi.at(-1)?.x ?? this.x;
    let x = 0;
    do x = Math.round((slucaj() * 2 - 1) * DOSEG);
    while (Math.abs(x - zadnji) < this.brojke.hvata * 2.6);
    return { ...(pravi ? treba : this.krivi(treba)), x, y: 0, drzi: najava };
  }

  private krivi(treba: Dio): Dio {
    const { slucaj } = this;
    const drugi = (broj: number, od: number) => (broj + 1 + Math.floor(slucaj() * (od - 1))) % od;
    if (slucaj() < this.ratnik.slicnih) {
      return slucaj() < 0.5 ? { ...treba, boja: drugi(treba.boja, BOJA) } : { ...treba, oblik: drugi(treba.oblik, OBLIKA) };
    }
    return { sto: drugi(treba.sto, DIJELOVI.length), oblik: Math.floor(slucaj() * OBLIKA), boja: Math.floor(slucaj() * BOJA) };
  }

  private spusti(dt: number): DogadajSlaganja {
    const { vrh } = this;
    let dogadaj: DogadajSlaganja;
    for (const komad of [...this.komadi]) {
      if (komad.drzi) {
        komad.drzi = Math.max(0, komad.drzi - dt);
        continue;
      }
      const prije = komad.y;
      komad.y += this.ratnik.pada * dt;
      const sjeda = !dogadaj && !this.ceka && prije <= vrh && komad.y > vrh && Math.abs(komad.x - this.x) <= this.brojke.hvata;
      if (sjeda) dogadaj = this.uhvati(komad);
      else if (komad.y >= POD) {
        this.makni(komad);
        dogadaj ??= { vrsta: 'razbio', komad };
      }
      if (this.odlazi) break;
    }
    return dogadaj;
  }

  private makni(komad: Komad): void {
    this.komadi = this.komadi.filter((k) => k !== komad);
  }

  private uhvati(komad: Komad): DogadajSlaganja {
    this.makni(komad);
    if (!isti(komad, this.treba!)) {
      this.gresaka++;
      this.ceka = this.brojke.kazna;
      return { vrsta: 'krivi', komad };
    }
    const { sto, oblik, boja } = komad;
    this.naKolicima.push({ dio: { sto, oblik, boja }, pomak: Math.round((komad.x - this.x) / 4) });
    if (this.naKolicima.length < DIJELOVI.length) return { vrsta: 'sjeo', komad };
    this.slozeno++;
    this.komadi = [];
    this.odlazi = true;
    this.ceka = this.brojke.odlazak;
    return { vrsta: 'gotov', komad };
  }
}

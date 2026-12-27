import type { IZA, TRAKE } from '../grafika/xian';

export type Trake = (typeof TRAKE)[number];
export type Iza = (typeof IZA)[number];

export interface Kip {
  trake: Trake;
  iza: Iza;
}

export interface BrojkeRatnika {
  trajanje: number;
  /** Jame redom: koliko je kipova, koliki ih udio nosi nešto slično i koliko daleko svijetli lampa. */
  jame: { redaka: number; stupaca: number; varalica: number; lampa: number }[];
  /** Koliko sekundi čuvar drži predavanje onome tko pokaže krivi kip. */
  kazna: number;
  /** Koliko traje selidba u iduću jamu. */
  selidba: number;
  razmak: { x: number; y: number };
}

export type DogadajRatnika = 'nasao' | 'krivi' | 'selidba' | undefined;

/** Sve što nije ni prazno ni Matino: najteži su oni koji imaju točno jednu od dvije stvari. */
const VARALICE: readonly Kip[] = [
  { trake: 'zelene', iza: 'nista' },
  { trake: 'zelene', iza: 'svitak' },
  { trake: 'zelene', iza: 'strijele' },
  { trake: 'smede', iza: 'kulen' },
  { trake: 'nema', iza: 'kulen' },
  { trake: 'smede', iza: 'svitak' },
  { trake: 'smede', iza: 'strijele' },
  { trake: 'nema', iza: 'strijele' },
];
const jePravi = ({ trake, iza }: Kip): boolean => trake === 'zelene' && iza === 'kulen';

/** Pravila mini igre "Tko je pravi", bez crtanja, da ih može odigrati i automatski igrač. */
export class Ratnici {
  jama = 0;
  kipovi: Kip[] = [];
  /** Redak i stupac na koje svijetli lampa. */
  redak = 0;
  stupac = 0;
  vrijeme = 0;
  gresaka = 0;
  nadeno = 0;
  /** Koliko još traje predavanje ili selidba; dotad se ne može birati. */
  ceka = 0;
  private seli = false;
  /** Krivo pokazani kipovi u ovoj jami. */
  readonly krivi = new Set<number>();

  constructor(
    private readonly brojke: BrojkeRatnika,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.napuni();
  }

  get brojJama(): number {
    return this.brojke.jame.length;
  }

  get podaciJame(): BrojkeRatnika['jame'][number] {
    return this.brojke.jame[Math.min(this.jama, this.brojJama - 1)]!;
  }

  get stigao(): boolean {
    return this.nadeno === this.brojJama;
  }

  get gotovo(): boolean {
    return this.stigao || this.vrijeme >= this.brojke.trajanje;
  }

  get odabran(): number {
    return this.redak * this.podaciJame.stupaca + this.stupac;
  }

  get pravi(): number {
    return this.kipovi.findIndex(jePravi);
  }

  /** Mjesto kipa u odnosu na sredinu jame. */
  gdje(i: number): { x: number; y: number } {
    const { stupaca, redaka } = this.podaciJame;
    const { x, y } = this.brojke.razmak;
    return { x: ((i % stupaca) - (stupaca - 1) / 2) * x, y: (Math.floor(i / stupaca) - (redaka - 1) / 2) * y };
  }

  /** Je li kip u krugu lampe. */
  vidi(i: number): boolean {
    const [a, b] = [this.gdje(i), this.gdje(this.odabran)];
    return Math.hypot(a.x - b.x, a.y - b.y) <= this.podaciJame.lampa;
  }

  pomakni(dx: number, dy: number): void {
    if (this.seli) return;
    const { stupaca, redaka } = this.podaciJame;
    this.stupac = Math.min(stupaca - 1, Math.max(0, this.stupac + dx));
    this.redak = Math.min(redaka - 1, Math.max(0, this.redak + dy));
  }

  obasjaj(i: number): void {
    if (this.seli) return;
    this.stupac = i % this.podaciJame.stupaca;
    this.redak = Math.floor(i / this.podaciJame.stupaca);
  }

  odaberi(): DogadajRatnika {
    if (this.ceka || this.gotovo || this.krivi.has(this.odabran)) return undefined;
    if (jePravi(this.kipovi[this.odabran]!)) {
      this.nadeno++;
      this.ceka = this.brojke.selidba;
      this.seli = true;
      return 'nasao';
    }
    this.gresaka++;
    this.krivi.add(this.odabran);
    this.ceka = this.brojke.kazna;
    return 'krivi';
  }

  osvjezi(dt: number): DogadajRatnika {
    if (this.gotovo) return undefined;
    this.vrijeme += dt;
    if (!this.ceka) return undefined;
    this.ceka = Math.max(0, this.ceka - dt);
    if (this.ceka || !this.seli) return undefined;
    this.seli = false;
    this.jama++;
    this.napuni();
    return 'selidba';
  }

  private napuni(): void {
    const { redaka, stupaca, varalica } = this.podaciJame;
    const { slucaj } = this;
    this.krivi.clear();
    this.kipovi = Array.from({ length: redaka * stupaca }, () => (slucaj() < varalica ? VARALICE[Math.floor(slucaj() * VARALICE.length)]! : { trake: 'nema', iza: 'nista' }));
    // Lampa kreće s lijevog ruba, pa ruksak nije odmah do nje.
    [this.redak, this.stupac] = [Math.floor(redaka / 2), 0];
    const daleko = this.kipovi.map((_, i) => i).filter((i) => !this.vidi(i));
    this.kipovi[daleko[Math.floor(slucaj() * daleko.length)] ?? this.kipovi.length - 1] = { trake: 'zelene', iza: 'kulen' };
  }
}

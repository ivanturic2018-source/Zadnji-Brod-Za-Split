/** Tri trake ulice, od zida prema gledatelju. */
export const TRAKE = [0, 1, 2] as const;
/** Bicikl ispred makne se na zvono, a sanduk ne. */
export type VrstaPrepreke = 'bicikl' | 'sanduk';

export interface Prepreka {
  x: number;
  traka: number;
  vrsta: VrstaPrepreke;
  /** Prestignuta ili udarena: više ne smeta. */
  prosla: boolean;
  izgled: number;
}

export interface BrojkeUtrke {
  trajanje: number;
  put: number;
  brzina: number;
  /** Koliko se najviše ubrza onaj tko dugo vozi bez sudara, i koliko sekundi do toga treba. */
  zalet: { najvise: number; treba: number };
  /** Koliko sekundi se nakon sudara jedva vozi. */
  posrce: number;
  baka: number;
  bicikli: number;
  /** Sekunde vožnje između dva reda prepreka. */
  razmak: { od: number; do: number };
  /** Udio redova u kojima su zatvorene dvije trake od tri. */
  dvostrukih: number;
  /** Koliko daleko se zvono čuje i koliko se čeka do idućeg. */
  zvono: { doseg: number; cekaj: number };
}

export type DogadajUtrke = 'sudar' | 'zvono' | 'cilj' | undefined;
export interface NaredbaUtrke {
  /** Pomak za jednu traku: -1 gore, 1 dolje. */
  traka: number;
  zvono: boolean;
}

/** Koliko blizu znači sudar i koliko sekundi traje prelazak iz trake u traku. */
const DODIR = 17;
const PRELAZI = 0.16;
/** Biciklist krene tek kad je ovoliko blizu, da ne sustigne red ispred sebe i ne zatvori cijelu ulicu. */
const KRECE = 200;

/** Pravila mini igre "Utrka biciklima", bez crtanja, da ih može odigrati i automatski igrač. */
export class Utrka {
  readonly prepreke: Prepreka[] = [];
  vrijeme = 0;
  x = 0;
  traka = 1;
  /** Gdje se bicikl stvarno crta, između dvije trake. */
  polozaj = 1;
  /** Od 0 do 1. */
  zalet = 0;
  posrce = 0;
  sudara = 0;
  doZvona = 0;

  constructor(
    private readonly brojke: BrojkeUtrke,
    private readonly slucaj: () => number = Math.random,
  ) {
    const { put, brzina, razmak, dvostrukih, zalet } = brojke;
    let slobodna = 1;
    for (let x = brzina * 2; x < put - brzina; ) {
      // Slobodna traka se pomakne najviše za jednu, da se do nje uvijek stigne.
      slobodna = Math.min(2, Math.max(0, slobodna + Math.floor(slucaj() * 3) - 1));
      const ostale = TRAKE.filter((t) => t !== slobodna);
      const zatvori = slucaj() < dvostrukih ? ostale : [ostale[Math.floor(slucaj() * 2)]!];
      for (const traka of zatvori) this.prepreke.push({ x: x + slucaj() * 10, traka, vrsta: slucaj() < 0.5 ? 'bicikl' : 'sanduk', prosla: false, izgled: Math.floor(slucaj() * 8) });
      x += (razmak.od + (razmak.do - razmak.od) * slucaj()) * brzina * (1 + zalet.najvise / 2);
    }
  }

  /** Baka vozi mirno i ne sudara se ni s kim. */
  get bakaX(): number {
    return Math.min(this.brojke.put, this.brojke.baka * Math.max(0, this.vrijeme - 0.4));
  }

  get stigao(): boolean {
    return this.x >= this.brojke.put;
  }

  get gotovo(): boolean {
    return this.stigao || this.vrijeme >= this.brojke.trajanje;
  }

  /** Koliko sekundi treba baki do cilja. */
  get bakinoVrijeme(): number {
    return this.brojke.put / this.brojke.baka + 0.4;
  }

  get brzina(): number {
    const { brzina, zalet } = this.brojke;
    return brzina * (this.posrce ? 0.32 : 1 + zalet.najvise * this.zalet);
  }

  osvjezi(dt: number, { traka, zvono }: NaredbaUtrke): DogadajUtrke {
    if (this.gotovo) return undefined;
    const { zalet, bicikli, zvono: z, posrce } = this.brojke;
    this.vrijeme += dt;
    this.posrce = Math.max(0, this.posrce - dt);
    this.doZvona = Math.max(0, this.doZvona - dt);
    this.zalet = this.posrce ? 0 : Math.min(1, this.zalet + dt / zalet.treba);
    if (traka) this.traka = Math.min(2, Math.max(0, this.traka + Math.sign(traka)));
    const doTrake = this.traka - this.polozaj;
    this.polozaj += Math.sign(doTrake) * Math.min(Math.abs(doTrake), dt / PRELAZI);
    this.x += this.brzina * dt;
    for (const p of this.prepreke) if (p.vrsta === 'bicikl' && !p.prosla && p.x - this.x < KRECE) p.x += bicikli * dt;
    if (this.stigao) return 'cilj';

    let dogadaj: DogadajUtrke;
    if (zvono && !this.doZvona) {
      this.doZvona = z.cekaj;
      dogadaj = 'zvono';
      const ispred = this.prepreke.filter((p) => !p.prosla && p.traka === this.traka && p.vrsta === 'bicikl' && p.x > this.x && p.x - this.x < z.doseg).sort((a, b) => a.x - b.x)[0];
      if (ispred) this.skloni(ispred);
    }
    for (const p of this.prepreke) {
      if (p.prosla) continue;
      if (p.x < this.x - DODIR) p.prosla = true;
      else if (Math.abs(p.x - this.x) < DODIR && Math.abs(p.traka - this.polozaj) < 0.6) {
        p.prosla = true;
        this.sudara++;
        this.posrce = posrce;
        return 'sudar';
      }
    }
    return dogadaj;
  }

  /** Biciklist se pristojno makne u susjednu traku. */
  private skloni(p: Prepreka): void {
    p.traka = p.traka === 1 ? (this.slucaj() < 0.5 ? 0 : 2) : 1;
  }
}

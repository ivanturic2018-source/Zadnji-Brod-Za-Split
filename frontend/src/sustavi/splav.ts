interface Raspon {
  od: number;
  do: number;
}

export interface BrojkeSplavi {
  trajanje: number;
  /** Duljina puta niz rijeku i brzina struje, u pikselima. */
  put: number;
  brzina: number;
  /** Koliko naglo splav skreće i koliko brzo voda zaustavi skretanje. */
  skrece: number;
  otpor: number;
  /** Razmak između redova stijena i širina prolaza koji sigurno ostane slobodan. */
  razmak: Raspon;
  prolaz: number;
  /** Najviše stijena u jednom redu. */
  stijena: number;
  /** Brzaci: koliko ih je, koliko su dugi, koliko je u njima brže i koliko nose u stranu. */
  brzaci: { broj: number; dugi: number; brze: number; nosi: number };
  bivola: number;
  /** Koliko sekundi splav gotovo stoji nakon udarca. */
  posrce: number;
  udaraca: { odlicno: number; prolaz: number };
}

export interface Prepreka {
  /** Udaljenost niz rijeku i odmak od njezine sredine. */
  s: number;
  x: number;
  r: number;
  vrsta: 'stijena' | 'bivol';
  izgled: number;
  /** Bivol polako prepliva s jedne strane na drugu. */
  vx: number;
  udarena: boolean;
}

export interface Brzak {
  od: number;
  do: number;
  smjer: number;
}

export type DogadajSplavi = 'udarac' | 'bivol' | 'obala' | 'brzak' | 'cilj' | undefined;

/** Pola širine rijeke i pola širine splavi. */
export const POLA_RIJEKE = 98;
export const POLA_SPLAVI = 10;
/** Prednji i stražnji kraj splavi, mjereno od njezine sredine. */
const POLA_DULJINE = 17;
/** Koliko se prolaz pomakne od reda do reda. */
const NAJVISE_POMAK = 64;
const POLUMJER = { stijena: 11, bivol: 11 };

/** Pravila mini igre "Splav", bez crtanja, da ih može odigrati i automatski igrač. */
export class Splav {
  readonly prepreke: Prepreka[] = [];
  readonly brzaci: Brzak[] = [];
  vrijeme = 0;
  /** Koliko je splav odmakla niz rijeku. */
  s = 0;
  /** Odmak od sredine rijeke. */
  x = 0;
  vx = 0;
  posrce = 0;
  udaraca = 0;
  /** Nakon udarca o obalu kratko se ne broji novi. */
  private nemirna = 0;
  private readonly faza: number;

  constructor(
    private readonly brojke: BrojkeSplavi,
    slucaj: () => number = Math.random,
  ) {
    const { put, razmak, prolaz, stijena, brzaci, bivola } = brojke;
    this.faza = slucaj() * 6;
    const izmedu = (r: Raspon) => r.od + (r.do - r.od) * slucaj();
    let slobodno = 0;
    let red = 0;
    const redovi: number[] = [];
    for (let s = 300; s < put - 130; s += izmedu(razmak)) {
      // Slobodan prolaz pomakne se samo toliko koliko se između dva reda stigne preći.
      const najvise = POLA_RIJEKE - prolaz / 2;
      slobodno = Math.max(-najvise, Math.min(najvise, slobodno + (slucaj() * 2 - 1) * NAJVISE_POMAK));
      const mjesta = [-80, -54, -28, 0, 28, 54, 80].map((x) => x + slucaj() * 8 - 4).filter((x) => Math.abs(x - slobodno) > prolaz / 2 + POLUMJER.stijena);
      const koliko = red < 2 ? 2 : 2 + Math.floor(slucaj() * (stijena - 1));
      // Prva stijena je što bliže prolazu: red u koji se ne mora gledati nije prepreka.
      mjesta.sort((a, b) => Math.abs(a - slobodno) - Math.abs(b - slobodno));
      const odabrane = [...mjesta.splice(0, 1), ...mjesta.sort(() => slucaj() - 0.5)].slice(0, koliko);
      for (const x of odabrane) this.prepreke.push({ s: s + slucaj() * 14 - 7, x, r: POLUMJER.stijena, vrsta: 'stijena', izgled: Math.floor(slucaj() * 4), vx: 0, udarena: false });
      redovi.push(s);
      red++;
    }
    for (let i = 0; i < bivola; i++) {
      const k = Math.floor(((i + 0.6) / bivola) * (redovi.length - 1));
      const strana = slucaj() < 0.5 ? -1 : 1;
      this.prepreke.push({ s: (redovi[k]! + redovi[k + 1]!) / 2, x: strana * 62, r: POLUMJER.bivol, vrsta: 'bivol', izgled: 0, vx: -strana * 15, udarena: false });
    }
    this.prepreke.sort((a, b) => a.s - b.s);
    for (let i = 0; i < brzaci.broj; i++) {
      const od = put * ((i + 0.7) / (brzaci.broj + 0.6));
      this.brzaci.push({ od, do: od + brzaci.dugi, smjer: slucaj() < 0.5 ? -1 : 1 });
    }
  }

  /** Koliko se rijeka na tom mjestu odmakla od sredine ekrana; samo za sliku. */
  zavoj(s: number): number {
    return Math.sin(s / 260 + this.faza) * 20 + Math.sin(s / 117 + this.faza * 2) * 8;
  }

  get stigao(): boolean {
    return this.s >= this.brojke.put;
  }

  get gotovo(): boolean {
    return this.stigao || this.vrijeme >= this.brojke.trajanje;
  }

  get uBrzaku(): Brzak | undefined {
    return this.brzaci.find((b) => this.s >= b.od && this.s < b.do);
  }

  osvjezi(dt: number, smjer: number): DogadajSplavi {
    if (this.gotovo) return undefined;
    const { brzina, skrece, otpor, brzaci, posrce } = this.brojke;
    const prije = this.uBrzaku;
    this.vrijeme += dt;
    this.posrce = Math.max(0, this.posrce - dt);
    this.nemirna = Math.max(0, this.nemirna - dt);

    this.vx += (smjer * skrece + (prije?.smjer ?? 0) * brzaci.nosi) * dt;
    this.vx *= Math.exp(-otpor * dt);
    this.x += this.vx * dt;
    this.s += brzina * (this.posrce ? 0.35 : prije ? brzaci.brze : 1) * dt;
    if (this.stigao) return 'cilj';
    for (const p of this.prepreke) if (p.vrsta === 'bivol' && p.s - this.s < 190) p.x = Math.max(-78, Math.min(78, p.x + p.vx * dt));

    const rub = POLA_RIJEKE - POLA_SPLAVI;
    if (Math.abs(this.x) > rub) {
      this.x = Math.sign(this.x) * rub;
      this.vx = -Math.sign(this.x) * 46;
      if (!this.nemirna) {
        this.nemirna = 1;
        this.udaraca++;
        return 'obala';
      }
    }
    for (const p of this.prepreke) {
      if (p.udarena || !this.dira(p)) continue;
      p.udarena = true;
      this.udaraca++;
      this.posrce = posrce;
      this.vx = (this.x >= p.x ? 1 : -1) * 52;
      return p.vrsta === 'bivol' ? 'bivol' : 'udarac';
    }
    return !prije && this.uBrzaku ? 'brzak' : undefined;
  }

  /** Splav je pravokutnik, a prepreka krug. */
  private dira({ s, x, r }: Prepreka): boolean {
    const ds = Math.max(0, Math.abs(s - this.s) - POLA_DULJINE);
    const dx = Math.max(0, Math.abs(x - this.x) - POLA_SPLAVI);
    return ds * ds + dx * dx < r * r;
  }
}

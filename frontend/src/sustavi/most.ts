interface Raspon {
  od: number;
  do: number;
}

export interface BrojkeMosta {
  trajanje: number;
  /** Duljina mosta i brzina hoda, u pikselima. */
  put: number;
  brzina: number;
  /** Koliko se nagib sam pojačava, koliko ga igrač ispravlja i koliko ga koči zrak. */
  prevrce: number;
  ispravlja: number;
  koci: number;
  /** Nalet se najavi, pa puše u jednu stranu. */
  vjetar: { svakih: Raspon; najava: number; traje: number; jacina: number };
  /** Koliko ih ukupno dođe, koliko se penju i koliko usput vuku. */
  majmun: { broj: number; penje: number; vuce: number };
  /** Koliko sekundi Mate sjedi kad izgubi ravnotežu. */
  sjedi: number;
  udaraca: { odlicno: number; prolaz: number };
}

export type DogadajMosta = 'najava' | 'majmun' | 'sjeo' | 'ukrao' | 'cilj' | undefined;

/** Pravila mini igre "Stakleni most", bez crtanja, da ih može odigrati i automatski igrač. */
export class Most {
  vrijeme = 0;
  /** Koliko je Mate odmakao preko mosta. */
  x = 0;
  /** -1 do 1; na rubu sjedne. */
  nagib = 0;
  private vn = 0;
  sjedi = 0;
  udaraca = 0;
  /** Smjer naleta i koliko još traje; dok je `najava` veća od nule, tek se čuje. */
  vjetar = { smjer: 0, traje: 0, najava: 0 };
  private doVjetra: number;
  /** Dokle se majmun popeo, 0 do 1; `undefined` kad ga nema. */
  majmun?: number;
  private stranaMajmuna = 1;
  /** Gdje na mostu čeka idući majmun. */
  private readonly zasjede: number[];

  constructor(
    private readonly brojke: BrojkeMosta,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.doVjetra = 1.6;
    const { broj } = brojke.majmun;
    this.zasjede = Array.from({ length: broj }, (_, i) => brojke.put * ((i + 0.45 + slucaj() * 0.4) / (broj + 0.35)));
  }

  get stigao(): boolean {
    return this.x >= this.brojke.put;
  }

  get gotovo(): boolean {
    return this.stigao || this.vrijeme >= this.brojke.trajanje;
  }

  /** E: majmun se uvrijedi i ode. Vraća je li uopće bio ondje. */
  otjeraj(): boolean {
    if (this.majmun === undefined) return false;
    this.majmun = undefined;
    return true;
  }

  osvjezi(dt: number, smjer: number): DogadajMosta {
    if (this.gotovo) return undefined;
    const { brzina, prevrce, ispravlja, koci, vjetar: v, majmun: m, sjedi } = this.brojke;
    this.vrijeme += dt;
    if (this.sjedi > 0) {
      this.sjedi = Math.max(0, this.sjedi - dt);
      return undefined;
    }
    this.x += brzina * dt;
    if (this.stigao) return 'cilj';

    let dogadaj: DogadajMosta;
    const w = this.vjetar;
    if (w.najava > 0) w.najava = Math.max(0, w.najava - dt);
    else if (w.traje > 0) {
      w.traje = Math.max(0, w.traje - dt);
      this.vn += w.smjer * v.jacina * dt;
      if (!w.traje) this.doVjetra = v.svakih.od + (v.svakih.do - v.svakih.od) * this.slucaj();
    } else {
      this.doVjetra -= dt;
      if (this.doVjetra <= 0) {
        this.vjetar = { smjer: this.slucaj() < 0.5 ? -1 : 1, traje: v.traje, najava: v.najava };
        dogadaj = 'najava';
      }
    }

    if (this.majmun !== undefined) {
      this.majmun += dt / m.penje;
      this.vn += this.stranaMajmuna * m.vuce * dt;
      if (this.majmun >= 1) {
        this.majmun = undefined;
        this.udaraca++;
        return 'ukrao';
      }
    } else if (this.zasjede.length && this.x >= this.zasjede[0]!) {
      this.zasjede.shift();
      this.majmun = 0;
      this.stranaMajmuna = this.slucaj() < 0.5 ? -1 : 1;
      dogadaj = 'majmun';
    }

    this.vn += (this.nagib * prevrce + smjer * ispravlja) * dt;
    this.vn *= Math.exp(-koci * dt);
    this.nagib += this.vn * dt;
    if (Math.abs(this.nagib) < 1) return dogadaj;
    this.nagib = 0;
    this.vn = 0;
    this.sjedi = sjedi;
    this.udaraca++;
    return 'sjeo';
  }
}

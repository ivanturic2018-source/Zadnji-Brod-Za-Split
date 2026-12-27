/** Visina jednog kata i pola širine kabine, u pikselima. */
export const KAT = 38;
export const POLA_KABINE = 13;
/** Gdje su okna, slijeva nadesno. */
export const OKNA_X = [52, 124, 196, 268] as const;
const RUB = { lijevo: 12, desno: 308 };

export interface BrojkeDizala {
  trajanje: number;
  katova: number;
  brzinaMate: number;
  /** Koliko sekundi kabina putuje jedan kat i koliko na njemu stoji otvorena. */
  putuje: { od: number; do: number };
  stoji: number;
  /** Koliko katova pokriva jedno dizalo. */
  raspon: { od: number; do: number };
}

export interface Okno {
  x: number;
  /** Najniži i najviši kat na kojem staje. */
  od: number;
  do: number;
  /** Gdje je kabina, u katovima; cijeli broj kad stoji. */
  gdje: number;
  smjer: 1 | -1;
  /** Sekunde do zatvaranja vrata; nula dok se vozi. */
  otvoreno: number;
  /** Sekundi po katu. */
  putuje: number;
}

export type DogadajDizala = 'usao' | 'kat' | 'izasao' | 'vrh' | undefined;

/** Pravila mini igre "Dizalo", bez crtanja, da ih može odigrati i automatski igrač. */
export class Dizalo {
  /** Po četiri okna na svakoj dionici; jedno iznad drugoga u istom oknu nikad ne voze dvije kabine. */
  readonly okna: Okno[] = [];
  vrijeme = 0;
  readonly mate = { x: 88, kat: 0 };
  /** Kabina u kojoj se Mate vozi. */
  vozi?: Okno;
  /** Kabina iz koje je upravo izašao; dok joj stoji pred vratima, ne uvuče ga natrag. */
  private izasaoIz?: Okno;

  constructor(
    private readonly brojke: BrojkeDizala,
    slucaj: () => number = Math.random,
  ) {
    const { katova, raspon, putuje, stoji } = brojke;
    const izmedu = (od: number, najvise: number) => od + (najvise - od) * slucaj();
    OKNA_X.forEach((x, i) => {
      // Svako okno počinje na drugoj visini, da se na svakom katu ima kamo prijeći.
      let od = i % 2 ? 0 : -Math.floor(izmedu(1, 3));
      while (od < katova) {
        const visina = Math.round(izmedu(raspon.od, raspon.do));
        const [dno, vrh] = [Math.max(0, od), Math.min(katova, od + visina)];
        if (vrh > dno) this.okna.push({ x, od: dno, do: vrh, gdje: dno + Math.floor(izmedu(0, vrh - dno + 0.99)), smjer: slucaj() < 0.5 ? 1 : -1, otvoreno: stoji * slucaj() + 0.05, putuje: izmedu(putuje.od, putuje.do) });
        od += visina + 1;
      }
    });
    this.spoji();
    for (const okno of this.okna) this.okreni(okno);
  }

  /** Ako s nekog kata nijedno dizalo ne vodi gore, jedno se produlji: neboder se uvijek može prijeći. */
  private spoji(): void {
    for (let kat = 0; kat < this.brojke.katova; kat++) {
      if (this.okna.some((o) => o.od <= kat && o.do > kat)) continue;
      const okno = this.okna.find((o) => o.do === kat) ?? this.okna[0]!;
      const iznad = this.okna.find((o) => o.x === okno.x && o.od > okno.do);
      okno.do = iznad ? iznad.do : kat + 1;
      if (iznad) this.okna.splice(this.okna.indexOf(iznad), 1);
    }
  }

  get stigao(): boolean {
    return !this.vozi && this.mate.kat >= this.brojke.katova;
  }

  get gotovo(): boolean {
    return this.stigao || this.vrijeme >= this.brojke.trajanje;
  }

  /** Visina na kojoj Mate stoji, u katovima; u kabini se mijenja glatko. */
  get visina(): number {
    return this.vozi ? this.vozi.gdje : this.mate.kat;
  }

  /** Kabina koja na ovom katu upravo stoji otvorena pred Matom. */
  private predVratima(): Okno | undefined {
    return this.okna.find((o) => o.otvoreno > 0 && o !== this.izasaoIz && o.gdje === this.mate.kat && Math.abs(o.x - this.mate.x) <= POLA_KABINE);
  }

  /** @param smjer -1 do 1. Tko stane pred otvorena vrata uđe, a u kabini izađe čim krene u stranu. */
  osvjezi(dt: number, smjer: number): DogadajDizala {
    if (this.gotovo) return undefined;
    this.vrijeme += dt;
    const prije = this.vozi && Math.floor(this.vozi.gdje + 1e-6);
    for (const okno of this.okna) this.pomakni(okno, dt);

    if (this.vozi) {
      const { vozi } = this;
      if (vozi.otvoreno && smjer) {
        this.mate.kat = vozi.gdje;
        this.izasaoIz = vozi;
        this.vozi = undefined;
        this.hodaj(dt, smjer);
        return this.stigao ? 'vrh' : 'izasao';
      }
      return vozi.otvoreno && vozi.gdje !== prije ? 'kat' : undefined;
    }
    // Kad se odmakne, ili kad kabina ode, vrata opet vrijede.
    if (this.izasaoIz && (Math.abs(this.izasaoIz.x - this.mate.x) > POLA_KABINE || !this.izasaoIz.otvoreno)) this.izasaoIz = undefined;
    if (smjer) {
      this.hodaj(dt, smjer);
      return undefined;
    }
    this.vozi = this.predVratima();
    if (this.vozi) this.mate.x = this.vozi.x;
    return this.vozi && 'usao';
  }

  private hodaj(dt: number, smjer: number): void {
    this.mate.x = Math.min(RUB.desno, Math.max(RUB.lijevo, this.mate.x + smjer * this.brojke.brzinaMate * dt));
  }

  private pomakni(okno: Okno, dt: number): void {
    if (okno.otvoreno > 0) {
      okno.otvoreno = Math.max(0, okno.otvoreno - dt);
      return;
    }
    const prije = okno.gdje;
    okno.gdje += (okno.smjer * dt) / okno.putuje;
    const kat = okno.smjer > 0 ? Math.floor(prije + 1e-6) + 1 : Math.ceil(prije - 1e-6) - 1;
    if ((okno.gdje - kat) * okno.smjer < 0) return;
    okno.gdje = kat;
    okno.otvoreno = this.brojke.stoji;
    this.okreni(okno);
  }

  /** Na kraju okna strelica se okrene čim se vrata otvore, pa uvijek pokazuje kamo će kabina dalje. */
  private okreni(okno: Okno): void {
    if (okno.gdje >= okno.do) okno.smjer = -1;
    if (okno.gdje <= okno.od) okno.smjer = 1;
  }
}

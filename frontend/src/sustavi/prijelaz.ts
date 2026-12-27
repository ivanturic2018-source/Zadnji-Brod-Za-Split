/** Prijelaz odozgo: pločnik gore i dolje, a između njih šest struja ljudi i pješački otok na pola puta. */
export const POLJE = { lijevo: 8, desno: 312, gore: 41, dolje: 172, pocetak: 166 };
export const TRAKE = [60, 74, 88, 120, 134, 148] as const;
export const OTOK = 104;
/** Koliko blizu smiju biti stopala; okomito je pola razmaka među strujama, pa se predahnuti može samo na otoku. */
export const DODIR = { x: 8, y: 7 };
/** Dužina kruga po kojem se jedna struja ponavlja; veća je od ekrana, da se ne vidi spoj. */
const KRUG = 480;
const IZVAN = 80;
/** Koliko sekundi Mate posrće i koliko ga nakon toga još nitko ne dira. */
const POSRCE = 0.45;
const MIR = 1.1;
/** Koliko blizu treba prići kulenu. */
const HVAT = 12;

export interface BrojkePrijelaza {
  trajanje: number;
  prelazaka: number;
  brzinaMate: number;
  brzinaLjudi: { od: number; do: number };
  /** Koliko su svi brži nakon svakog prelaska. */
  ubrzanje: number;
  /** Razmak između dvoje ljudi u istoj struji, u pikselima. */
  razmak: { od: number; do: number };
}

export interface Struja {
  y: number;
  /** Pikseli u sekundi; negativno je ulijevo. */
  brzina: number;
  ljudi: { x: number; izgled: number }[];
}

export type DogadajPrijelaza = 'sudar' | 'preko' | undefined;
export interface Smjer {
  x: number;
  y: number;
}

/** Pravila mini igre "Prijelaz", bez crtanja, da ih može odigrati i automatski igrač. */
export class Prijelaz {
  readonly struje: Struja[];
  readonly mate = { x: 160, y: POLJE.pocetak };
  readonly kulen = { x: 0, y: POLJE.gore };
  sudara = 0;
  prijedeno = 0;
  vrijeme = 0;
  /** Dok je veće od nule, Mate posrće i ne sluša. */
  posrce = 0;
  private mir = 0;

  constructor(
    private readonly brojke: BrojkePrijelaza,
    private readonly slucaj: () => number = Math.random,
  ) {
    const { brzinaLjudi, razmak } = brojke;
    const izmedu = ({ od, do: najvise }: { od: number; do: number }) => od + (najvise - od) * slucaj();
    this.struje = TRAKE.map((y, i) => {
      const ljudi: Struja['ljudi'] = [];
      for (let x = razmak.od * slucaj(); x < KRUG - razmak.od; x += izmedu(razmak)) ljudi.push({ x: x - IZVAN, izgled: Math.floor(slucaj() * 8) });
      return { y, brzina: izmedu(brzinaLjudi) * (i % 2 ? 1 : -1), ljudi };
    });
    this.kulen.x = this.novoMjesto();
  }

  get gotovo(): boolean {
    return this.prijedeno >= this.brojke.prelazaka || this.vrijeme >= this.brojke.trajanje;
  }

  get stigao(): boolean {
    return this.prijedeno >= this.brojke.prelazaka;
  }

  /** Koliko su ljudi sada brži nego na početku. */
  get tempo(): number {
    return 1 + this.brojke.ubrzanje * this.prijedeno;
  }

  osvjezi(dt: number, smjer: Smjer): DogadajPrijelaza {
    if (this.gotovo) return undefined;
    this.vrijeme += dt;
    this.mir = Math.max(0, this.mir - dt);
    this.posrce = Math.max(0, this.posrce - dt);
    for (const { brzina, ljudi } of this.struje) {
      for (const covjek of ljudi) covjek.x = ((covjek.x + IZVAN + brzina * this.tempo * dt + KRUG) % KRUG) - IZVAN;
    }
    if (!this.posrce) {
      const duljina = Math.max(1, Math.hypot(smjer.x, smjer.y));
      const korak = (this.brojke.brzinaMate * dt) / duljina;
      this.mate.x = Math.min(POLJE.desno, Math.max(POLJE.lijevo, this.mate.x + smjer.x * korak));
      this.mate.y = Math.min(POLJE.dolje, Math.max(POLJE.gore - 5, this.mate.y + smjer.y * korak));
    }
    if (!this.mir && this.dira(this.mate.x, this.mate.y)) {
      this.sudara++;
      this.posrce = POSRCE;
      this.mir = MIR;
      return 'sudar';
    }
    if (Math.abs(this.kulen.x - this.mate.x) > HVAT || Math.abs(this.kulen.y - this.mate.y) > HVAT) return undefined;
    this.prijedeno++;
    if (!this.stigao) {
      // Kulen je opet krenuo sa svima ostalima.
      this.kulen.x = this.novoMjesto();
      this.kulen.y = this.kulen.y === POLJE.gore ? POLJE.pocetak : POLJE.gore;
    }
    return 'preko';
  }

  /** Bi li Mate na tom mjestu nekoga dotaknuo za zadani broj sekundi; `rezerva` je razmak koji oprezan igrač drži. */
  dira(x: number, y: number, za = 0, rezerva = 0): boolean {
    return this.struje.some(
      (s) => Math.abs(s.y - y) < DODIR.y + rezerva / 2 && s.ljudi.some((c) => Math.abs(((c.x + IZVAN + s.brzina * this.tempo * za + KRUG) % KRUG) - IZVAN - x) < DODIR.x + rezerva),
    );
  }

  /** Ne uz lijevi rub: na mobitelu su dolje lijevo strelice. */
  private novoMjesto(): number {
    return Math.round(92 + this.slucaj() * 190);
  }
}

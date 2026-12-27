/** Kakva je dionica: strma je kratka i skupa, blaga duga i jeftina, na ledu se klizi, a po dubokom snijegu gazi. */
export type VrstaStaze = 'strmo' | 'blago' | 'led' | 'snijeg';
export const VRSTE: readonly VrstaStaze[] = ['strmo', 'blago', 'led', 'snijeg'];

interface Dionica {
  /** Koliko sekundi traje punom brzinom i koliko daha troši u sekundi. */
  traje: number;
  trosi: number;
}

export interface BrojkeUspona {
  trajanje: number;
  postaja: number;
  staze: Record<VrstaStaze, Dionica>;
  /** Jedan udah i izdah, u sekundama, i koliko se oko vrha udaha smije pogriješiti. */
  ciklus: number;
  prozor: number;
  /** Koliko daha donese dobar udah, a koliko odnese kašalj. */
  udah: number;
  kasalj: number;
  /** Ispod ovoga Mate vuče noge, ovoliko sporije. */
  umoran: number;
  sporije: number;
  /** Koliko sekundi sjedi kad ostane bez daha i s koliko ga ustane. */
  sjedi: number;
  ustane: number;
  /** Za koliko sekundi hoda se posklizne tko na ledu zakašlje. */
  klizne: number;
}

export type Strana = 'lijevo' | 'desno';
export type DogadajUspona = 'udah' | 'kasalj' | 'klizanje' | 'sjeo' | 'raskrizje' | 'vrh' | undefined;
export interface Naredba {
  strana?: Strana;
  udah?: boolean;
}

/** Pravila mini igre "Uspon", bez crtanja, da ih može odigrati i automatski igrač. */
export class Uspon {
  /** Prva dionica nema izbora, da se nauči disati. */
  readonly dionice: Record<Strana, VrstaStaze>[];
  vrijeme = 0;
  dah = 100;
  postaja = 0;
  /** Koliko je trenutne dionice prijeđeno, od 0 do 1. */
  dio = 0;
  strana: Strana = 'lijevo';
  /** Kamo na sljedećem raskrižju. */
  izbor: Strana = 'lijevo';
  /** Koliko još sjedi. */
  odmara = 0;
  /** U jednom ciklusu vrijedi samo prvi pritisak. */
  private zadnjiCiklus = -1;

  constructor(
    private readonly brojke: BrojkeUspona,
    slucaj: () => number = Math.random,
  ) {
    this.dionice = Array.from({ length: brojke.postaja }, (_, i) => {
      if (!i) return { lijevo: 'blago', desno: 'blago' };
      const prva = VRSTE[Math.floor(slucaj() * 4)]!;
      const ostale = VRSTE.filter((v) => v !== prva);
      return { lijevo: prva, desno: ostale[Math.floor(slucaj() * 3)]! };
    });
  }

  get vrsta(): VrstaStaze {
    return this.dionice[Math.min(this.postaja, this.brojke.postaja - 1)]![this.strana];
  }

  /** Sljedeće raskrižje, ako ga još ima. */
  get iduca(): Record<Strana, VrstaStaze> | undefined {
    return this.dionice[this.postaja + 1];
  }

  get naVrhu(): boolean {
    return this.postaja >= this.brojke.postaja;
  }

  get gotovo(): boolean {
    return this.naVrhu || this.vrijeme >= this.brojke.trajanje;
  }

  /** Gdje je u ciklusu disanja, od -0,5 do 0,5; nula je vrh udaha. */
  get faza(): number {
    const { ciklus } = this.brojke;
    return (((this.vrijeme / ciklus) % 1) + 1) % 1 - 0.5;
  }

  get punaPluca(): boolean {
    return Math.abs(this.faza) * this.brojke.ciklus <= this.brojke.prozor;
  }

  get smijeUdahnuti(): boolean {
    return !this.odmara && Math.floor(this.vrijeme / this.brojke.ciklus) !== this.zadnjiCiklus;
  }

  osvjezi(dt: number, { strana, udah }: Naredba = {}): DogadajUspona {
    if (this.gotovo) return undefined;
    const { staze, umoran, sporije, sjedi, ustane, klizne, ciklus } = this.brojke;
    this.vrijeme += dt;
    if (strana) this.izbor = strana;
    if (this.odmara) {
      this.odmara = Math.max(0, this.odmara - dt);
      if (!this.odmara) this.dah = ustane;
      return undefined;
    }

    let dogadaj: DogadajUspona;
    if (udah && this.smijeUdahnuti) {
      dogadaj = this.punaPluca ? 'udah' : 'kasalj';
      this.zadnjiCiklus = Math.floor(this.vrijeme / ciklus);
      this.dah = Math.min(100, this.dah + (dogadaj === 'udah' ? this.brojke.udah : -this.brojke.kasalj));
      if (dogadaj === 'kasalj' && this.vrsta === 'led') {
        dogadaj = 'klizanje';
        this.dio = Math.max(0, this.dio - klizne / staze.led.traje);
      }
    }

    const { traje, trosi } = staze[this.vrsta];
    this.dah -= trosi * dt;
    if (this.dah <= 0) {
      this.dah = 0;
      this.odmara = sjedi;
      return 'sjeo';
    }
    this.dio += ((this.dah < umoran ? sporije : 1) * dt) / traje;
    if (this.dio < 1) return dogadaj;
    this.dio = 0;
    this.postaja++;
    if (this.naVrhu) return 'vrh';
    this.strana = this.izbor;
    return 'raskrizje';
  }
}

/** Raskrižja su jedno iznad drugoga, a između njih se staza dijeli u dva luka. */
export const SVIJET_USPONA = { sirina: 320, razmak: 86, dno: 96, vrh: 74 };
export const visinaUspona = (postaja: number) => SVIJET_USPONA.dno + SVIJET_USPONA.vrh + postaja * SVIJET_USPONA.razmak;

/** Gdje je točka dionice; `dio` ide od donjeg raskrižja (0) do gornjeg (1). */
export function naStazi(postaja: number, od: number, strana: Strana, vrsta: VrstaStaze, dio: number): { x: number; y: number } {
  const smjer = strana === 'lijevo' ? -1 : 1;
  const luk = Math.sin(dio * Math.PI);
  // Blaga staza vijuga, strma ide gotovo ravno.
  const vijuga = vrsta === 'blago' ? Math.sin(dio * Math.PI * 4) * 21 * luk : 0;
  const sirina = vrsta === 'strmo' ? 34 : vrsta === 'blago' ? 62 : 52;
  return { x: SVIJET_USPONA.sirina / 2 + smjer * (postaja ? luk * sirina : 0) + vijuga, y: visinaUspona(od) - SVIJET_USPONA.dno - (postaja + dio) * SVIJET_USPONA.razmak };
}

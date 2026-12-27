interface Raspon {
  od: number;
  do: number;
}

export interface BrojkeTihe {
  trajanje: number;
  /** Koliko se postotaka u sekundi izvuče u punom zamahu i koliko sekundi treba do njega. */
  vuce: number;
  zamah: number;
  spava: Raspon;
  /** Uho se trzne ovoliko prije nego što panda pogleda. */
  trza: Raspon;
  gleda: Raspon;
  /** Koliko često se samo trzne pa spava dalje. */
  lazno: number;
  /** Šuškanje: koliko brzo raste dok se vuče i koliko brzo se stiša; na 1 se panda probudi. */
  suska: number;
  stisa: number;
  /** Koliko se izgubi kad te uhvati, jer kulen zagrli jače. */
  gubi: number;
  /** Koliko smije trajati povlačenje nakon što pogleda. */
  milost: number;
}

export type StanjePande = 'spava' | 'trza' | 'gleda';
export type DogadajTihe = 'trza' | 'gleda' | 'zaspala' | 'uhvacen' | 'suskanje' | undefined;

/** Pravila mini igre "Tiho", bez crtanja, da ih može odigrati i automatski igrač. */
export class Tiho {
  stanje: StanjePande = 'spava';
  /** Koliko je kulena izvučeno, 0 do 100. */
  izvuceno = 0;
  /** 0 do 1. */
  sum = 0;
  vrijeme = 0;
  uhvacenih = 0;
  private jos: number;
  private zamah = 0;
  private bezMilosti = 0;
  /** Nakon što ga uhvati, mora pustiti prije nego što opet povuče. */
  morapustiti = false;

  constructor(
    private readonly brojke: BrojkeTihe,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.jos = this.izmedu(brojke.spava);
  }

  get stigao(): boolean {
    return this.izvuceno >= 100;
  }

  get gotovo(): boolean {
    return this.stigao || this.vrijeme >= this.brojke.trajanje;
  }

  private izmedu({ od, do: kraj }: Raspon): number {
    return od + (kraj - od) * this.slucaj();
  }

  osvjezi(dt: number, drzi: boolean): DogadajTihe {
    if (this.gotovo) return undefined;
    this.vrijeme += dt;
    if (!drzi) this.morapustiti = false;
    const vuce = drzi && !this.morapustiti;
    const promjena = this.promijeni(dt);

    if (!vuce) {
      this.zamah = 0;
      this.bezMilosti = 0;
      this.sum = Math.max(0, this.sum - this.brojke.stisa * dt);
      return promjena;
    }
    if (this.stanje === 'gleda') {
      this.bezMilosti += dt;
      return this.bezMilosti > this.brojke.milost ? this.uhvati('uhvacen') : promjena;
    }
    this.zamah = Math.min(1, this.zamah + dt / this.brojke.zamah);
    this.izvuceno = Math.min(100, this.izvuceno + this.brojke.vuce * this.zamah * dt);
    this.sum += this.brojke.suska * dt;
    if (this.sum >= 1 && !this.stigao) return this.uhvati('suskanje');
    return promjena;
  }

  private promijeni(dt: number): DogadajTihe {
    this.jos -= dt;
    if (this.jos > 0) return undefined;
    const { spava, trza, gleda, lazno } = this.brojke;
    if (this.stanje === 'spava') {
      this.stanje = 'trza';
      this.jos = this.izmedu(trza);
      return 'trza';
    }
    if (this.stanje === 'trza' && this.slucaj() >= lazno) {
      this.stanje = 'gleda';
      this.jos = this.izmedu(gleda);
      return 'gleda';
    }
    this.stanje = 'spava';
    this.jos = this.izmedu(spava);
    return 'zaspala';
  }

  private uhvati(kako: 'uhvacen' | 'suskanje'): DogadajTihe {
    this.uhvacenih++;
    this.izvuceno = Math.max(0, this.izvuceno - this.brojke.gubi);
    this.stanje = 'gleda';
    this.jos = this.izmedu(this.brojke.gleda);
    this.sum = this.zamah = this.bezMilosti = 0;
    this.morapustiti = true;
    return kako;
  }
}

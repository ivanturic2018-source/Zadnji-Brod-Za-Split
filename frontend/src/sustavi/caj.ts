/** Pokreti ceremonije; "radnja" je mobitel, koji treba poklopiti prije nego što ga itko čuje. */
export type Pokret = 'lijevo' | 'dolje' | 'gore' | 'desno' | 'radnja';
export const POKRETI: readonly Pokret[] = ['lijevo', 'dolje', 'gore', 'desno', 'radnja'];

export interface Znak {
  broj: number;
  /** Kad je na crti, u sekundama od početka melodije. */
  kada: number;
  pokret: Pokret;
  stanje: 'ceka' | 'pogoden' | 'promasen';
}

export interface BrojkeCaja {
  trajanje: number;
  /** Otkucaja u minuti; mora biti isti kao tempo melodije. */
  tempo: number;
  /** Koliko pokreta se koristi: četiri, a u lakšoj igri samo lijevo i desno. */
  pokreta: number;
  /** Koliko sekundi znak putuje do crte. */
  putuje: number;
  /** Koliko se najviše smije pogriješiti, u sekundama. */
  prozor: number;
  /** Udio otkucaja na kojima je mir. */
  stanka: number;
  /** Udio otkucaja iza kojih dolazi još jedan pokret na pola; ceremonija se prema kraju zgusne. */
  brzih: { od: number; do: number };
  /** Udio otkucaja na kojima zazvoni mobitel. */
  zvoni: number;
}

/** Pravila mini igre "Čaj", bez crtanja, da ih može odigrati i automatski igrač. */
export class Caj {
  vrijeme: number;
  pogodaka = 0;
  /** Koliko je pokreta zaredom pogođeno. */
  niz = 0;
  readonly znakovi: Znak[] = [];

  /** @param doPocetka Sekunde do prve dobe melodije. */
  constructor(
    private readonly brojke: BrojkeCaja,
    slucaj: () => number = Math.random,
    doPocetka = 0.5,
  ) {
    this.vrijeme = -doPocetka;
    const { trajanje, tempo, pokreta, putuje, stanka, brzih, zvoni } = brojke;
    const doba = 60 / tempo;
    const pokreti: Pokret[] = pokreta === 2 ? ['lijevo', 'desno'] : ['lijevo', 'dolje', 'gore', 'desno'];
    const dodaj = (kada: number, pokret: Pokret) => this.znakovi.push({ broj: this.znakovi.length, kada, pokret, stanje: 'ceka' });
    const bilo = () => pokreti[Math.floor(slucaj() * pokreti.length)]!;
    // Prvi znak krene tek kad stigne proći cijeli put.
    for (let i = Math.ceil(putuje / doba); (i + 1) * doba < trajanje; i++) {
      if (i % 8 === 7 || slucaj() < stanka) continue;
      const dio = (i * doba) / trajanje;
      // Mobitel dolazi sam, da ruka stigne do njega i natrag.
      if (dio > 0.2 && slucaj() < zvoni) {
        dodaj(i * doba, 'radnja');
        continue;
      }
      const pokret = bilo();
      dodaj(i * doba, pokret);
      // Brzi je uvijek isti pokret još jednom: ruka samo ponovi.
      if (slucaj() < brzih.od + (brzih.do - brzih.od) * dio) dodaj((i + 0.5) * doba, pokret);
    }
  }

  get gotovo(): boolean {
    return this.vrijeme >= this.brojke.trajanje;
  }

  get posto(): number {
    return (100 * this.pogodaka) / this.znakovi.length;
  }

  /** Postotak među znakovima koji su već prošli, za prikaz tijekom ceremonije. */
  get postoDosad(): number {
    const proslo = this.znakovi.filter(({ stanje }) => stanje !== 'ceka').length;
    return proslo ? Math.round((100 * this.pogodaka) / proslo) : 100;
  }

  /** Lagano poravna pokrete s glazbom; razlika se gleda unutar jedne dobe, pa pauza ne smeta. */
  uskladi(uMelodiji: number, dt: number): void {
    const doba = 60 / this.brojke.tempo;
    const razlika = ((((uMelodiji - this.vrijeme + doba / 2) % doba) + doba) % doba) - doba / 2;
    this.vrijeme += Math.min(dt * 0.25, Math.max(-dt * 0.25, razlika));
  }

  /** @returns Znakovi koji su upravo prošli crtu, a nitko ih nije pratio. */
  osvjezi(dt: number): Znak[] {
    this.vrijeme += dt;
    const propusteni = this.znakovi.filter(({ stanje, kada }) => stanje === 'ceka' && this.vrijeme > kada + this.brojke.prozor);
    for (const znak of propusteni) this.promasi(znak);
    return propusteni;
  }

  /** Pritisak vrijedi za najbliži znak na crti; kad na crti nema ničega, ništa se ne dogodi. */
  pritisni(pokret: Pokret): { znak: Znak; tocno: boolean } | undefined {
    const znak = this.znakovi
      .filter(({ stanje, kada }) => stanje === 'ceka' && Math.abs(kada - this.vrijeme) <= this.brojke.prozor)
      .sort((a, b) => Number(b.pokret === pokret) - Number(a.pokret === pokret) || Math.abs(a.kada - this.vrijeme) - Math.abs(b.kada - this.vrijeme))[0];
    if (!znak) return undefined;
    const tocno = znak.pokret === pokret;
    if (tocno) {
      znak.stanje = 'pogoden';
      this.pogodaka++;
      this.niz++;
    } else this.promasi(znak);
    return { znak, tocno };
  }

  private promasi(znak: Znak): void {
    znak.stanje = 'promasen';
    this.niz = 0;
  }
}

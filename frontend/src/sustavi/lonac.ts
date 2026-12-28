interface Raspon {
  od: number;
  do: number;
}

export interface BrojkeLonca {
  /** Koliko brzo klizi žlica i koliko daleko od njezine sredine još hvata. */
  brzina: number;
  polje: number;
  /** Koliko sekundi treba da nešto padne do žlice, i koliko na kraju. */
  pada: Raspon;
  /** Razmak između dvije okruglice, u sekundama. */
  razmak: Raspon;
  /** Koliko od deset razmaka dobije i papričicu. */
  papricica: number;
  /** Koliko sekundi para od papričice zaklanja pogled. */
  zamuti: number;
  okruglica: { ukupno: number; odlicno: number; prolaz: number };
}

export interface Padalica {
  vrsta: 'okruglica' | 'papricica';
  x: number;
  /** Kad je u visini žlice. */
  stize: number;
  pada: number;
  gotova: boolean;
}

export const RUBOVI = { od: 34, do: 286 };
/** Dio brzine žlice s kojim se računa pri slaganju; ostatak je za razmišljanje. */
const ZA_RAZMISLJANJE = 0.62;
/** Papričica nikad ne padne ovako blizu okruglice prije ili poslije nje. */
const ODMAK = 33;

export type DogadajLonca = { sto: 'okruglica' | 'papricica' | 'promaseno'; x: number };

/** Pravila mini igre "Ljuti lonac", bez crtanja, da ih može odigrati i automatski igrač. */
export class Lonac {
  readonly padalice: Padalica[] = [];
  vrijeme = 0;
  x = 160;
  ulovljeno = 0;
  ljutih = 0;
  /** Koliko još sekundi traje para. */
  para = 0;

  constructor(
    private readonly brojke: BrojkeLonca,
    slucaj: () => number = Math.random,
  ) {
    const { okruglica, razmak, pada, brzina, papricica } = brojke;
    let t = 2.2;
    let x = 160;
    for (let i = 0; i < okruglica.ukupno; i++) {
      const dio = i / okruglica.ukupno;
      const padanje = pada.od + (pada.do - pada.od) * dio;
      const dt = razmak.od + (razmak.do - razmak.od) * slucaj();
      // Iduća okruglica uvijek je dovoljno blizu da se do nje stigne.
      const doseg = dt * brzina * ZA_RAZMISLJANJE;
      const [lijevo, desno] = [Math.max(RUBOVI.od, x - doseg), Math.min(RUBOVI.do, x + doseg)];
      const prije = x;
      x = lijevo + (desno - lijevo) * slucaj();
      t += dt;
      this.padalice.push({ vrsta: 'okruglica', x, stize: t, pada: padanje, gotova: false });
      if (i < 2 || slucaj() * 10 >= papricica) continue;
      const kad = t - dt / 2;
      const daleko = (ljuta: number) => Math.min(Math.abs(ljuta - x), Math.abs(ljuta - prije));
      const izbor = Array.from({ length: 13 }, (_, k) => RUBOVI.od + k * 21).filter((m) => daleko(m) > ODMAK);
      // Najradije blizu puta kojim žlica ide.
      izbor.sort((m, n) => Math.abs(m - (x + prije) / 2) - Math.abs(n - (x + prije) / 2));
      if (izbor.length) this.padalice.push({ vrsta: 'papricica', x: izbor[Math.floor(slucaj() * Math.min(3, izbor.length))]!, stize: kad, pada: padanje, gotova: false });
    }
    this.padalice.sort((a, b) => a.stize - b.stize);
  }

  get trajanje(): number {
    return this.padalice.at(-1)!.stize + 0.6;
  }

  get gotovo(): boolean {
    return this.vrijeme >= this.trajanje;
  }

  /** Koliko je puta prošla od vrha (0) do žlice (1); prije vrha je negativno. */
  dokle({ stize, pada }: Padalica): number {
    return 1 - (stize - this.vrijeme) / pada;
  }

  osvjezi(dt: number, smjer: number): DogadajLonca[] {
    if (this.gotovo) return [];
    this.vrijeme += dt;
    this.para = Math.max(0, this.para - dt);
    this.x = Math.max(RUBOVI.od - 8, Math.min(RUBOVI.do + 8, this.x + smjer * this.brojke.brzina * dt));
    const dogadaji: DogadajLonca[] = [];
    for (const p of this.padalice) {
      if (p.gotova || p.stize > this.vrijeme) continue;
      p.gotova = true;
      const uhvacena = Math.abs(p.x - this.x) <= this.brojke.polje;
      if (p.vrsta === 'okruglica') {
        if (uhvacena) this.ulovljeno++;
        dogadaji.push({ sto: uhvacena ? 'okruglica' : 'promaseno', x: p.x });
      } else if (uhvacena) {
        this.ljutih++;
        this.para = this.brojke.zamuti;
        dogadaji.push({ sto: 'papricica', x: p.x });
      }
    }
    return dogadaji;
  }
}

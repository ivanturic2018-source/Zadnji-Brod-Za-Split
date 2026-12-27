interface Raspon {
  od: number;
  do: number;
}

export interface BrojkePristajanja {
  trajanje: number;
  /** Koliko naglo trajekt ubrzava i koliko ga koči voda. */
  ubrzava: number;
  otpor: number;
  /** Pristani redom: širina mjesta, jačina vjetra i brodovi koji presijecaju put. */
  pristani: { mjesto: number; vjetar: number; dzunki: number }[];
  dzunka: Raspon;
  /** Najveća brzina s kojom se smije dotaknuti gat. */
  mekano: number;
  /** Koliko se sekundi stoji na pristanu dok putnici izađu. */
  iskrcaj: number;
  udaraca: { odlicno: number; prolaz: number };
}

export interface Dzunka {
  x: number;
  y: number;
  vx: number;
  /** Nakon sudara neko vrijeme ne smeta. */
  mirna: number;
}

export type DogadajPristajanja = 'udarac' | 'tvrdo' | 'pristao' | 'krece' | undefined;

/** Donji rub gata, dubina reda privezanih brodova i rubovi luke, u pikselima ekrana. */
export const GAT = 40;
export const DUBINA_REDA = 50;
export const LUKA = { lijevo: 6, desno: 314, dno: 178 };
/** Pola širine i pola duljine trajekta i džunke. */
export const POLA = { x: 11, y: 17 };
export const POLA_DZUNKE = { x: 16, y: 6 };
const POCETAK_Y = LUKA.dno - POLA.y - 2;
const PLOVNI_PUTEVI = [106, 126] as const;
/** Privezan je onaj tko je ovoliko blizu gata. */
const DO_GATA = 3;
const ODBIJANJE = 0.55;
const NATRAG = 125;

/** Pravila mini igre "Trajekt", bez crtanja, da ih može odigrati i automatski igrač. */
export class Pristajanje {
  redni = 0;
  /** Sredina slobodnog mjesta uz gat. */
  mjestoX = 160;
  x = 160;
  y = POCETAK_Y;
  vx = 0;
  vy = 0;
  vrijeme = 0;
  udaraca = 0;
  /** Dok traje iskrcaj, trajekt miruje. */
  stoji = 0;
  /** Nakon iskrcaja trajekt se sam odveze natrag na otvoreno, pa tek onda kreće prema idućem mjestu. */
  odlazi = false;
  dzunke: Dzunka[] = [];
  private nemiran = 0;
  private readonly faza: number;

  constructor(
    private readonly brojke: BrojkePristajanja,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.faza = slucaj() * 6;
    this.pripremi();
  }

  get pristan(): BrojkePristajanja['pristani'][number] {
    return this.brojke.pristani[Math.min(this.redni, this.brojke.pristani.length - 1)]!;
  }

  get stigao(): boolean {
    return this.redni >= this.brojke.pristani.length;
  }

  get gotovo(): boolean {
    return this.stigao || this.vrijeme >= this.brojke.trajanje;
  }

  /** Vjetar polako mijenja smjer, da se nikad ne može sasvim zanemariti. */
  get vjetar(): number {
    return this.pristan.vjetar * Math.sin(this.vrijeme * 0.9 + this.faza);
  }

  private pripremi(): void {
    const prije = this.mjestoX;
    // Iduće mjesto je uvijek na drugom dijelu gata, da se ne može samo gurnuti naprijed.
    do this.mjestoX = 62 + this.slucaj() * 196;
    while (Math.abs(this.mjestoX - prije) < 55);
    const { dzunki } = this.pristan;
    const { od, do: kraj } = this.brojke.dzunka;
    // Džunke na istom plovnom putu voze jednako brzo, da jedna drugu ne sustignu.
    const brzine = PLOVNI_PUTEVI.map((_, i) => (i % 2 ? -1 : 1) * (od + (kraj - od) * this.slucaj()));
    const pocetak = PLOVNI_PUTEVI.map(() => this.slucaj() * 360);
    this.dzunke = Array.from({ length: dzunki }, (_, i) => ({
      x: ((pocetak[i % PLOVNI_PUTEVI.length]! + Math.floor(i / PLOVNI_PUTEVI.length) * 170) % 360) - 20,
      y: PLOVNI_PUTEVI[i % PLOVNI_PUTEVI.length]!,
      vx: brzine[i % PLOVNI_PUTEVI.length]!,
      mirna: 0,
    }));
  }

  osvjezi(dt: number, smjerX: number, smjerY: number): DogadajPristajanja {
    if (this.gotovo) return undefined;
    this.vrijeme += dt;
    this.nemiran = Math.max(0, this.nemiran - dt);
    for (const d of this.dzunke) {
      d.mirna = Math.max(0, d.mirna - dt);
      d.x += d.vx * dt;
      // Tko izađe na jednoj strani luke, vrati se na drugoj.
      if (d.x > 340) d.x = -20;
      if (d.x < -20) d.x = 340;
    }
    if (this.stoji) {
      this.stoji = Math.max(0, this.stoji - dt);
      if (this.stoji) return undefined;
      // Na zadnjem pristanu nema natrag: ondje čeka brod.
      if (this.redni === this.brojke.pristani.length - 1) this.redni++;
      else this.odlazi = true;
      return undefined;
    }
    if (this.odlazi) {
      this.y = Math.min(POCETAK_Y, this.y + NATRAG * dt);
      if (this.y < POCETAK_Y) return undefined;
      this.odlazi = false;
      this.redni++;
      this.pripremi();
      return 'krece';
    }

    const { ubrzava, otpor } = this.brojke;
    this.vx = (this.vx + (smjerX * ubrzava + this.vjetar) * dt) * Math.exp(-otpor * dt);
    this.vy = (this.vy + smjerY * ubrzava * dt) * Math.exp(-otpor * dt);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    return this.rubovi() ?? this.brodovi() ?? this.sudar();
  }

  private udari(kako: 'udarac' | 'tvrdo' = 'udarac'): DogadajPristajanja {
    // Dok se trajekt još odbija, isti udarac ne broji se dvaput.
    if (this.nemiran) return undefined;
    this.nemiran = 0.6;
    this.udaraca++;
    return kako;
  }

  private rubovi(): DogadajPristajanja {
    const { lijevo, desno, dno } = LUKA;
    if (this.x < lijevo + POLA.x || this.x > desno - POLA.x) {
      this.x = Math.min(desno - POLA.x, Math.max(lijevo + POLA.x, this.x));
      this.vx *= -ODBIJANJE;
    }
    if (this.y > dno - POLA.y) {
      this.y = dno - POLA.y;
      this.vy = Math.min(0, this.vy * -ODBIJANJE);
    }
    if (this.y - POLA.y > GAT + DO_GATA) return undefined;
    if (Math.abs(this.vy) <= this.brojke.mekano) {
      this.y = GAT + POLA.y + 1;
      this.vx = this.vy = 0;
      this.stoji = this.brojke.iskrcaj;
      return 'pristao';
    }
    this.y = GAT + POLA.y + DO_GATA + 1;
    this.vy = 46;
    return this.udari('tvrdo');
  }

  /** Privezani brodovi zauzimaju cijeli red uz gat, osim jednog mjesta. */
  private brodovi(): DogadajPristajanja {
    const dubina = GAT + DUBINA_REDA - (this.y - POLA.y);
    if (dubina <= 0) return undefined;
    const slobodno = this.pristan.mjesto / 2 - POLA.x;
    const odmak = this.x - this.mjestoX;
    const upao = Math.abs(odmak) - slobodno;
    if (upao <= 0) return undefined;
    // Odbije se na onu stranu na kojoj je manje zašao.
    if (dubina < upao) {
      this.y += dubina;
      this.vy = Math.max(24, Math.abs(this.vy) * ODBIJANJE);
    } else {
      this.x = this.mjestoX + Math.sign(odmak) * slobodno;
      const brzo = Math.abs(this.vx) > 20;
      this.vx *= -ODBIJANJE;
      // Lagano češanje o bokobran nije udarac.
      if (!brzo) return undefined;
    }
    return this.udari();
  }

  private sudar(): DogadajPristajanja {
    for (const d of this.dzunke) {
      if (d.mirna || Math.abs(d.x - this.x) > POLA.x + POLA_DZUNKE.x || Math.abs(d.y - this.y) > POLA.y + POLA_DZUNKE.y) continue;
      d.mirna = 1.6;
      this.vy = this.y > d.y ? 60 : -40;
      this.vx += Math.sign(d.vx) * 40;
      return this.udari();
    }
    return undefined;
  }
}

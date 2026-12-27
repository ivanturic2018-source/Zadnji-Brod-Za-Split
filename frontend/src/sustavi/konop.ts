/** Četiri strane bitve, redom u smjeru kazaljke na satu, počevši odozgo. */
export const STRANE = ['gore', 'desno', 'dolje', 'lijevo'] as const;
export type Strana = (typeof STRANE)[number];

export interface BrojkeKonopa {
  /** Nakon koliko sekundi mirovanja konop popusti za jednu stranu. */
  popusta: number;
}

/** Namotavanje konopa oko bitve: svaki pritisak mora biti iduća strana u krugu. Za posao u Hong Kongu. */
export class Konop {
  /** Koliko je četvrtina kruga namotano. */
  cetvrtina = 0;
  /** Prva strana koju igrač pritisne određuje odakle se kreće. */
  private pocetak = -1;
  private miruje = 0;

  constructor(private readonly brojke: BrojkeKonopa) {}

  get namotaja(): number {
    return Math.floor(this.cetvrtina / 4);
  }

  /** Koja je strana iduća na redu; dok se ne krene, vrijedi bilo koja. */
  get iduca(): Strana | undefined {
    return this.pocetak < 0 ? undefined : STRANE[(this.pocetak + this.cetvrtina) % 4]!;
  }

  /** Vraća je li strana bila prava. */
  povuci(strana: Strana): boolean {
    if (this.pocetak < 0) this.pocetak = STRANE.indexOf(strana);
    if (this.iduca !== strana) return false;
    this.cetvrtina++;
    this.miruje = 0;
    return true;
  }

  /** Brod ne miruje: tko predugo stoji, konop mu klizne natrag. Vraća je li upravo kliznuo. */
  osvjezi(dt: number): boolean {
    if (!this.cetvrtina) return false;
    this.miruje += dt;
    if (this.miruje < this.brojke.popusta) return false;
    this.miruje = 0;
    this.cetvrtina--;
    return true;
  }
}

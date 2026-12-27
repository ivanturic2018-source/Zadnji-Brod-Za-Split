/** Zid je složen od uskih stupaca; svaka stuba je jedan stupac. */
export const STUPAC = 8;
const STUBA = 6;
/** Hrpica opeka preko koje se skače: visina i koliko stupaca zauzme. */
const HRPICA = 11;

export interface BrojkeStuba {
  trajanje: number;
  /** Trk po ravnom, u pikselima u sekundi, i udjeli te brzine uzbrdo i nizbrdo. */
  brzina: number;
  uzbrdo: number;
  nizbrdo: number;
  /** Koliko stuba ima jedan uspon, u stupcima, i koliko su široke rupe. */
  stuba: { od: number; do: number };
  rupa: { od: number; do: number };
  /** Koliko kojih dionica dolazi, slučajnim redom. */
  dionice: { uz: number; niz: number; rupe: number; hrpe: number; uzRupa: number; nizRupa: number };
  pomelo: { brzina: number; svakih: { od: number; do: number } };
  /** Koliko se sekundi gubi nakon pada i nakon sudara s pomelom. */
  pad: number;
  udarac: number;
}

export type VrstaDionice = keyof BrojkeStuba['dionice'];

export interface Pomelo {
  x: number;
  y: number;
  vy: number;
  gotov: boolean;
}

/** Vreća na vrhu stuba iz koje ispada voće dok je Mate na tim stubama. */
export interface Vreca {
  x: number;
  od: number;
  doIduceg: number;
}

export type DogadajStuba = 'skok' | 'pad' | 'pomelo' | 'cilj' | undefined;
export interface NaredbaStuba {
  smjer: number;
  /** Pritisnuto u ovom kadru. */
  skok: boolean;
  /** Drži li se još: tko pusti ranije, skoči niže. */
  drzi: boolean;
}

const SKOK = 215;
const KRACI = 62;
const TEZA = 560;
/** Na koliku se stepenicu stane bez skoka i koliko se oprosti onome tko rub zakači vrhom noge. */
const KORAK = 7;
const OPROST = 6;
/** Još ovoliko se smije skočiti nakon ruba, odnosno prije doskoka. */
const NAKON_RUBA = 0.09;
const UNAPRIJED = 0.11;
/** Koliko duboko se propadne prije nego što ga izvuku. */
const DUBINA_PADA = 58;
const ZALET = 0.45;
/** Dodir s pomelom; malo je manji od slike, jer uzbrdo ono dolazi s više stube. */
const DODIR = 7;
const VISINA_POMELA = 8;

/** Pravila mini igre "Stube", bez crtanja, da ih može odigrati i automatski igrač. */
export class Stube {
  /** Visina gazišta po stupcima; `null` je rupa. */
  readonly stupci: (number | null)[] = [];
  /** Stupci na kojima leži hrpica opeka. */
  readonly hrpice: number[] = [];
  readonly vrece: Vreca[] = [];
  readonly pomela: Pomelo[] = [];
  vrijeme = 0;
  x = 40;
  y = 0;
  private vy = 0;
  private zalet = 0;
  /** Udio brzine s kojim se odskočilo; vrijedi dok je Mate u zraku. */
  private odskok = 1;
  private odRuba = 0;
  private zeliSkok = 0;
  /** Koliko još posrće ili čeka da ga izvuku. */
  posrce = 0;
  /** Izvlače ga iz rupe, pa ga na Zidu nema. */
  uRupi = false;
  padova = 0;
  udaraca = 0;

  constructor(
    private readonly brojke: BrojkeStuba,
    private readonly slucaj: () => number = Math.random,
  ) {
    const { dionice } = brojke;
    const redom = (Object.keys(dionice) as VrstaDionice[]).flatMap((v) => Array.from({ length: dionice[v] }, () => v));
    // Miješa se slučajno, ali prva dionica je uvijek obična rupa: na njoj se nauči skok.
    for (let i = redom.length - 1; i > 0; i--) {
      const j = Math.floor(slucaj() * (i + 1));
      [redom[i], redom[j]] = [redom[j]!, redom[i]!];
    }
    const prva = redom.indexOf('rupe');
    if (prva > 0) redom.unshift(...redom.splice(prva, 1));
    this.ravno(16);
    for (const vrsta of redom) {
      this.dionica(vrsta);
      this.ravno(8);
    }
    this.ravno(6);
    this.y = this.tlo(this.x)!;
  }

  private koliko({ od, do: kraj }: { od: number; do: number }): number {
    return od + Math.floor(this.slucaj() * (kraj - od + 1));
  }

  private get vrh(): number {
    return this.stupci.findLast((v) => v !== null) ?? 0;
  }

  private ravno(stupaca: number): void {
    const { vrh } = this;
    for (let i = 0; i < stupaca; i++) this.stupci.push(vrh);
  }

  private rupa(): void {
    for (let i = this.koliko(this.brojke.rupa); i > 0; i--) this.stupci.push(null);
  }

  private stube(koliko: number, smjer: number): void {
    const { vrh } = this;
    for (let i = 1; i <= koliko; i++) this.stupci.push(vrh + i * STUBA * smjer);
  }

  private dionica(vrsta: VrstaDionice): void {
    const { stuba } = this.brojke;
    const od = this.stupci.length * STUPAC;
    if (vrsta === 'rupe') {
      this.rupa();
      this.ravno(9);
      this.rupa();
    } else if (vrsta === 'hrpe') {
      for (const razmak of [10, 0]) {
        this.hrpice.push(this.stupci.length);
        this.ravno(2 + razmak);
      }
    } else if (vrsta === 'uz' || vrsta === 'niz') this.stube(this.koliko(stuba), vrsta === 'uz' ? 1 : -1);
    else {
      const smjer = vrsta === 'uzRupa' ? 1 : -1;
      const pola = Math.floor(this.koliko(stuba) / 2);
      this.stube(pola, smjer);
      this.ravno(3);
      this.rupa();
      this.ravno(3);
      this.stube(pola, smjer);
    }
    // Voće se kotrlja samo niz pune stube, da skok preko rupe ne bude i skok preko pomela.
    if (vrsta === 'uz') this.vrece.push({ x: (this.stupci.length + 3) * STUPAC, od: od - 30, doIduceg: 0.2 });
  }

  /** Visina na kojoj se stoji, zajedno s hrpicom; bez vrijednosti je rupa. */
  tlo(x: number): number | undefined {
    const i = Math.min(this.stupci.length - 1, Math.max(0, Math.floor(x / STUPAC)));
    const visina = this.stupci[i];
    if (visina === null || visina === undefined) return undefined;
    return visina + (this.hrpice.some((h) => i === h || i === h + 1) ? HRPICA : 0);
  }

  get put(): number {
    return (this.stupci.length - 6) * STUPAC;
  }

  get stigao(): boolean {
    return this.x >= this.put;
  }

  get gotovo(): boolean {
    return this.stigao || this.vrijeme >= this.brojke.trajanje;
  }

  get uZraku(): boolean {
    return this.vy !== 0 || this.y !== this.tlo(this.x);
  }

  osvjezi(dt: number, { smjer, skok, drzi }: NaredbaStuba): DogadajStuba {
    if (this.gotovo) return undefined;
    this.vrijeme += dt;
    this.kotrljaj(dt);
    if (this.uRupi) {
      this.posrce -= dt;
      if (this.posrce <= 0) this.uRupi = false;
      return undefined;
    }
    this.posrce = Math.max(0, this.posrce - dt);
    this.zeliSkok = skok ? UNAPRIJED : Math.max(0, this.zeliSkok - dt);

    this.pomakni(dt, this.posrce ? 0 : smjer);
    const dogadaj = this.padaj(dt, drzi);
    if (this.stigao) return 'cilj';
    if (this.uRupi) return 'pad';
    return this.pogoden() ?? dogadaj;
  }

  private pomakni(dt: number, smjer: number): void {
    this.zalet = smjer ? Math.min(1, this.zalet + dt / ZALET) : 0;
    if (!smjer) return;
    const { brzina, uzbrdo, nizbrdo } = this.brojke;
    const [ispred, iza] = [this.tlo(this.x + smjer * STUPAC), this.tlo(this.x)];
    // U zraku ostaje brzina s kojom se odskočilo: uzbrdo je skok kraći, pa se preko pomela stigne preletjeti.
    if (!this.odRuba && ispred !== undefined && iza !== undefined) this.odskok = ispred > iza ? uzbrdo : ispred < iza ? nizbrdo : 1;
    const korak = brzina * this.odskok * (0.6 + 0.4 * this.zalet) * dt;
    const novi = Math.max(8, this.x + smjer * korak);
    const tlo = this.tlo(novi);
    if (tlo !== undefined && tlo > this.y + (this.odRuba ? OPROST : KORAK)) {
      this.zalet = 0;
      return;
    }
    this.x = novi;
  }

  private padaj(dt: number, drzi: boolean): DogadajStuba {
    const tlo = this.tlo(this.x);
    const naTlu = this.vy <= 0 && tlo !== undefined && this.y <= tlo + (this.odRuba ? 0 : KORAK);
    if (naTlu) [this.y, this.vy, this.odRuba] = [tlo, 0, 0];
    else this.odRuba += dt;

    if (this.zeliSkok && !this.posrce && this.vy <= 0 && this.odRuba < NAKON_RUBA) {
      this.vy = SKOK;
      this.zeliSkok = 0;
      this.odRuba = NAKON_RUBA;
      this.y += this.vy * dt;
      return 'skok';
    }
    if (naTlu) return undefined;
    if (!drzi && this.vy > KRACI) this.vy = KRACI;
    this.vy -= TEZA * dt;
    this.y += this.vy * dt;
    const pod = this.tlo(this.x);
    if (pod !== undefined && this.vy <= 0 && this.y <= pod) [this.y, this.vy, this.odRuba] = [pod, 0, 0];
    else if (pod === undefined && this.y < this.rub() - DUBINA_PADA) this.propadni();
    return undefined;
  }

  /** Visina zadnjeg čvrstog gazišta lijevo od Mate. */
  private rub(): number {
    return this.stupci[this.prijeRupe()]!;
  }

  private prijeRupe(): number {
    let i = Math.min(this.stupci.length - 1, Math.floor(this.x / STUPAC));
    while (i > 0 && this.stupci[i] === null) i--;
    return i;
  }

  private propadni(): void {
    this.padova++;
    const i = Math.max(1, this.prijeRupe() - 2);
    this.x = i * STUPAC + 4;
    this.y = this.tlo(this.x)!;
    [this.vy, this.zalet, this.odRuba, this.zeliSkok] = [0, 0, 0, 0];
    this.posrce = this.brojke.pad;
    this.uRupi = true;
  }

  private kotrljaj(dt: number): void {
    const { brzina, svakih } = this.brojke.pomelo;
    for (const vreca of this.vrece) {
      // Kad je Mate već pri vrhu, novo voće ne pada: ne bi ga se stiglo vidjeti.
      if (this.x < vreca.od || this.x > vreca.x - 78) continue;
      vreca.doIduceg -= dt;
      if (vreca.doIduceg > 0) continue;
      vreca.doIduceg = svakih.od + (svakih.do - svakih.od) * this.slucaj();
      this.pomela.push({ x: vreca.x - 10, y: this.tlo(vreca.x - 10)! + 6, vy: 0, gotov: false });
    }
    for (const p of this.pomela) {
      if (p.gotov) continue;
      p.x -= brzina * dt;
      p.vy -= TEZA * dt;
      p.y += p.vy * dt;
      const tlo = this.tlo(p.x);
      if (tlo !== undefined && p.y <= tlo && p.y > tlo - 20) [p.y, p.vy] = [tlo, 60];
      if (p.x < 20 || p.x < this.x - 170 || (tlo === undefined && p.y < this.rub() - 200)) p.gotov = true;
    }
  }

  private pogoden(): DogadajStuba {
    for (const p of this.pomela) {
      if (p.gotov || Math.abs(p.x - this.x) > DODIR || p.y + VISINA_POMELA < this.y || p.y > this.y + 20) continue;
      p.gotov = true;
      if (this.posrce) continue;
      this.udaraca++;
      this.posrce = this.brojke.udarac;
      return 'pomelo';
    }
    return undefined;
  }
}

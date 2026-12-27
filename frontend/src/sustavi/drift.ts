/** Staza kroz garažu odozgo: dugi pravci s krivinama, spojeni polukružnim zavojima, kat ispod kata. */
export const SVIJET = { sirina: 800, visina: 580 };
/** Pola širine ceste i pola širine autića. */
export const POLA_CESTE = 29;
const POLA_AUTA = 7;
const RUB = POLA_CESTE - POLA_AUTA;
/** Razmak između dvije točke osi. */
const KORAK = 4;

export interface TockaStaze {
  x: number;
  y: number;
  /** Smjer vožnje, u radijanima; 0 je udesno, a raste u smjeru kazaljke na satu. */
  kut: number;
  /** Koliko cesta skreće, u radijanima po pikselu; pozitivno je udesno. */
  zavoj: number;
}

/** Ravno [duljina] ili zavoj [polumjer, stupnjevi]; pozitivni stupnjevi skreću udesno. */
type Dionica = [duljina: number] | [polumjer: number, stupnjeva: number];
const DESNA_OKUKA: Dionica = [52, 180];
const LIJEVA_OKUKA: Dionica = [52, -180];
/** Izbočina na pravcu: u stranu pa natrag na istu visinu. */
const izbocina = (p: number, s: number): Dionica[] => [[p, -s], [p, 2 * s], [p, -s]];

const DIONICE: Dionica[] = [
  [330], ...izbocina(95, 32), [70], DESNA_OKUKA,
  [60], ...izbocina(80, -38), [150], ...izbocina(80, 32), LIJEVA_OKUKA,
  [130], ...izbocina(76, 40), [170], DESNA_OKUKA,
  [90], ...izbocina(72, 40), [40], ...izbocina(80, -36), LIJEVA_OKUKA,
  [420],
];

function slozi(): TockaStaze[] {
  const tocke: TockaStaze[] = [];
  let x = 100;
  let y = 84;
  let kut = 0;
  for (const [a, stupnjeva] of DIONICE) {
    const duljina = stupnjeva === undefined ? a : (Math.abs(stupnjeva) * Math.PI * a) / 180;
    const zavoj = stupnjeva === undefined ? 0 : Math.sign(stupnjeva) / a;
    const koraka = Math.max(1, Math.round(duljina / KORAK));
    for (let i = 0; i < koraka; i++) {
      tocke.push({ x, y, kut, zavoj });
      const d = duljina / koraka;
      x += Math.cos(kut + (zavoj * d) / 2) * d;
      y += Math.sin(kut + (zavoj * d) / 2) * d;
      kut += zavoj * d;
    }
  }
  return tocke;
}

export const STAZA: readonly TockaStaze[] = slozi();
/** Autić kreće malo iza prve crte, a cilj je malo prije zida. */
export const START = 14;
export const CILJ = STAZA.length - 12;

export interface BrojkeDrifta {
  trajanje: number;
  /** Najveća brzina, u pikselima u sekundi. */
  brzina: number;
  gas: number;
  /** Radijana u sekundi: s ručnom kočnicom autić se okreće brže. */
  volan: number;
  volanRucna: number;
  /** Koliko se autić sam ispravi niz cestu kad nitko ne dira volan. */
  pomoc: number;
  /** Koliko brzo gume zaustave klizanje u stranu. */
  prijanjanje: number;
  prijanjanjeRucna: number;
  /** Bodova u sekundi za najljepše moguće klizanje. */
  bodovanje: number;
}

export interface Upravljanje {
  /** -1 lijevo, 1 desno. */
  smjer: number;
  rucna: boolean;
}

export type DogadajDrifta = 'udarac' | 'upisano' | 'cilj' | undefined;

/** Od ovog kuta klizanje se boduje, a dalje od drugog više ne raste. */
export const KLIZI = 0.24;
const NAJVISE_KLIZI = 0.85;
/** Koliko dugo smije prestati klizati a da niz ne završi, npr. dok prebacuje iz lijevog zavoja u desni. */
const PREDAH = 0.35;
/** Nakon udarca: koliko dugo novi ne broji. */
const MIR = 0.7;
/** Niz se nakon svakih ovoliko sekundi klizanja više cijeni. */
const NIZ = 1.2;
const NAJVISE_PUTA = 3;
/** Najveća brzina s ručnom, u zavoju i na pravcu. Na pravcu samo koči, pa se ne isplati držati je stalno. */
const RUCNA = { zavoj: 0.9, pravac: 0.45 };
/** Ručna se smije povući i malo prije zavoja, i pustiti malo poslije; u točkama staze. */
const OKO_ZAVOJA = 7;

/** Tko se okrene više od ovoga, mora se vratiti sam. */
const NAJVISE_POMOCI = 1.2;

const kutIzmedu = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/** Pravila mini igre "Drift", bez crtanja, da ih može odigrati i automatski igrač. */
export class Drift {
  x: number;
  y: number;
  kut: number;
  private vx = 0;
  private vy = 0;
  vrijeme = 0;
  /** Bodovi koji su već upisani; niz se upiše tek kad završi bez udarca. */
  upisano = 0;
  niz = 0;
  /** Koliko traje sadašnji niz. */
  private nizTraje = 0;
  private bezKlizanja = 0;
  private mir = 0;
  /** Struže uz ogradu; to nije klizanje. */
  private uzOgradu = false;
  udaraca = 0;
  /** Redni broj najbliže točke staze i najdalje dokle je autić došao. */
  tocka = START;
  private najdalje = START;

  constructor(private readonly brojke: BrojkeDrifta) {
    ({ x: this.x, y: this.y, kut: this.kut } = STAZA[START]!);
  }

  get uCilju(): boolean {
    return this.tocka >= CILJ;
  }

  get gotovo(): boolean {
    return this.uCilju || this.vrijeme >= this.brojke.trajanje;
  }

  get brzina(): number {
    return Math.hypot(this.vx, this.vy);
  }

  /** Kut između onoga kamo autić gleda i onoga kamo ide. */
  get klizanje(): number {
    return this.brzina < 25 ? 0 : kutIzmedu(this.kut, Math.atan2(this.vy, this.vx));
  }

  get klizi(): boolean {
    return Math.abs(this.klizanje) > KLIZI && this.brzina > 45;
  }

  /** Što dulji niz, to više vrijedi. */
  get puta(): number {
    return Math.min(NAJVISE_PUTA, 1 + Math.floor(this.nizTraje / NIZ));
  }

  get bodova(): number {
    return Math.round(this.upisano + this.niz);
  }

  /** Gleda li autić natrag uz stazu. */
  get krivo(): boolean {
    return Math.abs(kutIzmedu(this.kut, STAZA[this.tocka]!.kut)) > 1.9;
  }

  osvjezi(dt: number, { smjer, rucna }: Upravljanje): DogadajDrifta {
    if (this.gotovo) return undefined;
    const { brzina: najveca, gas, volan, volanRucna, pomoc, prijanjanje, prijanjanjeRucna } = this.brojke;
    this.vrijeme += dt;
    this.mir = Math.max(0, this.mir - dt);

    // Na mjestu se kotači malo okreću, da se od zida uvijek može maknuti.
    const okretnost = 0.45 + 0.55 * Math.min(1, this.brzina / 60);
    this.kut += smjer * (rucna ? volanRucna : volan) * okretnost * dt;
    const odCeste = kutIzmedu(STAZA[this.tocka]!.kut, this.kut);
    if (!smjer && !rucna && Math.abs(odCeste) < NAJVISE_POMOCI) this.kut += odCeste * Math.min(1, pomoc * dt);

    const [cos, sin] = [Math.cos(this.kut), Math.sin(this.kut)];
    let naprijed = this.vx * cos + this.vy * sin;
    let ustranu = -this.vx * sin + this.vy * cos;
    const prije = Math.abs(ustranu);
    ustranu *= Math.exp(-(rucna ? prijanjanjeRucna : prijanjanje) * dt);
    // Dio klizanja guma vrati u vožnju naprijed, inače bi svaki zavoj autić gotovo zaustavio.
    naprijed += (prije - Math.abs(ustranu)) * 0.55;
    const vrh = najveca * (rucna ? RUCNA[this.uZavoju ? 'zavoj' : 'pravac'] : 1);
    naprijed += Math.max(-gas * 1.5 * dt, Math.min(gas * dt, vrh - naprijed));
    this.vx = naprijed * cos - ustranu * sin;
    this.vy = naprijed * sin + ustranu * cos;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    this.nadjiTocku();
    const udarac = this.zid();
    if (this.uCilju) {
      this.upisi();
      return 'cilj';
    }
    if (udarac) {
      this.udaraca++;
      this.mir = MIR;
      this.niz = 0;
      this.nizTraje = 0;
      return 'udarac';
    }
    return this.boduj(dt);
  }

  /** Najbliža točka traži se samo u blizini zadnje, da autić ne "preskoči" na susjedni kat. */
  private nadjiTocku(): void {
    let najbliza = Infinity;
    const od = this.tocka;
    for (let i = Math.max(0, od - 12); i <= Math.min(STAZA.length - 1, od + 12); i++) {
      const d = Math.hypot(this.x - STAZA[i]!.x, this.y - STAZA[i]!.y);
      if (d < najbliza) [najbliza, this.tocka] = [d, i];
    }
  }

  /** Ograda: autić ostane na cesti i klizi uz nju, a jači udarac ga uspori. */
  private zid(): boolean {
    const { x, y, kut } = STAZA[this.tocka]!;
    const [nx, ny] = [-Math.sin(kut), Math.cos(kut)];
    const odmak = (this.x - x) * nx + (this.y - y) * ny;
    this.uzOgradu = Math.abs(odmak) > RUB;
    if (!this.uzOgradu) return false;
    const strana = Math.sign(odmak);
    this.x -= nx * (odmak - strana * RUB);
    this.y -= ny * (odmak - strana * RUB);
    const uZid = (this.vx * nx + this.vy * ny) * strana;
    if (uZid <= 0) return false;
    this.vx -= nx * uZid * strana * 1.25;
    this.vy -= ny * uZid * strana * 1.25;
    if (uZid < 22 || this.mir) return false;
    this.vx *= 0.55;
    this.vy *= 0.55;
    return true;
  }

  private get uZavoju(): boolean {
    return STAZA.slice(Math.max(0, this.tocka - OKO_ZAVOJA), this.tocka + OKO_ZAVOJA + 1).some(({ zavoj }) => zavoj);
  }

  private boduj(dt: number): DogadajDrifta {
    // Vrtnja u krug ne donosi ništa: boduje se samo ono što vodi naprijed.
    const naprijed = this.tocka >= this.najdalje - 3;
    this.najdalje = Math.max(this.najdalje, this.tocka);
    if (this.klizi && naprijed && !this.uzOgradu) {
      const ljepota = Math.min(1, Math.abs(this.klizanje) / NAJVISE_KLIZI);
      this.niz += this.brojke.bodovanje * ljepota * Math.min(1, this.brzina / this.brojke.brzina) * this.puta * dt;
      this.nizTraje += dt;
      this.bezKlizanja = 0;
      return undefined;
    }
    this.bezKlizanja += dt;
    if (!this.niz || this.bezKlizanja < PREDAH) return undefined;
    this.upisi();
    return 'upisano';
  }

  private upisi(): void {
    this.upisano += this.niz;
    this.niz = 0;
    this.nizTraje = 0;
  }
}

/** Kamo prvo skreće cesta ispred autića i koliko je još do tamo, za Jozinu strelicu. */
export function iduciZavoj(tocka: number, unaprijed = 45): { smjer: -1 | 1; ostro: boolean; za: number } | undefined {
  for (let i = tocka; i < Math.min(STAZA.length, tocka + unaprijed); i++) {
    const { zavoj } = STAZA[i]!;
    if (zavoj) return { smjer: Math.sign(zavoj) as -1 | 1, ostro: Math.abs(zavoj) > 1 / 60, za: (i - tocka) * KORAK };
  }
  return undefined;
}

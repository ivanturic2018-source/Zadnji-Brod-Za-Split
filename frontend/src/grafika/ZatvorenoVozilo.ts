import Phaser from 'phaser';
import type { ImeLika } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { dodajHrkanje } from './hrkanje';
import { uskladiKulen } from './likovi';
import { SVJETLO } from './palete';
import type { Vozilo } from './Vozilo';

/** Kadar u kojem Mate drži oči zatvorene. */
const KADAR_ZMIRI = 1;

interface Raspored {
  /** Slika s prozirnim prozorima; likovi stoje iza nje. */
  slika: string;
  vozac: ImeLika;
  /** Vodoravna mjesta, u pikselima od donjeg lijevog kuta. */
  vozacX: number;
  mateX: number;
  /** Visina na kojoj su noge putnika, skrivene iza karoserije. */
  putniciY: number;
  /** Kad vozač sjedi na drugoj visini nego putnici, npr. u busu s katom. */
  vozacY?: number;
  /** Vozač ne sjedi nego trči ispred, npr. kad vuče rikšu. */
  vozacTrci?: boolean;
  /** Animacija karoserije, npr. propeler. */
  animacija?: string;
  /** Vidi se unutrašnjost, pa svi stoje ispred slike. */
  iznutra?: boolean;
  /** Noću se preko vozila pali slika "<slika>-svjetla". */
  svjetla?: boolean;
  /** Gospodin koji hrče sjedi uz prozor i spava. */
  hrkac?: number;
  /** Vozač leži i spava. */
  vozacLezi?: boolean;
  /** U zraku ili na moru se njiše umjesto da poskakuje. */
  leti?: boolean;
  /** Suvozač, ako ga ima. */
  uz?: { lik: ImeLika; x: number };
  /** Mate je za volanom, pa ne smije zaspati. */
  mateVozi?: boolean;
  jozo: { x: number; y: number };
  /** Unutrašnjost iza putnika, tamna ako nema svoje boje; y se mjeri od donjeg ruba. */
  unutra?: { x: number; y: number; sirina: number; visina: number; boja?: number };
}

export const RASPOREDI = {
  // Vozača nitko nikad nije vidio; na njegovu je mjestu Haruka, koja i dalje snima.
  metro: { slika: 'metro', vozac: 'haruka', vozacX: 190, mateX: 142, putniciY: -31, uz: { lik: 'hrkac', x: 158 }, jozo: { x: 157, y: -53 }, unutra: { x: 6, y: -72, sirina: 284, visina: 50 } },
  // Trener sjedi natrag, a do prozora mu je kranjska; Jozo gleda van odozgo.
  'brzi-vlak': { slika: 'brzi-vlak', vozac: 'aoki', vozacX: 177, mateX: 116, putniciY: -27, uz: { lik: 'trener', x: 56 }, hrkac: 126, jozo: { x: 128, y: -62 }, unutra: { x: 30, y: -54, sirina: 174, visina: 27, boja: 0xe9dcc0 } },
  zicara: { slika: 'zicara', vozac: 'emi', vozacX: 186, mateX: 142, putniciY: -28, jozo: { x: 128, y: -77 }, unutra: { x: 106, y: -62, sirina: 108, visina: 34, boja: 0xe4eef4 }, leti: true },
  // Goro sjedi sprijeda, a Emi iza Mate pregledava slike.
  bus: { slika: 'bus', vozac: 'goro', vozacX: 222, mateX: 136, putniciY: -31, uz: { lik: 'emi', x: 86 }, jozo: { x: 108, y: -75 }, unutra: { x: 14, y: -66, sirina: 226, visina: 36, boja: 0xe9dcc0 } },
  riksa: { slika: 'riksa', vozac: 'taro', vozacX: 128, vozacY: -1, vozacTrci: true, mateX: 38, putniciY: -23, jozo: { x: 36, y: -72 } },
  'lokalni-vlak': { slika: 'lokalni-vlak', vozac: 'nana', vozacX: 146, mateX: 112, putniciY: -28, hrkac: 30, jozo: { x: 88, y: -66 }, unutra: { x: 10, y: -56, sirina: 264, visina: 30, boja: 0xe9dcc0 } },
  // Robot je zatražio premještaj, pa sad poslužuje i u vlaku.
  'brzi-vlak-kina': { slika: 'brzi-vlak-kina', vozac: 'robot', vozacX: 177, mateX: 116, putniciY: -27, uz: { lik: 'lan', x: 56 }, hrkac: 126, jozo: { x: 128, y: -62 }, unutra: { x: 30, y: -54, sirina: 174, visina: 27, boja: 0xe9dcc0 } },
  'trokolica-vozi': { slika: 'trokolica-vozi', vozac: 'dong', vozacX: 104, vozacY: -21, mateX: 44, putniciY: -23, jozo: { x: 26, y: -61 } },
  // Svatko u svojim sanjkama; Fen je straga i drži kočnicu koja koči samo nju.
  sanjke: { slika: 'sanjke', vozac: 'fen', vozacX: 30, mateX: 124, putniciY: -13, jozo: { x: 151, y: -17 } },
  // Gospodin koji hrče opet je stigao prvi i uzeo donji krevet.
  'spavaci-vlak': { slika: 'spavaci-vlak', vozac: 'hrkac', vozacX: 66, vozacY: -43, vozacLezi: true, mateX: 172, putniciY: -29, uz: { lik: 'su', x: 250 }, jozo: { x: 224, y: -52 }, iznutra: true },
  // Gao broji zavoje, a Tao iza Mate toči čaj preko dva reda sjedala.
  'bus-brda': { slika: 'bus-brda', vozac: 'gao', vozacX: 245, mateX: 138, putniciY: -38, uz: { lik: 'tao', x: 70 }, jozo: { x: 118, y: -81 }, unutra: { x: 5, y: -72, sirina: 256, visina: 36, boja: 0xe9dcc0 } },
  // Stric Bo u vlaku nosi hladnjak, a Jozo na krovu pazi na sušila za rublje.
  'vlak-zgrada': { slika: 'vlak-zgrada', vozac: 'vlakwei', vozacX: 258, mateX: 84, putniciY: -27, uz: { lik: 'stricbo', x: 170 }, hrkac: 30, jozo: { x: 122, y: -69 }, unutra: { x: 8, y: -60, sirina: 278, visina: 32, boja: 0xe9dcc0 } },
  'stakleno-dizalo': { slika: 'stakleno-dizalo', animacija: 'dizalo-silazi', vozac: 'huang', vozacX: 122, mateX: 62, putniciY: -28, jozo: { x: 90, y: -27 }, iznutra: true },
  minibus: { slika: 'minibus', vozac: 'min', vozacX: 172, mateX: 82, putniciY: -34, uz: { lik: 'banana', x: 36 }, jozo: { x: 150, y: -66 }, unutra: { x: 10, y: -59, sirina: 182, visina: 24, boja: 0xe9dcc0 } },
  'vlak-jug': { slika: 'vlak-jug', vozac: 'an', vozacX: 78, mateX: 160, putniciY: -29, uz: { lik: 'luo', x: 207 }, hrkac: 28, jozo: { x: 184, y: -70 }, unutra: { x: 8, y: -61, sirina: 224, visina: 29, boja: 0xe9dcc0 } },
  trajekt: { slika: 'trajekt', vozac: 'ling', vozacX: 196, mateX: 150, putniciY: -56, jozo: { x: 172, y: -69 }, unutra: { x: 131, y: -93, sirina: 84, visina: 38, boja: 0xf2dca8 }, leti: true, svjetla: true },
  // Gospodin koji hrče opet je stigao prije Mate i uzeo donji krevet.
  kabina: { slika: 'kabina', vozac: 'hrkac', vozacX: 62, vozacY: -45, vozacLezi: true, mateX: 196, putniciY: -19, jozo: { x: 244, y: -47 }, iznutra: true, leti: true },
} satisfies Record<string, Raspored>;

/** Vozilo s prozorima: likovi stoje iza karoserije, a Jozo ondje gdje mu kaže raspored. */
export class ZatvorenoVozilo extends Phaser.GameObjects.Container implements Vozilo {
  private readonly tijelo: Phaser.GameObjects.Container;
  private readonly mate: Phaser.GameObjects.Sprite;
  private readonly kulen: Phaser.GameObjects.Image;
  private readonly jozo: Phaser.GameObjects.Sprite;
  private vrijeme = 0;

  constructor(
    scena: Phaser.Scene,
    x: number,
    y: number,
    svjetlo: number,
    private readonly raspored: Raspored,
  ) {
    super(scena, x, y);
    scena.add.existing(this);

    const { slika, vozac, vozacX, mateX, putniciY, vozacY = putniciY, uz, hrkac, jozo, unutra, animacija, vozacTrci, vozacLezi, iznutra, svjetla } = raspored;
    const likovi = [...(uz ? [uz] : []), { lik: vozac, x: vozacX }].map(({ lik, x: likX }) =>
      scena.add.sprite(likX, lik === vozac ? vozacY : putniciY, `lik-${lik}`).setOrigin(0.5, 1).play(`${lik}-${lik === vozac && vozacTrci ? 'trci' : 'stoji'}`),
    );
    if (hrkac !== undefined) likovi.unshift(scena.add.sprite(hrkac, putniciY, 'lik-hrkac').setOrigin(0.5, 1).play('hrkac-stoji'));
    this.mate = scena.add.sprite(mateX, putniciY, 'mate', 0).setOrigin(0.5, 1);
    this.kulen = scena.add.image(0, 0, 'kulen-ruksak');
    this.jozo = scena.add.sprite(jozo.x, jozo.y, 'jozo', 0).setOrigin(0.5, 1);
    const karoserija = scena.add.sprite(0, 0, slika).setOrigin(0, 1);
    if (animacija) karoserija.play(animacija);
    // Položen lik okreće se oko stopala, licem prema gore.
    if (vozacLezi) likovi.at(-1)!.stop().setFrame(1).setAngle(-90);
    this.tijelo = scena.add.container(0, 0, iznutra ? [karoserija, this.kulen, this.mate, ...likovi, this.jozo] : [this.kulen, this.mate, ...likovi, karoserija, this.jozo]);
    // U kabini gori lampa, pa je vani noć, a unutra ne.
    if (!iznutra) this.tijelo.each((dio: Phaser.GameObjects.Image) => dio.setTint(svjetlo));
    if (svjetla && svjetlo === SVJETLO.noc) this.tijelo.add(scena.add.image(0, 0, `${slika}-svjetla`).setOrigin(0, 1));
    if (unutra) this.tijelo.addAt(scena.add.rectangle(unutra.x, unutra.y, unutra.sirina, unutra.visina, unutra.boja ?? 0x3a2b4a).setOrigin(0), 0);
    // Gdje god bio, čuje se i preko karoserije.
    const spavaNa = vozac === 'hrkac' ? { x: vozacX - 14, y: vozacY - 10 } : uz?.lik === 'hrkac' ? { x: uz.x + 5, y: putniciY - 20 } : hrkac === undefined ? undefined : { x: hrkac + 5, y: putniciY - 20 };
    if (spavaNa) this.tijelo.add(dodajHrkanje(scena, spavaNa.x, spavaNa.y));
    this.add(this.tijelo);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
  }

  gdje(tko: ImeLika): number | undefined {
    const { vozac, vozacX, mateX, uz, hrkac } = this.raspored;
    const mjesto = tko === 'mate' ? mateX : tko === vozac ? vozacX : tko === uz?.lik ? uz.x : tko === 'hrkac' ? hrkac : undefined;
    return mjesto === undefined ? undefined : this.x + mjesto - this.scene.cameras.main.scrollX;
  }

  uspavajMatu(): void {
    if (!this.raspored.mateVozi) this.mate.setFrame(KADAR_ZMIRI);
  }

  osvjezi(dt: number): void {
    this.vrijeme += dt;
    this.tijelo.y = this.raspored.leti ? Math.round(Math.sin(this.vrijeme * 1.7) * 2) : this.vrijeme % 0.36 < 0.08 ? -1 : 0;
    if (this.mate.visible) uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
  }
}

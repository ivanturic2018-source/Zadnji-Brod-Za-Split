import Phaser from 'phaser';
import { TRAKE_Y } from '../grafika/sangaj';
import { OSNOVNE } from '../grafika/palete';
import { sviraj } from '../sustavi/zvuk';
import { boja, Posao, type Okruzenje } from './Posao';

/** Slika traka počinje ispod trake sa stanjem. */
const POMAK_Y = 15;
const PECAT_X = 176;
const KUTIJA = { sirina: 30, visina: 24 };
/** Najmanji razmak između dvije kutije na istoj traci. */
const RAZMAK = 52;

interface Kutija {
  traka: number;
  x: number;
  slika: Phaser.GameObjects.Image;
  gotova: boolean;
}

/** Šangaj: kutije putuju, a etiketa mora sletjeti baš kad je kutija pod pečatom. */
export class Etikete extends Posao<'sangaj'> {
  private kutije: Kutija[] = [];
  private pecat!: Phaser.GameObjects.Image;
  private polje!: Phaser.GameObjects.Graphics;
  private traka = 1;
  private doIduce = 0;
  private zadnjaTraka = -1;

  constructor(okruzenje: Okruzenje) {
    super('sangaj', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, POMAK_Y, 'trake-kutije');
    this.polje = this.crtez();
    this.pecat = this.slika(PECAT_X, 0, 'pecat-etiketa').setOrigin(0.5, 1);
    // Nekoliko kutija već putuje kad se počne.
    for (const [traka, x] of [[1, 96], [0, 34], [2, -8]] as const) this.dodaj(traka, x);
    this.prikazi();
  }

  private readonly vrh = (traka: number) => TRAKE_Y[traka]! + POMAK_Y;

  protected odigraj(dt: number): void {
    const pritisci = this.pritisnuti();
    const pritisak = this.kontrole.radnja();
    if (this.traje) {
      for (const p of pritisci) if (p === 'gore' || p === 'dolje') this.traka = Phaser.Math.Clamp(this.traka + (p === 'gore' ? -1 : 1), 0, 2);
      const { dodir } = this;
      const dodirnuta = dodir ? TRAKE_Y.findIndex((_, i) => dodir.y > this.vrh(i) - 32 && dodir.y <= this.vrh(i) + 8) : -1;
      if (dodirnuta >= 0) this.traka = dodirnuta;
      if (pritisak || dodirnuta >= 0) this.zalijepi();
      this.vozi(dt);
    }
    this.prikazi();
  }

  private vozi(dt: number): void {
    const { brzina, razmak } = this.podaci;
    for (const kutija of this.kutije) kutija.x += brzina * dt;
    for (const kutija of this.kutije.filter((k) => k.x > 320)) kutija.slika.destroy();
    this.kutije = this.kutije.filter((k) => k.x <= 320);
    this.doIduce -= dt;
    if (this.doIduce > 0) return;
    this.doIduce = razmak;
    const slobodne = [0, 1, 2].filter((t) => t !== this.zadnjaTraka && !this.kutije.some((k) => k.traka === t && k.x < RAZMAK - KUTIJA.sirina));
    if (slobodne.length) this.dodaj(Phaser.Utils.Array.GetRandom(slobodne), -KUTIJA.sirina);
  }

  private dodaj(traka: number, x: number): void {
    this.zadnjaTraka = traka;
    const slika = this.slika(x, this.vrh(traka), 'kutija-traka', 0).setOrigin(0, 1);
    this.kutije.push({ traka, x, slika, gotova: false });
    this.sloj.bringToTop(this.pecat);
  }

  private zalijepi(): void {
    const { polje, ukupno } = this.podaci;
    const { pecat } = this;
    this.scena.tweens.killTweensOf(pecat);
    pecat.setScale(1);
    this.scena.tweens.add({ targets: pecat, scaleY: 1.5, duration: 60, yoyo: true });
    const kutija = this.kutije.find((k) => k.traka === this.traka && !k.gotova && Math.abs(k.x + KUTIJA.sirina / 2 - PECAT_X) <= polje);
    if (!kutija) {
      this.promasi();
      return;
    }
    kutija.gotova = true;
    kutija.slika.setFrame(1);
    sviraj('zig', 1.4);
    this.pogodi(PECAT_X, this.vrh(this.traka) - 30);
    if (this.broj >= ukupno) this.zavrsi(true);
  }

  private prikazi(): void {
    const { polje } = this.podaci;
    for (const { slika, x } of this.kutije) slika.setX(Math.round(x));
    this.polje.clear();
    TRAKE_Y.forEach((_, i) => {
      const odabrana = i === this.traka;
      this.polje.fillStyle(boja(OSNOVNE.zlatna), odabrana ? 0.34 : 0.14).fillRect(PECAT_X - polje, this.vrh(i) - 28, polje * 2, 28);
      if (odabrana) this.polje.fillStyle(boja(OSNOVNE.zlatna)).fillRect(PECAT_X - polje, this.vrh(i) - 28, 1, 28).fillRect(PECAT_X + polje, this.vrh(i) - 28, 1, 28);
    });
    this.pecat.setY(this.vrh(this.traka) - 25);
  }
}

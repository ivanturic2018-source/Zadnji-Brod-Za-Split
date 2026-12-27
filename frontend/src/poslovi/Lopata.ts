import Phaser from 'phaser';
import { sviraj } from '../sustavi/zvuk';
import { Posao, type Okruzenje } from './Posao';

const MATE = { x: 112, y: 158 };
const LOPATA_X = MATE.x + 24;
const PIKSELA_U_METRU = 10;

/** Planina Fuji: hrpa pred lopatom raste i usporava, pa je treba na vrijeme prebaciti u stranu. */
export class Lopata extends Posao<'fuji'> {
  private pozadina!: Phaser.GameObjects.TileSprite;
  private mate!: Phaser.GameObjects.Sprite;
  private lopata!: Phaser.GameObjects.Image;
  private snijeg!: Phaser.GameObjects.Graphics;
  private x = 0;
  private hrpa = 0;
  /** Dok baca snijeg, ne gura. */
  private baca = 0;

  constructor(okruzenje: Okruzenje) {
    super('fuji', okruzenje);
  }

  protected pripremi(): void {
    this.pozadina = this.scena.add.tileSprite(0, 15, 320, 165, 'dvoriste-snijeg').setOrigin(0).setTint(this.svjetlo);
    this.sloj.add(this.pozadina);
    this.snijeg = this.crtez();
    this.mate = this.dodajMatu(MATE.x, MATE.y);
    this.lopata = this.slika(MATE.x + 3, MATE.y - 21, 'lopata').setTint(this.svjetlo);
    this.nacrtaj();
  }

  protected odigraj(dt: number): void {
    this.baca = Math.max(0, this.baca - dt);
    const { brzina, raste, otpor, najvise, baca, bacaHrpu, ukupno } = this.podaci;
    const prebaci = this.kontrole.radnja();
    const gura = this.traje && !this.baca && this.kontrole.smjer > 0 && this.hrpa < najvise;
    if (this.traje && prebaci && !this.baca && this.hrpa > 0.12) {
      this.baca = baca + this.hrpa * bacaHrpu;
      this.odleti();
      this.hrpa = 0;
      sviraj('korak', 0.7);
    } else if (gura) {
      const korak = (brzina / (1 + this.hrpa * otpor)) * dt;
      this.x += korak;
      this.hrpa = Math.min(najvise, this.hrpa + korak * raste);
      if (this.hrpa === najvise) this.promasi();
    }
    this.broj = Math.floor(this.x / PIKSELA_U_METRU);
    this.mate.play(gura ? 'mate-hoda' : 'mate-stoji', true);
    this.nacrtaj();
    if (this.traje && this.broj >= ukupno) this.zavrsi(true);
  }

  private nacrtaj(): void {
    const x = Math.round(this.x);
    this.pozadina.tilePositionX = x;
    this.lopata.setAngle(this.baca ? -38 : 0);
    const g = this.snijeg.clear();
    // Netaknut snijeg ispred lopate, s neravninama koje se ne miču s puta
    for (let i = LOPATA_X; i < 320; i++) {
      const h = 17 + Math.round(Math.sin((i + x) * 0.11) * 2 + Math.sin((i + x) * 0.043) * 3);
      g.fillStyle(0xdce8f5).fillRect(i, MATE.y + 2 - h, 1, h).fillStyle(0x5f7fae).fillRect(i, MATE.y + 1 - h, 1, 1).fillStyle(0xffffff).fillRect(i, MATE.y + 2 - h, 1, 3).fillStyle(0xa4bbd8).fillRect(i, MATE.y - 1, 1, 3);
      if ((i + x) % 13 === 0) g.fillStyle(0xb4cae4).fillRect(i, MATE.y - 8 + ((i + x) % 3) * 2, 3, 1);
    }
    const visina = Math.round(14 + this.hrpa * 17);
    const sirina = Math.round(7 + this.hrpa * 15);
    for (let i = 0; i < sirina; i++) {
      const h = Math.round(visina * Math.sin(((i + 2) / (sirina + 3)) * Math.PI) ** 0.6);
      g.fillStyle(0x2a1a38).fillRect(LOPATA_X + i, MATE.y + 1 - h, 1, 1).fillStyle(this.hrpa >= this.podaci.najvise ? 0xffd0c8 : 0xffffff).fillRect(LOPATA_X + i, MATE.y + 2 - h, 1, h);
    }
  }

  /** Grude odlete preko ograde. */
  private odleti(): void {
    const koliko = 3 + Math.round(this.hrpa * 7);
    for (let i = 0; i < koliko; i++) {
      const gruda = this.scena.add.rectangle(LOPATA_X + i * 2, MATE.y - 10, 4, 4, 0xffffff).setStrokeStyle(1, 0xa4bbd8);
      this.sloj.add(gruda);
      this.scena.tweens.add({ targets: gruda, x: LOPATA_X - 10 - i * 7, duration: 420 });
      this.scena.tweens.add({ targets: gruda, y: 70 + (i % 3) * 6, duration: 210, ease: 'Quad.easeOut', yoyo: true, onComplete: () => gruda.destroy() });
    }
    this.iskoci(LOPATA_X, MATE.y - 34, `+${koliko}`);
  }
}

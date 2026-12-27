import Phaser from 'phaser';
import { OSNOVNE } from '../grafika/palete';
import { Ravnoteza } from '../sustavi/ravnoteza';
import { sviraj } from '../sustavi/zvuk';
import { boja, Posao, type Okruzenje } from './Posao';

const MATE = { x: 160, y: 168 };
const RAME = MATE.y - 21;
const HOD = 74;
/** Nagib 1 je ovoliko stupnjeva. */
const STUPNJEVA = 52;
const MJERAC = { x: 100, y: 40, sirina: 120, visina: 7 };

/** Chengdu: teret na ramenu stalno nekamo pada, i to uvijek na drugu stranu. */
export class Bambus extends Posao<'chengdu'> {
  private readonly teret: Ravnoteza;
  private staza!: Phaser.GameObjects.TileSprite;
  private mate!: Phaser.GameObjects.Sprite;
  private hrpa!: Phaser.GameObjects.Container;
  private mjerac!: Phaser.GameObjects.Graphics;
  private prijedeno = 0;

  constructor(okruzenje: Okruzenje) {
    super('chengdu', okruzenje);
    this.teret = new Ravnoteza(this.podaci);
    this.broj = this.podaci.ukupno;
  }

  protected pripremi(): void {
    this.staza = this.scena.add.tileSprite(0, 15, 320, 165, 'staza-bambus').setOrigin(0).setTint(this.svjetlo);
    this.sloj.add(this.staza);
    this.mate = this.dodajMatu(MATE.x, MATE.y);
    this.hrpa = this.scena.add.container(MATE.x, RAME);
    for (let i = 0; i < this.podaci.ukupno; i++) {
      // Slaže se u redove po tri, pa hrpa izgleda kao snop, a ne kao ljestve.
      const red = Math.floor(i / 3);
      this.hrpa.add(this.scena.add.image((i % 3) * 5 - 5 + (red % 2) * 3, -red * 4 - (i % 3), 'stap-bambusa', i % 2).setTint(this.svjetlo));
    }
    this.sloj.add(this.hrpa);
    this.mjerac = this.crtez();
    this.prikazi();
  }

  protected odigraj(dt: number): void {
    this.kontrole.radnja();
    if (this.traje) {
      this.prijedeno += HOD * dt;
      if (this.teret.osvjezi(dt, this.vuca(MATE.x, 8)) && this.broj > 0) this.ispadni();
      this.mate.play('mate-hoda', true);
      if (this.broj === 0) this.zavrsi(false);
    }
    this.prikazi();
  }

  private ispadni(): void {
    this.broj--;
    const stap = this.hrpa.list.at(-1) as Phaser.GameObjects.Image;
    const { a, b, c, d, tx, ty } = this.hrpa.getWorldTransformMatrix();
    const [x, y] = [a * stap.x + c * stap.y + tx, b * stap.x + d * stap.y + ty];
    this.hrpa.remove(stap);
    this.sloj.add(stap);
    const strana = Math.sign(this.teret.nagib);
    // Sloj je prikvačen za ekran, a matrica računa s pogledom kamere.
    stap.setPosition(MATE.x + (x - this.hrpa.getWorldTransformMatrix().tx), RAME + (y - this.hrpa.getWorldTransformMatrix().ty)).setAngle(this.hrpa.angle);
    this.promasi();
    sviraj('opeka');
    this.scena.tweens.add({ targets: stap, x: stap.x + strana * 46 - 50, y: MATE.y + 3, angle: strana * 100, duration: 480, ease: 'Quad.easeIn', onComplete: () => stap.destroy() });
  }

  private prikazi(): void {
    const { nagib } = this.teret;
    this.staza.tilePositionX = Math.floor(this.prijedeno);
    const korak = this.traje && Math.floor(this.prijedeno / 9) % 2 ? -1 : 0;
    this.hrpa.setPosition(MATE.x, RAME + korak).setAngle(nagib * STUPNJEVA);
    this.mate.setAngle(-nagib * 7);

    const { x, y, sirina, visina } = MJERAC;
    const { granica } = this.podaci;
    const gdje = (n: number) => Math.round(x + (sirina * (n + 1)) / 2);
    const m = this.mjerac.clear();
    m.fillStyle(boja(OSNOVNE.obrub)).fillRect(x - 2, y - 2, sirina + 4, visina + 4).fillStyle(0xd8432f).fillRect(x, y, sirina, visina);
    m.fillStyle(0x8fd04f).fillRect(gdje(-granica), y, gdje(granica) - gdje(-granica), visina).fillStyle(0xc4ec8a).fillRect(gdje(-0.12), y, gdje(0.12) - gdje(-0.12), visina);
    m.fillStyle(boja(OSNOVNE.obrub)).fillRect(gdje(nagib) - 2, y - 3, 5, visina + 6).fillStyle(0xffffff).fillRect(gdje(nagib) - 1, y - 2, 3, visina + 4);
  }
}

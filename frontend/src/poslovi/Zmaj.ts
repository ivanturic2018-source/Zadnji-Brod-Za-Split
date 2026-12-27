import Phaser from 'phaser';
import { sviraj } from '../sustavi/zvuk';
import { Posao, type Okruzenje } from './Posao';

const MATE = { x: 74, y: 170 };
const NAJVISE_NATEGNUTO = 100;
/** Gdje je zmaj na tlu i koliko se piksela digne po metru. */
const ZMAJ = { x: 214, y: 138 };
const PO_METRU = 1.7;
const MJERAC = { x: 12, y: 40, visina: 92 };

/** Peking: vuci špagu dok je vjetar miran, a pusti čim zapuše. */
export class Zmaj extends Posao<'peking'> {
  private mate!: Phaser.GameObjects.Sprite;
  private zmaj!: Phaser.GameObjects.Sprite;
  private spaga!: Phaser.GameObjects.Graphics;
  private vjetar!: Phaser.GameObjects.Graphics;
  private visina = 4;
  private napetost = 0;
  private doZapuha = 1.8;
  private puse = 0;
  private vrijeme = 0;
  /** Nakon pucanja špage Mate je veže, a zmaj tone. */
  private veze = 0;

  constructor(okruzenje: Okruzenje) {
    super('peking', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 15, 'zmaj-nebo').setTint(this.svjetlo);
    this.vjetar = this.crtez();
    this.spaga = this.crtez();
    this.zmaj = this.scena.add.sprite(ZMAJ.x, ZMAJ.y, 'zmaj-lasta', 0).setTint(this.svjetlo).play('zmaj-lebdi');
    this.sloj.add(this.zmaj);
    this.mate = this.dodajMatu(MATE.x, MATE.y);
    this.prikazi(false);
  }

  protected odigraj(dt: number): void {
    const { activePointer: prst } = this.scena.input;
    const vuce = this.traje && !this.veze && (this.kontrole.drziRadnju || prst.isDown);
    // Pritisak kojim je posao pokrenut ne smije ostati za kasnije.
    this.kontrole.radnja();
    if (this.traje) this.leti(dt, vuce);
    this.prikazi(vuce);
  }

  private leti(dt: number, vuce: boolean): void {
    const { dize, tone, zateze, popusta, zapuh, ukupno } = this.podaci;
    this.vrijeme += dt;
    this.veze = Math.max(0, this.veze - dt);
    if (this.puse > 0) this.puse = Math.max(0, this.puse - dt);
    else {
      this.doZapuha -= dt;
      if (this.doZapuha <= 0) {
        this.puse = zapuh.traje;
        this.doZapuha = Phaser.Math.FloatBetween(zapuh.svakih.od, zapuh.svakih.do);
        sviraj('vjetar');
      }
    }
    const vjetar = this.puse ? zapuh.jacina : 0;
    this.napetost = Phaser.Math.Clamp(this.napetost + (vuce ? zateze + vjetar : -popusta + vjetar * 0.35) * dt, 0, NAJVISE_NATEGNUTO);
    // Zapuh i sam malo digne zmaja, ali samo onome tko špagu pusti.
    this.visina += (this.veze ? -7 : vuce ? dize : this.puse ? 3 : -tone) * dt;
    this.visina = Phaser.Math.Clamp(this.visina, 2, ukupno);
    this.broj = Math.floor(this.visina);
    if (this.napetost < NAJVISE_NATEGNUTO) return;
    this.napetost = 0;
    this.veze = 1.1;
    this.promasi();
  }

  private prikazi(vuce: boolean): void {
    const x = ZMAJ.x + Math.sin(this.vrijeme * 1.3) * 12 + (this.puse ? Math.sin(this.vrijeme * 22) * 2 : 0);
    const y = ZMAJ.y - this.visina * PO_METRU;
    this.zmaj.setPosition(Math.round(x), Math.round(y)).setAngle(this.veze ? 40 : Math.sin(this.vrijeme * 1.3) * 7);
    this.mate.setX(MATE.x - (vuce ? 3 : 0)).setAngle(vuce ? -8 : 0);

    const g = this.spaga.clear();
    // Špaga je napeta kao strijela ili visi, ovisno o tome koliko se vuče.
    if (!this.veze) {
      const [x1, y1] = [MATE.x + 7, MATE.y - 13];
      const visi = 16 * (1 - this.napetost / NAJVISE_NATEGNUTO);
      g.fillStyle(this.napetost > 72 ? 0xd8432f : 0x5a4a5a);
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        g.fillRect(Math.round(x1 + (x - x1) * t), Math.round(y1 + (y + 6 - y1) * t + Math.sin(t * Math.PI) * visi), 2, 1);
      }
    }
    const { x: mx, y: my, visina: mh } = MJERAC;
    const puno = Math.round((mh * this.napetost) / NAJVISE_NATEGNUTO);
    g.fillStyle(0x2a1a38).fillRect(mx - 1, my - 1, 12, mh + 2).fillStyle(0x4a4460).fillRect(mx, my, 10, mh);
    g.fillStyle(0xd8432f, 0.5).fillRect(mx, my, 10, Math.round(mh * 0.28));
    g.fillStyle(this.napetost > 72 ? 0xff6a5a : this.napetost > 45 ? 0xffc247 : 0x8fd04f).fillRect(mx, my + mh - puno, 10, puno);

    this.vjetar.clear();
    if (!this.puse) return;
    this.vjetar.fillStyle(0xffffff, 0.75);
    for (let i = 0; i < 9; i++) this.vjetar.fillRect(Math.round((this.vrijeme * 260 + i * 53) % 360) - 40, 36 + ((i * 29) % 96), 26, 1);
  }
}

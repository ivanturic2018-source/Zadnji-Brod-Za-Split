import Phaser from 'phaser';
import { PLOCE } from '../grafika/zhangjiajie';
import { sviraj } from '../sustavi/zvuk';
import { Posao, type Okruzenje } from './Posao';

const PLOCA_BROJ = 7;
const VRH = 15;
const MATE_Y = 163;
const sredina = (i: number) => PLOCE.x + (i + 0.5) * PLOCE.sirina;

/** Zhangjiajie: Mate briše otiske, a majmun ih s druge strane uredno dodaje. */
export class Staklo extends Posao<'zhangjiajie'> {
  private mate!: Phaser.GameObjects.Sprite;
  private brisac!: Phaser.GameObjects.Image;
  private readonly sape: (Phaser.GameObjects.Image | undefined)[] = Array.from({ length: PLOCA_BROJ });
  private stupac = 3;
  private doNove = 0;

  constructor(okruzenje: Okruzenje) {
    super('zhangjiajie', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, VRH, 'ploce-stakla').setTint(this.svjetlo);
    this.mate = this.dodajMatu(sredina(this.stupac), MATE_Y);
    this.brisac = this.slika(sredina(this.stupac), 112, 'brisac').setOrigin(0.5, 0);
    for (const i of [1, 5]) this.dodajSapu(i);
  }

  protected odigraj(dt: number): void {
    const { novi, najvise, ukupno } = this.podaci;
    if (!this.traje) return;
    for (const smjer of this.pritisnuti()) if (smjer === 'lijevo' || smjer === 'desno') this.idi(this.stupac + (smjer === 'lijevo' ? -1 : 1));
    // Dodir ploče odmah i obriše, a tipka briše onu pred kojom Mate stoji.
    const dodirnuta = this.dodir && Math.floor((this.dodir.x - PLOCE.x) / PLOCE.sirina);
    const tipka = this.kontrole.radnja();
    if (dodirnuta !== undefined && dodirnuta >= 0 && dodirnuta < PLOCA_BROJ && this.dodir!.y < 150) {
      this.idi(dodirnuta);
      this.obrisi();
    } else if (tipka) this.obrisi();

    this.doNove -= dt;
    if (this.doNove <= 0) {
      this.doNove = novi;
      const prazne = this.sape.flatMap((s, i) => (s || i === this.stupac ? [] : [i]));
      if (PLOCA_BROJ - prazne.length <= najvise && prazne.length) this.dodajSapu(Phaser.Utils.Array.GetRandom(prazne));
    }
    if (this.broj >= ukupno) this.zavrsi(true);
  }

  private idi(stupac: number): void {
    const novi = Phaser.Math.Clamp(stupac, 0, PLOCA_BROJ - 1);
    if (novi === this.stupac) return;
    this.mate.setFlipX(novi < this.stupac);
    this.stupac = novi;
    this.scena.tweens.killTweensOf([this.mate, this.brisac]);
    this.scena.tweens.add({ targets: [this.mate, this.brisac], x: sredina(novi), duration: 70 });
  }

  private obrisi(): void {
    const sapa = this.sape[this.stupac];
    this.scena.tweens.add({ targets: this.brisac, y: { from: 66, to: 112 }, duration: 150 });
    if (!sapa) {
      this.promasi();
      return;
    }
    this.sape[this.stupac] = undefined;
    this.pogodi(sapa.x, sapa.y - 10);
    this.scena.tweens.add({ targets: sapa, y: sapa.y + 20, alpha: 0, duration: 160, onComplete: () => sapa.destroy() });
  }

  private dodajSapu(i: number): void {
    const sapa = this.slika(sredina(i) + Phaser.Math.Between(-5, 5), Phaser.Math.Between(74, 98), 'otisak-sape').setOrigin(0.5).setAngle(Phaser.Math.Between(-25, 25));
    this.sape[i] = sapa;
    if (this.traje) sviraj('kap');
    this.scena.tweens.add({ targets: sapa, scale: { from: 1.5, to: 1 }, duration: 110 });
    if (this.brisac) this.sloj.bringToTop(this.brisac);
  }
}

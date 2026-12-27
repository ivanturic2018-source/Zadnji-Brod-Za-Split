import Phaser from 'phaser';
import { sviraj } from '../sustavi/zvuk';
import { Posao, type Okruzenje } from './Posao';

const SREDINA = { x: 160, y: 93 };
const LIJEVO_IZVAN = -50;
const DESNO_IZVAN = 370;
/** Koliko krpa ode u stranu i koliko prst mora prijeći da se broji kao potez. */
const ZAMAH = 20;
const POTEZ_PRSTA = 14;
/** Gdje je blato, od sredine gume; troši se redom, da se uvijek vidi koliko ga ima. */
const BLATO = [[-22, -20], [18, 16], [-4, -28], [-26, 10], [24, -14], [2, 24], [-14, 22], [8, -6]] as const;

/** Tokijski drift: gume se brišu naizmjence lijevo i desno, a čista ode dalje. */
export class Gume extends Posao<'drift'> {
  private guma!: Phaser.GameObjects.Sprite;
  private krpa!: Phaser.GameObjects.Image;
  private blato: Phaser.GameObjects.Image[] = [];
  private zadnji = 0;
  /** Odakle prst trenutno vuče. */
  private prstOd?: number;
  /** Dok jedna guma odlazi a druga dolazi. */
  private ceka = 0;

  constructor(okruzenje: Okruzenje) {
    super('drift', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 15, 'gume-boks');
    this.dodajMatu(106, 156);
    this.krpa = this.slika(SREDINA.x, SREDINA.y, 'krpa').setOrigin(0.5);
    this.novaGuma();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    this.ceka = Math.max(0, this.ceka - dt);
    const potezi = [...this.pritisnuti().flatMap((s) => (s === 'lijevo' ? [-1] : s === 'desno' ? [1] : [])), ...this.potezPrsta()];
    // Pritisak se mora pročitati i dok se čeka, da ne vrijedi za iduću gumu.
    const dalje = this.kontrole.radnja() || (this.dodir !== undefined && !this.blato.length);
    if (this.ceka) return;
    for (const smjer of potezi) this.obrisi(smjer);
    if (!dalje) return;
    if (this.blato.length) this.promasi();
    else this.otpremi();
  }

  private potezPrsta(): number[] {
    const { activePointer: prst } = this.scena.input;
    if (!prst.isDown || Math.hypot(prst.x - SREDINA.x, prst.y - SREDINA.y) > 62) {
      this.prstOd = undefined;
      return [];
    }
    const pomak = prst.x - (this.prstOd ??= prst.x);
    if (Math.abs(pomak) < POTEZ_PRSTA) return [];
    this.prstOd = prst.x;
    return [Math.sign(pomak)];
  }

  /** Dvaput na istu stranu ne briše: krpa se mora vratiti. */
  private obrisi(smjer: number): void {
    if (smjer === this.zadnji) return;
    this.zadnji = smjer;
    this.scena.tweens.killTweensOf(this.krpa);
    this.scena.tweens.add({ targets: this.krpa, x: SREDINA.x + smjer * ZAMAH, y: SREDINA.y + (this.blato.length % 3) * 10 - 10, duration: 70 });
    const mrlja = this.blato.pop();
    if (!mrlja) return;
    sviraj('korak', 1.8);
    this.scena.tweens.add({ targets: mrlja, x: mrlja.x + smjer * 16, alpha: 0, duration: 140, onComplete: () => mrlja.destroy() });
    if (this.blato.length) return;
    this.guma.setFrame(1);
    sviraj('zig', 1.8);
  }

  private otpremi(): void {
    const stara = this.guma;
    this.scena.tweens.add({ targets: stara, x: DESNO_IZVAN, angle: 300, duration: 420, ease: 'Quad.easeIn', onComplete: () => stara.destroy() });
    this.pogodi(SREDINA.x, SREDINA.y - 38);
    if (this.broj >= this.podaci.ukupno) {
      this.zavrsi(true);
      return;
    }
    this.ceka = this.podaci.odlazi;
    this.novaGuma();
  }

  private novaGuma(): void {
    const { poteza, odlazi } = this.podaci;
    this.guma = this.scena.add.sprite(LIJEVO_IZVAN, SREDINA.y, 'guma-velika', 0);
    this.sloj.addAt(this.guma, 1);
    this.scena.tweens.add({ targets: this.guma, x: SREDINA.x, angle: { from: -200, to: 0 }, duration: odlazi * 900 });
    this.zadnji = 0;
    this.blato = BLATO.slice(0, Phaser.Math.Between(poteza.od, poteza.do)).map(([x, y], i) => {
      const mrlja = this.slika(LIJEVO_IZVAN + x, SREDINA.y + y, 'blato', i % 2).setOrigin(0.5);
      this.scena.tweens.add({ targets: mrlja, x: SREDINA.x + x, duration: odlazi * 900 });
      return mrlja;
    });
    this.sloj.bringToTop(this.krpa);
  }
}

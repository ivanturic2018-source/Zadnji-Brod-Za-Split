import type Phaser from 'phaser';
import { sviraj } from '../sustavi/zvuk';
import { Posao, type Okruzenje } from './Posao';

const SREDINA = 160;
const DNO = 161;
const VISINA_KEKSA = 8;
/** Koliko keksa stane u kadar; viši toranj polako tone. */
const VIDLJIVO = 8;
const RUKA_Y = 58;
const ZAMAH = 74;

/** Nara: keks klizi lijevo-desno, a toranj mora ostati ravan. */
export class Keksi extends Posao<'nara'> {
  private keks!: Phaser.GameObjects.Image;
  private toranj: Phaser.GameObjects.Image[] = [];
  private put = 0;
  private bacenih = 0;
  /** Dok keks pada, novi ne izlazi. */
  private ceka = 0;

  constructor(okruzenje: Okruzenje) {
    super('nara', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 15, 'stol-keksi').setTint(this.svjetlo);
    this.dodajMatu(68, 172);
    this.toranj = [this.slika(SREDINA, DNO, 'keks').setOrigin(0.5, 1)];
    this.keks = this.slika(SREDINA, RUKA_Y, 'keks').setOrigin(0.5, 1);
  }

  protected odigraj(dt: number): void {
    const { brzina, ubrzanje, ukupno } = this.podaci;
    const pusti = this.udarac();
    if (!this.traje) return;
    this.ceka = Math.max(0, this.ceka - dt);
    this.keks.setVisible(!this.ceka);
    if (this.ceka) return;
    if (this.bacenih >= ukupno) {
      this.zavrsi(this.uspio());
      return;
    }
    this.put += (brzina + this.broj * ubrzanje) * dt;
    const t = this.put % (ZAMAH * 4);
    this.keks.x = Math.round(SREDINA - ZAMAH + (t < ZAMAH * 2 ? t : ZAMAH * 4 - t));
    if (pusti) this.pusti();
  }

  private pusti(): void {
    const { dopusteno, pada } = this.podaci;
    this.bacenih++;
    // Novi uvijek krene s ruba, naizmjence, da se ne može samo pritiskati.
    this.put = this.bacenih % 2 ? ZAMAH * 2 : 0;
    this.ceka = pada + 0.08;
    const vrh = this.toranj.at(-1)!;
    const nov = this.slika(this.keks.x, RUKA_Y, 'keks').setOrigin(0.5, 1);
    // Gleda se sredina stola, a ne zadnji keks, inače bi toranj mogao mirno otići u stranu.
    const odmak = nov.x - SREDINA;
    const cilj = vrh.y - VISINA_KEKSA;
    if (Math.abs(odmak) > dopusteno) {
      this.promasi();
      // Okrzne toranj i odleti jelenima.
      this.scena.tweens.add({ targets: nov, x: nov.x + Math.sign(odmak) * 60, y: 200, angle: Math.sign(odmak) * 220, duration: 560, ease: 'Quad.easeIn', onComplete: () => nov.destroy() });
      this.scena.time.delayedCall(420, () => sviraj('zvakanje'));
      return;
    }
    this.toranj.push(nov);
    // Kad je toranj previsok, sve se spusti za jedan keks.
    const tone = this.toranj.length > VIDLJIVO ? VISINA_KEKSA : 0;
    this.scena.tweens.add({ targets: nov, y: cilj, duration: pada * 1000, ease: 'Quad.easeIn', onComplete: () => this.spusti(tone) });
    this.pogodi(nov.x, cilj - 8);
  }

  private spusti(tone: number): void {
    if (!tone) return;
    for (const keks of this.toranj) keks.y += tone;
    const donji = this.toranj.shift()!;
    donji.destroy();
  }
}

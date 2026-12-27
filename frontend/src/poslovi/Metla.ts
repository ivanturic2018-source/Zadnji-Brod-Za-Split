import Phaser from 'phaser';
import { OTOCI, PIJESAK } from '../grafika/kyoto';
import { sviraj } from '../sustavi/zvuk';
import { Posao, type Okruzenje } from './Posao';

/** Slika vrta počinje ispod trake sa stanjem. */
const POMAK_Y = 15;
/** Koliko daleko metla zahvaća i koliko blizu list najviše dođe njezinoj sredini. */
const DOSEG = 20;
const SREDINA = 12;
const LIST = 4;

interface List {
  x: number;
  y: number;
  slika: Phaser.GameObjects.Image;
}

/** Kyoto: lišće se metlom gura s pijeska, a kamenje se zaobilazi. */
export class Metla extends Posao<'kyoto'> {
  private metla!: Phaser.GameObjects.Image;
  private lisce: List[] = [];
  private readonly polozaj = { x: 160, y: 70 };
  private doZvuka = 0;

  constructor(okruzenje: Okruzenje) {
    super('kyoto', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, POMAK_Y, 'vrt-pijesak').setTint(this.svjetlo);
    const { x, y, sirina, visina } = PIJESAK;
    while (this.lisce.length < this.podaci.ukupno) {
      const lx = x + 30 + Math.random() * (sirina - 60);
      const ly = y + 24 + Math.random() * (visina - 48);
      const zauzeto = OTOCI.some((o) => Math.hypot(o.x - lx, o.y - ly) < o.r + 19) || this.lisce.some((l) => Math.hypot(l.x - lx, l.y - ly) < 14);
      if (zauzeto) continue;
      this.lisce.push({ x: lx, y: ly, slika: this.slika(lx, ly + POMAK_Y, 'list', this.lisce.length % 3).setOrigin(0.5).setAngle(Math.random() * 360) });
    }
    this.metla = this.slika(this.polozaj.x, this.polozaj.y + POMAK_Y, 'metla').setOrigin(0.5);
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const prije = { ...this.polozaj };
    this.pomakni(dt);
    const pomak = Math.hypot(this.polozaj.x - prije.x, this.polozaj.y - prije.y);
    this.metla.setPosition(Math.round(this.polozaj.x), Math.round(this.polozaj.y) + POMAK_Y).setAngle(this.metla.angle + pomak * 2);
    this.doZvuka -= dt;
    if (pomak > 0.5 && this.doZvuka <= 0) {
      this.doZvuka = 0.24;
      sviraj('korak', 2.4);
    }
    const nosi = { x: this.polozaj.x - prije.x, y: this.polozaj.y - prije.y };
    this.lisce = this.lisce.filter((list) => !this.gurni(list, nosi));
    if (!this.lisce.length) this.zavrsi(true);
  }

  private pomakni(dt: number): void {
    const { activePointer: prst } = this.scena.input;
    const korak = this.podaci.brzina * dt;
    let [dx, dy] = [this.kontrole.smjer, this.kontrole.smjerOkomito];
    if (!dx && !dy && prst.isDown) [dx, dy] = [prst.x - this.polozaj.x, prst.y - POMAK_Y - this.polozaj.y];
    const daljina = Math.hypot(dx, dy);
    if (daljina < 1) return;
    // Prst je cilj, a tipke samo smjer; metla je u oba slučaja jednako brza.
    const put = Math.min(korak, prst.isDown && !this.kontrole.smjer && !this.kontrole.smjerOkomito ? daljina : korak);
    this.polozaj.x = Phaser.Math.Clamp(this.polozaj.x + (dx / daljina) * put, 4, 316);
    this.polozaj.y = Phaser.Math.Clamp(this.polozaj.y + (dy / daljina) * put, 4, 161);
    for (const { x, y, r } of OTOCI) this.odgurni(this.polozaj, x, y, r + 8);
  }

  /** Makne točku izvan kruga, ako je u njemu. */
  private odgurni(tocka: { x: number; y: number }, x: number, y: number, r: number): boolean {
    const d = Math.hypot(tocka.x - x, tocka.y - y);
    if (d >= r) return false;
    const [nx, ny] = d ? [(tocka.x - x) / d, (tocka.y - y) / d] : [1, 0];
    tocka.x = x + nx * r;
    tocka.y = y + ny * r;
    return true;
  }

  /** Vraća je li list pao s pijeska. */
  private gurni(list: List, nosi: { x: number; y: number }): boolean {
    // Pruće ponese list u smjeru metenja, pa ne sklizne u stranu.
    if (Math.hypot(list.x - this.polozaj.x, list.y - this.polozaj.y) < DOSEG && (nosi.x || nosi.y)) {
      list.x += nosi.x;
      list.y += nosi.y;
      list.slika.setAngle(list.slika.angle + 9);
    }
    this.odgurni(list, this.polozaj.x, this.polozaj.y, SREDINA);
    for (const { x, y, r } of OTOCI) this.odgurni(list, x, y, r + LIST);
    list.slika.setPosition(Math.round(list.x), Math.round(list.y) + POMAK_Y);
    const { x, y, sirina, visina } = PIJESAK;
    if (list.x > x && list.x < x + sirina && list.y > y && list.y < y + visina) return false;
    this.pogodi(Phaser.Math.Clamp(list.x, 12, 308), Phaser.Math.Clamp(list.y + POMAK_Y, 44, 172));
    this.scena.tweens.add({ targets: list.slika, scale: 0, alpha: 0, angle: list.slika.angle + 180, duration: 260, onComplete: () => list.slika.destroy() });
    return true;
  }
}

import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { KADAR_TAMA, kadarRatnika, RATNIK } from '../grafika/xian';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { ocjenaPoVremenu } from '../sustavi/pravila';
import { Ratnici } from '../sustavi/ratnici';
import { popuni } from '../sustavi/tekst';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Sredina jame; visina je crta na kojoj stoje kipovi srednjeg reda. */
export const JAMA = { x: SIRINA / 2, y: 127 };
const TIPKE: Record<string, [dx: number, dy: number]> = {
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
};

/** U jami je mrak, a lampa svijetli samo nekoliko kipova odjednom. Jedan od njih nosi Matin ruksak. */
export class Pravi extends MiniIgra<'pravi'> {
  private pravila!: Ratnici;
  private pozadina!: Phaser.GameObjects.Image;
  private jama!: Phaser.GameObjects.Container;
  private kipovi: Phaser.GameObjects.Image[] = [];
  private svjetlo!: Phaser.GameObjects.Graphics;
  private oznaka!: Phaser.GameObjects.Graphics;
  private podloge!: Phaser.GameObjects.Graphics;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisJama!: Phaser.GameObjects.BitmapText;
  private dodirnut?: number;
  private kuca = 0;

  constructor() {
    super('pravi');
  }

  protected pripremi(): void {
    this.pravila = new Ratnici(this.podaci);
    this.pozadina = this.add.image(0, 0, 'jama-2').setOrigin(0);
    this.svjetlo = this.add.graphics().setDepth(1);
    this.jama = this.add.container(0, 0).setDepth(2);
    this.oznaka = this.add.graphics().setDepth(3);
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    [this.natpisVrijeme, this.natpisJama] = [natpis(), natpis()];
    this.dodirnut = undefined;
    this.napuni();
    this.prikazi();

    this.input.keyboard!.on('keydown', ({ code }: KeyboardEvent) => {
      const pomak = this.traje && TIPKE[code];
      if (!pomak) return;
      const prije = this.pravila.odabran;
      this.pravila.pomakni(...pomak);
      if (this.pravila.odabran !== prije) sviraj('korak', 1.5);
    });
    this.input.on('pointerdown', ({ x, y }: Phaser.Input.Pointer) => {
      if (!this.traje) return;
      const { razmak } = this.podaci;
      const i = this.pravila.kipovi.findIndex((_, k) => {
        const { x: kx, y: ky } = this.gdje(k);
        return Math.abs(kx - x) <= razmak.x / 2 && y <= ky + 4 && y > ky + 4 - razmak.y;
      });
      if (i >= 0) this.dodirnut = i;
    });
  }

  private gdje(i: number): { x: number; y: number } {
    const { x, y } = this.pravila.gdje(i);
    return { x: JAMA.x + x, y: JAMA.y + y };
  }

  private napuni(): void {
    this.pozadina.setTexture(`jama-${this.pravila.podaciJame.redaka}`);
    this.jama.removeAll(true);
    this.kipovi = this.pravila.kipovi.map((_, i) => {
      const { x, y } = this.gdje(i);
      return this.add.image(x, y, 'ratnik', KADAR_TAMA).setOrigin(0.5, 1);
    });
    this.jama.add(this.kipovi);
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    this.kuca += dt;
    let pritisak = this.kontrole.radnja();
    if (this.dodirnut !== undefined) {
      // Prvi dodir samo obasja, a tek drugi na istom kipu odabire.
      if (this.dodirnut === this.pravila.odabran) pritisak = true;
      else this.pravila.obasjaj(this.dodirnut);
      this.dodirnut = undefined;
    }
    if (pritisak) this.odaberi();
    if (this.pravila.osvjezi(dt) === 'selidba') {
      this.napuni();
      this.jama.x = SIRINA;
      this.tweens.add({ targets: this.jama, x: 0, duration: 260, ease: 'Quad.easeOut' });
    }
    this.prikazi();
    if (this.pravila.gotovo) this.zavrsi(this.pravila.stigao ? ocjenaPoVremenu(this.pravila.vrijeme, { ...this.podaci.vrijeme, prolaz: this.podaci.trajanje }) : 'lose');
  }

  private odaberi(): void {
    const i = this.pravila.odabran;
    const { natpisi, selidba } = this.podaci;
    const dogadaj = this.pravila.odaberi();
    const { x, y } = this.gdje(i);
    if (dogadaj === 'nasao') {
      sviraj('uspjeh');
      this.reci(x, y - RATNIK.visina, natpisi.nasao, OSNOVNE.zlatna);
      if (this.pravila.stigao) return;
      this.time.delayedCall(420, () => this.reci(SIRINA / 2, 96, natpisi.selidba, OSNOVNE.krema));
      this.tweens.add({ targets: this.jama, x: -SIRINA, delay: selidba * 1000 - 420, duration: 380, ease: 'Quad.easeIn' });
    }
    if (dogadaj === 'krivi') {
      sviraj('promasaj');
      this.reci(x, y - RATNIK.visina, natpisi.krivi[(this.pravila.gresaka - 1) % natpisi.krivi.length]!, '#ffb3a0');
      this.tweens.add({ targets: this.kipovi[i], x: x + 2, duration: 45, yoyo: true, repeat: 4 });
    }
  }

  private prikazi(): void {
    const { pravila } = this;
    const { x, y } = this.gdje(pravila.odabran);
    const seli = this.jama.x !== 0;
    this.kipovi.forEach((kip, i) => {
      const { trake, iza } = pravila.kipovi[i]!;
      kip.setFrame(pravila.vidi(i) ? kadarRatnika(trake, iza) : KADAR_TAMA).setTint(pravila.krivi.has(i) ? 0x9a8fa8 : 0xffffff);
    });
    const { lampa } = pravila.podaciJame;
    this.svjetlo.clear();
    this.oznaka.clear();
    if (seli) this.svjetlo.fillStyle(0xffe2a0, 0.06).fillRect(0, 30, SIRINA, 150);
    else {
      for (const [r, a] of [[lampa + 14, 0.1], [lampa + 5, 0.14], [lampa - 8, 0.16]] as const) this.svjetlo.fillStyle(0xffe2a0, a).fillCircle(x, y - 22, r);
      // Uglovi oko odabranog kipa; dok traje predavanje, sivi su.
      const [l, d, g, o] = [x - 15, x + 14, y - RATNIK.visina - 2, y + 1];
      this.oznaka.fillStyle(boja(pravila.ceka ? '#a89cb0' : OSNOVNE.zlatna), 0.75 + Math.sin(this.kuca * 7) * 0.25);
      for (const [ux, uy, sx, sy] of [[l, g, 1, 1], [d, g, -1, 1], [l, o, 1, -1], [d, o, -1, -1]] as const) {
        this.oznaka.fillRect(sx > 0 ? ux : ux - 6, uy, 7, 1).fillRect(ux, sy > 0 ? uy : uy - 6, 1, 7);
      }
    }

    const { natpisi, trajanje } = this.podaci;
    this.natpisVrijeme.setText(this.jos(Math.max(0, trajanje - pravila.vrijeme))).setX(8);
    this.natpisJama.setText(popuni(natpisi.jama, { broj: Math.min(pravila.jama + 1, pravila.brojJama), ukupno: pravila.brojJama })).setTint(boja(OSNOVNE.zlatna));
    this.natpisJama.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisJama.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x: od, width } of [this.natpisVrijeme, this.natpisJama]) this.podloge.fillRect(od - 4, 18, width + 8, 12);
  }

  private reci(x: number, y: number, tekst: string, hex: string): void {
    const natpis = napisi(this, 0, y, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    natpis.x = Phaser.Math.Clamp(x, natpis.width / 2 + 4, SIRINA - natpis.width / 2 - 4);
    this.tweens.add({ targets: natpis, y: y - 12, alpha: { from: 1, to: 0 }, duration: 1200, onComplete: () => natpis.destroy() });
  }
}

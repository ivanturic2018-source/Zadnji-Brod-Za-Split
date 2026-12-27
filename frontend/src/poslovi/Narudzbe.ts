import Phaser from 'phaser';
import { sviraj } from '../sustavi/zvuk';
import { Posao, type Okruzenje } from './Posao';

const JELA = 4;
const GOSTIJU = 5;
const gostX = (i: number) => 32 + i * 64;
const STOL_Y = 124;
const POD = 170;
const DOSEG = 27;

interface Gost {
  zeli: number;
  /** Sekunde dok jede i ne naručuje. */
  jede: number;
  lik: Phaser.GameObjects.Sprite;
  oblacic: Phaser.GameObjects.Graphics;
  jelo: Phaser.GameObjects.Image;
}

/** Osaka: ono što je u ruci treba stići do gosta koji baš to čeka. */
export class Narudzbe extends Posao<'osaka'> {
  private mate!: Phaser.GameObjects.Sprite;
  private uRuci!: Phaser.GameObjects.Image;
  private nosi = 0;
  private gosti: Gost[] = [];
  private x = 160;
  /** Gost kojeg je igrač dodirnuo; Mate sam otrči do njega. */
  private cilj?: number;
  private zbunjen = 0;

  constructor(okruzenje: Okruzenje) {
    super('osaka', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 15, 'terasa-izbliza');
    this.gosti = Array.from({ length: GOSTIJU }, (_, i) => {
      const lik = this.lik(gostX(i), STOL_Y - 1, `prolaznik-${[1, 7, 2, 3, 4][i]}`).setFlipX(i > 2).clearTint();
      const oblacic = this.crtez();
      oblacic.fillStyle(0x2a1a38).fillRect(gostX(i) - 16, 70, 32, 26).fillRect(gostX(i) - 3, 95, 6, 5).fillStyle(0xfffaf0).fillRect(gostX(i) - 15, 71, 30, 24).fillRect(gostX(i) - 2, 95, 4, 4);
      return { zeli: i % JELA, jede: 0, lik, oblacic, jelo: this.slika(gostX(i), 92, 'narudzba', i % JELA).setOrigin(0.5, 1) };
    });
    this.slika(0, STOL_Y - 6, 'dugi-stol');
    // Terasa je obasjana lampionima, pa ovdje nitko ne potamni.
    this.mate = this.dodajMatu(this.x, POD).clearTint();
    this.uRuci = this.slika(this.x, POD - 26, 'narudzba').setOrigin(0.5, 1);
    this.novoJelo();
  }

  protected odigraj(dt: number): void {
    for (const gost of this.gosti) {
      if (!gost.jede) continue;
      gost.jede = Math.max(0, gost.jede - dt);
      if (!gost.jede) this.naruci(gost);
    }
    this.zbunjen = Math.max(0, this.zbunjen - dt);
    const krece = this.traje && !this.zbunjen ? this.pomakni(dt) : 0;
    if (krece) this.mate.setFlipX(krece < 0);
    this.mate.play(krece ? 'mate-trci' : 'mate-stoji', true).setX(Math.round(this.x));
    this.uRuci.setPosition(Math.round(this.x), POD - 24 + (krece ? Math.round(Math.sin(this.preostalo * 22)) : 0));

    const pritisak = this.kontrole.radnja();
    if (!this.traje || this.zbunjen) return;
    const stigao = this.cilj !== undefined && Math.abs(gostX(this.cilj) - this.x) < 5;
    if (!pritisak && !stigao) return;
    this.cilj = undefined;
    this.dostavi();
  }

  private pomakni(dt: number): number {
    if (this.dodir && this.dodir.y > 30) this.cilj = Phaser.Math.Clamp(Math.round((this.dodir.x - 32) / 64), 0, GOSTIJU - 1);
    const { smjer } = this.kontrole;
    if (smjer) this.cilj = undefined;
    const doCilja = this.cilj === undefined ? 0 : gostX(this.cilj) - this.x;
    const kamo = smjer || (Math.abs(doCilja) < 3 ? 0 : Math.sign(doCilja));
    this.x = Phaser.Math.Clamp(this.x + kamo * this.podaci.brzina * dt, 14, 306);
    return kamo;
  }

  private dostavi(): void {
    const gost = this.gosti.find((_, i) => Math.abs(gostX(i) - this.x) < DOSEG);
    if (!gost || gost.jede) return;
    if (gost.zeli !== this.nosi) {
      this.promasi();
      this.zbunjen = this.podaci.zbunjen;
      this.scena.tweens.add({ targets: gost.jelo, x: gost.jelo.x + 3, duration: 50, yoyo: true, repeat: 3 });
      return;
    }
    gost.jede = 1.1;
    gost.oblacic.setVisible(false);
    // Jelo sleti s Matine ruke na stol.
    gost.jelo.setPosition(this.uRuci.x, this.uRuci.y);
    this.scena.tweens.add({ targets: gost.jelo, x: gost.lik.x, y: STOL_Y + 2, duration: 150 });
    this.pogodi(gost.lik.x, 92);
    this.zbunjen = this.podaci.predah;
    if (this.broj >= this.podaci.ukupno) this.zavrsi(true);
    else this.novoJelo();
  }

  private naruci(gost: Gost): void {
    gost.zeli = Phaser.Math.Between(0, JELA - 1);
    gost.oblacic.setVisible(true);
    gost.jelo.setPosition(gost.lik.x, 92).setFrame(gost.zeli);
    sviraj('zig', 2.2);
  }

  /** Kuhinja šalje samo ono što netko od gladnih stvarno čeka. */
  private novoJelo(): void {
    const gladni = this.gosti.filter((g) => !g.jede).map((g) => g.zeli);
    this.nosi = Phaser.Utils.Array.GetRandom(gladni.length ? gladni : [0]);
    this.uRuci.setFrame(this.nosi);
  }
}

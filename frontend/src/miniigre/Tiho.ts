import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { KADAR_SLAVI } from '../grafika/likovi';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { manjePokreta, SIRINA } from '../sustavi/ekran';
import { ocjenaPoVremenu } from '../sustavi/pravila';
import { popuni } from '../sustavi/tekst';
import { Tiho as Pravila, type DogadajTihe } from '../sustavi/tiho';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const PANDA = { x: 172, y: 26 };
const RUKA = { x: PANDA.x + 34, y: PANDA.y + 72 };
/** Lijevi kraj kulena na početku i koliko daleko ode kad je sav vani. */
const KULEN = { x: 152, y: PANDA.y + 90, put: 74 };
const POD = 168;
const UHO = { x: PANDA.x + 38, y: PANDA.y + 32 };
const SUM = { x: 126, y: 21, sirina: 66 };
const KADAR = { spava: 0, udah: 1, trza: 2, gleda: 3 };

/** Panda spava s kulenom u naručju: vuče se samo dok ne gleda, i nikad predugo. */
export class Tiho extends MiniIgra<'tiho'> {
  private pravila!: Pravila;
  private panda!: Phaser.GameObjects.Image;
  private ruka!: Phaser.GameObjects.Image;
  private kulen!: Phaser.GameObjects.Image;
  private mate!: Phaser.GameObjects.Sprite;
  private jozo!: Phaser.GameObjects.Image;
  private znakUha!: Phaser.GameObjects.BitmapText;
  private crtez!: Phaser.GameObjects.Graphics;
  private podloge!: Phaser.GameObjects.Graphics;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisKulen!: Phaser.GameObjects.BitmapText;
  private natpisSum!: Phaser.GameObjects.BitmapText;
  /** Prst ili tipka kojom je igra pokrenuta mora se prvo pustiti. */
  private pusteno = false;
  private vuce = false;
  private doSuma = 0;
  private doZ = 0;

  constructor() {
    super('tiho');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.pusteno = this.vuce = false;
    this.doSuma = this.doZ = 0;
    this.add.image(0, 0, 'soba-pande').setOrigin(0);
    this.panda = this.add.image(PANDA.x, PANDA.y, 'panda-velika', 0).setOrigin(0).setDepth(2);
    this.crtez = this.add.graphics().setDepth(3);
    this.kulen = this.add.image(KULEN.x, KULEN.y, 'kulen-veliki').setOrigin(0).setDepth(4);
    this.ruka = this.add.image(RUKA.x, RUKA.y, 'panda-ruka', 0).setOrigin(0).setDepth(5);
    this.mate = this.add.sprite(0, POD, 'mate').setOrigin(0.5, 1).setDepth(6).play('mate-stoji');
    this.jozo = this.add.image(24, POD + 3, 'jozo', 0).setOrigin(0.5, 1).setDepth(6);
    this.znakUha = napisi(this, UHO.x, UHO.y, '', OSNOVNE.zlatna).setOrigin(0.5, 1).setScale(2).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(7);
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    [this.natpisVrijeme, this.natpisSum, this.natpisKulen] = [natpis(), natpis(), natpis()];
    this.prikazi();
  }

  protected odigraj(dt: number): void {
    this.kontrole.radnja();
    if (!this.traje) return;
    const pritisnuto = this.kontrole.drziRadnju || this.input.activePointer.isDown;
    this.pusteno ||= !pritisnuto;
    this.vuce = this.pusteno && pritisnuto;
    this.najavi(this.pravila.osvjezi(dt, this.vuce));
    this.vuce &&= !this.pravila.morapustiti;

    this.doSuma -= dt;
    if (this.vuce && this.doSuma <= 0) {
      this.doSuma = 0.24;
      sviraj('korak', 0.7 + this.pravila.sum * 0.9);
    }
    this.doZ -= dt;
    if (this.pravila.stanje === 'spava' && this.doZ <= 0) {
      this.doZ = 0.9;
      this.leti('z', PANDA.x + 112, PANDA.y + 12, OSNOVNE.krema, 14);
    }
    this.prikazi();
    if (this.pravila.gotovo) this.zavrsi(this.pravila.stigao ? ocjenaPoVremenu(this.pravila.vrijeme, this.podaci.vrijeme) : 'lose');
  }

  private najavi(dogadaj: DogadajTihe): void {
    const { natpisi } = this.podaci;
    const redni = (popis: string[]) => popis[(this.pravila.uhvacenih - 1) % popis.length]!;
    if (dogadaj === 'trza') sviraj('opeka', 1);
    if (dogadaj === 'gleda') sviraj('udah');
    if (dogadaj === 'uhvacen' || dogadaj === 'suskanje') {
      sviraj('promasaj');
      if (!manjePokreta()) this.cameras.main.shake(110, 0.004);
      this.leti(redni(dogadaj === 'uhvacen' ? natpisi.uhvacen : natpisi.suska), this.mate.x + 6, POD - 34, '#ffe0a0', 16);
    }
  }

  private prikazi(): void {
    const { stanje, izvuceno, sum, vrijeme } = this.pravila;
    const udah = Math.floor(vrijeme / 1.1) % 2 ? KADAR.udah : KADAR.spava;
    this.panda.setFrame(stanje === 'gleda' ? KADAR.gleda : stanje === 'trza' ? KADAR.trza : udah);
    this.ruka.setFrame(stanje === 'gleda' ? 1 : 0);
    this.znakUha.setText(stanje === 'trza' ? '?' : stanje === 'gleda' ? '!' : '').setTint(boja(stanje === 'gleda' ? '#ff6a5a' : OSNOVNE.zlatna));

    const trza = this.vuce ? Math.round(Math.sin(vrijeme * 26)) : 0;
    const x = Math.round(KULEN.x - (KULEN.put * izvuceno) / 100) + trza;
    this.kulen.setX(x);
    const mateX = x - 26;
    // Dok panda gleda, Mate je drvo: jedna grana i nimalo disanja.
    const drvo = stanje === 'gleda' && !this.vuce;
    if (drvo) this.mate.stop().setFrame(KADAR_SLAVI);
    else this.mate.play('mate-stoji', true);
    this.mate.setPosition(mateX, POD).setAngle(this.vuce ? -14 : 0);
    this.jozo.setFrame(drvo ? 3 : stanje === 'trza' ? 2 : 0);

    // Špaga od Matinih ruku do kulena
    const g = this.crtez.clear().fillStyle(boja('#f3dba8'));
    const [x1, y1, x2, y2] = [mateX + 6, POD - 11, x + 2, KULEN.y + 9];
    const visi = this.vuce ? 0 : 7;
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      g.fillRect(Math.round(x1 + (x2 - x1) * t), Math.round(y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * visi), 2, 1);
    }

    const { natpisi, trajanje } = this.podaci;
    this.natpisVrijeme.setText(this.jos(Math.max(0, trajanje - vrijeme))).setX(8);
    this.natpisKulen.setText(popuni(natpisi.izvuceno, { broj: Math.floor(izvuceno) })).setTint(boja(OSNOVNE.zlatna));
    this.natpisKulen.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisKulen.width;
    this.natpisSum.setText(natpisi.suskanje).setX(SUM.x - 44);
    const p = this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x: od, width } of [this.natpisVrijeme, this.natpisKulen]) p.fillRect(od - 4, 18, width + 8, 12);
    p.fillRect(this.natpisSum.x - 4, 18, SUM.x + SUM.sirina - this.natpisSum.x + 8, 12);
    p.fillStyle(boja(OSNOVNE.obrub)).fillRect(SUM.x - 1, SUM.y - 1, SUM.sirina + 2, 8).fillStyle(0x4a5f94).fillRect(SUM.x, SUM.y, SUM.sirina, 6);
    p.fillStyle(sum > 0.7 ? 0xff6a5a : sum > 0.45 ? 0xffc247 : 0x8fd04f).fillRect(SUM.x, SUM.y, Math.round(SUM.sirina * Math.min(1, sum)), 6);
  }

  private leti(tekst: string, x: number, y: number, hex: string, put: number): void {
    const natpis = napisi(this, x, y, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: natpis, y: y - put, alpha: { from: 1, to: 0 }, duration: 1300, onComplete: () => natpis.destroy() });
  }
}

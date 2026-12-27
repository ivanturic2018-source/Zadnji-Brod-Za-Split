import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { PLOCA } from '../grafika/osaka';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { Kuglice as Pravila, type Rupa } from '../sustavi/kuglice';
import { ocjenaPoBroju } from '../sustavi/pravila';
import { popuni } from '../sustavi/tekst';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Pomak kroz ploču: stupac, redak. */
const TIPKE: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
};
const TANJUR = { x: 295, y: 116 };
const NA_TANJURU = 12;
/** Koliko blizu rupe treba dodirnuti. */
const DOSEG = 23;
/** Zadnji dio zlatnog u kojem se već dimi. */
const DIMI = 0.35;

/** Ploča puna tijesta: svaka se kuglica u zlatnom trenutku okrene, pa skine. */
export class Kuglice extends MiniIgra<'kuglice'> {
  private pravila!: Pravila;
  private slike: Phaser.GameObjects.Image[] = [];
  private odabrana = 0;
  private odabir!: Phaser.GameObjects.Image;
  private sjaj!: Phaser.GameObjects.Graphics;
  private podloge!: Phaser.GameObjects.Graphics;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisBroj!: Phaser.GameObjects.BitmapText;
  private natpisCilj!: Phaser.GameObjects.BitmapText;
  private dodirnuta?: number;

  constructor() {
    super('kuglice');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.add.image(0, 0, 'ploca-pecenje').setOrigin(0);
    this.slike = this.pravila.rupe.map((_, i) => this.add.image(this.gdje(i).x, this.gdje(i).y, 'kuglica', 0).setVisible(false).setDepth(5));
    this.odabrana = Math.floor(this.pravila.rupe.length / 2);
    this.odabir = this.add.image(0, 0, 'odabir-rupe').setDepth(8);
    this.dodirnuta = undefined;
    this.sjaj = this.add.graphics().setDepth(6);
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    [this.natpisVrijeme, this.natpisBroj, this.natpisCilj] = [natpis(), natpis(), natpis()];
    this.prikazi();

    this.input.keyboard!.on('keydown', ({ code }: KeyboardEvent) => {
      const pomak = this.traje && TIPKE[code];
      if (pomak) this.pomakni(...pomak);
    });
    this.input.on('pointerdown', ({ x, y }: Phaser.Input.Pointer) => {
      if (!this.traje) return;
      const i = this.pravila.rupe.findIndex((_, k) => Math.hypot(this.gdje(k).x - x, this.gdje(k).y - y) < DOSEG);
      if (i >= 0) this.dodirnuta = i;
    });
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const pritisak = this.kontrole.radnja();
    if (this.dodirnuta !== undefined) this.odabrana = this.dodirnuta;
    if (pritisak || this.dodirnuta !== undefined) this.okreni(this.odabrana);
    this.dodirnuta = undefined;
    this.pravila.osvjezi(dt);
    this.prikazi();
    if (this.pravila.gotovo) this.zavrsi(ocjenaPoBroju(this.pravila.gotovih, this.podaci.kuglica));
  }

  private gdje(i: number): { x: number; y: number } {
    const { stupaca } = this.podaci;
    return { x: PLOCA.x + (i % stupaca) * PLOCA.dx, y: PLOCA.y + Math.floor(i / stupaca) * PLOCA.dy };
  }

  private pomakni(dx: number, dy: number): void {
    const { stupaca, redaka } = this.podaci;
    const stupac = Phaser.Math.Clamp((this.odabrana % stupaca) + dx, 0, stupaca - 1);
    const redak = Phaser.Math.Clamp(Math.floor(this.odabrana / stupaca) + dy, 0, redaka - 1);
    this.odabrana = redak * stupaca + stupac;
  }

  private okreni(i: number): void {
    const { x, y } = this.gdje(i);
    const kadar = Number(this.slike[i]!.frame.name);
    const dogadaj = this.pravila.okreni(i);
    const { natpisi } = this.podaci;
    if (!dogadaj) return;
    if (dogadaj === 'okrenuta') {
      sviraj('cvrcanje');
      const slika = this.slike[i]!;
      this.tweens.add({ targets: slika, scaleY: { from: 0.2, to: 1 }, y: { from: y - 9, to: y }, duration: 170, ease: 'Quad.easeOut' });
      return;
    }
    const leti = this.add.image(x, y, 'kuglica', kadar).setDepth(9);
    if (dogadaj === 'gotova') {
      sviraj('pogodak');
      const broj = this.pravila.gotovih - 1;
      // Tanjur se puni u krugovima, a kad je pun, slaže se od početka.
      const kut = (broj % NA_TANJURU) * 2.4;
      const r = 3.2 * Math.sqrt(broj % NA_TANJURU);
      this.tweens.add({ targets: leti, x: TANJUR.x + Math.cos(kut) * r, y: TANJUR.y + Math.sin(kut) * r, scale: 0.42, duration: 280, ease: 'Quad.easeIn' });
      this.iskoci(x, y, natpisi.gotova, OSNOVNE.zlatna);
      return;
    }
    sviraj('promasaj');
    this.iskoci(x, y, natpisi[dogadaj], '#ffb3a0');
    this.tweens.add({ targets: leti, y: y + 24, alpha: 0, scale: 0.6, duration: 300, onComplete: () => leti.destroy() });
  }

  private kadar(rupa: Rupa): number {
    const koliko = this.pravila.koliko(rupa);
    return rupa.strana * 4 + (koliko < 0.5 ? 0 : koliko < 1 ? 1 : koliko < this.pravila.zagori ? 2 : 3);
  }

  private prikazi(): void {
    const { rupe, vrijeme, gotovih, zagori } = this.pravila;
    const zlatna = boja(OSNOVNE.zlatna);
    this.sjaj.clear();
    rupe.forEach((rupa, i) => {
      const slika = this.slike[i]!;
      const stanje = this.pravila.stanje(rupa);
      slika.setVisible(stanje !== undefined);
      if (!stanje) return;
      const { x, y } = this.gdje(i);
      const koliko = this.pravila.koliko(rupa);
      slika.setFrame(this.kadar(rupa));
      // Tek uliveno tijesto se širi po rupi.
      if (!rupa.strana && rupa.pece < 0.25) slika.setScale(0.4 + rupa.pece * 2.4);
      else if (!this.tweens.isTweening(slika)) slika.setScale(1);
      if (stanje === 'zlatno') {
        slika.setX(x + (koliko > zagori - DIMI ? Math.round(Math.sin(vrijeme * 45)) : 0));
        this.sjaj.lineStyle(1, zlatna, 0.6 + Math.sin(vrijeme * 9) * 0.4).strokeCircle(x, y, 15);
      } else slika.setX(x);
      if (koliko > zagori - DIMI) {
        this.sjaj.fillStyle(0xffffff, 0.55);
        for (let k = 0; k < 4; k++) {
          const t = (vrijeme * 0.9 + k / 4) % 1;
          this.sjaj.fillRect(Math.round(x - 3 + Math.sin(t * 6 + k) * 4), Math.round(y - 10 - t * 16), 2, 2);
        }
      }
    });
    const { x, y } = this.gdje(this.odabrana);
    this.odabir.setPosition(x, y).setVisible(!igraSeDodirom());

    const { natpisi, trajanje, kuglica } = this.podaci;
    const cilj = gotovih < kuglica.prolaz ? kuglica.prolaz : kuglica.odlicno;
    this.natpisVrijeme.setText(this.jos(Math.max(0, trajanje - vrijeme))).setX(8);
    this.natpisBroj.setText(popuni(natpisi.kuglice, { broj: gotovih })).setTint(zlatna);
    this.natpisBroj.x = Math.round((SIRINA - this.natpisBroj.width) / 2);
    this.natpisCilj.setText(gotovih >= cilj ? natpisi.sit : popuni(natpisi.cilj, { broj: cilj }));
    this.natpisCilj.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisCilj.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x: od, width } of [this.natpisVrijeme, this.natpisBroj, this.natpisCilj]) this.podloge.fillRect(od - 4, 18, width + 8, 12);
  }

  private iskoci(x: number, y: number, tekst: string, hex: string): void {
    const znak = napisi(this, x, y - 12, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: znak, y: y - 26, alpha: { from: 1, to: 0 }, duration: 700, onComplete: () => znak.destroy() });
  }
}

import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { manjePokreta, SIRINA, VISINA } from '../sustavi/ekran';
import { Lonac as Pravila, type DogadajLonca } from '../sustavi/lonac';
import { ocjenaPoBroju } from '../sustavi/pravila';
import { popuni } from '../sustavi/tekst';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const VRH = 30;
const ZLICA_Y = 146;
/** Sredina kutlače na slici; drška je s desne strane. */
const KUTLACA = 22;

/** Ljuti lonac: okruglice se love, a papričice puštaju. Tko uhvati papričicu, nakratko ne vidi ništa. */
export class Lonac extends MiniIgra<'lonac'> {
  private pravila!: Pravila;
  private zlica!: Phaser.GameObjects.Image;
  private slike: Phaser.GameObjects.Image[] = [];
  private para!: Phaser.GameObjects.Graphics;
  private podloge!: Phaser.GameObjects.Graphics;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisBroj!: Phaser.GameObjects.BitmapText;
  private natpisCilj!: Phaser.GameObjects.BitmapText;

  constructor() {
    super('lonac');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.add.image(0, 0, 'lonac-izbliza').setOrigin(0);
    this.slike = this.pravila.padalice.map(({ vrsta }) => this.add.image(0, -20, 'padalica-lonac', vrsta === 'okruglica' ? 0 : 1).setDepth(4));
    this.zlica = this.add.image(0, ZLICA_Y, 'zlica-lonac').setOrigin(0).setDepth(5);
    this.para = this.add.graphics().setDepth(8);
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    [this.natpisVrijeme, this.natpisBroj, this.natpisCilj] = [natpis(), natpis(), natpis()];
    this.prikazi();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    for (const dogadaj of this.pravila.osvjezi(dt, this.smjer())) this.najavi(dogadaj);
    this.prikazi();
    if (this.pravila.gotovo) this.zavrsi(ocjenaPoBroju(this.pravila.ulovljeno, this.podaci.okruglica));
  }

  /** Tipke i gumbi, ili prst koji žlicu vuče za sobom. */
  private smjer(): number {
    const { smjer } = this.kontrole;
    const prst = this.input.activePointer;
    if (smjer || !prst.isDown) return smjer;
    const d = prst.x - this.pravila.x;
    return Math.abs(d) < 5 ? 0 : Math.sign(d);
  }

  private najavi({ sto, x }: DogadajLonca): void {
    const { natpisi } = this.podaci;
    if (sto === 'okruglica') {
      sviraj('pogodak');
      this.iskoci(x, natpisi.ulov, OSNOVNE.zlatna);
    } else if (sto === 'papricica') {
      sviraj('cvrcanje');
      this.iskoci(x, natpisi.ljuto[(this.pravila.ljutih - 1) % natpisi.ljuto.length]!, '#ffb3a0');
      if (!manjePokreta()) this.cameras.main.shake(140, 0.005);
    } else sviraj('kap');
  }

  private prikazi(): void {
    const { pravila } = this;
    pravila.padalice.forEach((p, i) => {
      const dokle = pravila.dokle(p);
      const slika = this.slike[i]!;
      // Promašena još nestane u juhi.
      slika.setVisible(dokle > 0 && dokle < 1.12 && !(p.gotova && Math.abs(p.x - pravila.x) <= this.podaci.polje));
      slika.setPosition(Math.round(p.x), Math.round(VRH + dokle * (ZLICA_Y - VRH))).setAngle(p.vrsta === 'papricica' ? Math.round(pravila.vrijeme * 160) % 360 : 0);
    });
    this.zlica.setPosition(Math.round(pravila.x) - KUTLACA, ZLICA_Y - 4);
    this.nacrtajParu();

    const { natpisi, okruglica } = this.podaci;
    const cilj = pravila.ulovljeno < okruglica.prolaz ? okruglica.prolaz : okruglica.odlicno;
    this.natpisVrijeme.setText(this.jos(Math.max(0, pravila.trajanje - pravila.vrijeme))).setX(8);
    this.natpisBroj.setText(popuni(natpisi.okruglice, { broj: pravila.ulovljeno })).setTint(boja(OSNOVNE.zlatna));
    this.natpisBroj.x = Math.round((SIRINA - this.natpisBroj.width) / 2);
    this.natpisCilj.setText(popuni(natpisi.cilj, { broj: cilj }));
    this.natpisCilj.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisCilj.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x, width } of [this.natpisVrijeme, this.natpisBroj, this.natpisCilj]) this.podloge.fillRect(x - 4, 18, width + 8, 12);
  }

  /** Para se digne iz lonca u kvadratićima; uvijek je tanja pri vrhu, da igra nikad nije sasvim slijepa. */
  private nacrtajParu(): void {
    const { para, vrijeme } = this.pravila;
    const g = this.para.clear();
    if (!para) return;
    const jacina = Math.min(1, para * 2.4);
    for (let y = 30; y < VISINA; y += 10) {
      for (let x = -10; x < SIRINA; x += 10) {
        const val = Math.sin(x * 0.045 + y * 0.03 + (manjePokreta() ? 0 : vrijeme * 3)) * 0.12;
        g.fillStyle(0xf4d4c4, Math.max(0, Math.min(0.94, (0.62 + (y / VISINA) * 0.3 + val) * jacina))).fillRect(x, y, 10, 10);
      }
    }
  }

  private iskoci(x: number, tekst: string, hex: string): void {
    const znak = napisi(this, x, ZLICA_Y - 14, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    znak.x = Phaser.Math.Clamp(x, znak.width / 2 + 4, SIRINA - znak.width / 2 - 4);
    this.tweens.add({ targets: znak, y: znak.y - 16, alpha: { from: 1, to: 0 }, duration: 750, onComplete: () => znak.destroy() });
  }
}

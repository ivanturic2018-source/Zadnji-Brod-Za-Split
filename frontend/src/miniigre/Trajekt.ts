import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { PRIVEZAN } from '../grafika/hongkong';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { manjePokreta, SIRINA } from '../sustavi/ekran';
import { ocjenaPoUdarcima } from '../sustavi/pravila';
import { DUBINA_REDA, GAT, Pristajanje, type DogadajPristajanja } from '../sustavi/pristajanje';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { dobaDana } from '../sustavi/vrijeme';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const ZASTAVA = { x: 160, y: 24 };

/** Preko zaljeva do broda: trajekt klizi, vjetar gura, a mjesto uz gat svaki je put uže. */
export class Trajekt extends MiniIgra<'trajekt'> {
  private pravila!: Pristajanje;
  private trajekt!: Phaser.GameObjects.Image;
  private privezani: Phaser.GameObjects.Image[] = [];
  private dzunke: Phaser.GameObjects.Image[] = [];
  private trag!: Phaser.GameObjects.Graphics;
  private oznaka!: Phaser.GameObjects.Graphics;
  private vjetar!: Phaser.GameObjects.Graphics;
  private podloge!: Phaser.GameObjects.Graphics;
  private natpisPristan!: Phaser.GameObjects.BitmapText;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisUdarci!: Phaser.GameObjects.BitmapText;
  private svjetlo = 0xffffff;
  private proslo: { x: number; y: number }[] = [];

  constructor() {
    super('trajekt');
  }

  protected pripremi(): void {
    this.pravila = new Pristajanje(this.podaci);
    this.svjetlo = SVJETLO[dobaDana(igra.sada.minute, this.mjesto)];
    this.add.image(0, 0, 'luka-odozgo').setOrigin(0).setTint(this.svjetlo);
    this.trag = this.add.graphics().setDepth(1);
    this.oznaka = this.add.graphics().setDepth(2);
    this.trajekt = this.add.image(0, 0, 'trajekt-odozgo').setDepth(6).setTint(this.svjetlo);
    this.vjetar = this.add.graphics().setDepth(8);
    this.privezani = [];
    this.dzunke = [];
    this.proslo = [];
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    [this.natpisPristan, this.natpisVrijeme, this.natpisUdarci] = [natpis(), natpis(), natpis()];
    this.slozi();
    this.prikazi(0, 0);
  }

  /** Brodovi uz gat, lijevo i desno od slobodnog mjesta, sve do ruba ekrana. */
  private slozi(): void {
    for (const brod of [...this.privezani, ...this.dzunke]) brod.destroy();
    const { mjestoX, pristan, redni, dzunke } = this.pravila;
    const pola = pristan.mjesto / 2;
    this.privezani = [];
    for (const strana of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const x = Math.round(mjestoX + strana * (pola + PRIVEZAN.sirina / 2 + i * (PRIVEZAN.sirina + 3)));
        if (x < -PRIVEZAN.sirina || x > SIRINA + PRIVEZAN.sirina) break;
        this.privezani.push(this.add.image(x, GAT, 'brod-privezan', (i + redni + (strana > 0 ? 1 : 0)) % 3).setOrigin(0.5, 0).setTint(this.svjetlo).setDepth(4));
      }
    }
    this.dzunke = dzunke.map(({ vx }) => this.add.image(0, 0, 'dzunka-odozgo', 0).setFlipX(vx < 0).setTint(this.svjetlo).setDepth(5));
  }

  protected odigraj(dt: number): void {
    // Pritisci strelica ovdje se drže, pa zapamćeni ne smiju čekati za poslije.
    this.kontrole.okomito();
    if (!this.traje) return;
    const { smjer, smjerOkomito } = this.kontrole;
    this.najavi(this.pravila.osvjezi(dt, smjer, smjerOkomito));
    this.prikazi(smjer, smjerOkomito);
    if (this.pravila.gotovo) this.zavrsi(this.pravila.stigao ? ocjenaPoUdarcima(this.pravila.udaraca, this.podaci.udaraca) : 'lose');
  }

  private najavi(dogadaj: DogadajPristajanja): void {
    const { natpisi, pristani } = this.podaci;
    const { x, y, udaraca, redni } = this.pravila;
    if (!dogadaj) return;
    if (dogadaj === 'krece') {
      this.slozi();
      this.tweens.add({ targets: this.privezani, alpha: { from: 0, to: 1 }, duration: 300 });
      this.proslo = [];
      this.reci(natpisi.krece, x, y - 20, OSNOVNE.krema);
      return;
    }
    if (dogadaj === 'pristao') {
      sviraj(redni === pristani.length - 1 ? 'sirena' : 'brodsko-zvono');
      this.reci(natpisi.pristao, x, y + 34, OSNOVNE.zlatna);
      return;
    }
    sviraj('udarac');
    sviraj('pljusak');
    if (!manjePokreta()) this.cameras.main.shake(130, 0.006);
    this.reci(dogadaj === 'tvrdo' ? natpisi.tvrdo : natpisi.udarac[(udaraca - 1) % natpisi.udarac.length]!, x, y + 34, '#ffb3a0');
  }

  private prikazi(smjerX: number, smjerY: number): void {
    const { x, y, vx, vjetar, vrijeme, mjestoX, pristan, stoji, odlazi, redni, udaraca, dzunke } = this.pravila;
    this.trajekt.setPosition(Math.round(x), Math.round(y)).setAngle(Math.round(vx * 0.12));
    dzunke.forEach((d, i) => this.dzunke[i]?.setPosition(Math.round(d.x), Math.round(d.y)).setFrame(Math.floor(vrijeme * 2) % 2));

    // Pjena ostaje na strani suprotnoj od one na koju se gura
    this.proslo.unshift({ x, y });
    this.proslo.length = Math.min(this.proslo.length, 26);
    const t = this.trag.clear();
    this.proslo.forEach((p, i) => {
      if (i % 3 === 0) t.fillStyle(0xffffff, 0.42 - i * 0.015).fillCircle(Math.round(p.x), Math.round(p.y) + 10, 2 + i * 0.16);
    });
    if (!stoji && !odlazi && this.traje) {
      t.fillStyle(0xffffff, 0.8);
      if (smjerY < 0) t.fillRect(x - 5, y + 18, 10, 3 + (Math.floor(vrijeme * 16) % 3));
      if (smjerY > 0) t.fillRect(x - 5, y - 22, 10, 3);
      if (smjerX) t.fillRect(x - smjerX * 14 - 1, y - 6, 3, 12);
    }

    // Slobodno mjesto: isprekidan okvir i strelica prema gatu
    const pola = pristan.mjesto / 2;
    const o = this.oznaka.clear().setVisible(!stoji && !odlazi).fillStyle(boja(OSNOVNE.zlatna), 0.65 + Math.sin(vrijeme * 6) * 0.3);
    for (let k = GAT + 3; k < GAT + DUBINA_REDA; k += 8) o.fillRect(Math.round(mjestoX - pola + 1), k, 1, 5).fillRect(Math.round(mjestoX + pola - 2), k, 1, 5);
    const skok = Math.floor(vrijeme * 3) % 2;
    for (let k = 0; k < 5; k++) o.fillRect(Math.round(mjestoX) - k, GAT + DUBINA_REDA + 5 + k - skok, k * 2 + 1, 1);

    // Zastavica i pruge pokazuju kamo vjetar gura
    const jako = vjetar / 28;
    const v = this.vjetar.clear();
    v.fillStyle(boja(OSNOVNE.obrub)).fillRect(ZASTAVA.x, ZASTAVA.y - 6, 1, 14);
    v.fillStyle(0xe8392f).fillRect(ZASTAVA.x + (jako < 0 ? Math.round(jako * 16) : 1), ZASTAVA.y - 6, Math.max(2, Math.abs(Math.round(jako * 16))), 5);
    if (!manjePokreta()) {
      v.fillStyle(0xffffff, Math.min(0.5, Math.abs(jako) * 0.5));
      for (let i = 0; i < 7; i++) v.fillRect(Math.round((((i * 61 + Math.sign(vjetar) * vrijeme * 130) % 360) + 360) % 360) - 20, 92 + ((i * 23) % 80), 16, 1);
    }

    const { natpisi, pristani, trajanje } = this.podaci;
    this.natpisPristan.setText(popuni(natpisi.pristan, { broj: Math.min(redni + 1, pristani.length), ukupno: pristani.length })).setX(8);
    this.natpisVrijeme.setText(this.jos(Math.max(0, trajanje - vrijeme)));
    this.natpisUdarci.setText(popuni(natpisi.udarci, { broj: udaraca })).setTint(boja(udaraca <= this.podaci.udaraca.odlicno ? OSNOVNE.zlatna : OSNOVNE.krema));
    this.natpisUdarci.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisUdarci.width;
    this.natpisVrijeme.x = 96;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x: od, width } of [this.natpisPristan, this.natpisVrijeme, this.natpisUdarci]) this.podloge.fillRect(od - 4, 18, width + 8, 12);
  }

  private reci(tekst: string, x: number, y: number, hex: string): void {
    const natpis = napisi(this, 0, y, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    natpis.x = Phaser.Math.Clamp(x, natpis.width / 2 + 4, SIRINA - natpis.width / 2 - 4);
    this.tweens.add({ targets: natpis, y: y - 12, alpha: { from: 1, to: 0 }, duration: 1200, onComplete: () => natpis.destroy() });
  }
}

import Phaser from 'phaser';
import { SMJEROVA } from '../grafika/drift';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { Drift as Pravila, iduciZavoj, SVIJET } from '../sustavi/drift';
import { manjePokreta, SIRINA, VISINA } from '../sustavi/ekran';
import { ocjenaPoBroju } from '../sustavi/pravila';
import { popuni } from '../sustavi/tekst';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Koliko sekundi unaprijed gleda kamera i koliko brzo se tamo pomakne. */
const POGLED = 0.6;
const KAMERA = 4;
const DUBINA_TRAGA = 1;
const DUBINA_AUTA = 10;
/** Koliko dugo treba voziti krivo da se to i kaže. */
const KRIVO_NAKON = 0.6;
const JOZO = { x: 141, y: 32 };

/** Finale prvenstva odozgo: volan, ručna kočnica i bodovi za lijepo klizanje. */
export class Drift extends MiniIgra<'drift'> {
  private pravila!: Pravila;
  private auto!: Phaser.GameObjects.Image;
  private farovi!: Phaser.GameObjects.Graphics;
  private tragovi!: Phaser.GameObjects.RenderTexture;
  private strelica!: Phaser.GameObjects.Image;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisBodovi!: Phaser.GameObjects.BitmapText;
  private natpisSuparnik!: Phaser.GameObjects.BitmapText;
  private natpisNiz!: Phaser.GameObjects.BitmapText;
  private natpisKrivo!: Phaser.GameObjects.BitmapText;
  private podloge!: Phaser.GameObjects.Graphics;
  /** Točan položaj kamere; crta se na cijelim pikselima. */
  private pogled = { x: 0, y: 0 };
  private krenuo = false;
  private krivo = 0;
  /** Koliko do idućeg oblačića dima, zvuka gume i zvuka motora. */
  private doDima = 0;
  private doSkripe = 0;
  private doMotora = 0;

  constructor() {
    super('drift');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.krenuo = false;
    this.krivo = this.doDima = this.doSkripe = this.doMotora = 0;
    this.add.image(0, 0, 'drift-staza').setOrigin(0);
    this.tragovi = this.add.renderTexture(0, 0, SVIJET.sirina, SVIJET.visina).setOrigin(0).setDepth(DUBINA_TRAGA);
    this.farovi = this.add.graphics().setDepth(DUBINA_AUTA - 1);
    this.auto = this.add.image(0, 0, 'autic-odozgo', 0).setDepth(DUBINA_AUTA);
    this.cameras.main.setBounds(0, 0, SVIJET.sirina, SVIJET.visina);

    const naEkranu = <T extends Phaser.GameObjects.Components.ScrollFactor & Phaser.GameObjects.Components.Depth>(dio: T): T => dio.setScrollFactor(0).setDepth(DUBINA.oznake);
    this.podloge = naEkranu(this.add.graphics());
    const natpis = (hex: string) => naEkranu(napisi(this, 0, 17, '', hex));
    this.natpisVrijeme = natpis(OSNOVNE.krema);
    this.natpisBodovi = natpis(OSNOVNE.zlatna);
    this.natpisSuparnik = natpis(OSNOVNE.krema);
    this.natpisKrivo = natpis('#ffb3a0').setText(this.podaci.natpisi.krivo).setY(56).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setVisible(false);
    this.natpisKrivo.x = Math.round((SIRINA - this.natpisKrivo.width) / 2);
    naEkranu(this.add.image(JOZO.x, JOZO.y, 'jozo', 0).setOrigin(0));
    this.strelica = naEkranu(this.add.image(JOZO.x + 19, JOZO.y, 'strelica-zavoj', 0).setOrigin(0));
    this.natpisNiz = napisi(this, 0, 0, '', OSNOVNE.zlatna).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake - 1);
    this.prikazi(1);
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    if (!this.krenuo) {
      this.krenuo = true;
      sviraj('zvizdaljka');
      this.reci(this.podaci.natpisi.kreni, OSNOVNE.zlatna);
    }
    const prije = this.pravila.niz;
    const dogadaj = this.pravila.osvjezi(dt, { smjer: this.kontrole.smjer, rucna: this.kontrole.drziRadnju });
    const { natpisi, bodova } = this.podaci;
    if (dogadaj === 'udarac') {
      sviraj('udarac');
      if (!manjePokreta()) this.cameras.main.shake(140, 0.006);
      if (prije >= 5) this.reci(natpisi.propalo, '#ffb3a0');
    }
    if (dogadaj === 'upisano' && prije >= 5) {
      sviraj('pogodak');
      this.reci(popuni(natpisi.upisano, { broj: Math.round(prije) }), OSNOVNE.zlatna);
    }
    this.krivo = this.pravila.krivo ? this.krivo + dt : 0;
    this.cuj(dt);
    this.prikazi(dt);
    if (!this.pravila.gotovo) return;
    this.natpisNiz.setText('');
    if (this.pravila.uCilju) sviraj('navijanje');
    this.zavrsi(this.pravila.uCilju ? ocjenaPoBroju(this.pravila.bodova, bodova) : 'lose');
  }

  /** Motor bruji više što je brži, a guma cvili dok klizi. */
  private cuj(dt: number): void {
    const { brzina, klizi, klizanje } = this.pravila;
    this.doMotora -= dt;
    this.doSkripe -= dt;
    if (this.doMotora <= 0) {
      this.doMotora = 0.13;
      sviraj('motor', 0.8 + brzina / 110);
    }
    if (klizi && this.doSkripe <= 0) {
      this.doSkripe = 0.2;
      sviraj('skripa', 0.85 + Math.min(0.5, Math.abs(klizanje) * 0.4));
    }
  }

  private prikazi(dt: number): void {
    const { x, y, kut, brzina, klizi, niz, puta, bodova, vrijeme, tocka } = this.pravila;
    const korak = (Math.PI * 2) / SMJEROVA;
    const kadar = ((Math.round(kut / korak) % SMJEROVA) + SMJEROVA) % SMJEROVA;
    this.auto.setPosition(Math.round(x), Math.round(y)).setFrame(kadar);
    this.pogledaj(dt);
    this.upaliFarove();
    if (klizi) this.ostaviTrag(dt);

    const { natpisi, trajanje, bodova: prag } = this.podaci;
    const iduci = (['prolaz', 'odlicno'] as const).find((ocjena) => bodova < prag[ocjena]);
    this.natpisVrijeme.setText(this.jos(Math.max(0, trajanje - vrijeme))).setX(8);
    this.natpisBodovi.setText(popuni(natpisi.bodovi, { broj: bodova }));
    this.natpisBodovi.x = Math.round((SIRINA - this.natpisBodovi.width) / 2);
    this.natpisSuparnik.setText(iduci ? popuni(natpisi.suparnik, { ime: natpisi.suparnici[iduci], broj: prag[iduci] }) : natpisi.vodi);
    this.natpisSuparnik.setTint(boja(iduci ? OSNOVNE.krema : OSNOVNE.zlatna));
    this.natpisSuparnik.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisSuparnik.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x: lijevo, width } of [this.natpisVrijeme, this.natpisBodovi, this.natpisSuparnik]) this.podloge.fillRect(lijevo - 4, 18, width + 8, 12);
    this.podloge.fillRect(JOZO.x - 2, JOZO.y - 1, 40, 19);

    this.natpisNiz.setText(niz >= 1 ? popuni(puta > 1 ? natpisi.nizPuta : natpisi.niz, { broj: Math.round(niz), puta }) : '').setPosition(Math.round(x), Math.round(y) - 16);
    this.natpisKrivo.setVisible(this.krivo > KRIVO_NAKON);
    this.pokaziZavoj(tocka, brzina);
  }

  /** Suvozač drži strelicu za ono što tek dolazi. */
  private pokaziZavoj(tocka: number, brzina: number): void {
    const zavoj = iduciZavoj(tocka, Math.round(14 + brzina / 7));
    this.strelica.setFrame(!zavoj ? 0 : zavoj.ostro ? 2 : 1).setFlipX(zavoj?.smjer === -1);
  }

  private pogledaj(dt: number): void {
    const { x, y, kut, brzina } = this.pravila;
    const kamera = this.cameras.main;
    const ciljX = Phaser.Math.Clamp(x + Math.cos(kut) * brzina * POGLED - SIRINA / 2, 0, SVIJET.sirina - SIRINA);
    const ciljY = Phaser.Math.Clamp(y + Math.sin(kut) * brzina * POGLED * 0.6 - VISINA / 2 - 8, 0, SVIJET.visina - VISINA);
    const udio = dt >= 1 ? 1 : 1 - Math.exp(-KAMERA * dt);
    this.pogled = dt >= 1 ? { x: ciljX, y: ciljY } : { x: this.pogled.x + (ciljX - this.pogled.x) * udio, y: this.pogled.y + (ciljY - this.pogled.y) * udio };
    kamera.setScroll(Math.round(this.pogled.x), Math.round(this.pogled.y));
  }

  private upaliFarove(): void {
    const { x, y, kut } = this.pravila;
    this.farovi.clear();
    for (const [duljina, sirina, jacina] of [[96, 0.34, 0.05], [80, 0.27, 0.05], [58, 0.2, 0.07]] as const) {
      const tocka = (odmak: number, r: number) => ({ x: x + Math.cos(kut + odmak) * r, y: y + Math.sin(kut + odmak) * r });
      const [a, b, c, d] = [tocka(-0.5, 12), tocka(-sirina, duljina), tocka(sirina, duljina), tocka(0.5, 12)];
      this.farovi.fillStyle(0xfff2c0, jacina).fillPoints([a, b, c, d].map(({ x: px, y: py }) => new Phaser.Math.Vector2(px, py)), true);
    }
  }

  /** Dvije crte od stražnjih guma i dim koji ostane za njima. */
  private ostaviTrag(dt: number): void {
    const { x, y, kut } = this.pravila;
    for (const strana of [-1, 1]) {
      const tx = x - Math.cos(kut) * 7 - Math.sin(kut) * 6 * strana;
      const ty = y - Math.sin(kut) * 7 + Math.cos(kut) * 6 * strana;
      this.tragovi.fill(0x1b1626, 0.35, Math.round(tx) - 1, Math.round(ty) - 1, 2, 2);
    }
    this.doDima -= dt;
    if (this.doDima > 0 || manjePokreta()) return;
    this.doDima = 0.05;
    const dim = this.add
      .image(x - Math.cos(kut) * 11 + Phaser.Math.Between(-4, 4), y - Math.sin(kut) * 11 + Phaser.Math.Between(-4, 4), 'dim', 0)
      .setDepth(DUBINA_AUTA + 1);
    this.tweens.addCounter({ from: 0, to: 2.9, duration: 420, onUpdate: (t) => dim.setFrame(Math.floor(t.getValue() ?? 0)), onComplete: () => dim.destroy() });
  }

  private reci(tekst: string, hex: string): void {
    const { x, y } = this.pravila;
    const natpis = napisi(this, 0, Math.round(y) - 26, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake - 1);
    const { scrollX } = this.cameras.main;
    natpis.x = Phaser.Math.Clamp(Math.round(x), scrollX + natpis.width / 2 + 4, scrollX + SIRINA - natpis.width / 2 - 4);
    this.tweens.add({ targets: natpis, y: natpis.y - 14, alpha: { from: 1, to: 0 }, duration: 1000, onComplete: () => natpis.destroy() });
  }
}

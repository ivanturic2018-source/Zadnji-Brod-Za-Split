import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { UTRKA_TRAKE } from '../grafika/peking';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { manjePokreta, SIRINA } from '../sustavi/ekran';
import { Krajolik } from '../sustavi/krajolik';
import type { Ocjena } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { Utrka as Pravila } from '../sustavi/utrka';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const MATE_X = 84;
/** Baka vozi uza zid, izvan traka, i ne smeta nikome. */
const BAKA_Y = 108;
const JOZO = { x: 24, y: -27 };
/** Crta napretka na vrhu ekrana: kulen, baka i kula na kraju. */
const CRTA = { x: 110, y: 23, sirina: 100 };

/** Visina na ekranu za položaj između dvije trake. */
function visina(traka: number): number {
  const i = Math.min(1, Math.floor(traka));
  return UTRKA_TRAKE[i]! + (UTRKA_TRAKE[i + 1]! - UTRKA_TRAKE[i]!) * (traka - i);
}

/** Utrka do kule: tko vozi bez sudara, sve je brži, a baka vozi kao uvijek. */
export class Utrka extends MiniIgra<'utrka'> {
  private pravila!: Pravila;
  private krajolik!: Krajolik;
  private mate!: Phaser.GameObjects.Sprite;
  private jozo!: Phaser.GameObjects.Sprite;
  private baka!: Phaser.GameObjects.Sprite;
  private kula!: Phaser.GameObjects.Image;
  private prepreke: Phaser.GameObjects.Sprite[] = [];
  private crtez!: Phaser.GameObjects.Graphics;
  private brzo!: Phaser.GameObjects.Graphics;
  private kulenZnak!: Phaser.GameObjects.Image;
  private natpisVodi!: Phaser.GameObjects.BitmapText;
  private natpisSudari!: Phaser.GameObjects.BitmapText;
  private punZalet = false;

  constructor() {
    super('utrka');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.punZalet = false;
    this.krajolik = new Krajolik(this, igra.sada.minute, [
      { slika: 'polja-daleko', brzina: 0.12 },
      { slika: 'ulica-zid', brzina: 0.8 },
      { slika: 'ulica-cesta', brzina: 1 },
    ], this.mjesto);
    const { svjetlo } = this.krajolik;
    const { put } = this.podaci;
    this.kula = this.add.image(MATE_X + put + 60, 104, 'kula-bubnjeva').setOrigin(0.5, 1).setTint(svjetlo).setDepth(1);
    this.baka = this.add.sprite(MATE_X, BAKA_Y, 'baka-bicikl', 0).setOrigin(0.5, 1).setTint(svjetlo).setDepth(BAKA_Y);
    this.prepreke = this.pravila.prepreke.map(({ vrsta, izgled }) => this.add.sprite(-80, 0, vrsta === 'bicikl' ? `biciklist-${izgled}` : 'sanduk-voca', vrsta === 'bicikl' ? 0 : izgled % 3).setOrigin(0.5, 1).setTint(svjetlo));
    this.mate = this.add.sprite(MATE_X, 0, 'mate-bicikl', 0).setOrigin(0.5, 1).setTint(svjetlo);
    this.jozo = this.add.sprite(0, 0, 'jozo', 0).setOrigin(0.5, 1).setTint(svjetlo);
    this.brzo = this.add.graphics().setDepth(176);
    this.crtez = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    [this.natpisVodi, this.natpisSudari] = [natpis(), natpis()];
    this.kulenZnak = this.add.image(0, CRTA.y, 'kulen').setDepth(DUBINA.oznake + 1);
    this.prikazi();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const prije = this.pravila.x;
    const { natpisi } = this.podaci;
    const dogadaj = this.pravila.osvjezi(dt, { traka: this.kontrole.okomito(), zvono: this.kontrole.radnja() });
    this.krajolik.pomakni(this.pravila.x - prije);
    if (dogadaj === 'zvono') {
      sviraj('bicikl');
      this.reci(natpisi.zvono, OSNOVNE.krema);
    }
    if (dogadaj === 'sudar') {
      sviraj('udarac');
      if (!manjePokreta()) this.cameras.main.shake(140, 0.006);
      this.reci(natpisi.sudar[(this.pravila.sudara - 1) % natpisi.sudar.length]!, '#ffb3a0');
    }
    const pun = this.pravila.zalet === 1;
    if (pun && !this.punZalet) {
      sviraj('pogodak');
      this.reci(natpisi.zalet, OSNOVNE.zlatna);
    }
    this.punZalet = pun;
    this.prikazi();
    if (!this.pravila.gotovo) return;
    if (this.pravila.stigao) sviraj('navijanje');
    this.zavrsi(this.ocjena());
  }

  /** Odlično je stići prije bake, a prolaz malo iza nje. */
  private ocjena(): Ocjena {
    const { stigao, vrijeme, bakinoVrijeme } = this.pravila;
    if (!stigao) return 'lose';
    if (vrijeme < bakinoVrijeme) return 'odlicno';
    return vrijeme <= bakinoVrijeme + this.podaci.kasni.prolaz ? 'prolaz' : 'lose';
  }

  private prikazi(): void {
    const { x, polozaj, posrce, vrijeme, bakaX, sudara, prepreke, brzina, zalet } = this.pravila;
    const y = Math.round(visina(polozaj));
    const pedala = (faza: number, koliko: number) => Math.floor(faza * koliko) % 2;
    // Od sudara se bicikl trese, a dok juri, malo poskakuje.
    this.mate.setPosition(MATE_X + (posrce ? Math.round(Math.sin(vrijeme * 50) * 2) : 0), y).setDepth(y).setFrame(this.traje ? pedala(x, 0.07) : 0).setAngle(posrce ? 6 : 0);
    this.jozo.setPosition(MATE_X + JOZO.x - 4, y + JOZO.y - (pedala(x, 0.05) && this.traje ? 1 : 0)).setDepth(y + 0.5);
    this.baka.setPosition(Math.round(MATE_X + bakaX - x), BAKA_Y).setFrame(this.traje ? pedala(vrijeme, 7) : 0);
    this.kula.setX(Math.round(MATE_X + this.podaci.put + 60 - x));
    prepreke.forEach((p, i) => {
      const slika = this.prepreke[i]!;
      const ekranX = Math.round(MATE_X + p.x - x);
      const vidi = ekranX > -40 && ekranX < SIRINA + 40;
      slika.setVisible(vidi);
      if (!vidi) return;
      const cilj = UTRKA_TRAKE[p.traka]!;
      // Biciklist kojeg se makne zvonom skrene, ne preskoči.
      const sada = slika.y ? slika.y + Phaser.Math.Clamp(cilj - slika.y, -3, 3) : cilj;
      slika.setPosition(ekranX, sada).setDepth(sada);
      if (p.vrsta === 'bicikl') slika.setFrame(pedala(vrijeme + i * 0.3, 4));
    });

    this.brzo.clear();
    if (zalet > 0.6 && !manjePokreta()) {
      this.brzo.fillStyle(0xffffff, 0.35);
      for (let i = 0; i < 6; i++) this.brzo.fillRect(Math.round(SIRINA - ((x * 1.7 + i * 71) % (SIRINA + 40))), y - 34 + ((i * 13) % 34), 18, 1);
    }

    const { natpisi, put } = this.podaci;
    this.natpisVodi.setText(x >= bakaX ? natpisi.vodis : natpisi.kasnis).setTint(boja(x >= bakaX ? OSNOVNE.zlatna : '#ffb3a0')).setX(8);
    this.natpisSudari.setText(popuni(natpisi.sudari, { broj: sudara }));
    this.natpisSudari.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisSudari.width;
    const g = this.crtez.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x: od, width } of [this.natpisVodi, this.natpisSudari]) g.fillRect(od - 4, 18, width + 8, 12);
    g.fillRect(CRTA.x - 8, 18, CRTA.sirina + 16, 12);
    const naCrti = (gdje: number) => Math.round(CRTA.x + (CRTA.sirina * Math.min(put, gdje)) / put);
    g.fillStyle(boja(OSNOVNE.plocaTekst)).fillRect(CRTA.x, CRTA.y, CRTA.sirina, 1).fillStyle(boja(OSNOVNE.zlatna)).fillRect(CRTA.x + CRTA.sirina, CRTA.y - 4, 2, 9);
    g.fillStyle(boja(OSNOVNE.obrub)).fillCircle(naCrti(bakaX), CRTA.y, 4).fillStyle(0xe0453a).fillCircle(naCrti(bakaX), CRTA.y, 3);
    this.kulenZnak.setX(naCrti(x));
    // Punjenje zaleta ispod bicikla
    g.fillStyle(boja(OSNOVNE.obrub), 0.6).fillRect(MATE_X - 16, y + 2, 32, 3).fillStyle(boja(brzina > this.podaci.brzina * 1.3 ? OSNOVNE.zlatna : '#8fd04f')).fillRect(MATE_X - 15, y + 3, Math.round(30 * zalet), 1);
  }

  private reci(tekst: string, hex: string): void {
    const natpis = napisi(this, MATE_X, this.mate.y - 44, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: natpis, y: natpis.y - 12, alpha: { from: 1, to: 0 }, duration: 850, onComplete: () => natpis.destroy() });
  }
}

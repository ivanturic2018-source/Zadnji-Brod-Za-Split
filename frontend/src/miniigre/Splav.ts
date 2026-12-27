import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { manjePokreta, SIRINA, VISINA } from '../sustavi/ekran';
import { ocjenaPoUdarcima } from '../sustavi/pravila';
import { POLA_RIJEKE, Splav as Pravila, type DogadajSplavi } from '../sustavi/splav';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { dobaDana } from '../sustavi/vrijeme';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Gdje je splav na ekranu; rijeka dolazi odozgo. */
const SPLAV_Y = 134;
const SREDINA = SIRINA / 2;
const PIKSELA_U_METRU = 10;
const RED_OBALE = 3;
const GRMOVA_NA = 27;

interface Grm {
  s: number;
  x: number;
  slika: Phaser.GameObjects.Image;
}

/** Niz rijeku do kolodvora: kulen je kormilo, a stijene ne poznaju pravila prednosti. */
export class Splav extends MiniIgra<'splav'> {
  private pravila!: Pravila;
  private voda!: Phaser.GameObjects.TileSprite;
  private obala!: Phaser.GameObjects.Graphics;
  private pjena!: Phaser.GameObjects.Graphics;
  private splav!: Phaser.GameObjects.Container;
  private kormilo!: Phaser.GameObjects.Image;
  private prepreke: Phaser.GameObjects.Image[] = [];
  private grmovi: Grm[] = [];
  private pristan!: Phaser.GameObjects.Image;
  private podloge!: Phaser.GameObjects.Graphics;
  private natpisPut!: Phaser.GameObjects.BitmapText;
  private natpisUdarci!: Phaser.GameObjects.BitmapText;
  private svjetlo = 0xffffff;

  constructor() {
    super('splav');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.svjetlo = SVJETLO[dobaDana(igra.sada.minute, this.mjesto)];
    this.voda = this.add.tileSprite(0, 0, SIRINA, VISINA, 'voda-rijeka').setOrigin(0).setTint(this.svjetlo);
    this.pjena = this.add.graphics().setDepth(1);
    this.obala = this.add.graphics().setDepth(2);
    this.grmovi = [];
    for (let s = -60, i = 0; s < this.podaci.put + 160; s += GRMOVA_NA, i++) {
      const strana = i % 2 ? 1 : -1;
      const x = strana * (POLA_RIJEKE + 20 + ((i * 37) % 42));
      this.grmovi.push({ s: s + ((i * 13) % 17), x, slika: this.add.image(0, -40, 'grm-obala', (i * 5) % 7 === 0 ? 2 : i % 3 ? 0 : 1).setTint(this.svjetlo).setDepth(3) });
    }
    this.prepreke = this.pravila.prepreke.map(({ vrsta, izgled }) => this.add.image(0, -40, vrsta === 'bivol' ? 'bivol-odozgo' : 'stijena-rijeka', izgled).setTint(this.svjetlo).setDepth(4));
    this.pristan = this.add.image(0, -60, 'pristan').setOrigin(0, 0.5).setTint(this.svjetlo).setDepth(4);

    this.kormilo = this.add.image(0, 19, 'kormilo').setOrigin(0.5, 0.05).setTint(this.svjetlo);
    this.splav = this.add.container(SREDINA, SPLAV_Y, [this.kormilo, this.add.image(0, 0, 'splav-odozgo').setTint(this.svjetlo)]).setDepth(5);
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    [this.natpisPut, this.natpisUdarci] = [natpis(), natpis()];
    this.prikazi(0);
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const { smjer } = this.kontrole;
    this.najavi(this.pravila.osvjezi(dt, smjer));
    this.prikazi(smjer);
    if (this.pravila.gotovo) this.zavrsi(this.pravila.stigao ? ocjenaPoUdarcima(this.pravila.udaraca, this.podaci.udaraca) : 'lose');
  }

  private najavi(dogadaj: DogadajSplavi): void {
    const { natpisi } = this.podaci;
    if (!dogadaj) return;
    if (dogadaj === 'cilj') {
      sviraj('zvono');
      return;
    }
    sviraj(dogadaj === 'brzak' ? 'pljusak' : 'udarac');
    if (dogadaj !== 'brzak') {
      sviraj('pljusak');
      if (!manjePokreta()) this.cameras.main.shake(130, 0.006);
    }
    const tekst = dogadaj === 'udarac' ? natpisi.udarac[(this.pravila.udaraca - 1) % natpisi.udarac.length]! : natpisi[dogadaj];
    const natpis = napisi(this, this.splav.x, SPLAV_Y - 30, tekst, dogadaj === 'brzak' ? OSNOVNE.krema : '#ffb3a0').setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: natpis, y: natpis.y - 14, alpha: { from: 1, to: 0 }, duration: 1100, onComplete: () => natpis.destroy() });
  }

  /** Sredina rijeke na ekranu, za udaljenost niz rijeku. */
  private sredina(s: number): number {
    return SREDINA + this.pravila.zavoj(s);
  }

  private prikazi(smjer: number): void {
    const { s, x, vx, posrce, vrijeme, udaraca, prepreke } = this.pravila;
    const naEkranu = (gdje: number) => Math.round(SPLAV_Y - (gdje - s));
    const vidi = (gdje: number) => gdje - s < SPLAV_Y + 40 && gdje - s > -(VISINA - SPLAV_Y) - 40;
    this.voda.tilePositionY = -Math.floor(s);
    this.splav.setPosition(Math.round(this.sredina(s) + x), SPLAV_Y + (posrce ? Math.round(Math.sin(vrijeme * 40)) : 0)).setAngle(Math.round(vx * 0.16));
    this.kormilo.setAngle(-smjer * 32 + Math.round(Math.sin(vrijeme * 5) * 3));

    this.nacrtajObale();
    this.nacrtajPjenu();
    for (const { s: gdje, x: odmak, slika } of this.grmovi) slika.setVisible(vidi(gdje)).setPosition(Math.round(this.sredina(gdje) + odmak), naEkranu(gdje));
    prepreke.forEach((p, i) => {
      const slika = this.prepreke[i]!;
      slika.setVisible(vidi(p.s)).setPosition(Math.round(this.sredina(p.s) + p.x), naEkranu(p.s));
      if (p.vrsta === 'bivol') slika.setFrame(Math.floor(vrijeme * 2) % 2).setAngle(p.vx > 0 ? 24 : -24);
    });
    const { put, natpisi, udaraca: prag } = this.podaci;
    this.pristan.setPosition(Math.round(this.sredina(put) + POLA_RIJEKE - 54), naEkranu(put));

    this.natpisPut.setText(popuni(natpisi.put, { broj: Math.ceil(Math.max(0, put - s) / PIKSELA_U_METRU) })).setX(8);
    this.natpisUdarci.setText(popuni(natpisi.udarci, { broj: udaraca })).setTint(boja(udaraca <= prag.odlicno ? OSNOVNE.zlatna : OSNOVNE.krema));
    this.natpisUdarci.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisUdarci.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x: od, width } of [this.natpisPut, this.natpisUdarci]) this.podloge.fillRect(od - 4, 18, width + 8, 12);
  }

  /** Obale se crtaju red po red, jer rijeka vijuga. */
  private nacrtajObale(): void {
    const { s } = this.pravila;
    const g = this.obala.clear();
    // Boje se množe svjetlom doba dana, kao i slike.
    const osvijetli = (hex: string) => {
      const kanal = (pomak: number) => Math.round((((boja(hex) >> pomak) & 255) * ((this.svjetlo >> pomak) & 255)) / 255) << pomak;
      return kanal(16) + kanal(8) + kanal(0);
    };
    const [trava, rub, pijesak, voda] = ['#7fae56', '#a4cc6a', '#e0cc94', '#e4f6ee'].map(osvijetli) as [number, number, number, number];
    for (let y = 14; y < VISINA; y += RED_OBALE) {
      const c = Math.round(this.sredina(s + SPLAV_Y - y));
      const [l, d] = [c - POLA_RIJEKE, c + POLA_RIJEKE];
      g.fillStyle(trava).fillRect(0, y, l - 5, RED_OBALE).fillRect(d + 5, y, SIRINA - d - 5, RED_OBALE);
      g.fillStyle(rub).fillRect(l - 7, y, 3, RED_OBALE).fillRect(d + 4, y, 3, RED_OBALE);
      g.fillStyle(pijesak).fillRect(l - 4, y, 4, RED_OBALE).fillRect(d, y, 4, RED_OBALE);
      g.fillStyle(voda, 0.7).fillRect(l, y, 1, RED_OBALE).fillRect(d - 1, y, 1, RED_OBALE);
    }
  }

  /** Brzaci su bijele pruge koje bježe na onu stranu na koju i nose; iza splavi ostaje trag. */
  private nacrtajPjenu(): void {
    const { s, x, brzaci, vrijeme } = this.pravila;
    const g = this.pjena.clear();
    for (const { od, do: kraj, smjer } of brzaci) {
      if (kraj < s - 60 || od > s + SPLAV_Y + 10) continue;
      for (let i = 0; i < 60; i++) {
        const gdje = od + ((i * 71) % (kraj - od));
        const y = SPLAV_Y - (gdje - s);
        if (y < 12 || y > VISINA) continue;
        const u = ((i * 47 + vrijeme * 62 * smjer) % 184 + 184) % 184;
        g.fillStyle(0xffffff, 0.4 + (i % 3) * 0.18).fillRect(Math.round(this.sredina(gdje) - 92 + u), Math.round(y), 9 + (i % 4) * 3, 1);
      }
    }
    g.fillStyle(0xffffff, 0.35);
    for (let i = 1; i < 9; i++) {
      const sirina = 5 + i * 1.7;
      const cx = this.sredina(s - i * 6) + x;
      g.fillRect(Math.round(cx - sirina), SPLAV_Y + 22 + i * 4, 3, 2).fillRect(Math.round(cx + sirina - 3), SPLAV_Y + 22 + i * 4, 3, 2);
    }
  }
}

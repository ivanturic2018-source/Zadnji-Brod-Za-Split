import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { manjePokreta, SIRINA } from '../sustavi/ekran';
import { Prijelaz as Pravila } from '../sustavi/prijelaz';
import { ocjenaPoUdarcima } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { dobaDana } from '../sustavi/vrijeme';
import { dodajKorake, sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Najprometniji prijelaz: Mate traži rupe u gužvi, a kulen svaki put prijeđe prije njega. */
export class Prijelaz extends MiniIgra<'prijelaz'> {
  private pravila!: Pravila;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Sprite;
  private ljudi: { slika: Phaser.GameObjects.Sprite; covjek: { x: number } }[] = [];
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisPrelasci!: Phaser.GameObjects.BitmapText;
  private natpisSudari!: Phaser.GameObjects.BitmapText;
  private podloge!: Phaser.GameObjects.Graphics;

  constructor() {
    super('prijelaz');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    const svjetlo = SVJETLO[dobaDana(igra.sada.minute, this.mjesto)];
    this.add.image(0, 0, 'prijelaz-polje').setOrigin(0).setTint(svjetlo);
    this.ljudi = this.pravila.struje.flatMap(({ y, brzina, ljudi }) =>
      ljudi.map((covjek) => {
        const slika = this.add.sprite(covjek.x, y + 3, `prolaznik-${covjek.izgled}`, 2).setOrigin(0.5, 1).setDepth(y).setFlipX(brzina < 0).setTint(svjetlo);
        return { slika, covjek };
      }),
    );
    this.kulen = this.add.sprite(0, 0, 'kulen-kotrlja', 0).setOrigin(0.5, 1).setTint(svjetlo);
    this.mate = this.add.sprite(0, 0, 'mate').setOrigin(0.5, 1).setTint(svjetlo).play('mate-stoji');
    dodajKorake(this.mate);
    this.add.sprite(300, 178, 'jozo', 0).setOrigin(0.5, 1).setDepth(178).setFlipX(true).setTint(svjetlo);
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    [this.natpisVrijeme, this.natpisPrelasci, this.natpisSudari] = [natpis(), natpis(), natpis()];
    this.postaviKulen();
    this.prikazi({ x: 0, y: 0 });
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const smjer = { x: this.kontrole.smjer, y: this.kontrole.smjerOkomito };
    const dogadaj = this.pravila.osvjezi(dt, smjer);
    if (dogadaj === 'sudar') this.sudari();
    if (dogadaj === 'preko') this.prijedi();
    this.prikazi(smjer);
    if (this.pravila.gotovo) this.zavrsi(this.pravila.stigao ? ocjenaPoUdarcima(this.pravila.sudara, this.podaci.udaraca) : 'lose');
  }

  private sudari(): void {
    sviraj('promasaj');
    if (!manjePokreta()) this.cameras.main.shake(120, 0.004);
    const { pardon } = this.podaci.natpisi;
    this.reci(this.mate.x, this.mate.y - 24, pardon[(this.pravila.sudara - 1) % pardon.length]!, OSNOVNE.krema);
  }

  private prijedi(): void {
    sviraj('pogodak');
    if (this.pravila.stigao) return;
    this.reci(this.mate.x, this.mate.y - 24, this.podaci.natpisi.bijeg, OSNOVNE.zlatna);
    this.postaviKulen();
  }

  /** Kulen poskoči na novom mjestu, da ga se odmah primijeti. */
  private postaviKulen(): void {
    const { x, y } = this.pravila.kulen;
    this.tweens.killTweensOf(this.kulen);
    this.kulen.setPosition(x, y + 3).setDepth(y);
    this.tweens.add({ targets: this.kulen, y: y - 4, duration: 260, ease: 'Quad.easeOut', yoyo: true, repeat: -1, repeatDelay: 240 });
  }

  private reci(x: number, y: number, tekst: string, hex: string): void {
    const natpis = napisi(this, 0, y, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    natpis.x = Phaser.Math.Clamp(Math.round(x), natpis.width / 2 + 4, SIRINA - natpis.width / 2 - 4);
    this.tweens.add({ targets: natpis, y: y - 12, alpha: { from: 1, to: 0 }, duration: 950, onComplete: () => natpis.destroy() });
  }

  private prikazi(smjer: { x: number; y: number }): void {
    const { mate, vrijeme, prijedeno, sudara, posrce } = this.pravila;
    this.mate.setPosition(Math.round(mate.x), Math.round(mate.y) + 3).setDepth(mate.y).setAngle(posrce ? 12 : 0);
    if (smjer.x) this.mate.setFlipX(smjer.x < 0);
    this.mate.play(!posrce && (smjer.x || smjer.y) ? 'mate-hoda' : 'mate-stoji', true);
    this.ljudi.forEach(({ slika, covjek }, i) => slika.setX(Math.round(covjek.x)).setFrame(2 + (Math.floor(vrijeme * 5 + i * 0.4) % 2)));

    const { natpisi, prelazaka, trajanje } = this.podaci;
    this.natpisVrijeme.setText(this.jos(Math.max(0, trajanje - vrijeme))).setX(8);
    this.natpisPrelasci.setText(popuni(natpisi.prelasci, { broj: Math.min(prijedeno + 1, prelazaka), prelazaka }));
    this.natpisPrelasci.x = Math.round((SIRINA - this.natpisPrelasci.width) / 2);
    this.natpisSudari.setText(popuni(natpisi.sudari, { broj: sudara }));
    this.natpisSudari.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisSudari.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x, width } of [this.natpisVrijeme, this.natpisPrelasci, this.natpisSudari]) this.podloge.fillRect(x - 4, 18, width + 8, 12);
  }
}


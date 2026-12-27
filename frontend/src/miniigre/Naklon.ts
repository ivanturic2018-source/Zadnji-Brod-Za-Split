import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { manjePokreta, SIRINA } from '../sustavi/ekran';
import { Krajolik } from '../sustavi/krajolik';
import { Naklon as Pravila, type DogadajNaklona } from '../sustavi/naklon';
import { ocjenaPoUdarcima } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { dodajKorake, sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const MATE_X = 118;
const TLO = 160;
/** Koliko piksela slike noge zauzimaju; trup se u naklonu okreće oko bokova. */
const NOGE = 7;
const PIKSELA_U_METRU = 10;
/** Kadrovi jelena, kako su nacrtani. */
const KADAR = { stoji: 0, klanja: 2, trci: 3 };

/** Trk kroz park: jelenima se klanja, preko lanadi skače, a krdu bježi. */
export class Naklon extends MiniIgra<'naklon'> {
  private pravila!: Pravila;
  private krajolik!: Krajolik;
  private noge!: Phaser.GameObjects.Sprite;
  private trup!: Phaser.GameObjects.Sprite;
  private gornji!: Phaser.GameObjects.Container;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private susreti: Phaser.GameObjects.Sprite[] = [];
  private krdo: Phaser.GameObjects.Sprite[] = [];
  private natpisUgrizi!: Phaser.GameObjects.BitmapText;
  private natpisPut!: Phaser.GameObjects.BitmapText;
  private podloge!: Phaser.GameObjects.Graphics;

  constructor() {
    super('naklon');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.krajolik = new Krajolik(this, igra.sada.minute, [
      { slika: 'park-daleko', brzina: 0.15 },
      { slika: 'park-sredina', brzina: 0.45 },
      { slika: 'park-tlo', brzina: 1 },
    ], this.mjesto);
    const { svjetlo } = this.krajolik;
    this.susreti = this.pravila.susreti.map(({ vrsta }) => this.add.sprite(-60, TLO, vrsta, 0).setOrigin(0.5, 1).setTint(svjetlo).setDepth(4).setFlipX(vrsta === 'jelen'));
    this.krdo = [0, 1, 2, 3].map((i) => this.add.sprite(0, TLO + [4, -3, 7, 0][i]!, 'jelen', KADAR.trci).setOrigin(0.5, 1).setTint(svjetlo).setDepth(i % 2 ? 3 : 8));

    this.noge = this.add.sprite(MATE_X, TLO, 'mate').setOrigin(0.5, 1).setTint(svjetlo).setDepth(6).setCrop(0, 24 - NOGE, 16, NOGE).play('mate-stoji');
    dodajKorake(this.noge, () => !this.pravila.uZraku);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo);
    this.trup = this.add.sprite(0, NOGE, 'mate').setOrigin(0.5, 1).setTint(svjetlo).setCrop(0, 0, 16, 24 - NOGE);
    this.gornji = this.add.container(MATE_X, TLO - NOGE, [this.kulen, this.trup]).setDepth(7);
    this.jozo = this.add.sprite(MATE_X - 20, TLO + 3, 'jozo', 0).setOrigin(0.5, 1).setTint(svjetlo).setDepth(9);

    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    [this.natpisPut, this.natpisUgrizi] = [natpis(), natpis()];
    this.prikazi();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const prije = this.pravila.x;
    const skok = this.kontrole.okomito() < 0 || this.kontrole.smjerOkomito < 0;
    const uZraku = this.pravila.uZraku;
    this.najavi(this.pravila.osvjezi(dt, { klanja: this.kontrole.smjerOkomito > 0, skok }));
    if (!uZraku && this.pravila.uZraku) sviraj('udarac', 1.6);
    this.krajolik.pomakni(this.pravila.x - prije);
    this.prikazi();
    if (!this.pravila.gotovo) return;
    this.zavrsi(this.pravila.stigao ? ocjenaPoUdarcima(this.pravila.ugriza, this.podaci.udaraca) : 'lose');
    // Kad stane, stane i krdo; svi čekaju tko će se prvi nakloniti.
    this.gornji.setAngle(0);
    this.trup.setFrame(0);
    this.jozo.setFrame(0);
    for (const jelen of this.krdo) jelen.setFrame(KADAR.klanja);
  }

  private najavi(dogadaj: DogadajNaklona): void {
    const { natpisi } = this.podaci;
    const { ugriza } = this.pravila;
    if (!dogadaj) return;
    if (dogadaj === 'naklonio') {
      sviraj('pogodak');
      return;
    }
    if (dogadaj === 'preskocio') return;
    sviraj(dogadaj === 'spoticanje' ? 'promasaj' : 'zvakanje');
    if (!manjePokreta()) this.cameras.main.shake(110, 0.004);
    const tekst = dogadaj === 'ugriz' ? natpisi.ugriz[(ugriza - 1) % natpisi.ugriz.length]! : natpisi[dogadaj];
    const natpis = napisi(this, MATE_X, TLO - 34, tekst, '#ffb3a0').setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: natpis, y: natpis.y - 14, alpha: { from: 1, to: 0 }, duration: 950, onComplete: () => natpis.destroy() });
  }

  private prikazi(): void {
    const { x, y, naklon, posrce, krdo, vrijeme, ugriza, susreti } = this.pravila;
    const visina = Math.round(y);
    const trci = this.traje && !naklon;
    this.noge.setY(TLO - visina).play(this.traje ? (naklon ? 'mate-hoda' : 'mate-trci') : 'mate-stoji', true);
    this.noge.setCrop(0, 24 - NOGE, 16, NOGE);
    // U trku trup prati noge, a u naklonu se spusti od bokova.
    this.trup.setFrame(trci ? this.noge.frame.name : 0).setCrop(0, 0, 16, 24 - NOGE);
    this.gornji.setPosition(MATE_X, TLO - NOGE - visina).setAngle(naklon ? Math.min(62, naklon * 620) : posrce ? 24 : 0);
    uskladiKulen(this.kulen, this.trup, igra.sada.kulen);
    this.jozo.setFrame(this.traje && Math.floor(vrijeme * 10) % 2 ? 3 : 0);

    susreti.forEach((susret, i) => {
      const slika = this.susreti[i]!;
      const ekranX = Math.round(MATE_X + susret.x - x);
      slika.setPosition(ekranX, TLO).setVisible(ekranX > -40 && ekranX < SIRINA + 40);
      if (susret.vrsta === 'lane') slika.setFrame(susret.stanje === 'uvrijeden' ? 1 : 0);
      // Jelen se nakloni kad Mate priđe, i drži naklon dok ne prođe; uvrijeđen samo gleda.
      else slika.setFrame(susret.stanje === 'uvrijeden' ? KADAR.stoji : ekranX - MATE_X < 74 ? KADAR.klanja : KADAR.stoji);
    });
    this.krdo.forEach((jelen, i) => {
      jelen.setX(Math.round(MATE_X - 24 - krdo - [0, 17, 30, 44][i]! + Math.sin(vrijeme * 5 + i * 2) * 3));
      if (this.traje) jelen.setFrame(KADAR.trci + (Math.floor(vrijeme * 7 + i * 0.5) % 2));
    });

    const { natpisi, put, udaraca } = this.podaci;
    this.natpisPut.setText(popuni(natpisi.put, { broj: Math.ceil(Math.max(0, put - x) / PIKSELA_U_METRU) })).setX(8);
    this.natpisUgrizi.setText(popuni(natpisi.ugrizi, { broj: ugriza })).setTint(boja(ugriza <= udaraca.odlicno ? OSNOVNE.zlatna : OSNOVNE.krema));
    this.natpisUgrizi.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisUgrizi.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x: od, width } of [this.natpisPut, this.natpisUgrizi]) this.podloge.fillRect(od - 4, 18, width + 8, 12);
  }
}

import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { DOK } from '../grafika/hongkong';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import podaci from '../podaci/trk.json';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import { likovi, opciTekstovi, type ImeLika } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { dobaDana, KRAJ_PUTA, naVrijeme } from '../sustavi/vrijeme';
import { dodajKorake, glazbaZadatka, sviraj } from '../sustavi/zvuk';

const TLO = 154;
const DOKOVA = 18;
const SIRINA_PUTA = DOKOVA * DOK.sirina;
/** Koliko prije susreta se pojavi što lik govori. */
const NAJAVA = 105;
/** Baka Zhao nije navikla gledati nekome u leđa. */
const BAKA_NAKON = 1560;

interface Susret {
  x: number;
  likovi: string[];
  /** Tko govori, ako to nije prvi od njih. */
  tko?: string;
  tekst: string;
  /** Kad je brod već otišao. */
  tekstKasno?: string;
}

/** Trk kroz luku, bez izazova: usput navijaju likovi iz svih mjesta. Na E se odmah stigne do kraja. */
export class Trk extends Phaser.Scene {
  private kontrole!: Kontrole;
  private tama!: Zatamnjenje;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private baka!: Phaser.GameObjects.Sprite;
  private ime!: Phaser.GameObjects.BitmapText;
  private tekst!: Phaser.GameObjects.BitmapText;
  private susreti: Susret[] = [];
  private x = 0;
  private naVrijeme = true;
  private stigao = false;
  private bakaKrenula = false;

  constructor() {
    super('Trk');
  }

  create(): void {
    this.kontrole = new Kontrole(this, ['radnja']);
    glazbaZadatka('trk');
    igra.mjesto = KRAJ_PUTA;
    this.x = -10;
    this.stigao = this.bakaKrenula = false;
    this.naVrijeme = naVrijeme(igra.sada.minute);
    this.susreti = [...podaci.susreti];

    const doba = dobaDana(igra.sada.minute, KRAJ_PUTA);
    const svjetlo = SVJETLO[doba];
    const vecer = doba === 'noc' || doba === 'zalazak';
    this.add.image(0, 0, `nebo-${doba}`).setOrigin(0).setScrollFactor(0);
    this.add.image(0, 0, 'hong-kong-daleko').setOrigin(0).setScrollFactor(0.06, 0).setTint(svjetlo);
    if (vecer) this.add.image(0, 0, 'hong-kong-daleko-svjetla').setOrigin(0).setScrollFactor(0.06, 0);
    const brod = this.add.sprite(podaci.kraj - 40, 148, 'brod', 3).setOrigin(0, 1).setTint(svjetlo).play('galeb-na-mostu');
    for (let i = 0; i < DOKOVA; i++) {
      // Zadnji dokovi su prazni, da se vidi brod.
      const kadar = i >= DOKOVA - 3 ? 3 : i % DOK.vrsta;
      this.add.image(i * DOK.sirina, 0, 'dok', kadar).setOrigin(0).setTint(svjetlo);
    }
    if (this.naVrijeme) this.add.image(podaci.kraj - 6, 150, 'mostic').setOrigin(0, 1).setTint(svjetlo);
    else this.tweens.add({ targets: brod, x: brod.x + 420, duration: (podaci.kraj / podaci.brzina) * 1000 });
    this.cameras.main.setBounds(0, 0, SIRINA_PUTA, VISINA).setScroll(0, 0);

    for (const { x, likovi: tko } of this.susreti) {
      tko.forEach((lik, i) => {
        const slika = this.add.sprite(x + i * 17, TLO - 6, `lik-${lik}`).setOrigin(0.5, 1).setFlipX(true).setTint(svjetlo);
        // Gospodin koji hrče i ovdje je našao gdje leći.
        if (lik === 'hrkac') slika.setFrame(1).setAngle(90).setPosition(x, TLO - 12);
        else slika.play(`${lik}-stoji`);
      });
    }
    this.jozo = this.add.sprite(0, TLO + 1, 'jozo').setOrigin(0.5, 1).setTint(svjetlo).play('jozo-trci');
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo);
    this.mate = this.add.sprite(0, TLO, 'mate').setOrigin(0.5, 1).setTint(svjetlo).play('mate-trci');
    this.baka = this.add.sprite(-60, TLO + 4, 'baka-bicikl').setOrigin(0.5, 1).setTint(svjetlo).setVisible(false).play('baka-vozi');
    dodajKorake(this.mate);

    // Uska traka pri dnu, da razgovor ne zaustavlja trk
    const ploca = Phaser.Display.Color.HexStringToColor(OSNOVNE.plocaTamna).color;
    this.add.rectangle(0, 157, SIRINA, 23, ploca).setOrigin(0).setScrollFactor(0);
    this.ime = napisi(this, 8, 156, '', OSNOVNE.zlatna).setScrollFactor(0);
    this.tekst = napisi(this, 8, 167, '', OSNOVNE.krema).setScrollFactor(0);
    const { ime, tekst } = this.naVrijeme ? podaci.pocetak : podaci.pocetakKasno;
    sviraj('sirena');
    this.reci(ime, tekst);

    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, true);
    this.postavi();
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    if (this.kontrole.radnja()) void this.stigni();
    if (this.stigao) return;
    this.x = Math.min(this.x + (podaci.brzina * Math.min(delta, 50)) / 1000, podaci.kraj);

    const susret = this.susreti[0];
    if (susret && this.x > susret.x - NAJAVA) {
      this.susreti.shift();
      const tko = (susret.tko ?? susret.likovi[0]!) as ImeLika;
      this.reci(tko === 'hrkac' ? opciTekstovi.spavac.poslije : likovi[tko].ime, (!this.naVrijeme && susret.tekstKasno) || susret.tekst);
    }
    if (!this.bakaKrenula && this.x > BAKA_NAKON) this.pustiBaku();
    this.postavi();
    if (this.x === podaci.kraj) void this.stigni();
  }

  private pustiBaku(): void {
    this.bakaKrenula = true;
    sviraj('bicikl');
    this.baka.setVisible(true).setX(this.cameras.main.scrollX - 30);
    this.tweens.add({ targets: this.baka, x: this.baka.x + 1100, duration: 5200, onComplete: () => this.baka.setVisible(false) });
  }

  private reci(ime: string, tekst: string): void {
    this.ime.setText(ime);
    this.tekst.setText(tekst);
  }

  private postavi(): void {
    this.mate.x = Math.round(this.x);
    this.jozo.x = Math.round(this.x - 24);
    this.cameras.main.scrollX = Phaser.Math.Clamp(this.mate.x - 130, 0, SIRINA_PUTA - SIRINA);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
  }

  /** Na kraju doka, ili ranije ako igrač pritisne E. */
  private async stigni(): Promise<void> {
    if (this.stigao) return;
    this.stigao = true;
    this.mate.play('mate-stoji');
    this.jozo.stop().setFrame(0);
    await this.tama.zatamni();
    await cekaj(this, 350);
    this.scene.start('Zavrsetak', {});
  }
}

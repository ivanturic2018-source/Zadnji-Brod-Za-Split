import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { manjePokreta, SIRINA } from '../sustavi/ekran';
import { Krajolik } from '../sustavi/krajolik';
import { ocjenaPoVremenu } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { STUPAC, Stube as Pravila, type DogadajStuba } from '../sustavi/stube';
import { popuni } from '../sustavi/tekst';
import { dodajKorake, sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Gdje na ekranu stoji Mate i na kojoj je visini tlo kad kamera miruje. */
const MATE_X = 112;
const TLO = 130;
/** Stupci dodani s obje strane, da Zid ne prestane pred kulama. */
const RUB_STUPACA = 26;
const PIKSELA_U_METRU = 10;
const IZA_MATE = 17;
/** Zadnji dio čekanja nakon pada: Matu spuštaju na užetu. */
const UZE = 0.7;

/** Trk po Zidu do izlaza: stube, rupe, hrpice opeka i voće koje bježi prodavačima. */
export class Stube extends MiniIgra<'stube'> {
  private pravila!: Pravila;
  private krajolik!: Krajolik;
  /** Sve što se miče s kamerom; x je put, a y visina naopako. */
  private svijet!: Phaser.GameObjects.Container;
  private dijelovi: Phaser.GameObjects.Image[] = [];
  private pomela: Phaser.GameObjects.Image[] = [];
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private uze!: Phaser.GameObjects.Graphics;
  private kamera = 0;
  private podloge!: Phaser.GameObjects.Graphics;
  private natpisPut!: Phaser.GameObjects.BitmapText;
  private natpisVrata!: Phaser.GameObjects.BitmapText;
  private natpisPadovi!: Phaser.GameObjects.BitmapText;

  constructor() {
    super('stube');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.krajolik = new Krajolik(this, igra.sada.minute, [
      { slika: 'zid-brda-daleko', brzina: 0.1 },
      { slika: 'padina-sredina', brzina: 0.3, y: 14 },
    ], this.mjesto);
    // Izmaglica odvoji padinu od Zida, inače bi drveće u rupi izgledalo kao da raste u njoj.
    this.add.rectangle(0, 0, SIRINA, 180, this.krajolik.svjetlo, 0.34).setOrigin(0).setDepth(1);
    this.svijet = this.add.container(0, 0).setDepth(2);
    this.dijelovi = [];
    this.pomela = [];
    this.sagradiZid();

    this.uze = this.add.graphics();
    this.kulen = this.stavi(0, 0, 'kulen-ruksak').setOrigin(0);
    this.jozo = this.add.sprite(0, 0, 'jozo', 0).setOrigin(0.5, 1);
    this.mate = this.add.sprite(0, 0, 'mate').setOrigin(0.5, 1).play('mate-stoji');
    for (const lik of [this.jozo, this.mate]) lik.setTint(this.krajolik.svjetlo);
    this.svijet.add([this.uze, this.jozo, this.mate]);
    dodajKorake(this.mate, () => !this.pravila.uZraku);
    this.kamera = this.pravila.y;

    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    [this.natpisPut, this.natpisVrata, this.natpisPadovi] = [natpis(), natpis(), natpis()];
    this.prikazi(0);
  }

  private stavi(x: number, visina: number, ime: string, kadar?: number): Phaser.GameObjects.Image {
    const slika = this.add.image(x, -visina, ime, kadar).setTint(this.krajolik.svjetlo);
    this.svijet.add(slika);
    return slika;
  }

  private sagradiZid(): void {
    const { stupci, hrpice, vrece, put } = this.pravila;
    const [prvi, zadnji] = [stupci[0]!, stupci.at(-1)!];
    const svi = [...Array.from({ length: RUB_STUPACA }, () => prvi), ...stupci, ...Array.from({ length: RUB_STUPACA }, () => zadnji)];
    const mjesto = (i: number) => (i - RUB_STUPACA) * STUPAC;
    // Prvo sve iza Mate, pa tek onda gazišta.
    svi.forEach((v, i) => {
      if (v !== null) this.dijelovi.push(this.stavi(mjesto(i), v - 9, 'prsobran-zida', i % 5 < 3 ? 0 : 1).setOrigin(0, 1));
    });
    this.dijelovi.push(this.stavi(-30, prvi - 2, 'kula-zakljucana').setOrigin(0.5, 1), this.stavi(put + 92, zadnji - 2, 'kula-izlaz').setOrigin(0.5, 1));
    svi.forEach((v, i) => {
      if (v === null) return;
      this.dijelovi.push(this.stavi(mjesto(i), v, 'stupac-zida', (i * 3 + Math.floor(i / 4)) % 4).setOrigin(0));
      if (svi[i + 1] === null) this.dijelovi.push(this.stavi(mjesto(i) + STUPAC, v, 'krhotine').setOrigin(0));
      if (svi[i - 1] === null) this.dijelovi.push(this.stavi(mjesto(i) - STUPAC, v, 'krhotine').setOrigin(0).setFlipX(true));
    });
    for (const h of hrpice) this.dijelovi.push(this.stavi(h * STUPAC, stupci[h]! - 1, 'hrpica-opeka').setOrigin(0, 1));
    for (const { x } of vrece) this.dijelovi.push(this.stavi(x, this.pravila.tlo(x)! - 1, 'vreca-pomela').setOrigin(0.5, 1));
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const { x, y } = this.pravila;
    const skok = [this.kontrole.radnja(), this.kontrole.okomito() < 0].includes(true);
    const drzi = this.kontrole.drziRadnju || this.kontrole.smjerOkomito < 0;
    this.najavi(this.pravila.osvjezi(dt, { smjer: this.kontrole.smjer, skok, drzi }), x, y);
    this.krajolik.pomakni(this.pravila.x - x);
    this.prikazi(dt);
    if (this.pravila.gotovo) this.zavrsi(this.pravila.stigao ? ocjenaPoVremenu(this.pravila.vrijeme, this.podaci.vrijeme) : 'lose');
  }

  private najavi(dogadaj: DogadajStuba, x: number, y: number): void {
    const { natpisi } = this.podaci;
    const { padova, udaraca } = this.pravila;
    if (dogadaj === 'skok') sviraj('udarac', 1.6);
    if (dogadaj === 'pad') {
      sviraj('promasaj');
      this.reci(natpisi.pad[(padova - 1) % natpisi.pad.length]!);
      // Mate nestane u rupi, a kamera već gleda kamo će ga vratiti.
      const pada = this.stavi(x, y, 'mate', 0).setOrigin(0.5, 1);
      this.tweens.add({ targets: pada, y: pada.y + 90, angle: 50, alpha: 0, duration: 420, onComplete: () => pada.destroy() });
    }
    if (dogadaj === 'pomelo') {
      sviraj('udarac');
      if (!manjePokreta()) this.cameras.main.shake(120, 0.005);
      this.reci(natpisi.pomelo[(udaraca - 1) % natpisi.pomelo.length]!);
    }
    if (dogadaj === 'cilj') sviraj('gong');
  }

  private prikazi(dt: number): void {
    const { x, y, uRupi, posrce, uZraku, vrijeme, padova, put, pomela } = this.pravila;
    const { smjer } = this.kontrole;
    // Kamera ne poskakuje sa svakim skokom, nego prati tlo.
    const cilj = uZraku && !uRupi ? Math.min(y, this.kamera) : y;
    this.kamera += (Math.max(cilj, y - 34) - this.kamera) * Math.min(1, dt * 6);
    this.svijet.setPosition(Math.round(MATE_X - x), Math.round(TLO + this.kamera));

    const spusta = uRupi && posrce < UZE ? Math.round((posrce / UZE) * 60) : 0;
    this.mate.setVisible(!uRupi || posrce < UZE).setPosition(Math.round(x), -Math.round(y) - spusta);
    if (smjer && !posrce) this.mate.setFlipX(smjer < 0);
    if (uZraku || uRupi) this.mate.stop().setFrame(7);
    else this.mate.play(this.traje && smjer && !posrce ? 'mate-trci' : 'mate-stoji', true);
    this.mate.setAngle(posrce && !uRupi ? Math.round(Math.sin(vrijeme * 30) * 9) : 0);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    if (!this.mate.visible) this.kulen.setVisible(false);
    this.uze.clear();
    if (spusta) this.uze.fillStyle(boja('#c9a06a')).fillRect(Math.round(x) - 5, -Math.round(y) - spusta - 170, 1, 158);

    const jozoX = Math.round(x) - (this.mate.flipX ? -IZA_MATE : IZA_MATE);
    const tlo = this.pravila.tlo(jozoX);
    this.jozo.setPosition(jozoX, -Math.round(tlo === undefined || uZraku ? Math.max(y + 5, tlo ?? 0) : tlo)).setFrame(tlo === undefined || uZraku ? 2 + (Math.floor(vrijeme * 12) % 2) : 0).setFlipX(this.mate.flipX);

    pomela.forEach((p, i) => {
      this.pomela[i] ??= this.stavi(0, 0, 'pomelo', 0).setOrigin(0.5, 1);
      this.pomela[i].setVisible(!p.gotov).setPosition(Math.round(p.x), -Math.round(p.y)).setFrame(3 - (((Math.floor(p.x / 9) % 4) + 4) % 4));
    });
    for (const dio of this.dijelovi) dio.setVisible(Math.abs(dio.x - x) < SIRINA + 20);

    const { natpisi, vrijeme: prag } = this.podaci;
    const ostalo = prag.prolaz - vrijeme;
    this.natpisPut.setText(popuni(natpisi.stuba, { broj: Math.ceil(Math.max(0, put - x) / PIKSELA_U_METRU) })).setX(8);
    this.natpisVrata.setText(ostalo > 0 ? popuni(natpisi.vrata, { broj: Math.ceil(ostalo) }) : natpisi.zatvorena).setTint(boja(ostalo > 10 ? OSNOVNE.krema : '#ffb3a0'));
    this.natpisPadovi.setText(popuni(natpisi.padovi, { broj: padova }));
    this.natpisPadovi.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisPadovi.width;
    this.natpisVrata.x = Math.round((this.natpisPut.x + this.natpisPut.width + this.natpisPadovi.x - this.natpisVrata.width) / 2);
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x: od, width } of [this.natpisPut, this.natpisVrata, this.natpisPadovi]) this.podloge.fillRect(od - 4, 18, width + 8, 12);
  }

  private reci(tekst: string): void {
    const natpis = napisi(this, MATE_X, TLO - 40, tekst, '#ffb3a0').setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: natpis, y: natpis.y - 14, alpha: { from: 1, to: 0 }, duration: 1100, onComplete: () => natpis.destroy() });
  }
}

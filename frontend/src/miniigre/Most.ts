import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { KADAR_SJEDI, uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { manjePokreta, SIRINA, VISINA } from '../sustavi/ekran';
import { Most as Pravila, type DogadajMosta } from '../sustavi/most';
import { ocjenaPoUdarcima } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { dodajKorake, sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const MATE = { x: 130, y: 140 };
const PIKSELA_U_METRU = 5;
/** Nagib 1 je ovoliko stupnjeva. */
const STUPNJEVA = 34;
const MJERAC = { x: 100, y: 36, sirina: 120, visina: 7 };

/** Stakleni most: ravno, protiv vjetra, i s jednim suputnikom viška. */
export class Most extends MiniIgra<'most'> {
  private pravila!: Pravila;
  private daleko!: Phaser.GameObjects.TileSprite;
  private staza!: Phaser.GameObjects.TileSprite;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private majmun!: Phaser.GameObjects.Image;
  private vjetar!: Phaser.GameObjects.Graphics;
  private mjerac!: Phaser.GameObjects.Graphics;
  private podloge!: Phaser.GameObjects.Graphics;
  private natpisPut!: Phaser.GameObjects.BitmapText;
  private natpisUdarci!: Phaser.GameObjects.BitmapText;

  constructor() {
    super('most');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.daleko = this.add.tileSprite(0, 0, SIRINA, VISINA, 'provalija').setOrigin(0);
    this.staza = this.add.tileSprite(0, MATE.y - 48, SIRINA, 60, 'staza-staklo').setOrigin(0);
    this.jozo = this.add.sprite(MATE.x + 40, MATE.y + 1, 'jozo', 0).setOrigin(0.5, 1).setDepth(3).play('jozo-trci');
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setDepth(4);
    this.mate = this.add.sprite(MATE.x, MATE.y, 'mate').setOrigin(0.5, 1).setDepth(5).play('mate-hoda');
    dodajKorake(this.mate, () => this.traje);
    this.majmun = this.add.image(0, 0, 'majmun-penjac', 0).setOrigin(0.5, 1).setDepth(6).setVisible(false);
    this.vjetar = this.add.graphics().setDepth(7);
    this.mjerac = this.add.graphics().setDepth(DUBINA.oznake);
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    [this.natpisPut, this.natpisUdarci] = [natpis(), natpis()];
    // Prst bilo gdje na zaslonu tjera majmuna, jer je žurno.
    this.input.on('pointerdown', () => this.traje && this.otjeraj());
    this.prikazi();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    if (this.kontrole.radnja()) this.otjeraj();
    this.najavi(this.pravila.osvjezi(dt, this.kontrole.smjer));
    this.prikazi();
    if (this.pravila.gotovo) this.zavrsi(this.pravila.stigao ? ocjenaPoUdarcima(this.pravila.udaraca, this.podaci.udaraca) : 'lose');
  }

  private otjeraj(): void {
    if (!this.pravila.otjeraj()) return;
    sviraj('pljas');
    this.iskoci(this.podaci.natpisi.otjeran, OSNOVNE.zlatna);
    const bjezi = this.add.image(this.majmun.x, this.majmun.y, 'majmun-penjac', 2).setOrigin(0.5, 1).setDepth(6);
    this.tweens.add({ targets: bjezi, x: bjezi.x - 90, y: MATE.y - 40, angle: -40, duration: 520, onComplete: () => bjezi.destroy() });
  }

  private najavi(dogadaj: DogadajMosta): void {
    const { natpisi } = this.podaci;
    if (dogadaj === 'cilj') sviraj('zvono');
    else if (dogadaj === 'najava') sviraj('vjetar');
    else if (dogadaj === 'majmun') {
      sviraj('najava');
      this.iskoci(igraSeDodirom() ? natpisi.majmunDodir : natpisi.majmun, '#ffb3a0');
    } else if (dogadaj === 'sjeo') {
      sviraj('udarac');
      if (!manjePokreta()) this.cameras.main.shake(130, 0.006);
      this.iskoci(natpisi.sjeo[(this.pravila.udaraca - 1) % natpisi.sjeo.length]!, '#ffb3a0');
    } else if (dogadaj === 'ukrao') {
      sviraj('promasaj');
      this.iskoci(natpisi.ukrao, '#ffb3a0');
    }
  }

  private prikazi(): void {
    const { x, nagib, sjedi, udaraca, majmun, vrijeme } = this.pravila;
    this.daleko.tilePositionX = Math.floor(x * 0.25);
    this.staza.tilePositionX = Math.floor(x);
    if (sjedi) this.mate.stop().setFrame(KADAR_SJEDI);
    else if (this.traje) this.mate.play('mate-hoda', true);
    this.mate.setAngle(nagib * STUPNJEVA);
    this.jozo.setFrame(sjedi ? 2 : Math.floor(vrijeme * 7) % 2 ? 3 : 0).setFlipX(sjedi > 0);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    this.kulen.setAngle(nagib * STUPNJEVA);
    this.majmun.setVisible(majmun !== undefined);
    if (majmun !== undefined) this.majmun.setFrame(Math.floor(vrijeme * 6) % 2).setPosition(MATE.x - 9 + nagib * 10, Math.round(MATE.y - 1 - majmun * 17));
    this.nacrtajVjetar();

    const m = this.mjerac.clear();
    const { x: mx, y, sirina, visina } = MJERAC;
    const gdje = (n: number) => Math.round(mx + (sirina * (n + 1)) / 2);
    m.fillStyle(boja(OSNOVNE.obrub)).fillRect(mx - 2, y - 2, sirina + 4, visina + 4).fillStyle(0xd8432f).fillRect(mx, y, sirina, visina);
    m.fillStyle(0xffc247).fillRect(gdje(-0.75), y, gdje(0.75) - gdje(-0.75), visina).fillStyle(0x8fd04f).fillRect(gdje(-0.45), y, gdje(0.45) - gdje(-0.45), visina);
    m.fillStyle(boja(OSNOVNE.obrub)).fillRect(gdje(nagib) - 2, y - 3, 5, visina + 6).fillStyle(0xffffff).fillRect(gdje(nagib) - 1, y - 2, 3, visina + 4);

    const { put, natpisi, udaraca: prag } = this.podaci;
    this.natpisPut.setText(popuni(natpisi.put, { broj: Math.ceil(Math.max(0, put - x) / PIKSELA_U_METRU) })).setX(8);
    this.natpisUdarci.setText(popuni(natpisi.udarci, { broj: udaraca })).setTint(boja(udaraca <= prag.odlicno ? OSNOVNE.zlatna : OSNOVNE.krema));
    this.natpisUdarci.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisUdarci.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x: od, width } of [this.natpisPut, this.natpisUdarci]) this.podloge.fillRect(od - 4, 18, width + 8, 12);
  }

  /** Najava su rijetke crtice, a nalet gusta pruga; oboje bježi onamo kamo i gura. */
  private nacrtajVjetar(): void {
    const { vjetar, vrijeme } = this.pravila;
    const g = this.vjetar.clear();
    if (!vjetar.najava && !vjetar.traje) return;
    const puse = !vjetar.najava;
    for (let i = 0; i < (puse ? 26 : 9); i++) {
      const pomak = ((i * 83 + vrijeme * (puse ? 420 : 160) * vjetar.smjer) % 380 + 380) % 380;
      g.fillStyle(0xffffff, puse ? 0.75 : 0.5).fillRect(Math.round(pomak - 40), 52 + ((i * 37) % 92), puse ? 26 + (i % 4) * 7 : 12, 1);
    }
  }

  private iskoci(tekst: string, hex: string): void {
    const znak = napisi(this, MATE.x, MATE.y - 36, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: znak, y: znak.y - 14, alpha: { from: 1, to: 0 }, duration: 1100, onComplete: () => znak.destroy() });
  }
}

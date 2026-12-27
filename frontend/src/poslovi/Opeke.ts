import Phaser from 'phaser';
import { OSNOVNE } from '../grafika/palete';
import { sviraj } from '../sustavi/zvuk';
import { boja, Posao, type Okruzenje, type Smjer } from './Posao';

const SKELA = { x: 160, y: 128 };
const OPEKA = { sirina: 21, visina: 11 };
const U_REDU = 4;
const PLOCICA = { y: 143, sirina: 50, visina: 26, razmak: 62 };
const plocicaX = (i: number) => SKELA.x + (i - 1) * PLOCICA.razmak - PLOCICA.sirina / 2;
const ODGOVOR: Partial<Record<Smjer, number>> = { lijevo: 0, dolje: 1, desno: 2 };

/** Kineski zid: hrpa se pojavi, a Mate mora reći koliko je u njoj opeka. */
export class Opeke extends Posao<'zid'> {
  override readonly glumi = 'shi';
  private hrpa: Phaser.GameObjects.Image[] = [];
  private plocice: { slika: Phaser.GameObjects.Image; natpis: Phaser.GameObjects.BitmapText }[] = [];
  private odgovori = [0, 0, 0];
  private koliko = 0;
  /** Dok se hrpa mijenja, odgovori se ne primaju. */
  private ceka = 0;

  constructor(okruzenje: Okruzenje) {
    super('zid', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 15, 'gradiliste').setTint(this.svjetlo);
    this.dodajMatu(34, 141);
    this.lik(288, 141, 'lik-shi').setFlipX(true).play('shi-stoji');
    const strelice = this.crtez();
    this.plocice = [0, 1, 2].map((i) => {
      const slika = this.slika(plocicaX(i), PLOCICA.y, 'plocica-broj');
      return { slika, natpis: this.natpis(plocicaX(i) + PLOCICA.sirina / 2, PLOCICA.y + 1, OSNOVNE.krema).setOrigin(0.5, 0).setScale(2) };
    });
    // Koja strelica pripada kojoj pločici
    strelice.fillStyle(boja(OSNOVNE.zlatna));
    for (let k = 0; k < 4; k++) {
      strelice.fillRect(plocicaX(0) - 9 + k, PLOCICA.y + 13 - k, 1, k * 2 + 1).fillRect(plocicaX(2) + PLOCICA.sirina + 8 - k, PLOCICA.y + 13 - k, 1, k * 2 + 1);
      strelice.fillRect(SKELA.x - 4 + k, PLOCICA.y + PLOCICA.visina + 2 + k, 8 - k * 2, 1);
    }
    this.novaHrpa();
  }

  protected odigraj(dt: number): void {
    this.kontrole.radnja();
    this.ceka = Math.max(0, this.ceka - dt);
    const dodirnuta = this.dodir && [0, 1, 2].find((i) => Math.abs(this.dodir!.x - plocicaX(i) - PLOCICA.sirina / 2) < PLOCICA.razmak / 2 && this.dodir!.y > PLOCICA.y - 8);
    const pritisnuta = this.pritisnuti().map((smjer) => ODGOVOR[smjer]).find((i) => i !== undefined);
    const odgovor = dodirnuta ?? pritisnuta;
    if (this.traje && !this.ceka && odgovor !== undefined) this.odgovoriNa(odgovor);
  }

  private odgovoriNa(i: number): void {
    const { predah, kazna, ukupno } = this.podaci;
    const tocno = this.odgovori[i] === this.koliko;
    const { slika, natpis } = this.plocice[i]!;
    if (tocno) {
      this.pogodi(slika.x + PLOCICA.sirina / 2, PLOCICA.y - 2);
      slika.setTint(0xb8f08a);
    } else {
      this.promasi();
      slika.setTint(0xff9a8a);
      this.plocice[this.odgovori.indexOf(this.koliko)]!.slika.setTint(0xb8f08a);
      this.scena.tweens.add({ targets: [slika, natpis], x: '+=2', duration: 40, yoyo: true, repeat: 3 });
    }
    this.ceka = tocno ? predah : kazna;
    if (this.broj >= ukupno) this.zavrsi(true);
    else this.scena.time.delayedCall(this.ceka * 1000 - 60, () => this.traje && this.novaHrpa());
  }

  private novaHrpa(): void {
    const { od, do: kraj } = this.podaci.opeka;
    let novo = this.koliko;
    // Ista hrpa dvaput zaredom izgledala bi kao da se ništa nije dogodilo.
    while (novo === this.koliko) novo = Phaser.Math.Between(od, kraj);
    this.koliko = novo;
    const prvi = novo - Phaser.Math.Between(0, 2);
    this.odgovori = [prvi, prvi + 1, prvi + 2];
    this.plocice.forEach(({ slika, natpis }, i) => {
      slika.clearTint().setX(plocicaX(i));
      natpis.setText(String(this.odgovori[i])).setX(plocicaX(i) + PLOCICA.sirina / 2);
    });

    for (const opeka of this.hrpa) opeka.destroy();
    this.hrpa = [];
    let ostalo = novo;
    for (let red = 0, siri = U_REDU; ostalo > 0; red++) {
      const uRedu = Math.min(ostalo, red ? Phaser.Math.Between(Math.max(1, siri - 1), siri) : siri);
      const lijevo = SKELA.x - (uRedu * OPEKA.sirina) / 2 + (red % 2 ? 4 : -4);
      for (let i = 0; i < uRedu; i++) {
        const y = SKELA.y - (red + 1) * OPEKA.visina;
        const opeka = this.slika(Math.round(lijevo + i * OPEKA.sirina), y, 'opeka', (red + i * 2) % 3).setTint(this.svjetlo);
        this.scena.tweens.add({ targets: opeka, y: { from: y - 22, to: y }, duration: 130, ease: 'Quad.easeIn' });
        this.hrpa.push(opeka);
      }
      ostalo -= uRedu;
      siri = uRedu;
    }
    if (this.traje) sviraj('opeka');
  }
}

import Phaser from 'phaser';
import { OSNOVNE } from '../grafika/palete';
import { sviraj } from '../sustavi/zvuk';
import { boja, Posao, type Okruzenje } from './Posao';

const SREDINA = 160;
const STOL_Y = 143;
const TIJESTO_Y = 92;
const PUKNE = 100;
const POCETAK = 10;
const MJERAC = { x: 90, y: 158, sirina: 140, visina: 8 };
/** Dodir lijevo ili desno od ovoga vuče ruku, a između presavija. */
const RUKE = { lijevo: 118, desno: 202 };
const NAJVISE_NITI = 14;

/** Xi'an: razvuci tijesto do prave mjere, presavij ga i broj rezanaca se udvostruči. */
export class Rezanci extends Posao<'xian'> {
  override readonly glumi = 'jin';
  private mate!: Phaser.GameObjects.Sprite;
  private tijesto!: Phaser.GameObjects.Graphics;
  private mjerac!: Phaser.GameObjects.Graphics;
  private rastegnuto = POCETAK;
  private zadnja?: 'lijevo' | 'desno';
  private presavijeno = 0;
  private ceka = 0;
  private vrijeme = 0;
  /** Trzaj ruke koja je upravo povukla. */
  private trzaj = 0;

  constructor(okruzenje: Okruzenje) {
    super('xian', okruzenje);
  }

  protected pripremi(): void {
    this.broj = 1;
    this.slika(0, 15, 'kuhinja-rezanci');
    this.mate = this.dodajMatu(SREDINA, STOL_Y - 1).clearTint();
    this.lik(282, STOL_Y - 1, 'lik-jin').setFlipX(true).clearTint().play('jin-stoji');
    // Stol je ispred Mate.
    this.sloj.add(this.scena.add.image(0, STOL_Y, 'kuhinja-rezanci').setOrigin(0, 128 / 165).setCrop(0, 128, 320, 37));
    this.tijesto = this.crtez();
    this.mjerac = this.crtez();
    this.prikazi();
  }

  protected odigraj(dt: number): void {
    this.vrijeme += dt;
    this.ceka = Math.max(0, this.ceka - dt);
    this.trzaj = Math.max(0, this.trzaj - dt * 6);
    const prst = this.dodir && this.dodir.y > 30 ? this.dodir.x : undefined;
    const tipka = this.kontrole.radnja();
    const povuci = this.pritisnuti().filter((s): s is 'lijevo' | 'desno' => s === 'lijevo' || s === 'desno');
    if (prst !== undefined && prst < RUKE.lijevo) povuci.push('lijevo');
    if (prst !== undefined && prst > RUKE.desno) povuci.push('desno');
    if (this.traje && !this.ceka) {
      this.rastegnuto = Math.max(POCETAK, this.rastegnuto - this.podaci.steze * dt);
      for (const strana of povuci) this.povuci(strana);
      if (tipka || (prst !== undefined && prst >= RUKE.lijevo && prst <= RUKE.desno)) this.presavij();
    }
    this.prikazi();
  }

  private povuci(strana: 'lijevo' | 'desno'): void {
    // Istom rukom dvaput zaredom ne ide: tijesto se samo okrene.
    if (strana === this.zadnja || this.ceka) return;
    this.zadnja = strana;
    this.trzaj = 1;
    const { potez, puklo } = this.podaci;
    this.rastegnuto += Phaser.Math.FloatBetween(potez.od, potez.do);
    sviraj('korak', 0.8);
    if (this.rastegnuto < PUKNE) return;
    this.promasi();
    this.iskoci(SREDINA, TIJESTO_Y - 14, this.podaci.natpisi.puklo, '#ffb3a0');
    this.presavijeno = Math.max(0, this.presavijeno - 1);
    this.pocni(puklo);
  }

  private presavij(): void {
    const { zeleno, predah, ukupno, natpisi } = this.podaci;
    if (this.rastegnuto < zeleno.od || this.rastegnuto > zeleno.do) {
      // Prerano: ništa se ne izgubi, samo se vuče dalje.
      this.promasi();
      this.iskoci(SREDINA, TIJESTO_Y - 14, natpisi.rano, OSNOVNE.krema);
      return;
    }
    this.presavijeno++;
    sviraj('pljas');
    this.iskoci(SREDINA, TIJESTO_Y - 14, `x2`);
    this.pocni(predah);
    if (this.broj >= ukupno) this.zavrsi(true);
  }

  private pocni(ceka: number): void {
    this.broj = 2 ** this.presavijeno;
    this.rastegnuto = POCETAK;
    this.zadnja = undefined;
    this.ceka = ceka;
  }

  private prikazi(): void {
    const pola = 20 + this.rastegnuto * 0.92;
    const [l, d] = [SREDINA - pola - (this.zadnja === 'lijevo' ? this.trzaj * 5 : 0), SREDINA + pola + (this.zadnja === 'desno' ? this.trzaj * 5 : 0)].map(Math.round) as [number, number];
    const niti = Math.min(NAJVISE_NITI, this.broj);
    const visi = 16 * (1 - this.rastegnuto / PUKNE) + 4;
    const debljina = Math.max(1, Math.round((9 - this.rastegnuto * 0.06) / Math.sqrt(niti)));
    const g = this.tijesto.clear();
    for (const [prolaz, hex] of [[1, OSNOVNE.obrub], [0, '#fff2d0']] as const) {
      g.fillStyle(boja(hex));
      for (let i = 0; i < niti; i++) {
        for (let x = l; x <= d; x += 2) {
          const t = (x - l) / (d - l);
          const y = TIJESTO_Y + Math.sin(t * Math.PI) * (visi + i * 1.6) + (i - niti / 2) * 1.1 + Math.sin(this.vrijeme * 9 + i) * Math.sin(t * Math.PI) * 1.4;
          g.fillRect(x, Math.round(y) - prolaz, 2, debljina + prolaz * 2);
        }
      }
    }
    // Šake s rukavima; zlatni rub pokazuje koja je na redu.
    for (const [x, strana] of [[l, 'lijevo'], [d, 'desno']] as const) {
      const naRedu = this.traje && !this.ceka && this.zadnja !== strana;
      g.fillStyle(boja(naRedu ? OSNOVNE.zlatna : OSNOVNE.obrub)).fillRect(x - 6, TIJESTO_Y - 6, 13, 13);
      g.fillStyle(boja('#f6bf8f')).fillRect(x - 5, TIJESTO_Y - 5, 11, 11).fillStyle(boja('#e0986a')).fillRect(x - 5, TIJESTO_Y + 3, 11, 3);
      const rukav = strana === 'lijevo' ? x + 7 : x - 13;
      g.fillStyle(boja(OSNOVNE.obrub)).fillRect(rukav, TIJESTO_Y - 5, 6, 11).fillStyle(0xfffaf0).fillRect(rukav, TIJESTO_Y - 4, 6, 9);
    }
    this.mate.setFrame(0);

    const { x, y, sirina, visina } = MJERAC;
    const { zeleno } = this.podaci;
    const gdje = (posto: number) => Math.round(x + (sirina * Math.min(PUKNE, posto)) / PUKNE);
    const uZelenom = this.rastegnuto >= zeleno.od && this.rastegnuto <= zeleno.do;
    const m = this.mjerac.clear();
    m.fillStyle(boja(OSNOVNE.obrub)).fillRect(x - 2, y - 2, sirina + 4, visina + 4).fillStyle(0x6b5f7c).fillRect(x, y, sirina, visina);
    m.fillStyle(uZelenom ? 0xb8f08a : 0x6fc04f).fillRect(gdje(zeleno.od), y, gdje(zeleno.do) - gdje(zeleno.od), visina).fillStyle(0xd8432f).fillRect(gdje(zeleno.do), y, x + sirina - gdje(zeleno.do), visina);
    m.fillStyle(boja(OSNOVNE.obrub)).fillRect(gdje(this.rastegnuto) - 2, y - 4, 5, visina + 8).fillStyle(0xffffff).fillRect(gdje(this.rastegnuto) - 1, y - 3, 3, visina + 6);
  }
}

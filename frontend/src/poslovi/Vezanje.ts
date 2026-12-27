import Phaser from 'phaser';
import { OSNOVNE } from '../grafika/palete';
import { Konop, STRANE, type Strana } from '../sustavi/konop';
import { sviraj } from '../sustavi/zvuk';
import { boja, Posao, type Okruzenje } from './Posao';

const BITVA = { x: 152, y: 132 };
const POLUMJER = { x: 46, y: 26 };
/** Prst mora biti barem ovoliko od sredine da se zna s koje je strane. */
const MRTVO = 12;
const KUT: Record<Strana, number> = { gore: -Math.PI / 2, desno: 0, dolje: Math.PI / 2, lijevo: Math.PI };

/** Hong Kong: konop ide oko bitve ukrug, a brod s druge strane stalno vuče. */
export class Vezanje extends Posao<'hong-kong'> {
  override readonly glumi = 'kit';
  private readonly konop: Konop;
  private crtezIza!: Phaser.GameObjects.Graphics;
  private crtezIspred!: Phaser.GameObjects.Graphics;
  private znakovi!: Phaser.GameObjects.Graphics;
  private vrijeme = 0;
  /** Kut kraja konopa; klizi prema strani koja je zadnja pritisnuta. */
  private kut = KUT.gore;
  private prstStrana?: Strana;

  constructor(okruzenje: Okruzenje) {
    super('hong-kong', okruzenje);
    this.konop = new Konop(this.podaci);
  }

  protected pripremi(): void {
    this.slika(0, 15, 'mol-konop').setTint(this.svjetlo);
    this.dodajMatu(66, 166);
    this.lik(284, 166, 'lik-kit').setFlipX(true).play('kit-stoji');
    this.crtezIza = this.crtez();
    this.slika(BITVA.x - 32, BITVA.y - 42, 'velika-bitva').setTint(this.svjetlo);
    this.crtezIspred = this.crtez();
    this.znakovi = this.crtez();
    this.prikazi();
  }

  protected odigraj(dt: number): void {
    this.kontrole.radnja();
    this.vrijeme += dt;
    if (this.traje && this.konop.osvjezi(dt)) this.promasi();
    for (const strana of [...this.pritisnuti(), ...this.krugPrsta()]) this.povuci(strana);
    this.broj = Math.min(this.podaci.ukupno, this.konop.namotaja);
    const cilj = KUT.gore + (this.konop.cetvrtina * Math.PI) / 2;
    this.kut += (cilj - this.kut) * Math.min(1, dt * 18);
    this.prikazi();
    if (this.broj >= this.podaci.ukupno) this.zavrsi(true);
  }

  private povuci(strana: Strana): void {
    if (!this.traje) return;
    const prije = this.konop.namotaja;
    if (!this.konop.povuci(strana)) return;
    if (this.konop.namotaja > prije) {
      sviraj('pogodak');
      this.iskoci(BITVA.x, BITVA.y - 46, '+1');
    } else sviraj('korak', 0.8);
  }

  /** Prst koji kruži oko bitve daje iste strane kao i tipke, redom kojim kroz njih prolazi. */
  private krugPrsta(): Strana[] {
    const { activePointer: prst } = this.scena.input;
    const [dx, dy] = [prst.x - BITVA.x, prst.y - (BITVA.y - 12)];
    if (!this.traje || !prst.isDown || Math.hypot(dx, dy) < MRTVO) {
      this.prstStrana = undefined;
      return [];
    }
    const strana: Strana = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'desno' : 'lijevo') : dy > 0 ? 'dolje' : 'gore';
    if (strana === this.prstStrana) return [];
    this.prstStrana = strana;
    return [strana];
  }

  private prikazi(): void {
    const [svijetla, tamna, obrub] = [boja('#e3cfa0'), boja('#a88a56'), boja(OSNOVNE.obrub)];
    const vuce = Math.sin(this.vrijeme * 2.4) * 3;
    const iza = this.crtezIza.clear();
    const ispred = this.crtezIspred.clear();
    const tocka = (g: Phaser.GameObjects.Graphics, x: number, y: number, i: number) => {
      g.fillStyle(obrub).fillRect(x - 2, y - 2, 5, 5).fillStyle(i % 6 < 3 ? svijetla : tamna).fillRect(x - 1, y - 1, 3, 3);
    };
    // Od broda do bitve; što je više namotaja, konop je napetiji
    const napeto = Math.min(1, this.broj / this.podaci.cilj);
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      tocka(iza, Math.round(258 + vuce + (BITVA.x + 14 - 258 - vuce) * t), Math.round(45 + (BITVA.y - 14 - 45) * t + Math.sin(t * Math.PI) * 18 * (1 - napeto)), i);
    }
    // Gotovi namotaji na vratu bitve
    for (let n = 0; n < Math.min(9, this.broj); n++) {
      const y = BITVA.y + 7 - n * 4;
      ispred.fillStyle(obrub).fillRect(BITVA.x - 17, y - 1, 34, 5).fillStyle(svijetla).fillRect(BITVA.x - 16, y, 32, 3).fillStyle(tamna).fillRect(BITVA.x - 16, y + 2, 32, 1);
    }
    // Kraj konopa kruži: straga ide iza bitve, sprijeda ispred nje
    const kraj = { x: BITVA.x + Math.cos(this.kut) * POLUMJER.x, y: BITVA.y - 6 + Math.sin(this.kut) * POLUMJER.y };
    const sloj = Math.sin(this.kut) < -0.2 ? iza : ispred;
    for (let i = 0; i <= 18; i++) tocka(sloj, Math.round(BITVA.x + (kraj.x - BITVA.x) * (i / 18)), Math.round(BITVA.y - 4 + (kraj.y - BITVA.y + 4) * (i / 18)), i);

    // Četiri strane; ona koja je na redu svijetli
    const z = this.znakovi.clear();
    for (const strana of STRANE) {
      const [cx, cy] = [Math.round(BITVA.x + Math.cos(KUT[strana]) * 72), Math.round(BITVA.y - 8 + Math.sin(KUT[strana]) * (strana === 'gore' ? 52 : 46))];
      const naRedu = this.traje && (this.konop.iduca ?? 'gore') === strana;
      z.fillStyle(obrub).fillRect(cx - 8, cy - 8, 17, 17).fillStyle(naRedu ? boja(OSNOVNE.zlatna) : boja(OSNOVNE.plocaSvijetla)).fillRect(cx - 7, cy - 7, 15, 15);
      z.fillStyle(naRedu ? obrub : boja(OSNOVNE.plocaTekst));
      for (let k = 0; k < 5; k++) {
        if (strana === 'gore') z.fillRect(cx - k, cy - 3 + k, k * 2 + 1, 1);
        if (strana === 'dolje') z.fillRect(cx - k, cy + 3 - k, k * 2 + 1, 1);
        if (strana === 'lijevo') z.fillRect(cx - 3 + k, cy - k, 1, k * 2 + 1);
        if (strana === 'desno') z.fillRect(cx + 3 - k, cy - k, 1, k * 2 + 1);
      }
    }
  }
}

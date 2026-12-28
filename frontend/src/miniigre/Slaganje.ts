import Phaser from 'phaser';
import { kadarDijela, SVITAK } from '../grafika/dvor';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import dvor from '../podaci/dvor.json';
import { DUBINA } from '../sucelje/dubine';
import { manjePokreta, SIRINA } from '../sustavi/ekran';
import { ocjenaPoVremenu, type Ocjena, type Ucinak } from '../sustavi/pravila';
import { DIJELOVI, POD, SKELA_Y, Slaganje as Pravila, VISINA_KOLICA, VISINE, type Dio, type DogadajSlaganja, type Komad } from '../sustavi/slaganje';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { zapamti } from '../sustavi/tajna';
import { popuni } from '../sustavi/tekst';
import { glazba, sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Sredina poda; lijevo od njega visi svitak. */
const SREDINA = 192;
const SVITAK_X = 13;
const SVITAK_Y = 34;
/** Dno ratnika na svitku; dijelovi su isti kao pravi, samo što nitko ne pada. */
const NALOG = { x: SVITAK_X + SVITAK.sirina / 2, y: SVITAK_Y + 84 };
/** Prst ovoliko blizu kolicima znači da su stigla. */
const MIRNO = 3;
/** Energija je jedino što se odavde može ponijeti kući, uz jedan kulen. */
const NAGRADA: Record<Ocjena, number> = { odlicno: 20, prolaz: 12, lose: 6 };

/** Šegrti sa skele spuštaju dijelove, a Mate ih kolicima hvata redom kojim pišu na svitku. */
export class Slaganje extends MiniIgra<'slaganje'> {
  protected override readonly sat = dvor.sat;
  private pravila!: Pravila;
  private kolica!: Phaser.GameObjects.Container;
  private kotaci!: Phaser.GameObjects.Image;
  private slozeni: Phaser.GameObjects.Image[] = [];
  private mate!: Phaser.GameObjects.Sprite;
  private komadi = new Map<Komad, { slika: Phaser.GameObjects.Image; segrt: Phaser.GameObjects.Image }>();
  private nalog: Phaser.GameObjects.Image[] = [];
  private okvir!: Phaser.GameObjects.Graphics;
  private podloge!: Phaser.GameObjects.Graphics;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisRatnik!: Phaser.GameObjects.BitmapText;
  private kuca = 0;
  private put = 0;
  private segrta = 0;

  constructor() {
    super('slaganje');
  }

  protected override nagrada(ocjena: Ocjena): Ucinak {
    return { energija: NAGRADA[ocjena] };
  }

  /** Ne ulazi među obične mini igre, pa ni u bodove. */
  protected override zapisi(ocjena: Ocjena): void {
    zapamti('slozeno');
    zapamti(ocjena === 'odlicno' ? 'cijel' : 'krivo');
    spremiIgru({ mjesto: this.mjesto, gotovaMiniIgra: true, stanje: igra.sada });
  }

  protected override okolnaGlazba(): void {
    glazba('dvor');
  }

  protected override kamoDalje(): [scena: string, ulaz: object] {
    return ['Dvor', {}];
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.komadi.clear();
    [this.kuca, this.put, this.segrta] = [0, 0, 0];
    this.add.image(0, 0, 'skele-dvor').setOrigin(0);
    this.add.image(SVITAK_X, SVITAK_Y, 'svitak-dvor').setOrigin(0).setDepth(20);
    this.nalog = DIJELOVI.map(() => this.add.image(0, 0, 'dio-ratnika').setOrigin(0.5, 1).setDepth(21));
    this.okvir = this.add.graphics().setDepth(22);
    napisi(this, NALOG.x, SVITAK_Y + 9, this.podaci.natpisi.red, OSNOVNE.obrub).setOrigin(0.5, 0).setDepth(22);

    this.kotaci = this.add.image(0, 0, 'kolica-dvor', 0).setOrigin(0.5, 1);
    this.slozeni = [];
    this.kolica = this.add.container(SREDINA, SKELA_Y + POD + 4, [this.kotaci]).setDepth(10);
    this.mate = this.add.sprite(SREDINA - 26, SKELA_Y + POD + 4, 'mate').setOrigin(0.5, 1).setDepth(11).play('mate-stoji');
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    [this.natpisVrijeme, this.natpisRatnik] = [natpis(), natpis()];
    this.add.image(0, 15, 'okvir-dvor').setOrigin(0).setDepth(DUBINA.oznake - 1);
    this.napisiNalog();
    this.prikazi(0);
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    this.kuca += dt;
    const smjer = this.smjer();
    const prije = this.pravila.x;
    this.najavi(this.pravila.osvjezi(dt, smjer));
    this.put += Math.abs(this.pravila.x - prije);
    this.prikazi(this.pravila.x === prije ? 0 : smjer);
    if (this.pravila.gotovo) this.zavrsi(this.pravila.stigao ? ocjenaPoVremenu(this.pravila.vrijeme, { ...this.podaci.vrijeme, prolaz: this.podaci.trajanje }) : 'lose');
  }

  /** Tipke i gumbi, ili prst: kolica idu prema mjestu na kojem ga igrač drži. */
  private smjer(): number {
    const { activePointer: prst } = this.input;
    if (this.kontrole.smjer || !prst.isDown) return this.kontrole.smjer;
    const razlika = prst.worldX - SREDINA - this.pravila.x;
    return Math.abs(razlika) < MIRNO ? 0 : Math.sign(razlika);
  }

  private najavi(dogadaj: DogadajSlaganja): void {
    if (!dogadaj) return;
    if (dogadaj.vrsta === 'novi') {
      this.napisiNalog();
      return;
    }
    const { natpisi } = this.podaci;
    const { komad, vrsta } = dogadaj;
    const [x, y] = [SREDINA + komad.x, SKELA_Y + komad.y];
    if (vrsta === 'razbio' || vrsta === 'krivi') this.razbij(x, y);
    if (vrsta === 'razbio') {
      sviraj('opeka', 0.8);
      return;
    }
    if (vrsta === 'krivi') {
      sviraj('promasaj');
      if (!manjePokreta()) this.cameras.main.shake(140, 0.005);
      this.reci(this.kolica.x, y - 22, natpisi.krivi[(this.pravila.gresaka - 1) % natpisi.krivi.length]!, '#ffb3a0');
      return;
    }
    const na = this.pravila.naKolicima;
    const { dio, pomak } = na.at(-1)!;
    const visina = VISINE.slice(0, dio.sto).reduce((zbroj, v) => zbroj + v, VISINA_KOLICA);
    const slika = this.add.image(pomak, -visina, 'dio-ratnika', kadarDijela(dio)).setOrigin(0.5, 1);
    this.slozeni.push(slika);
    this.kolica.add(slika);
    this.napisiNalog();
    sviraj(vrsta === 'gotov' ? 'gong' : 'pogodak', 1 + dio.sto * 0.15);
    this.reci(this.kolica.x, y - 24, vrsta === 'gotov' ? natpisi.gotov : natpisi.sjeo[(na.length + this.pravila.slozeno) % natpisi.sjeo.length]!, OSNOVNE.zlatna);
    if (vrsta === 'gotov') this.otpremi();
  }

  /** Složeni ratnik odlazi u stroj, desno u dvorištu. */
  private otpremi(): void {
    const koji = this.pravila.slozeno - 1;
    const slike = this.slozeni;
    this.slozeni = [];
    const ratnik = this.add.container(this.kolica.x, this.kolica.y - VISINA_KOLICA, slike.map((s) => s.setY(s.y + VISINA_KOLICA))).setDepth(4);
    this.tweens.add({ targets: ratnik, x: 198 + koji * 14, y: SKELA_Y + POD - 2, scale: 0.55, delay: 380, duration: 620, ease: 'Quad.easeInOut' });
    // Iz daljine su mu boje mirnije.
    this.time.delayedCall(900, () => slike.forEach((s) => s.setTint(0xd8b0b0)));
    for (const { slika, segrt } of this.komadi.values()) for (const s of [slika, segrt]) s.destroy();
    this.komadi.clear();
  }

  private razbij(x: number, y: number): void {
    const krhotine = this.add.image(x, y, 'krhotine-dvor', 0).setOrigin(0.5, 1).setDepth(12);
    [1, 2].forEach((kadar) => this.time.delayedCall(kadar * 90, () => krhotine.setFrame(kadar)));
    this.tweens.add({ targets: krhotine, alpha: 0, delay: 260, duration: 260, onComplete: () => krhotine.destroy() });
  }

  /** Na svitku je cijeli ratnik; ono što je složeno potamni, a ono što je na redu se istakne. */
  private napisiNalog(): void {
    const { nalog, naKolicima } = this.pravila;
    let y = NALOG.y + 8;
    nalog.forEach((dio: Dio, i) => {
      this.nalog[i]!.setFrame(kadarDijela(dio)).setPosition(NALOG.x, y).setAlpha(i < naKolicima.length ? 0.35 : 1);
      y -= VISINE[i]! + 5;
    });
  }

  private prikazi(smjer: number): void {
    const { pravila } = this;
    const { natpisi, trajanje, najava } = this.podaci;
    const x = Math.round(SREDINA + pravila.x);
    const trese = pravila.ceka && !pravila.odlazi && !manjePokreta() ? Math.round(Math.sin(this.kuca * 45)) : 0;
    this.kolica.setX(x + trese);
    this.kotaci.setFrame(Math.floor(this.put / 6) % 2);
    // Mate gura straga: uvijek je na strani suprotnoj od one na koju ide.
    if (smjer) this.mate.setFlipX(smjer < 0);
    this.mate.setX(x + (this.mate.flipX ? 25 : -25)).play(smjer ? 'mate-trci' : 'mate-stoji', true);

    for (const komad of pravila.komadi) {
      if (this.komadi.has(komad)) continue;
      const segrt = this.add.image(SREDINA + komad.x, SKELA_Y + 1, 'segrt', (this.segrta++ % 3) * 4).setOrigin(0.5, 1).setDepth(1).setFlipX(komad.x > 0);
      this.komadi.set(komad, { segrt, slika: this.add.image(0, 0, 'dio-ratnika', kadarDijela(komad)).setOrigin(0.5, 1).setDepth(9) });
    }
    for (const [komad, { slika, segrt }] of this.komadi) {
      if (!pravila.komadi.includes(komad)) {
        slika.destroy();
        segrt.destroy();
        this.komadi.delete(komad);
        continue;
      }
      // Dok ga šegrt drži, viri preko ruba i ljulja se: vidi se što dolazi i kamo.
      const ljulja = komad.drzi && !manjePokreta() ? Math.round(Math.sin(this.kuca * 22) * 1.4) : 0;
      slika.setPosition(SREDINA + komad.x + ljulja, SKELA_Y + komad.y + (komad.drzi ? Math.round((1 - komad.drzi / najava) * 8) - 8 : 0));
      segrt.setFrame(Math.floor(Number(segrt.frame.name) / 4) * 4 + (komad.y > 30 ? 2 : 0));
    }

    const { treba, naKolicima } = pravila;
    this.okvir.clear();
    if (treba) {
      const { x: nx, y: ny } = this.nalog[naKolicima.length]!;
      const [l, d, g, o] = [nx - 19, nx + 18, ny - 24, ny + 1];
      this.okvir.fillStyle(boja(OSNOVNE.krovTamni), 0.65 + Math.sin(this.kuca * 7) * 0.35);
      for (const [ux, uy, sx, sy] of [[l, g, 1, 1], [d, g, -1, 1], [l, o, 1, -1], [d, o, -1, -1]] as const) {
        this.okvir.fillRect(sx > 0 ? ux : ux - 5, uy, 6, 1).fillRect(ux, sy > 0 ? uy : uy - 5, 1, 6);
      }
    }
    this.natpisVrijeme.setText(this.jos(Math.max(0, trajanje - pravila.vrijeme))).setX(20);
    this.natpisRatnik.setText(popuni(natpisi.ratnik, { broj: Math.min(pravila.slozeno + 1, pravila.ukupno), ukupno: pravila.ukupno })).setTint(boja(OSNOVNE.zlatna));
    // Odmah uz vrijeme, da ne prekrije dijelove koji vire sa skele.
    this.natpisRatnik.x = this.natpisVrijeme.width + 32;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x: od, width } of [this.natpisVrijeme, this.natpisRatnik]) this.podloge.fillRect(od - 4, 18, width + 8, 12);
  }

  private reci(x: number, y: number, tekst: string, hex: string): void {
    const natpis = napisi(this, 0, y, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    natpis.x = Phaser.Math.Clamp(x, natpis.width / 2 + 4, SIRINA - natpis.width / 2 - 4);
    this.tweens.add({ targets: natpis, y: y - 12, alpha: { from: 1, to: 0 }, duration: 1000, onComplete: () => natpis.destroy() });
  }
}

import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { VRATA_DIZALA, VRSTA_KATOVA } from '../grafika/sangaj';
import { DUBINA } from '../sucelje/dubine';
import { Dizalo as Pravila, KAT, type Okno } from '../sustavi/dizalo';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { ocjenaPoVremenu } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { dobaDana } from '../sustavi/vrijeme';
import { dodajKorake, sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Prostor iznad krova i ispod prizemlja. */
const IZNAD = 140;
const ISPOD = 34;
/** Visina na slici krova po kojoj se hoda. */
const KROV = 118;
/** Koliko je katova robot uvijek ispred. */
const PREDNOST = 2;

/** Presjek nebodera: dizala voze po svome, a robot s kulenom je uvijek dva kata više. */
export class Dizalo extends MiniIgra<'dizalo'> {
  private pravila!: Pravila;
  private kabine: { okno: Okno; slika: Phaser.GameObjects.Image; strelica: Phaser.GameObjects.Image }[] = [];
  private mate!: Phaser.GameObjects.Sprite;
  private jozo!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private robot!: Phaser.GameObjects.Sprite;
  private robotKat = 0;
  private podloge!: Phaser.GameObjects.Graphics;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisKat!: Phaser.GameObjects.BitmapText;
  private natpisCilj!: Phaser.GameObjects.BitmapText;
  private pogled = 0;

  constructor() {
    super('dizalo');
  }

  /** Visina poda zadanog kata na slici. */
  private pod(kat: number): number {
    return IZNAD + (this.podaci.katova - kat) * KAT;
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    const { katova } = this.podaci;
    const doba = dobaDana(igra.sada.minute, this.mjesto);
    const visina = this.pod(0) + ISPOD;
    this.cameras.main.setBounds(0, 0, SIRINA, visina);
    this.add.image(0, this.pod(katova) - VISINA + 20, `nebo-${doba}`).setOrigin(0);
    this.add.rectangle(0, this.pod(0), SIRINA, ISPOD, boja('#3a3448')).setOrigin(0);
    for (let kat = 0; kat < katova; kat++) this.add.image(0, this.pod(kat) - KAT + 4, 'kat-nebodera', (kat * 3 + 1) % VRSTA_KATOVA).setOrigin(0);
    this.add.image(0, this.pod(katova) - KROV, 'vrh-nebodera').setOrigin(0).setTint(SVJETLO[doba]);

    const { sirina, visina: h } = VRATA_DIZALA;
    for (const { x, od, do: najvise } of this.pravila.okna) {
      this.add.rectangle(x - sirina / 2 + 3, this.pod(najvise) - h + 6, sirina - 6, (najvise - od) * KAT + h - 6, 0x1b2d4c, 0.75).setOrigin(0);
      for (let kat = od; kat <= najvise; kat++) this.add.image(x - sirina / 2, this.pod(kat) - h, 'vrata-okna').setOrigin(0).setDepth(3);
    }
    this.kabine = this.pravila.okna.map((okno) => ({
      okno,
      slika: this.add.image(okno.x - sirina / 2, 0, 'kabina-dizala', 0).setOrigin(0).setDepth(4),
      strelica: this.add.image(okno.x, 0, 'strelica-dizala', 0).setOrigin(0.5, 1).setDepth(6),
    }));

    this.robotKat = PREDNOST;
    this.robot = this.add.sprite(230, this.pod(PREDNOST), 'lik-robot').setOrigin(0.5, 1).setDepth(7).play('robot-stoji');
    this.jozo = this.add.sprite(0, 0, 'jozo', 0).setOrigin(0.5, 1).setDepth(8);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setDepth(9).setVisible(false);
    this.mate = this.add.sprite(0, 0, 'mate').setOrigin(0.5, 1).setDepth(10).play('mate-stoji');
    dodajKorake(this.mate);
    this.podloge = this.add.graphics().setScrollFactor(0).setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setScrollFactor(0).setDepth(DUBINA.oznake);
    [this.natpisVrijeme, this.natpisKat, this.natpisCilj] = [natpis(), natpis(), natpis()];
    this.pogled = this.pod(0);
    this.prikazi(1, 0);
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const { smjer } = this.kontrole;
    const dogadaj = this.pravila.osvjezi(dt, smjer);
    if (dogadaj === 'usao' || dogadaj === 'kat') sviraj('dizalo', 0.8 + this.pravila.visina * 0.035);
    this.pomakniRobota();
    this.prikazi(dt, smjer);
    if (!this.pravila.gotovo) return;
    if (this.pravila.stigao) {
      this.mate.play('mate-slavi');
      sviraj('navijanje');
    }
    this.zavrsi(this.pravila.stigao ? ocjenaPoVremenu(this.pravila.vrijeme, this.podaci.vrijeme) : 'lose');
  }

  /** Čim Mate dođe blizu, robot otrči na sljedeći kat; dalje od krova ne može. */
  private pomakniRobota(): void {
    const { katova, natpisi } = this.podaci;
    const treba = Math.min(katova, Math.floor(this.pravila.visina) + PREDNOST);
    if (treba <= this.robotKat) return;
    this.robotKat = treba;
    const x = treba === katova ? 214 : 36 + ((treba * 97) % 250);
    this.robot.setFlipX(x < this.robot.x).play('robot-trci');
    this.tweens.killTweensOf(this.robot);
    this.tweens.add({ targets: this.robot, x, y: this.pod(treba), duration: 620, ease: 'Sine.easeInOut', onComplete: () => this.robot.play('robot-stoji').setFlipX(this.robot.x > this.mate.x) });
    if (treba % 4 === 0) this.reci(natpisi.robot[(treba / 4) % natpisi.robot.length]!);
  }

  private prikazi(dt: number, smjer: number): void {
    const { visina, vozi, mate, vrijeme, stigao } = this.pravila;
    const { visina: h } = VRATA_DIZALA;
    for (const { okno, slika, strelica } of this.kabine) {
      const y = Math.round(this.pod(okno.gdje));
      slika.setY(y - h).setFrame(okno.otvoreno > 0 ? 1 : 0);
      strelica.setY(y - h + 4).setFrame(okno.smjer > 0 ? 0 : 1);
    }
    const y = Math.round(this.pod(visina));
    const hoda = !vozi && smjer !== 0 && this.traje;
    if (smjer) this.mate.setFlipX(smjer < 0);
    this.mate.setPosition(Math.round(mate.x), y);
    if (!stigao) this.mate.play(hoda ? 'mate-trci' : 'mate-stoji', true);
    // Jozo je uvijek pola koraka iza, i u kabini stane uz njega.
    this.jozo.setPosition(Math.round(mate.x + (this.mate.flipX ? 12 : -12)), y).setFlipX(this.mate.flipX).setFrame(hoda && Math.floor(vrijeme * 9) % 2 ? 3 : 0);
    if (stigao) uskladiKulen(this.kulen, this.mate, igra.sada.kulen);

    const cilj = Phaser.Math.Clamp(y - VISINA * 0.66, 0, this.pod(0) + ISPOD - VISINA);
    this.pogled += (cilj - this.pogled) * (dt >= 1 ? 1 : 1 - Math.exp(-6 * dt));
    this.cameras.main.scrollY = Math.round(this.pogled);

    const { natpisi, vrijeme: prag } = this.podaci;
    this.natpisVrijeme.setText(popuni(natpisi.vrijeme, { broj: Math.floor(vrijeme) })).setX(8);
    this.natpisKat.setText(popuni(natpisi.kat, { broj: Math.floor(visina + 1e-6) + 1 }));
    this.natpisKat.x = Math.round((SIRINA - this.natpisKat.width) / 2);
    this.natpisCilj.setText(popuni(natpisi.cilj, { broj: vrijeme < prag.odlicno ? prag.odlicno : prag.prolaz })).setTint(boja(vrijeme < prag.odlicno ? OSNOVNE.zlatna : OSNOVNE.krema));
    this.natpisCilj.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisCilj.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x, width } of [this.natpisVrijeme, this.natpisKat, this.natpisCilj]) this.podloge.fillRect(x - 4, 18, width + 8, 12);
  }

  private reci(tekst: string): void {
    const natpis = napisi(this, 0, 0, tekst, OSNOVNE.krema).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake - 1);
    // Govori robot, pa natpis ide za njim.
    const prati = () => natpis.setPosition(Phaser.Math.Clamp(Math.round(this.robot.x), natpis.width / 2 + 4, SIRINA - natpis.width / 2 - 4), Math.round(this.robot.y) - 26);
    prati();
    this.tweens.add({ targets: natpis, alpha: { from: 1, to: 0 }, delay: 900, duration: 700, onUpdate: prati, onComplete: () => natpis.destroy() });
  }
}

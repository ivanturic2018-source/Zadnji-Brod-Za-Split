import Phaser from 'phaser';
import { OSNOVNE } from '../grafika/palete';
import { Ravnoteza } from '../sustavi/ravnoteza';
import { boja, Posao, type Okruzenje } from './Posao';

const MATE = { x: 160, y: 132 };
const STUBA = { sirina: 22, visina: 11 };
/** Koliko je motka duga na svaku stranu i koliko nisko teret visi. */
const MOTKA = { pola: 46, uze: 14 };
const STUPNJEVA = 34;
const MJERAC = { x: 100, y: 40, sirina: 120, visina: 7 };

/** Chongqing: hladnjak na jednoj strani motke, kauč na drugoj, a stube imaju tri kraja. */
export class Nosac extends Posao<'chongqing'> {
  private readonly teret: Ravnoteza;
  private mate!: Phaser.GameObjects.Sprite;
  private stube!: Phaser.GameObjects.Graphics;
  private motka!: Phaser.GameObjects.Graphics;
  private hladnjak!: Phaser.GameObjects.Image;
  private kauc!: Phaser.GameObjects.Image;
  private mjerac!: Phaser.GameObjects.Graphics;
  private prijedeno = 0;
  private stao = false;

  constructor(okruzenje: Okruzenje) {
    super('chongqing', okruzenje);
    this.teret = new Ravnoteza(this.podaci);
  }

  protected pripremi(): void {
    this.slika(0, 15, 'ulica-stuba').setTint(this.svjetlo);
    this.stube = this.crtez();
    this.mate = this.dodajMatu(MATE.x, MATE.y);
    this.motka = this.crtez();
    this.hladnjak = this.slika(0, 0, 'hladnjak').setOrigin(0.5, 0).setTint(this.svjetlo);
    this.kauc = this.slika(0, 0, 'kauc').setOrigin(0.5, 0).setTint(this.svjetlo);
    this.mjerac = this.crtez();
    this.prikazi();
  }

  protected odigraj(dt: number): void {
    this.kontrole.radnja();
    if (this.traje) {
      this.teret.osvjezi(dt, this.vuca(MATE.x, 8));
      const { granica, hod, ukupno } = this.podaci;
      const nagnut = Math.abs(this.teret.nagib) >= granica;
      if (nagnut && !this.stao) this.promasi();
      this.stao = nagnut;
      if (!nagnut) this.prijedeno += hod * dt;
      this.broj = Math.floor(this.prijedeno);
      this.mate.play(nagnut ? 'mate-stoji' : 'mate-hoda', true);
      if (this.broj >= ukupno) this.zavrsi(true);
    }
    this.prikazi();
  }

  private prikazi(): void {
    const { nagib } = this.teret;
    this.nacrtajStube();
    this.mate.setAngle(-nagib * 6);
    const kut = Phaser.Math.DegToRad(nagib * STUPNJEVA);
    const [cx, cy] = [MATE.x, MATE.y - 22];
    const kraj = (strana: number) => ({ x: Math.round(cx + Math.cos(kut) * MOTKA.pola * strana), y: Math.round(cy + Math.sin(kut) * MOTKA.pola * strana) });
    const [l, d] = [kraj(-1), kraj(1)];
    const g = this.motka.clear();
    // Motka i užad, piksel po piksel
    g.fillStyle(boja(OSNOVNE.obrub));
    for (let i = -MOTKA.pola; i <= MOTKA.pola; i++) g.fillRect(Math.round(cx + Math.cos(kut) * i), Math.round(cy + Math.sin(kut) * i) - 1, 1, 4);
    g.fillStyle(0xd4b45a);
    for (let i = -MOTKA.pola; i <= MOTKA.pola; i++) g.fillRect(Math.round(cx + Math.cos(kut) * i), Math.round(cy + Math.sin(kut) * i), 1, 2);
    g.fillStyle(0xf3dba8).fillRect(l.x, l.y + 2, 1, MOTKA.uze).fillRect(d.x, d.y + 2, 1, MOTKA.uze);
    this.hladnjak.setPosition(l.x, l.y + MOTKA.uze);
    this.kauc.setPosition(d.x, d.y + MOTKA.uze);

    const { x, y, sirina, visina } = MJERAC;
    const { granica } = this.podaci;
    const gdje = (n: number) => Math.round(x + (sirina * (n + 1)) / 2);
    const m = this.mjerac.clear();
    m.fillStyle(boja(OSNOVNE.obrub)).fillRect(x - 2, y - 2, sirina + 4, visina + 4).fillStyle(0xd8432f).fillRect(x, y, sirina, visina);
    m.fillStyle(0x8fd04f).fillRect(gdje(-granica), y, gdje(granica) - gdje(-granica), visina).fillStyle(0xc4ec8a).fillRect(gdje(-0.12), y, gdje(0.12) - gdje(-0.12), visina);
    m.fillStyle(boja(OSNOVNE.obrub)).fillRect(gdje(nagib) - 2, y - 3, 5, visina + 6).fillStyle(0xffffff).fillRect(gdje(nagib) - 1, y - 2, 3, visina + 4);
  }

  /** Stube klize ispod Mate, koji ostaje na sredini. */
  private nacrtajStube(): void {
    const g = this.stube.clear();
    const dio = this.prijedeno % 1;
    for (let i = -9; i < 10; i++) {
      const x = Math.round(MATE.x - 11 + (i - dio) * STUBA.sirina);
      const y = Math.round(MATE.y - (i - dio) * STUBA.visina);
      g.fillStyle(boja(OSNOVNE.obrub)).fillRect(x, y, STUBA.sirina + 1, 180);
      g.fillStyle((i + Math.floor(this.prijedeno)) % 2 ? 0x8a8694 : 0x9a95a2).fillRect(x, y + 1, STUBA.sirina, 180);
      g.fillStyle(0xc9c4cc).fillRect(x, y + 1, STUBA.sirina, 2);
    }
  }
}

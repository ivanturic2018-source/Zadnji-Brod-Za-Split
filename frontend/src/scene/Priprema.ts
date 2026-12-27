import Phaser from 'phaser';
import { napisi, napraviFont } from '../grafika/font';
import { KADAR_SLAVI, KADAR_SPAVA } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { nacrtajOstale, ucitajZamjene } from '../grafika/registar';
import tekstovi from '../podaci/sucelje.json';
import { SIRINA } from '../sustavi/ekran';
import { precac } from '../sustavi/precac';
import { likovi } from '../sustavi/razgovori';

/**
 * Koliko milisekundi po kadru ide na crtanje slika; ostatak je za prikaz napretka. U pozadinskoj kartici
 * kadar dođe tek jednom u sekundi, pa se tada crta onoliko koliko se čekalo.
 */
const CRTAJ = { najmanje: 28, najvise: 1000 };
/** Kulen koji raste dok se slike crtaju. */
const KULEN = { x: SIRINA / 2 - 60, y: 88, sirina: 120, visina: 15 };
const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Priprema slike, font i animacije pa otvara glavni izbornik. */
export class Priprema extends Phaser.Scene {
  private zadnjiKadar = 0;
  private crtanje?: Generator<number>;
  private kulen!: Phaser.GameObjects.Graphics;

  constructor() {
    super('Priprema');
  }

  preload(): void {
    ucitajZamjene(this);
  }

  create(): void {
    napraviFont(this);
    this.crtanje = nacrtajOstale(this);
    this.kulen = this.add.graphics();
    napisi(this, SIRINA / 2, KULEN.y - 24, tekstovi.ucitavanje, OSNOVNE.krema).setOrigin(0.5, 0);
    this.pokazi(0);
    this.zadnjiKadar = performance.now();
  }

  override update(): void {
    if (!this.crtanje) return;
    const sada = performance.now();
    const kraj = sada + Phaser.Math.Clamp(sada - this.zadnjiKadar, CRTAJ.najmanje, CRTAJ.najvise);
    let dio = 0;
    do {
      const { done, value } = this.crtanje.next();
      if (done) {
        this.crtanje = undefined;
        this.zavrsi();
        return;
      }
      dio = value;
    } while (performance.now() < kraj);
    this.zadnjiKadar = performance.now();
    this.pokazi(dio);
  }

  private pokazi(dio: number): void {
    const { x, y, sirina, visina } = KULEN;
    const w = Math.round(sirina * dio);
    const g = this.kulen.clear();
    g.fillStyle(boja('#1a1024')).fillRect(x - 2, y, sirina + 4, visina).fillRect(x, y - 2, sirina, visina + 4);
    if (w < 6) return;
    g.fillStyle(boja('#a82a2f')).fillRect(x, y + 1, w, visina - 2).fillRect(x + 2, y, w - 4, visina);
    g.fillStyle(boja('#dc5642')).fillRect(x + 2, y + 1, w - 4, 3);
    g.fillStyle(boja('#f3dba8'));
    for (let k = 14; k < w - 2; k += 18) g.fillRect(x + k, y, 1, visina);
  }

  private zavrsi(): void {
    this.napraviAnimacije();
    if (!import.meta.env.DEV || !precac(this)) this.scene.start('Izbornik');
  }

  private napraviAnimacije(): void {
    const kadrovi = (slika: string, start: number, end: number) =>
      this.anims.generateFrameNumbers(slika, { start, end });

    this.anims.create({
      key: 'mate-stoji',
      frames: [
        { key: 'mate', frame: 0, duration: 2600 },
        { key: 'mate', frame: 1, duration: 120 },
      ],
      repeat: -1,
    });
    this.anims.create({ key: 'mate-hoda', frames: kadrovi('mate', 2, 5), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'mate-trci', frames: kadrovi('mate', 6, 9), frameRate: 12, repeat: -1 });
    this.anims.create({ key: 'mate-spava', frames: [{ key: 'mate', frame: KADAR_SPAVA }] });
    this.anims.create({
      key: 'mate-slavi',
      frames: kadrovi('mate', KADAR_SLAVI, KADAR_SLAVI + 1),
      frameRate: 4,
      repeat: -1,
    });
    Object.keys(likovi)
      .filter((ime) => ime !== 'mate')
      .forEach((ime, i) => {
        // Svatko trepće u svom ritmu.
        this.anims.create({
          key: `${ime}-stoji`,
          frames: [
            { key: `lik-${ime}`, frame: 0, duration: 2100 + (i % 5) * 370 },
            { key: `lik-${ime}`, frame: 1, duration: 120 },
          ],
          repeat: -1,
        });
        this.anims.create({ key: `${ime}-trci`, frames: kadrovi(`lik-${ime}`, 2, 3), frameRate: 9, repeat: -1 });
      });
    this.anims.create({
      key: 'jozo-trci',
      frames: [{ key: 'jozo', frame: 0 }, { key: 'jozo', frame: 3 }],
      frameRate: 10,
      repeat: -1,
    });
    this.anims.create({
      key: 'sjaj',
      frames: [
        { key: 'sjaj', frame: 0, duration: 900 },
        { key: 'sjaj', frame: 1, duration: 110 },
        { key: 'sjaj', frame: 2, duration: 160 },
        { key: 'sjaj', frame: 1, duration: 110 },
      ],
      repeat: -1,
    });
    this.anims.create({
      key: 'kapetan-mase',
      frames: [1, 2, 1, 2, 1, 2, 0].map((frame) => ({ key: 'brod', frame })),
      frameRate: 6,
      repeat: -1,
      repeatDelay: 6000,
    });
    this.anims.create({ key: 'kulen-kotrlja', frames: kadrovi('kulen-kotrlja', 0, 3), frameRate: 14, repeat: -1 });
    this.anims.create({ key: 'ekran-svijetli', frames: kadrovi('zgrada-ekran', 0, 3), frameRate: 5, repeat: -1 });
    this.anims.create({ key: 'navijaci-masu', frames: kadrovi('navijaci', 0, 1), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'camac-mase', frames: kadrovi('mali-camac', 0, 1), frameRate: 4, repeat: -1 });
    this.anims.create({ key: 'hobotnica-mase', frames: kadrovi('kuca-hobotnica', 0, 1), frameRate: 2, repeat: -1 });
    this.anims.create({ key: 'stapici-mijesaju', frames: [0, 1, 2, 1].map((frame) => ({ key: 'kuca-zdjela', frame })), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'plesacice-plesu', frames: kadrovi('plesacice', 0, 1), frameRate: 2.6, repeat: -1 });
    this.anims.create({ key: 'vjetrenjace-vrte', frames: kadrovi('vjetrenjace', 0, 3), frameRate: 6, repeat: -1 });
    this.anims.create({ key: 'zmaj-lebdi', frames: kadrovi('zmaj-lasta', 0, 1), frameRate: 2, repeat: -1 });
    this.anims.create({ key: 'riba-lebdi', frames: kadrovi('zmaj-riba', 0, 1), frameRate: 2.7, repeat: -1 });
    this.anims.create({ key: 'baka-vozi', frames: kadrovi('baka-bicikl', 0, 1), frameRate: 7, repeat: -1 });
    this.anims.create({ key: 'zastava-vijori', frames: kadrovi('zastava-zid', 0, 2), frameRate: 5, repeat: -1 });
    // Trepne rijetko, taman toliko da se posumnja u vlastite oči.
    this.anims.create({ key: 'ratnik-trepne', frames: [{ key: 'pravi-ratnik', frame: 0, duration: 3900 }, { key: 'pravi-ratnik', frame: 1, duration: 170 }], repeat: -1 });
    this.anims.create({ key: 'panda-dise', frames: kadrovi('panda-spava', 0, 1), frameRate: 0.8, repeat: -1 });
    this.anims.create({ key: 'mala-panda-visi', frames: kadrovi('mala-panda', 0, 1), frameRate: 0.7, repeat: -1 });
    this.anims.create({ key: 'majmuni-masu', frames: kadrovi('majmuni', 0, 1), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'bivol-zvace', frames: kadrovi('bivol', 0, 1), frameRate: 1.6, repeat: -1 });
    this.anims.create({ key: 'kormoran-susi', frames: [{ key: 'splav', frame: 0, duration: 2600 }, { key: 'splav', frame: 1, duration: 1500 }], repeat: -1 });
    // Svaki jelen radi svoje, u svom ritmu.
    const jelen = (key: string, kadrova: [frame: number, duration: number][]) => this.anims.create({ key, frames: kadrova.map(([frame, duration]) => ({ key: 'jelen', frame, duration })), repeat: -1 });
    jelen('jelen-gleda', [[0, 2300], [1, 130], [0, 900], [2, 1400]]);
    jelen('jelen-pase', [[5, 2600], [0, 1100], [1, 130], [0, 400]]);
    jelen('jelen-zvace', [[6, 420], [1, 200], [6, 420], [6, 900]]);
    this.anims.create({ key: 'voda-svjetluca', frames: kadrovi('luka-odsjaj', 0, 2), frameRate: 1.4, repeat: -1 });
    this.anims.create({ key: 'lampion-gori', frames: kadrovi('lampion', 0, 1), frameRate: 1.2, repeat: -1 });
    this.anims.create({ key: 'pec-gori', frames: kadrovi('radionica-dvor', 0, 1), frameRate: 4, repeat: -1 });
    this.anims.create({ key: 'galeb-ide', frames: kadrovi('galeb', 0, 1), frameRate: 6, repeat: -1 });
  }
}

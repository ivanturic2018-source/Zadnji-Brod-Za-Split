import Phaser from 'phaser';
import { napraviFont } from '../grafika/font';
import { KADAR_SLAVI, KADAR_SPAVA } from '../grafika/likovi';
import { nacrtajOstale, SLIKE, ucitajZamjene } from '../grafika/registar';
import { precac } from '../sustavi/precac';
import { likovi } from '../sustavi/razgovori';

/** Priprema slike, font i animacije pa otvara glavni izbornik. */
export class Priprema extends Phaser.Scene {
  constructor() {
    super('Priprema');
  }

  preload(): void {
    ucitajZamjene(this);
  }

  create(): void {
    napraviFont(this);
    nacrtajOstale(this);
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
    this.anims.create({ key: 'galeb-na-mostu', frames: [{ key: 'brod', frame: 3, duration: 3400 }, { key: 'brod', frame: 4, duration: 1500 }], repeat: -1 });
    // Mahne točno dvaput, pa spusti ruku.
    this.anims.create({ key: 'silueta-mase', frames: ([[0, 200], [1, 330], [2, 420], [1, 260], [0, 520], [1, 330], [2, 420], [1, 260], [0, 200]] as const).map(([frame, duration]) => ({ key: 'uvod-silueta', frame, duration })) });
    this.anims.create({ key: 'kulen-kotrlja', frames: kadrovi('kulen-kotrlja', 0, 3), frameRate: 14, repeat: -1 });
    this.anims.create({ key: 'ekran-svijetli', frames: kadrovi('zgrada-ekran', 0, 3), frameRate: 5, repeat: -1 });
    this.anims.create({ key: 'navijaci-masu', frames: kadrovi('navijaci', 0, 1), frameRate: 3, repeat: -1 });
    // Diše polako, i u svakom mjestu jednako mirno.
    for (const ime of Object.keys(SLIKE).filter((s) => s.startsWith('spavac-'))) {
      this.anims.create({ key: `${ime}-dise`, frames: [{ key: ime, frame: 0, duration: 1500 }, { key: ime, frame: 1, duration: 1100 }], repeat: -1 });
    }
    // Vlak kroz zgradu prođe svakih nekoliko sekundi, a stanari se ne okreću.
    this.anims.create({ key: 'vlak-kroz-zgradu', frames: [0, 1, 2, 3, 4, 5, 6].map((frame) => ({ key: 'zgrada-vlak', frame, duration: frame ? 210 : 4200 })), repeat: -1 });
    this.anims.create({ key: 'dizalo-silazi', frames: kadrovi('stakleno-dizalo', 0, 3), frameRate: 7, repeat: -1 });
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

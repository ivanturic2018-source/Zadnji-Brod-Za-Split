import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import tekstovi from '../podaci/tajna.json';
import { Popis } from '../sucelje/Popis';
import { Zatamnjenje } from '../sucelje/Zatamnjenje';
import { pokaziGumbe } from '../sustavi/dodir';
import { manjePokreta, SIRINA, VISINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';
import { ucitajIgru } from '../sustavi/spremanje';
import { DVOR, tragDoTajne } from '../sustavi/trag';
import { ucitajZbirku } from '../sustavi/zbirka';
import { glazba } from '../sustavi/zvuk';

const PLOCA = 176;
const RUB = 9;
const TEKST_X = 25;
const PRVI_KORAK = 20;
const VISINA_KORAKA = 38;
/** Lampioni vise na konopu koji se spušta prema zidinama; po jedan za svaki korak. */
const LAMPIONI = [{ x: 184, y: 12 }, { x: 222, y: 42 }, { x: 284, y: 62 }];
const KONOP = [{ x: PLOCA, y: 4 }, ...LAMPIONI.map(({ x, y }) => ({ x: x + 12, y })), { x: SIRINA, y: 66 }];

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Pomoć za tajni level: tri koraka i dokle je s njima stigla spremljena igra. */
export class Tajna extends Phaser.Scene {
  constructor() {
    super('Tajna');
  }

  create(): void {
    pokaziGumbe([]);
    glazba('izbornik');
    this.add.image(0, 0, 'nebo-noc').setOrigin(0);
    this.add.image(0, 0, 'luka-gat').setOrigin(0).setTint(SVJETLO.noc);
    const { koraci, jos } = tragDoTajne(ucitajIgru());
    const konop = this.add.graphics().fillStyle(boja(OSNOVNE.obrub));
    KONOP.slice(1).forEach((b, i) => {
      const a = KONOP[i]!;
      for (let x = a.x; x < b.x; x++) konop.fillRect(x, Math.round(a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x)), 1, 1);
    });
    LAMPIONI.forEach(({ x, y }, i) => {
      const lampion = this.add.sprite(x, y, 'lampion', koraci[i] ? 1 : 0).setOrigin(0);
      // Upali se onaj čiji je korak obavljen.
      if (!koraci[i]) lampion.setTint(SVJETLO.noc);
      else if (!manjePokreta()) lampion.play('lampion-gori');
    });

    const otkriven = ucitajZbirku().suveniri.includes(DVOR);
    this.add.rectangle(0, 0, PLOCA, VISINA, boja(OSNOVNE.ploca)).setOrigin(0);
    this.add.rectangle(PLOCA, 0, 1, VISINA, boja(OSNOVNE.obrub)).setOrigin(0);
    napisi(this, RUB, 3, tekstovi.naslov, OSNOVNE.zlatna);
    tekstovi.koraci.forEach(({ gdje, tekst }, i) => {
      const y = PRVI_KORAK + i * VISINA_KORAKA;
      // Zvjezdica svijetli tek kad je korak obavljen.
      const znak = this.add.image(RUB, y + 2, 'zvjezdica').setOrigin(0);
      if (!koraci[i]) znak.setTint(boja(OSNOVNE.plocaSvijetla));
      napisi(this, TEKST_X, y, gdje, OSNOVNE.krema);
      napisi(this, TEKST_X, y + 12, tekst, OSNOVNE.plocaTekst).setLineSpacing(-1);
    });
    const savjet = jos ? tekstovi.savjet.jos : otkriven ? tekstovi.savjet.otkriven : tekstovi.savjet.nova;
    napisi(this, RUB, PRVI_KORAK + 3 * VISINA_KORAKA, savjet, OSNOVNE.zlatna).setLineSpacing(-1);

    new Popis(this, 4, VISINA - 17, PLOCA - 8, [{ id: 'natrag', natpis: tekstovi.natrag }], () => this.natrag());
    this.input.keyboard!.addCapture([Phaser.Input.Keyboard.KeyCodes.SPACE]);
    this.input.keyboard!.on('keydown', (dogadaj: KeyboardEvent) => {
      if (dogadaj.code === 'Escape' && !dogadaj.repeat && preuzmi(dogadaj)) this.natrag();
    });
    new Zatamnjenje(this, true);
  }

  private natrag(): void {
    this.scene.start('Izbornik');
  }
}

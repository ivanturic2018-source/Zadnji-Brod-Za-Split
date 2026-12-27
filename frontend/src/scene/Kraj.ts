import Phaser from 'phaser';
import podaci from '../podaci/zavrseci.json';
import { ponudi } from '../sucelje/ponudi';
import { PrizorLuke } from '../sucelje/PrizorLuke';
import { Zatamnjenje } from '../sucelje/Zatamnjenje';
import { pokaziGumbe } from '../sustavi/dodir';
import { glazba } from '../sustavi/zvuk';

const { naslov, tekst, gumb } = podaci.spica.kraj;

/** Zadnja kartica u igri. Nakon nje je samo izbornik. */
export class Kraj extends Phaser.Scene {
  constructor() {
    super('Kraj');
  }

  create(): void {
    pokaziGumbe([]);
    glazba('izbornik');
    new PrizorLuke(this);
    const tama = new Zatamnjenje(this, true);
    void ponudi(this, { popisOtvoren: false }, { naslov, tekst, mogucnosti: [{ id: 'izbornik', natpis: gumb }], bezGumba: true }).then(async () => {
      await tama.zatamni();
      this.scene.start('Izbornik');
    });
  }
}

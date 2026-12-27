import Phaser from 'phaser';
import { sviraj } from '../sustavi/zvuk';
import { Posao, type Okruzenje, type Smjer } from './Posao';

/** Stupci automata, istim redom kao kadrovi limenke. */
const STUPCI: readonly Smjer[] = ['lijevo', 'dolje', 'desno'];
const STUPAC_X = [111, 159, 207] as const;
const RUKA = { x: 159, y: 44 };
const DNO = 154;
const VISINA_LIMENKE = 13;
/** Koliko ih stane u stupac prije nego što se spuste. */
const U_STUPCU = 5;

/** Tokio: svaka limenka ide u stupac svoje boje, inače netko umjesto čaja dobije juhu. */
export class Automat extends Posao<'tokio'> {
  private limenka!: Phaser.GameObjects.Image;
  private boja = 0;
  private stupci: Phaser.GameObjects.Image[][] = [];
  private izdano = 0;
  /** Dok limenka pada ili je Mate zbunjen, nova ne izlazi. */
  private ceka = 0;

  constructor(okruzenje: Okruzenje) {
    super('tokio', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 15, 'automat-otvoren');
    this.dodajMatu(56, 176);
    this.stupci = STUPCI.map(() => []);
    this.novaLimenka();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const dodirnut = this.dodir && this.dodir.y > 30 ? STUPCI[STUPAC_X.findIndex((x) => Math.abs(this.dodir!.x - x) < 24)] : undefined;
    const kamo = this.pritisnuti().at(-1) ?? dodirnut;
    this.ceka = Math.max(0, this.ceka - dt);
    if (this.ceka) return;
    if (!this.limenka.visible) {
      if (this.izdano === this.podaci.ukupno) this.zavrsi(this.uspio());
      else this.novaLimenka();
    } else if (kamo && kamo !== 'gore') {
      this.ubaci(STUPCI.indexOf(kamo));
    }
  }

  private novaLimenka(): void {
    this.izdano++;
    this.boja = Phaser.Math.Between(0, 2);
    this.limenka ??= this.slika(0, 0, 'limenka').setOrigin(0.5).setScale(2);
    this.limenka.setPosition(RUKA.x, RUKA.y + 4).setFrame(this.boja).setVisible(true);
  }

  private ubaci(kamo: number): void {
    const { pad, zbunjen } = this.podaci;
    const x = STUPAC_X[kamo]!;
    const tocno = kamo === this.boja;
    this.limenka.setVisible(false);
    this.ceka = tocno ? pad : zbunjen;
    const nova = this.slika(x, 70, 'limenka', this.boja).setOrigin(0.5, 1);
    if (!tocno) {
      // Automat krivu odmah vrati.
      this.promasi();
      this.scena.tweens.add({ targets: nova, x: x + 30, y: 190, angle: 200, duration: 520, onComplete: () => nova.destroy() });
      return;
    }
    const stupac = this.stupci[kamo]!;
    if (stupac.length === U_STUPCU) stupac.shift()!.destroy();
    stupac.push(nova);
    stupac.forEach((limenka, i) => this.scena.tweens.add({ targets: limenka, y: DNO - i * (VISINA_LIMENKE + 1), duration: pad * 900, ease: 'Quad.easeIn' }));
    sviraj('zig', 1.6);
    this.pogodi(x, 74);
  }
}

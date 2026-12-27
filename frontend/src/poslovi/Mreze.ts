import Phaser from 'phaser';
import { sviraj } from '../sustavi/zvuk';
import { Posao, SMJEROVI, type Okruzenje } from './Posao';

const MREZA = { x: 76, y: 47 };
/** Gdje su čvorovi na mreži, redom kojim se raspetljavaju. */
const MJESTA = [[22, 26], [56, 50], [84, 20], [112, 52], [146, 28]] as const;
const RASPETLJAN = 4;

/** Guilin: svaki čvor popusti samo na jednu stranu, i to nikad na istu kao prošli. */
export class Mreze extends Posao<'guilin'> {
  override readonly glumi = 'chen';
  private mreza!: Phaser.GameObjects.Container;
  private cvorovi: Phaser.GameObjects.Image[] = [];
  private smjerovi: number[] = [];
  private naRedu = 0;
  /** Dok se mreža mijenja ili je Mate zapetljan, pritisci se ne broje. */
  private ceka = 0;
  private vrijeme = 0;
  private mate!: Phaser.GameObjects.Sprite;

  constructor(okruzenje: Okruzenje) {
    super('guilin', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 15, 'susionica').setTint(this.svjetlo);
    this.mreza = this.scena.add.container(MREZA.x, MREZA.y, [this.scena.add.image(0, 0, 'mreza').setOrigin(0).setTint(this.svjetlo)]);
    this.sloj.add(this.mreza);
    this.cvorovi = MJESTA.map(([x, y]) => this.scena.add.image(x, y, 'cvor', 0));
    this.mreza.add(this.cvorovi);
    this.mate = this.dodajMatu(150, 172);
    this.lik(272, 170, 'lik-chen').setFlipX(true).play('chen-stoji');
    this.novaMreza();
  }

  protected odigraj(dt: number): void {
    this.kontrole.radnja();
    this.vrijeme += dt;
    this.ceka = Math.max(0, this.ceka - dt);
    const pritisci = this.pritisnuti();
    for (const smjer of pritisci) if (this.traje && !this.ceka) this.povuci(SMJEROVI.indexOf(smjer));
    this.cvorovi.forEach((cvor, i) => {
      const sad = i === this.naRedu;
      cvor.setScale(1).setTint(i < this.naRedu || sad ? 0xffffff : 0x9a9ab0);
      if (sad && this.traje && !this.ceka) cvor.setScale(Math.sin(this.vrijeme * 10) > 0 ? 1.18 : 1);
    });
  }

  private povuci(smjer: number): void {
    const cvor = this.cvorovi[this.naRedu]!;
    const [x, y] = [MREZA.x + cvor.x, MREZA.y + cvor.y];
    if (this.smjerovi[this.naRedu] !== smjer) {
      this.promasi();
      this.ceka = this.podaci.zapetljan;
      this.scena.tweens.add({ targets: this.mreza, x: MREZA.x + 3, duration: 45, yoyo: true, repeat: 4, onComplete: () => this.mreza.setX(MREZA.x) });
      return;
    }
    this.pogodi(x, y - 8);
    cvor.setFrame(RASPETLJAN);
    this.naRedu++;
    this.mate.setX(MREZA.x + (this.cvorovi[Math.min(this.naRedu, MJESTA.length - 1)]!.x));
    if (this.broj >= this.podaci.ukupno) {
      this.zavrsi(true);
      return;
    }
    if (this.naRedu < this.podaci.poMrezi) return;
    // Raspetljana mreža ode na sunce, a stigne iduća, jednako spetljana.
    this.ceka = this.podaci.novaMreza;
    const pola = (this.podaci.novaMreza * 1000) / 2;
    this.scena.tweens.add({
      targets: this.mreza,
      y: MREZA.y - 110,
      duration: pola,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.novaMreza();
        this.scena.tweens.add({ targets: this.mreza, y: MREZA.y, duration: pola, ease: 'Quad.easeOut' });
      },
    });
    sviraj('vjetar');
  }

  private novaMreza(): void {
    this.naRedu = 0;
    let zadnji = -1;
    this.smjerovi = MJESTA.map(() => {
      let smjer = zadnji;
      while (smjer === zadnji) smjer = Phaser.Math.Between(0, SMJEROVI.length - 1);
      return (zadnji = smjer);
    });
    this.cvorovi.forEach((cvor, i) => cvor.setFrame(this.smjerovi[i]!));
  }
}

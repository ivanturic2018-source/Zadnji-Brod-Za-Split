import type Phaser from 'phaser';
import { BROD, GAZ, RUB_GATA } from '../grafika/luka';
import { SVJETLO } from '../grafika/palete';
import { manjePokreta, SIRINA } from '../sustavi/ekran';

/** Lijevi rub broda; krma viri iza ploče izbornika. */
const BROD_X = 130;
/** Tko i što čeka na gatu; y je donji rub. */
const MATE = { x: 189, y: 162 };
const KULEN = { x: 199, y: 164 };
const JOZO = { x: 274, y: 163 };
const VODA_Y = 109;

/** Luka u zoru: brod čeka, a Mate i Sir Jozo čuvaju kulen s dvije medalje. */
export class PrizorLuke {
  constructor(private readonly scena: Phaser.Scene) {
    const { zora } = SVJETLO;
    const mirno = manjePokreta();
    scena.add.image(0, 0, 'luka-daleko').setOrigin(0);
    const voda = scena.add.sprite(0, VODA_Y, 'luka-odsjaj', 0).setOrigin(0);
    const brod = scena.add.sprite(BROD_X, RUB_GATA + GAZ - BROD.visina, 'brod', 0).setOrigin(0).setTint(zora);
    for (const sloj of ['luka-gat', 'luka-bitve']) scena.add.image(0, 0, sloj).setOrigin(0);
    // Mate čeka u odjeći koju je igrač odabrao.
    scena.add.sprite(MATE.x, MATE.y, 'mate').setOrigin(0.5, 1).play('mate-stoji');
    scena.add.image(KULEN.x, KULEN.y, 'kulen-kotaci').setOrigin(0, 1);
    scena.add.sprite(JOZO.x, JOZO.y, 'jozo', 0).setOrigin(0.5, 1).setFlipX(true);
    if (mirno) return;

    voda.play('voda-svjetluca');
    brod.playAfterDelay('kapetan-mase', 2500);
    // Brod na vodi nikad ne stoji sasvim mirno.
    scena.tweens.add({ targets: brod, y: brod.y + 1, duration: 2600, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });
    this.pustiGaleba();
  }

  /** Galeb svako malo preleti brod, za slučaj da netko ispusti kulen. */
  private pustiGaleba(): void {
    const { scena } = this;
    const galeb = scena.add.sprite(SIRINA + 30, 0, 'galeb').setFlipX(true).setTint(SVJETLO.zora).play('galeb-ide');
    const preleti = () => {
      galeb.setPosition(SIRINA + 30, 26 + Math.random() * 14);
      scena.tweens.add({ targets: galeb, x: -30, y: galeb.y - 14, duration: 7800, onComplete: () => scena.time.delayedCall(9000, preleti) });
    };
    scena.time.delayedCall(4200, preleti);
  }
}

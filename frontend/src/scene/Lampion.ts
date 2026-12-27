import Phaser from 'phaser';
import { uskladiKulen } from '../grafika/likovi';
import { SVJETLO } from '../grafika/palete';
import tekstovi from '../podaci/dvor.json';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { ponudi } from '../sucelje/ponudi';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { manjePokreta, SIRINA, VISINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import type { Redak } from '../sustavi/razgovori';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { ima, zapamti } from '../sustavi/tajna';
import { RATNIK } from '../sustavi/trag';
import { dobaDana } from '../sustavi/vrijeme';
import { dodajKorake, glazba, glazbaMjesta, sviraj } from '../sustavi/zvuk';

const { lampion: t } = tekstovi;
const TLO = 158;
/** Sredina prolaza u gradskim vratima. */
const VRATA_X = 246;
const MATE_X = 96;
const JOZO_X = 124;
const SU_X = 128;
/** Lampioni na zidinama, od lijevoga prema vratima. */
const NISKA = [22, 58, 94, 130];
/** Zadnji lebdi između zidina i vrata. */
const LEBDI = { x: 172, y: 84 };

/** Gradske zidine Xi'ana: ovdje se ugase svi lampioni osim jednoga, i ovamo se Mate vrati s dvora. */
export class Lampion extends Phaser.Scene {
  private kontrole!: Kontrole;
  private razgovor!: OkvirRazgovora;
  private tama!: Zatamnjenje;
  private mate!: Phaser.GameObjects.Sprite;
  private jozo!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private lampion!: Phaser.GameObjects.Container;
  private niska: { slika: Phaser.GameObjects.Sprite; sjaj: Phaser.GameObjects.Arc }[] = [];
  private mrak!: Phaser.GameObjects.Rectangle;

  constructor() {
    super('Lampion');
  }

  create({ smjer }: { smjer: 'odlazak' | 'povratak' }): void {
    const odlazak = smjer === 'odlazak';
    igra.mjesto = RATNIK;
    this.kontrole = new Kontrole(this);
    glazbaMjesta(RATNIK);
    const doba = dobaDana(igra.sada.minute, RATNIK);
    const svjetlo = SVJETLO[doba];
    this.add.image(0, 0, `nebo-${doba}`).setOrigin(0);
    this.add.image(0, 0, 'xian-daleko').setOrigin(0).setTint(svjetlo);
    this.add.image(0, 0, 'zidina-xian').setOrigin(0).setTint(svjetlo);
    this.add.image(VRATA_X - 78, 148, 'vrata-xian').setOrigin(0, 1).setTint(svjetlo);
    // Mrak pada na sve osim na ljude i lampione, da se vidi samo ono što svijetli.
    this.mrak = this.add.rectangle(0, 0, SIRINA, VISINA, Phaser.Display.Color.HexStringToColor('#1a1440').color).setOrigin(0).setAlpha(0);

    this.niska = NISKA.map((x, i) => {
      const y = 82 + (i % 2) * 5;
      const sjaj = this.add.circle(x, y + 17, 24, 0xff8a4a, 0.22);
      return { sjaj, slika: this.add.sprite(x, y, 'lampion', 1).setOrigin(0.5, 0) };
    });
    const krug = (r: number, a: number) => this.add.circle(0, 18, r, 0xffc26a, a);
    this.lampion = this.add.container(LEBDI.x, LEBDI.y, [krug(46, 0.12), krug(30, 0.18), this.add.sprite(0, 0, 'lampion', 1).setOrigin(0.5, 0).play('lampion-gori')]).setDepth(TLO + 10);
    if (!manjePokreta()) this.tweens.add({ targets: this.lampion, y: LEBDI.y - 6, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const lik = (slika: string, x: number, kadar?: number) => this.add.sprite(x, TLO, slika, kadar).setOrigin(0.5, 1).setDepth(TLO);
    this.jozo = lik('jozo', odlazak ? JOZO_X : 206, 0).setY(TLO + 4).setDepth(TLO + 4);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setDepth(TLO);
    this.mate = lik('mate', odlazak ? -14 : VRATA_X);
    dodajKorake(this.mate);
    if (!odlazak) {
      lik('lik-su', SU_X).play('su-stoji');
      this.jozo.setFlipX(true);
      this.mate.setFlipX(true).setAlpha(0);
      this.mrak.setAlpha(0.45);
      this.niska.forEach(({ sjaj, slika }) => {
        sjaj.setVisible(false);
        slika.setFrame(0).setTint(0x6a5a8c);
      });
    }

    this.razgovor = new OkvirRazgovora(this, (tko) => (tko === 'mate' ? this.mate.x : tko === 'su' ? SU_X : undefined));
    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, true);
    void (odlazak ? this.dodi() : this.vrati());
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    this.razgovor.osvjezi(Math.min(delta, 50));
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    this.kulen.setAlpha(this.mate.alpha);
    if (this.kontrole.radnja()) this.razgovor.dalje();
  }

  private pomakni(cilj: Phaser.GameObjects.GameObject, kamo: object, duration: number): Promise<void> {
    return new Promise((gotovo) => this.tweens.add({ targets: cilj, ...kamo, duration, onComplete: () => gotovo() }));
  }

  private async hodaj(x: number): Promise<void> {
    this.mate.setFlipX(x < this.mate.x).play('mate-hoda');
    await this.pomakni(this.mate, { x }, Math.abs(x - this.mate.x) * 15);
    this.mate.play('mate-stoji');
  }

  private async dodi(): Promise<void> {
    this.lampion.setAlpha(0.35);
    await this.hodaj(MATE_X);
    await this.razgovor.prikazi(t.dolazi.slice(0, 1) as Redak[]);
    // Lampioni se gase jedan po jedan, slijeva prema vratima, a zadnji zbog toga zasja.
    for (const [i, { slika, sjaj }] of this.niska.entries()) {
      sviraj('kap', 1.4 - i * 0.15);
      slika.setFrame(0).setTint(0x6a5a8c);
      sjaj.setVisible(false);
      this.tweens.add({ targets: this.mrak, alpha: 0.15 * (i + 1), duration: 260 });
      await cekaj(this, 330);
    }
    glazba(null);
    this.tweens.add({ targets: this.lampion, alpha: 1, duration: 500 });
    await cekaj(this, 500);
    await this.razgovor.prikazi(t.dolazi.slice(1) as Redak[]);

    const odabir = await ponudi(this, this.kontrole, {
      naslov: t.pitanje,
      mogucnosti: [
        { id: 'skreni', natpis: t.skreni },
        { id: 'odbij', natpis: t.odbij },
      ],
    });
    if (odabir === 'odbij') {
      this.tweens.add({ targets: this.lampion, alpha: 0, duration: 1300 });
      this.tweens.add({ targets: this.mrak, alpha: 0, duration: 1600 });
      await this.razgovor.prikazi(t.odbijen as Redak[]);
      await this.nastaviPut();
      return;
    }
    zapamti('usao');
    this.spremi();
    sviraj('zvono');
    this.tweens.killTweensOf(this.lampion);
    this.tweens.add({ targets: this.lampion, x: VRATA_X, y: 98, duration: 1700, ease: 'Sine.easeInOut' });
    this.jozo.play('jozo-trci');
    this.tweens.add({ targets: this.jozo, x: VRATA_X + 6, duration: 1700, onComplete: () => this.jozo.setVisible(false) });
    await cekaj(this, 500);
    await this.hodaj(VRATA_X);
    this.tweens.add({ targets: [this.mate, this.lampion], alpha: 0, duration: 600 });
    await cekaj(this, 500);
    await this.tama.zatamni(t.put);
    await cekaj(this, 4400);
    this.tama.opisi('');
    this.scene.start('Dvor', { stize: true });
  }

  private async vrati(): Promise<void> {
    await cekaj(this, 400);
    this.tweens.add({ targets: this.mate, alpha: 1, duration: 500 });
    await this.hodaj(SU_X + 30);
    this.tweens.add({ targets: this.lampion, alpha: 0, duration: 1600 });
    this.tweens.add({ targets: this.mrak, alpha: 0, duration: 2200 });
    this.niska.forEach(({ slika, sjaj }) => {
      slika.setFrame(1).clearTint();
      sjaj.setVisible(true);
    });
    await this.razgovor.prikazi(t.su as Redak[]);
    await this.nastaviPut();
  }

  private spremi(): void {
    spremiIgru({ mjesto: RATNIK, gotovaMiniIgra: true, stanje: igra.sada });
  }

  private async nastaviPut(): Promise<void> {
    // Tko je bio na dvoru to je već zabilježio; tko je odbio, lampion više neće vidjeti.
    if (!ima('usao')) zapamti('odbio');
    this.spremi();
    await this.tama.zatamni();
    this.scene.start('Karta', { iz: RATNIK });
  }
}

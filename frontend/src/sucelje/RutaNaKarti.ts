import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { naKarti } from '../grafika/karta';
import { OSNOVNE } from '../grafika/palete';
import podaci from '../podaci/karta.json';
import { rasporediNatpise, type Okvir } from './natpisiKarte';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Karta istočne Azije s Matinom rutom: prijeđeni dio je pun, a kulen pokazuje dokle je stigao. */
export class RutaNaKarti {
  private readonly gradovi = podaci.ruta.map((m) => ({ ...m, ...naKarti(m.lon, m.lat) }));
  private readonly crta: Phaser.GameObjects.Graphics;
  private readonly kulen: Phaser.GameObjects.Image;
  /** Koliko je dionica prijeđeno; decimalni dio je put između dva grada. */
  private readonly put: { dokle: number };

  /** @param naPutu Redni brojevi gradova koji se posebno istaknu i imenuju.
   * @param ploca Gdje na ekranu stoji ploča, da imena ne odu pod nju. */
  constructor(
    private readonly scena: Phaser.Scene,
    od: number,
    naPutu: number[],
    ploca?: Okvir,
  ) {
    scena.add.image(0, 0, 'karta').setOrigin(0);
    this.crta = scena.add.graphics();
    this.kulen = scena.add.image(0, 0, 'kulen').setDepth(2);
    this.put = { dokle: od };
    this.osvjezi();
    // Cilj puta uvijek ima ime; ostali gradovi su točke.
    this.gradovi.forEach((grad, i) => this.oznaciGrad(grad, naPutu.includes(i)));
    this.napisiGradove([...new Set([...naPutu, this.gradovi.length - 1])], naPutu, ploca);
  }

  /** Kulen putuje do zadanog grada. */
  idi(grad: number, trajanje: number, odgoda = 0): Promise<void> {
    return new Promise((gotovo) =>
      this.scena.tweens.add({
        targets: this.put,
        dokle: grad,
        delay: odgoda,
        duration: trajanje,
        ease: 'Sine.easeInOut',
        onUpdate: () => this.osvjezi(),
        onComplete: () => gotovo(),
      }),
    );
  }

  private osvjezi(): void {
    const { dokle } = this.put;
    const zadnja = this.gradovi.length - 2;
    const sada = Math.min(Math.floor(dokle), zadnja);
    this.crta.clear().fillStyle(boja(OSNOVNE.obrub));
    for (let i = sada; i <= zadnja; i++) this.dionica(i, 1, false);
    this.crta.fillStyle(boja('#e8392f'));
    for (let i = 0; i < sada; i++) this.dionica(i, 1, true);
    this.dionica(sada, dokle - sada, true);

    const a = this.gradovi[sada]!;
    const b = this.gradovi[sada + 1]!;
    this.kulen.setPosition(a.x + (b.x - a.x) * (dokle - sada), a.y + (b.y - a.y) * (dokle - sada) - 5);
  }

  private dionica(i: number, dokle: number, puna: boolean): void {
    const a = this.gradovi[i]!;
    const b = this.gradovi[i + 1]!;
    const n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
    for (let k = 0; k <= n * dokle; k++) {
      if (!puna && k % 4 > 1) continue;
      const x = Math.round(a.x + ((b.x - a.x) * k) / n);
      const y = Math.round(a.y + ((b.y - a.y) * k) / n);
      this.crta.fillRect(x, y, puna ? 2 : 1, puna ? 2 : 1);
    }
  }

  private oznaciGrad({ x, y }: { x: number; y: number }, istaknut: boolean): void {
    this.scena.add.rectangle(x - 1, y - 1, 4, 4, boja(OSNOVNE.obrub)).setOrigin(0);
    this.scena.add.rectangle(x, y, 2, 2, boja(istaknut ? OSNOVNE.zlatna : '#ffffff')).setOrigin(0);
  }

  /** Imena na tamnim pločicama, da se čitaju i na kopnu i na moru. */
  private napisiGradove(koji: number[], naPutu: number[], ploca?: Okvir): void {
    const tekstovi = koji.map((i) => napisi(this.scena, 0, 0, this.gradovi[i]!.naziv, naPutu.includes(i) ? OSNOVNE.zlatna : OSNOVNE.krema).setDepth(2));
    const okviri = rasporediNatpise(
      koji.map((i, k) => ({ ...this.gradovi[i]!, tekst: tekstovi[k]!.width, kulen: naPutu.includes(i) })),
      this.gradovi.filter((_, i) => !koji.includes(i)),
      ploca,
    );
    okviri.forEach(({ x, y, sirina, visina }, k) => {
      tekstovi[k]!.setPosition(x + 3, y);
      this.scena.add.rectangle(x, y, sirina, visina, boja(OSNOVNE.plocaTamna)).setOrigin(0).setDepth(1);
    });
  }
}

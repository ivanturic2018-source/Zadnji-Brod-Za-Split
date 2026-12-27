import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { Caj as Pravila, POKRETI, type Pokret, type Znak } from '../sustavi/caj';
import { igraSeDodirom, naGumb } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { ocjenaPoPostotku } from '../sustavi/pravila';
import { popuni } from '../sustavi/tekst';
import { sviraj, uMelodiji } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const TIPKE: Record<string, Pokret> = {
  ArrowLeft: 'lijevo', KeyA: 'lijevo', ArrowDown: 'dolje', KeyS: 'dolje', ArrowUp: 'gore', KeyW: 'gore', ArrowRight: 'desno', KeyD: 'desno', KeyE: 'radnja', Space: 'radnja', Enter: 'radnja',
};
const CRTA = { x: 52, y: 32 };
const POD = 172;
/** Scena je izbliza, pa su likovi dvostruko veći nego na ulici. */
const IZBLIZA = 2;
/** Tko gdje kleči; kotlić je skroz lijevo, jer ondje na mobitelu stoje strelice. */
const GOSTI = { sayuri: 122, taro: 184, jozo: 230, mate: 276 } as const;
/** Kamo se koji pokret nagne: ruke, zdjelica i cijelo tijelo. */
const NAGIB: Record<Pokret, { x: number; y: number }> = { lijevo: { x: -9, y: 0 }, desno: { x: 9, y: 0 }, gore: { x: 0, y: -9 }, dolje: { x: 0, y: 7 }, radnja: { x: 0, y: 4 } };

/** Koliko su noge ispod jastuka i gdje su ruke sa zdjelicom. */
const NOGE = 10;
const RUKE = { x: 11, y: 7 };
const KOTLIC = { x: 42, y: 108 };

interface Gost {
  slika: Phaser.GameObjects.Sprite;
  zdjelica: Phaser.GameObjects.Image;
  x: number;
}

/** Ceremonija čaja: majstorica pokaže pokret, a gost ga ponovi točno na dobu. */
export class Caj extends MiniIgra<'caj'> {
  private pravila!: Pravila;
  private krenulo = false;
  private sayuri!: Gost;
  private mate!: Gost;
  private ostali: Phaser.GameObjects.Sprite[] = [];
  private slike = new Map<number, Phaser.GameObjects.Image>();
  private traka!: Phaser.GameObjects.Graphics;
  private para!: Phaser.GameObjects.Graphics;
  private pritisnuto: Pokret[] = [];
  /** Znakovi koje je majstorica već pokazala. */
  private pokazano = -1;
  private bljesak = 0;
  private vrijeme = 0;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisTocno!: Phaser.GameObjects.BitmapText;

  constructor() {
    super('caj');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.krenulo = false;
    this.slike = new Map();
    this.pritisnuto = [];
    this.pokazano = -1;
    this.bljesak = this.vrijeme = 0;
    this.add.image(0, 0, 'cajna-soba').setOrigin(0);
    this.sayuri = this.gost('lik-sayuri', GOSTI.sayuri, false);
    this.mate = this.gost('mate', GOSTI.mate, true);
    const taro = this.gost('lik-taro', GOSTI.taro, true);
    this.ostali = [taro.slika.play('taro-stoji'), this.add.sprite(GOSTI.jozo, POD, 'jozo', 0).setOrigin(0.5, 1).setScale(IZBLIZA).setFlipX(true).setDepth(5)];
    this.sayuri.slika.play('sayuri-stoji');
    this.para = this.add.graphics().setDepth(6);
    this.traka = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = (x: number) => napisi(this, x, 48, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(8);
    this.natpisTocno = natpis(0);
    this.nacrtajTraku();

    this.input.keyboard!.on('keydown', ({ code, repeat }: KeyboardEvent) => {
      if (!repeat && TIPKE[code]) this.pritisnuto.push(TIPKE[code]);
    });
    this.events.once('shutdown', naGumb((gumb) => {
      const pokret = POKRETI.find((p) => p === gumb);
      if (pokret) this.pritisnuto.push(pokret);
    }));
  }

  /** Lik koji kleči: noge su mu ispod njega, pa se ne vide. */
  private gost(ime: string, x: number, ulijevo: boolean): Gost {
    const slika = this.add.sprite(x, POD + NOGE, ime, 0).setOrigin(0.5, 1).setScale(IZBLIZA).setFlipX(ulijevo).setCrop(0, 0, 16, 19).setDepth(5);
    const zdjelica = this.add.image(x + (ulijevo ? -RUKE.x : RUKE.x), POD - RUKE.y, 'zdjelica').setOrigin(0.5, 1).setDepth(6);
    return { slika, zdjelica, x };
  }

  protected odigraj(dt: number): void {
    const pritisci = this.pritisnuto.splice(0);
    this.vrijeme += dt;
    this.nacrtajParu();
    if (!this.traje) return;
    const svira = uMelodiji('caj');
    if (!this.krenulo) {
      // Pritisak kojim je igra pokrenuta nije pokret, a prva doba ceremonije je prva doba melodije.
      pritisci.length = 0;
      this.krenulo = true;
      this.pravila = new Pravila(this.podaci, Math.random, svira === undefined ? 0.5 : -svira);
    }
    if (svira !== undefined) this.pravila.uskladi(svira, dt);
    for (const znak of this.pravila.osvjezi(dt)) this.pogrijesi(znak);
    for (const pokret of pritisci) this.ponovi(pokret);
    this.pokazi();
    this.bljesak = Math.max(0, this.bljesak - dt);
    this.nacrtajTraku();
    if (!this.pravila.gotovo) return;
    this.nagni(this.sayuri, 'dolje', 700);
    this.nagni(this.mate, 'dolje', 700);
    this.zavrsi(ocjenaPoPostotku(this.pravila.posto, this.podaci.posto));
  }

  /** Majstorica napravi pokret malo prije dobe, da ga gost stigne vidjeti. */
  private pokazi(): void {
    const iduci = this.pravila.znakovi.find((z) => z.broj > this.pokazano && z.kada - this.pravila.vrijeme < 0.42);
    if (!iduci) return;
    this.pokazano = iduci.broj;
    if (iduci.pokret === 'radnja') sviraj('zvrnda');
    else this.nagni(this.sayuri, iduci.pokret);
  }

  private ponovi(pokret: Pokret): void {
    const ishod = this.pravila.pritisni(pokret);
    if (!ishod) return;
    if (!ishod.tocno) {
      this.pogrijesi(ishod.znak);
      return;
    }
    // Pogodak se vidi, a ne čuje, da ne smeta tišini.
    this.bljesak = 0.14;
    this.nagni(this.mate, pokret);
    const slika = this.slike.get(ishod.znak.broj);
    this.slike.delete(ishod.znak.broj);
    if (slika) this.tweens.add({ targets: slika, scale: 1.7, alpha: 0, duration: 200, onComplete: () => slika.destroy() });
    const { niz } = this.pravila;
    if (niz && niz % 10 === 0) this.iskoci(popuni(this.podaci.natpisi.niz, { broj: niz }), OSNOVNE.zlatna);
  }

  private pogrijesi({ broj, pokret }: Znak): void {
    const slika = this.slike.get(broj);
    this.slike.delete(broj);
    if (slika) this.tweens.add({ targets: slika.setTint(0x77718a), y: slika.y + 26, angle: 60, alpha: 0, duration: 320, onComplete: () => slika.destroy() });
    const { natpisi } = this.podaci;
    if (pokret === 'radnja') sviraj('mobitel');
    else sviraj('korak', 0.6);
    this.iskoci(pokret === 'radnja' ? natpisi.zvoni : natpisi.krivo, '#ffb3a0');
    // Svi se okrenu prema onome tko je zakasnio.
    for (const gost of this.ostali) gost.setFlipX(false);
    this.time.delayedCall(500, () => this.ostali.forEach((gost) => gost.setFlipX(true)));
  }

  private nagni({ slika, zdjelica, x }: Gost, pokret: Pokret, trajanje = 110): void {
    const { x: dx, y: dy } = NAGIB[pokret];
    const strana = slika.flipX ? -RUKE.x : RUKE.x;
    this.tweens.killTweensOf([slika, zdjelica]);
    slika.setPosition(x, POD + NOGE);
    zdjelica.setPosition(x + strana, POD - RUKE.y);
    this.tweens.add({ targets: slika, x: x + dx * 0.5, y: POD + NOGE + dy * 0.5, duration: trajanje, yoyo: true });
    this.tweens.add({ targets: zdjelica, x: x + strana + dx * 1.4, y: POD - RUKE.y + (dy < 0 ? dy * 2 : dy * 0.5), duration: trajanje, yoyo: true });
  }

  private nacrtajParu(): void {
    this.para.clear().fillStyle(0xffffff, 0.5);
    for (let i = 0; i < 7; i++) {
      const t = (this.vrijeme * 0.35 + i / 7) % 1;
      this.para.fillRect(Math.round(KOTLIC.x + Math.sin(t * 7 + i) * (2 + t * 5)), Math.round(KOTLIC.y - t * 34), 3, 4);
    }
  }

  private nacrtajTraku(): void {
    const { putuje, natpisi, trajanje } = this.podaci;
    const g = this.traka.clear();
    g.fillStyle(boja(OSNOVNE.obrub)).fillRect(0, 17, SIRINA, 30).fillStyle(boja(OSNOVNE.plocaTamna)).fillRect(0, 18, SIRINA, 28);
    g.fillStyle(boja(OSNOVNE.plocaSvijetla)).fillRect(0, CRTA.y, SIRINA, 1);
    const zlatna = boja(this.bljesak ? '#fff6c9' : OSNOVNE.zlatna);
    g.fillStyle(boja(OSNOVNE.obrub)).fillCircle(CRTA.x + 0.5, CRTA.y + 0.5, 13).fillStyle(zlatna).fillCircle(CRTA.x + 0.5, CRTA.y + 0.5, 12).fillStyle(boja(this.bljesak ? '#7a6a3a' : OSNOVNE.ploca)).fillCircle(CRTA.x + 0.5, CRTA.y + 0.5, 10);

    const put = SIRINA + 12 - CRTA.x;
    for (const znak of this.pravila.znakovi) {
      const doCrte = znak.kada - this.pravila.vrijeme;
      if (znak.stanje !== 'ceka' || doCrte > putuje || !this.krenulo) continue;
      let slika = this.slike.get(znak.broj);
      if (!slika) {
        slika = this.add.image(0, CRTA.y, 'pokret', POKRETI.indexOf(znak.pokret)).setDepth(DUBINA.oznake + 1);
        this.slike.set(znak.broj, slika);
      }
      // Mobitel se trese dok putuje.
      const trese = znak.pokret === 'radnja' ? Math.round(Math.sin(this.vrijeme * 60)) : 0;
      slika.setPosition(Math.round(CRTA.x + (doCrte / putuje) * put), CRTA.y + trese);
    }

    this.natpisVrijeme.setText(this.jos(Math.max(0, Math.min(trajanje, trajanje - this.pravila.vrijeme))));
    this.natpisTocno.setText(popuni(natpisi.tocno, { broj: this.pravila.postoDosad }));
    this.natpisTocno.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisTocno.width;
    g.fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x, width } of [this.natpisVrijeme, this.natpisTocno]) g.fillRect(x - 4, 49, width + 8, 12);
  }

  private iskoci(tekst: string, hex: string): void {
    const znak = napisi(this, GOSTI.mate - 12, 132, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: znak, y: 118, alpha: { from: 1, to: 0 }, duration: 800, onComplete: () => znak.destroy() });
  }
}

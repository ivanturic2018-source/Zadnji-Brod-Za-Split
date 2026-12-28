import Phaser from 'phaser';
import { dodajHrkanje, ustaSpavaca } from '../grafika/hrkanje';
import { KADAR_SJEDI, uskladiKulen } from '../grafika/likovi';
import { SVJETLO } from '../grafika/palete';
import { manjePokreta, SIRINA } from '../sustavi/ekran';
import type { ImeLika } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { kulenKadar, suputnici, type DioPrice, type PodaciPozornice, type Predmet } from '../sustavi/zavrsetak';
import { cekaj } from './Zatamnjenje';
import { glazba as pustiGlazbu, sviraj } from '../sustavi/zvuk';
import { OkvirRazgovora } from './OkvirRazgovora';

/** Rakete redom: gdje se rasprsnu i u kojoj boji. */
const RAKETE = [[70, 52, 0], [236, 40, 1], [150, 30, 4], [104, 68, 3], [276, 62, 2], [196, 50, 0], [40, 34, 1], [150, 58, 5]] as const;
const RAZMAK_RAKETA = 430;
const BOJE_KONFETA = ['#e8392f', '#ffc247', '#74b345', '#2ba7b8', '#ff9ab0', '#ffffff'];
/** Noć uz sve upaljene lampe svjetlija je od obične noći. */
const SVECANO = 0xd9cff2;
/** Iznad neba i kuća, a iza ljudi. */
const DUBINA_NEBA = 2;
/** Publika u tri reda, lijevo i desno od stola. */
const PUBLIKA = { redova: 3, y: 139, razmak: 7, lijevo: 8, desno: 214, sirina: 98 };

/** Isti gospodin, otvorenih očiju. */
const BUDAN: ImeLika = 'gospodin-h';

/** Prizor bez hodanja: likovi stoje na pozornici i razgovaraju, a ponetko uđe ili izađe. */
export class Pozornica {
  readonly razgovor: OkvirRazgovora;
  private readonly mate: Phaser.GameObjects.Sprite;
  private readonly jozo: Phaser.GameObjects.Sprite;
  private readonly kulen: Phaser.GameObjects.Image;
  private readonly svjetlo: number;
  private readonly predmeti = new Map<string, Phaser.GameObjects.Sprite>();
  private readonly glumci = new Map<string, Phaser.GameObjects.Sprite>();
  private readonly spavac?: Phaser.GameObjects.Sprite;
  private readonly hrkanje?: Phaser.GameObjects.Container;
  /** Dok stoji, jastučić drži pod rukom. */
  private jastucic?: Phaser.GameObjects.Image;

  constructor(
    private readonly scena: Phaser.Scene,
    private readonly p: PodaciPozornice,
  ) {
    this.svjetlo = p.svjetlo === 'svecano' ? SVECANO : SVJETLO.dan;
    for (const sloj of p.slojevi) {
      const slika = scena.add.image(0, 0, sloj).setOrigin(0);
      // Nebo i upaljeni prozori svijetle sami.
      if (!sloj.startsWith('nebo') && !sloj.endsWith('-svjetla')) slika.setTint(this.svjetlo);
    }
    if (p.svi) this.dodajPubliku();
    for (const predmet of p.predmeti) this.dodajPredmet(predmet, predmet.y);
    for (const { lik, x, y, lijevo } of p.glumci) this.dodajGlumca(lik, x, y, lijevo);
    for (const predmet of p.ispred ?? []) this.dodajPredmet(predmet, 200);

    if (p.gospodin) {
      const { slika, x, y, budan } = p.gospodin;
      this.spavac = scena.add.sprite(x, y, slika).setOrigin(0.5, 1).setDepth(y - 2).setTint(this.svjetlo);
      if (!manjePokreta()) this.spavac.play(`${slika}-dise`);
      this.hrkanje = dodajHrkanje(scena, ...ustaSpavaca(this.spavac), y - 1);
      if (budan) this.gospodin('budan');
    }

    this.jozo = scena.add.sprite(p.jozo.x, p.jozo.y, 'jozo', 0).setOrigin(0.5, 1).setDepth(p.jozo.dubina ?? p.jozo.y).setFlipX(Boolean(p.jozo.lijevo)).setTint(this.svjetlo);
    this.kulen = scena.add.image(0, 0, 'kulen-ruksak').setDepth(p.mate.y).setTint(this.svjetlo).setVisible(!p.bezKulena);
    this.mate = scena.add.sprite(p.mate.x, p.mate.y, 'mate').setOrigin(0.5, 1).setDepth(p.mate.y).setFlipX(Boolean(p.mate.lijevo)).setTint(this.svjetlo).play('mate-stoji');
    this.razgovor = new OkvirRazgovora(scena, (tko) => this.gdje(tko));
  }

  osvjezi(dt: number): void {
    if (!this.p.bezKulena) uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    this.razgovor.osvjezi(dt * 1000);
  }

  /** Jedan dio priče: tko uđe, što se pomakne i što se pritom kaže. */
  async odigraj({ odlazi, klizi, kadar, ulazi, makni = [], pokazi = [], gospodin, glazba, pecat, sjedni, stanka, slavlje, vatromet, redci }: DioPrice): Promise<void> {
    if (glazba !== undefined) pustiGlazbu(glazba);
    if (odlazi) {
      await this.prijedi(odlazi.lik, odlazi.x);
      this.glumci.get(odlazi.lik)!.setVisible(false);
    }
    if (klizi) await this.otklizi(klizi);
    if (kadar) this.predmet(kadar.slika).stop().setFrame(kadar.kadar);
    if (ulazi) {
      const { lik, x, od = -20, y = this.p.mate.y } = ulazi;
      if (!this.glumci.has(lik)) this.dodajGlumca(lik, od, y);
      await this.prijedi(lik, x);
      this.okreni(lik);
    }
    for (const slika of makni) await this.makni(slika);
    for (const slika of pokazi) this.predmet(slika).setVisible(true);
    if (gospodin) this.gospodin(gospodin);
    if (pecat) this.digniPecat();
    if (sjedni) this.mate.stop().setFrame(KADAR_SJEDI);
    if (stanka) await cekaj(this.scena, stanka);
    if (slavlje) this.slavi();
    if (vatromet) await this.vatromet();
    await this.razgovor.prikazi(redci);
  }

  /** Budan stoji uz svoju podlogu, a kad zaspi, opet je na njoj. */
  private gospodin(stanje: 'budan' | 'spava'): void {
    const { x, y } = this.p.gospodin!;
    if (stanje === 'budan' && !this.glumci.has(BUDAN)) this.dodajGlumca(BUDAN, x, y, x > this.p.mate.x);
    this.jastucic ??= this.scena.add.image(x + 6, y - 10, 'jastucic').setDepth(y + 1).setTint(this.svjetlo);
    this.jastucic.setVisible(stanje === 'budan');
    this.glumci.get(BUDAN)?.setVisible(stanje === 'budan');
    this.spavac?.setVisible(stanje === 'spava');
    this.hrkanje?.setVisible(stanje === 'spava');
  }

  private digniPecat(): void {
    const { x, y } = this.p.gospodin!;
    const pecat = this.scena.add.image(x + 6, y - 14, 'pecat-u-ruci').setOrigin(0.5, 1).setDepth(y - 1).setTint(this.svjetlo);
    if (!manjePokreta()) this.scena.tweens.add({ targets: pecat, y: { from: y - 6, to: y - 17 }, duration: 1400, ease: 'Sine.easeOut' });
  }

  private predmet(slika: string): Phaser.GameObjects.Sprite {
    const predmet = this.predmeti.get(slika);
    if (!predmet) throw new Error(`Na pozornici nema predmeta "${slika}".`);
    return predmet;
  }

  private dodajPredmet({ slika, x, y, kadar = 0, animacija, dubina, skriveno = false }: Predmet, inace: number): void {
    const predmet = this.scena.add
      .sprite(x, y, slika, kadar === 'kulen' ? kulenKadar(igra.sada.kulen) : kadar)
      .setOrigin(0, 1)
      .setDepth(dubina ?? inace)
      .setTint(this.svjetlo)
      .setVisible(!skriveno);
    if (animacija && !manjePokreta()) predmet.play(animacija);
    this.predmeti.set(slika, predmet);
  }

  private dodajGlumca(lik: string, x: number, y: number, lijevo = false): void {
    const slika = this.scena.add.sprite(x, y, `lik-${lik}`).setOrigin(0.5, 1).setDepth(y).setFlipX(lijevo).setTint(this.svjetlo).play(`${lik}-stoji`);
    this.glumci.set(lik, slika);
  }

  /** Svi s puta, iza onih koji već stoje sprijeda; sredina ostaje prazna, da se vidi stol. */
  private dodajPubliku(): void {
    const sprijeda = new Set<string>(this.p.glumci.map(({ lik }) => lik));
    const ostali = suputnici().filter((ime) => !sprijeda.has(ime));
    const { redova, y, razmak, lijevo, desno, sirina } = PUBLIKA;
    const uRedu = Math.ceil(ostali.length / redova / 2);
    ostali.forEach((ime, i) => {
      const naDesnoj = i % 2 === 1;
      const stupac = Math.floor(i / 2) % uRedu;
      const red = Math.floor(i / 2 / uRedu);
      const x = (naDesnoj ? desno : lijevo) + (stupac + (red % 2) * 0.5) * (sirina / uRedu);
      this.dodajGlumca(ime, Math.round(x), y + red * razmak, naDesnoj);
    });
  }

  private prijedi(lik: string, x: number): Promise<void> {
    const slika = this.glumci.get(lik)!;
    slika.setVisible(true).setFlipX(x < slika.x).play(`${lik}-trci`);
    return new Promise((gotovo) =>
      this.scena.tweens.add({
        targets: slika,
        x,
        duration: Math.max(450, Math.abs(x - slika.x) * 9),
        onComplete: () => {
          slika.play(`${lik}-stoji`);
          gotovo();
        },
      }),
    );
  }

  /** Tko uđe, pogleda Matu, a i Mate njega. */
  private okreni(lik: string): void {
    const slika = this.glumci.get(lik)!;
    slika.setFlipX(slika.x > this.mate.x);
    this.mate.setFlipX(slika.x < this.mate.x);
  }

  private otklizi({ slika, x, y, od, trajanje, zvuk, cekaj }: NonNullable<DioPrice['klizi']>): Promise<void> | void {
    const predmet = this.predmeti.get(slika) ?? this.dodajKlizeci(slika, od ?? x, y ?? this.p.mate.y);
    if (od !== undefined) predmet.x = od;
    if (zvuk) sviraj(zvuk);
    const stigne = new Promise<void>((gotovo) => this.scena.tweens.add({ targets: predmet, x, duration: trajanje, ease: 'Sine.easeInOut', onComplete: () => gotovo() }));
    return cekaj ? stigne : undefined;
  }

  private dodajKlizeci(slika: string, x: number, y: number): Phaser.GameObjects.Sprite {
    this.dodajPredmet({ slika, x, y }, y);
    return this.predmet(slika);
  }

  private makni(slika: string): Promise<void> {
    const predmet = this.predmet(slika);
    return new Promise((gotovo) =>
      this.scena.tweens.add({
        targets: predmet,
        scaleX: 0,
        x: predmet.x + predmet.width / 2,
        duration: 480,
        ease: 'Quad.easeIn',
        onComplete: () => {
          predmet.setVisible(false);
          gotovo();
        },
      }),
    );
  }

  private gdje(tko: ImeLika): number | undefined {
    if (tko === 'mate') return this.mate.x;
    // I kad kroz san nešto kaže, zna se odakle dolazi.
    if (tko === 'hrkac') return this.p.gospodin?.x;
    const slika = this.glumci.get(tko);
    return slika?.visible ? slika.x : undefined;
  }

  /** Rakete se dižu iza kuća i rasprsnu iznad njih; razgovor pričeka zadnju. */
  private async vatromet(): Promise<void> {
    if (manjePokreta()) return;
    const { scena } = this;
    RAKETE.forEach(([x, y, koja], i) => {
      const boja = Phaser.Display.Color.HexStringToColor(BOJE_KONFETA[koja]!).color;
      scena.time.delayedCall(i * RAZMAK_RAKETA, () => {
        if (i % 3 === 0) sviraj('vatromet');
        const raketa = scena.add.rectangle(x, 118, 1, 4, 0xfff1d0).setDepth(DUBINA_NEBA);
        scena.tweens.add({
          targets: raketa,
          y,
          duration: 420,
          ease: 'Quad.easeOut',
          onComplete: () => {
            raketa.destroy();
            this.rasprsni(x, y, boja);
          },
        });
      });
    });
    await new Promise<void>((gotovo) => scena.time.delayedCall(RAKETE.length * RAZMAK_RAKETA + 700, gotovo));
  }

  private rasprsni(x: number, y: number, boja: number): void {
    const { scena } = this;
    // Bljesak obasja nebo oko sebe, a iskre najprije odlete, pa tek onda potonu i ugase se.
    const bljesak = scena.add.circle(x, y, 34, boja, 0.3).setDepth(DUBINA_NEBA);
    scena.tweens.add({ targets: bljesak, alpha: 0, duration: 500, onComplete: () => bljesak.destroy() });
    for (const [zraka, doseg, velicina] of [[18, 32, 3], [14, 21, 2], [8, 10, 2]] as const) {
      for (let k = 0; k < zraka; k++) {
        const kut = ((k + (velicina % 2) / 2) / zraka) * Math.PI * 2;
        const iskra = scena.add.rectangle(x, y, velicina, velicina, k % 3 ? boja : 0xfff6c9).setDepth(DUBINA_NEBA);
        const [cx, cy] = [x + Math.cos(kut) * doseg, y + Math.sin(kut) * doseg * 0.85];
        scena.tweens.add({ targets: iskra, x: cx, y: cy, duration: 420, ease: 'Cubic.easeOut' });
        scena.tweens.add({ targets: iskra, y: cy + 11, alpha: 0, delay: 520, duration: 720, ease: 'Quad.easeIn', onComplete: () => iskra.destroy() });
      }
    }
  }

  /** Svi poskakuju, Mate diže ruku, a s neba pada konfet. */
  slavi(): void {
    sviraj('uspjeh');
    this.mate.play('mate-slavi');
    if (manjePokreta()) return;
    [...this.glumci.values(), this.jozo].forEach((slika, i) => {
      this.scena.tweens.add({ targets: slika, y: slika.y - 4, duration: 170, delay: (i % 5) * 60, yoyo: true, repeat: -1, repeatDelay: 130, ease: 'Quad.easeOut' });
    });
    for (let k = 0; k < 46; k++) {
      const boja = Phaser.Display.Color.HexStringToColor(Phaser.Utils.Array.GetRandom(BOJE_KONFETA)).color;
      const x = Phaser.Math.Between(4, SIRINA - 4);
      const papiric = this.scena.add.rectangle(x, 10, 2, k % 3 ? 2 : 3, boja).setDepth(210);
      this.scena.tweens.add({ targets: papiric, y: 184, x: x + Phaser.Math.Between(-18, 18), duration: Phaser.Math.Between(2600, 4600), delay: Phaser.Math.Between(0, 2600), repeat: -1 });
    }
  }
}

import Phaser from 'phaser';
import { napisi, VISINA_REDA } from '../grafika/font';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import karta from '../podaci/karta.json';
import miniigre from '../podaci/miniigre.json';
import podaci from '../podaci/zavrseci.json';
import type { ImeMiniIgre } from '../miniigre/MiniIgra';
import { RutaNaKarti } from '../sucelje/RutaNaKarti';
import { Zatamnjenje } from '../sucelje/Zatamnjenje';
import { brojOdlicnih, izracunajBodove, NAJVISE_BODOVA } from '../sustavi/bodovi';
import { manjePokreta, VISINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import { Krajolik } from '../sustavi/krajolik';
import { podaciMjesta, type ImeMjesta } from '../sustavi/mjesto';
import { opisOdluke, tekstoviMjesta } from '../sustavi/razgovori';
import { obrisiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { danISat, KRAJ_PUTA } from '../sustavi/vrijeme';
import { MAMINIH_POZIVA, odaberiZavrsetak } from '../sustavi/zavrsetak';
import { glazba } from '../sustavi/zvuk';

const { spica } = podaci;
/** Koliko dugo stoji kartica jednog mjesta i koliko traje put do idućeg. */
const KARTICA = 2300;
const PUT = 650;
const BRZINA_POPISA = 17;
/** Dok se drži E ili dodir, popis prolazi brže. */
const UBRZANJE = 6;
const BRZINA_PLOVIDBE = 42;
/** Dokle s lijeve strane viri pramac i gdje je sredina popisa. */
const BROD_X = 84;
const POPIS_X = 208;
const SJENA = Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color;
/** Minuta u kojoj je u Hong Kongu noć: popis se diže prema zvijezdama. */
const NOCU = 900;

/** Odjavna špica: karta cijelog puta s odlukama igrača, pa popis zasluga s bodovima. */
export class Spica extends Phaser.Scene {
  private kontrole!: Kontrole;
  private tama!: Zatamnjenje;
  private preskoci: () => void = () => {};
  private popis?: Phaser.GameObjects.Container;
  private more?: Krajolik;
  /** Poziva se kad popis prođe cijeli ekran. */
  private popisProsao: () => void = () => {};
  private krajPopisa = 0;

  constructor() {
    super('Spica');
  }

  create(): void {
    this.kontrole = new Kontrole(this);
    glazba('split');
    this.popis = undefined;
    this.more = undefined;
    this.input.on('pointerdown', () => this.preskoci());
    void this.vodi();
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    if (this.kontrole.radnja()) this.preskoci();
    const dt = Math.min(delta, 50) / 1000;
    this.more?.pomakni(BRZINA_PLOVIDBE * dt);
    if (!this.popis) return;
    const brzo = this.input.activePointer.isDown || this.kontrole.drziRadnju;
    this.popis.y -= BRZINA_POPISA * (brzo ? UBRZANJE : 1) * dt;
    if (this.popis.y < this.krajPopisa) {
      this.popis = undefined;
      this.popisProsao();
    }
  }

  private async vodi(): Promise<void> {
    await this.pokaziKartu();
    await this.tama.zatamni();
    this.tweens.killAll();
    this.children.removeAll(true);
    await this.pokaziPopis();
    await this.tama.zatamni();
    // Put je gotov, pa se više nema što nastaviti.
    obrisiIgru();
    this.scene.start('Upis');
  }

  /** Prođe zadano vrijeme ili igrač pritisne E. */
  private pricekaj(ms: number): Promise<void> {
    return new Promise((gotovo) => {
      this.preskoci = gotovo;
      this.time.delayedCall(ms, gotovo);
    });
  }

  /* ---------- Karta puta ---------- */

  private async pokaziKartu(): Promise<void> {
    const ruta = new RutaNaKarti(this, 0, [0, karta.ruta.length - 1], { x: 6, y: 0, sirina: 138, visina: 86 });
    this.add.image(6, 0, 'ploca-spice').setOrigin(0).setDepth(3);
    const naslov = napisi(this, 14, 16, '', OSNOVNE.zlatna).setDepth(3);
    const opis = napisi(this, 14, 31, '', OSNOVNE.krema).setMaxWidth(124).setLineSpacing(0).setDepth(3);
    this.tama = new Zatamnjenje(this, true);

    for (const [i, { mjesto, naziv }] of karta.ruta.entries()) {
      if (i) await ruta.idi(i, PUT);
      naslov.setText(naziv);
      opis.setText(this.opisMjesta(mjesto as ImeMjesta));
      await this.pricekaj(KARTICA);
    }
  }

  /** Što je igrač odlučio i kako je prošao u jednom mjestu. */
  private opisMjesta(mjesto: ImeMjesta): string {
    const { odluke, miniIgre, suveniri, mamaPozivi } = igra.sada;
    const t = spica.karta;
    const odluka = odluke[mjesto];
    const ocjena = miniIgre[mjesto];
    // Stare spremljene igre ne prolaze kroz mjesta dodana poslije njih.
    if (!odluka) return t.preskoceno;
    const { naziv } = miniigre[podaciMjesta(mjesto).miniigra as ImeMiniIgre];
    const poziv = !tekstoviMjesta(mjesto)?.mama ? t.uzivo : mamaPozivi.includes(mjesto) ? t.javio : t.nijeJavio;
    return [
      odluka ? `${opisOdluke(mjesto, odluka)}.` : '',
      ocjena ? `${naziv}: ${miniigre.zajednicko.ocjene[ocjena]}` : '',
      popuni(t.suvenir, { ima: suveniri.includes(mjesto) ? t.nasao : t.nijeNasao }),
      popuni(t.mama, { javio: poziv }),
    ]
      .filter(Boolean)
      .join('\n');
  }

  /* ---------- Popis zasluga ---------- */

  /** Pramac broda reže noć, a popis se uz njega diže iz mora prema zvijezdama. */
  private pokaziPopis(): Promise<void> {
    this.more = new Krajolik(this, NOCU, [
      { slika: 'pucina-daleko', brzina: 0.15 },
      { slika: 'pucina-sredina', brzina: 0.45 },
      { slika: 'pucina-tlo', brzina: 1 },
    ], KRAJ_PUTA);
    this.popis = this.sloziPopis();
    const brod = this.add.sprite(BROD_X, 166, 'brod').setOrigin(1, 1).setTint(SVJETLO.noc).setDepth(-1.5).play('kapetan-mase');
    if (!manjePokreta()) this.tweens.add({ targets: brod, y: 168, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tama = new Zatamnjenje(this, true);
    return new Promise((gotovo) => (this.popisProsao = gotovo));
  }

  private sloziPopis(): Phaser.GameObjects.Container {
    const { minute, kulen, suveniri, mamaPozivi } = igra.sada;
    const vrijednosti = {
      zavrsetak: odaberiZavrsetak(igra.sada).naziv,
      stigao: danISat(minute, KRAJ_PUTA),
      kulen,
      suveniri: suveniri.length,
      mama: mamaPozivi.length,
      odlicno: brojOdlicnih(igra.sada),
      bodovi: izracunajBodove(igra.sada).ukupno,
      najvise: NAJVISE_BODOVA,
      mjesta: karta.ruta.length,
      poziva: MAMINIH_POZIVA,
    };
    const popis = this.add.container(POPIS_X, VISINA);
    let y = 0;
    const redak = (tekst: string, boja: string) => {
      popis.add(napisi(this, 0, y, tekst, boja).setOrigin(0.5, 0).setDropShadow(1, 1, SJENA, 1));
      y += VISINA_REDA + 1;
    };
    for (const { naslov, redci, ako } of spica.popis as { naslov: string; redci: string[]; ako?: string }[]) {
      // Dvor se spominje samo onome tko ga je vidio.
      if (ako && !igra.sada.obavljeno.includes(ako)) continue;
      redak(naslov, OSNOVNE.zlatna);
      for (const tekst of redci) redak(popuni(tekst, vrijednosti), OSNOVNE.krema);
      y += VISINA_REDA;
    }
    this.krajPopisa = -y;
    return popis;
  }
}

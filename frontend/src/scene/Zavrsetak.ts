import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { presvuciMatu } from '../grafika/registar';
import tekstoviOdjece from '../podaci/odjeca.json';
import podaci from '../podaci/zavrseci.json';
import { DUBINA } from '../sucelje/dubine';
import { Kisa } from '../sucelje/Kisa';
import { ponudi } from '../sucelje/ponudi';
import { Pozornica } from '../sucelje/Pozornica';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { manjePokreta, SIRINA, VISINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import { podaciMjesta, Prizor as PrizorMjesta } from '../sustavi/mjesto';
import { odjecaZa, zapamtiOdjecu } from '../sustavi/odjeca';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { naVrijeme } from '../sustavi/vrijeme';
import { mamaPamti, obrat, odaberiZavrsetak, type Korak, type Povrat, type Prizor, type Zavrsetak as PodaciZavrsetka } from '../sustavi/zavrsetak';
import { dodajUZbirku, ucitajZbirku } from '../sustavi/zbirka';
import { glazba, sviraj } from '../sustavi/zvuk';

/** Koliko dugo u mraku piše koliko je vremena prošlo. */
const NATPIS = 2400;

/** Koliko dugo stoji jedna slika povrata. */
const SLIKA_POVRATA = 2100;
/** Pet koraka. */
const KORAKA_DALJE = 46;
const CRTA_POVRATA = 24;
/** Doba dana u povratima: jutro, da se sve dobro vidi. */
const MINUTA_POVRATA = 180;

/** Kraj priče: prvo ono što se dogodi na moru, a zatim jedan od šest završetaka, prema tome kad je Mate stigao i s koliko kulena. */
export class Zavrsetak extends Phaser.Scene {
  private kontrole!: Kontrole;
  private pozornica?: Pozornica;
  private tama!: Zatamnjenje;
  private prviPut = false;
  private preskoci: () => void = () => {};
  private kisa?: Kisa;

  constructor() {
    super('Zavrsetak');
  }

  /** @param bezObrata Samo u razvoju: kreće odmah od završetka. */
  create({ bezObrata = false }: { bezObrata?: boolean } = {}): void {
    const kraj = odaberiZavrsetak(igra.sada);
    this.prviPut = !ucitajZbirku().zavrseci.includes(kraj.id);
    dodajUZbirku('zavrseci', kraj.id);
    this.kontrole = new Kontrole(this);
    this.pozornica = undefined;
    this.kisa = undefined;
    this.input.on('pointerdown', () => this.preskoci());
    void this.odigraj(kraj, [...(bezObrata ? [] : obrat(naVrijeme(igra.sada.minute))), ...kraj.prizori]);
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    this.pozornica?.osvjezi(Math.min(delta, 50) / 1000);
    this.kisa?.osvjezi(Math.min(delta, 50) / 1000);
    if (!this.kontrole.radnja()) return;
    if (this.pozornica) this.pozornica.razgovor.dalje();
    else this.preskoci();
  }

  private async odigraj({ id, naziv, kartica }: PodaciZavrsetka, prizori: Korak[]): Promise<void> {
    for (const [i, prizor] of prizori.entries()) {
      if ('povrat' in prizor) {
        for (const slika of prizor.povrat) await this.prisjetiSe(slika);
        continue;
      }
      await this.otvori(prizor);
      for (const dio of prizor.dijelovi) await this.pozornica!.odigraj(dio);
      if (i === prizori.length - 1) break;
      await cekaj(this, 400);
      await this.tama.zatamni();
    }
    const mama = mamaPamti(igra.sada);
    if (mama.length) await this.pozornica!.razgovor.prikazi(mama);

    await ponudi(this, this.kontrole, {
      naslov: popuni(podaci.kartica.naslov, { naziv }),
      tekst: kartica,
      mogucnosti: [{ id: 'dalje', natpis: podaci.kartica.gumb }],
    });
    await this.otkljucajOdjecu(id);
    await this.tama.zatamni();
    this.scene.start('Spica');
  }

  private ocisti(): void {
    this.pozornica = undefined;
    this.kisa = undefined;
    this.tweens.killAll();
    this.children.removeAll(true);
    this.cameras.main.setScroll(0, 0);
  }

  /** Jedno mjesto s puta: Mate, a pet koraka dalje on. Na E ili dodir prođe odmah. */
  private async prisjetiSe({ mjesto, opis, kisa, prstima }: Povrat['povrat'][number]): Promise<void> {
    this.ocisti();
    glazba(null);
    const { tlo, spavac, sirina } = podaciMjesta(mjesto);
    const prizor = new PrizorMjesta(this, mjesto, MINUTA_POVRATA);
    this.cameras.main.setScroll(Phaser.Math.Clamp(spavac - SIRINA / 2 - KORAKA_DALJE / 2, 0, sirina - SIRINA), 0);
    prizor.dodaj(this.add.sprite(spavac, tlo - 2, `spavac-${mjesto}`).setOrigin(0.5, 1).setDepth(tlo - 2));
    const mate = prizor.dodaj(this.add.sprite(spavac - KORAKA_DALJE, tlo, 'mate').setOrigin(0.5, 1).setDepth(tlo)).play(prstima ? { key: 'mate-hoda', frameRate: 3 } : 'mate-stoji');
    if (prstima && !manjePokreta()) this.tweens.add({ targets: mate, x: mate.x + 24, duration: SLIKA_POVRATA + 900 });
    if (kisa) this.kisa = new Kisa(this, tlo + 5);
    // Izblijedjela boja i dvije crne trake: ovo se već dogodilo.
    const traka = (y: number) => this.add.rectangle(0, y, SIRINA, CRTA_POVRATA, 0x000000).setOrigin(0).setScrollFactor(0).setDepth(DUBINA.oznake);
    this.add.rectangle(0, 0, SIRINA, VISINA, 0xd9b27a, 0.28).setOrigin(0).setScrollFactor(0).setDepth(DUBINA.oznake - 1);
    traka(0);
    traka(VISINA - CRTA_POVRATA);
    napisi(this, SIRINA / 2, VISINA - CRTA_POVRATA + 6, opis, OSNOVNE.krema).setOrigin(0.5, 0).setScrollFactor(0).setDepth(DUBINA.oznake + 1);
    this.tama = new Zatamnjenje(this, true);
    await new Promise<void>((gotovo) => {
      this.preskoci = gotovo;
      this.time.delayedCall(SLIKA_POVRATA, gotovo);
    });
    this.preskoci = () => {};
    await this.tama.zatamni();
  }

  /** Stara pozornica nestane u mraku, pa se složi nova. */
  private async otvori({ pozornica, natpis = '' }: Prizor): Promise<void> {
    this.ocisti();
    glazba(pozornica.glazba);
    this.pozornica = new Pozornica(this, pozornica);
    new TrakaStanja(this, pozornica.sat);
    this.tama = new Zatamnjenje(this, true, natpis);
    if (natpis) {
      await cekaj(this, NATPIS);
      await this.tama.razvedri();
    }
    await cekaj(this, 700);
  }

  /** Prvi put viđen završetak otključa odjeću, a može se i odmah obući. */
  private async otkljucajOdjecu(zavrsetak: string): Promise<void> {
    const odjeca = this.prviPut && odjecaZa(zavrsetak);
    if (!odjeca) return;
    sviraj('uspjeh');
    const { naslov, tekst, obuci, kasnije } = tekstoviOdjece.nova;
    const odabir = await ponudi(this, this.kontrole, {
      naslov: popuni(naslov, { naziv: odjeca.naziv }),
      tekst,
      mogucnosti: [
        { id: 'obuci', natpis: obuci },
        { id: 'kasnije', natpis: kasnije },
      ],
    });
    if (odabir === 'kasnije') return;
    zapamtiOdjecu(odjeca.id);
    presvuciMatu(this);
    this.pozornica!.slavi();
    await cekaj(this, 1400);
  }
}

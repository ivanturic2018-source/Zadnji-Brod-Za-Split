import Phaser from 'phaser';
import { presvuciMatu } from '../grafika/registar';
import tekstoviOdjece from '../podaci/odjeca.json';
import podaci from '../podaci/zavrseci.json';
import { ponudi } from '../sucelje/ponudi';
import { Pozornica } from '../sucelje/Pozornica';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { Kontrole } from '../sustavi/kontrole';
import { odjecaZa, zapamtiOdjecu } from '../sustavi/odjeca';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { naVrijeme } from '../sustavi/vrijeme';
import { mamaPamti, obrat, odaberiZavrsetak, type Prizor, type Zavrsetak as PodaciZavrsetka } from '../sustavi/zavrsetak';
import { dodajUZbirku, ucitajZbirku } from '../sustavi/zbirka';
import { glazba, sviraj } from '../sustavi/zvuk';

/** Koliko dugo u mraku piše koliko je vremena prošlo. */
const NATPIS = 2400;

/** Kraj priče: prvo oba obrata, a zatim jedan od šest završetaka, prema tome kad je Mate stigao i s koliko kulena. */
export class Zavrsetak extends Phaser.Scene {
  private kontrole!: Kontrole;
  private pozornica?: Pozornica;
  private tama!: Zatamnjenje;
  private prviPut = false;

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
    void this.odigraj(kraj, [...(bezObrata ? [] : obrat(naVrijeme(igra.sada.minute))), ...kraj.prizori]);
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    this.pozornica?.osvjezi(Math.min(delta, 50) / 1000);
    if (this.kontrole.radnja()) this.pozornica?.razgovor.dalje();
  }

  private async odigraj({ id, naziv, kartica }: PodaciZavrsetka, prizori: Prizor[]): Promise<void> {
    for (const [i, prizor] of prizori.entries()) {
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

  /** Stara pozornica nestane u mraku, pa se složi nova. */
  private async otvori({ pozornica, natpis = '' }: Prizor): Promise<void> {
    this.pozornica = undefined;
    this.tweens.killAll();
    this.children.removeAll(true);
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

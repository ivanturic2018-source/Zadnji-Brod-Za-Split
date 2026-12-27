/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { ocjenaPoVremenu, type Ocjena } from '../src/sustavi/pravila';
import { Ratnici, type BrojkeRatnika } from '../src/sustavi/ratnici';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { pravi } = miniigre;
const lakse = { ...pravi, ...pravi.lakse };

interface Tragac {
  /** Koliko sekundi treba za jedan kip koji nešto nosi; prazan se odbaci triput brže. */
  gleda: number;
  /** Koliko često varalicu proglasi pravim i koliko često pravoga previdi. */
  zabuna: number;
  previdi: number;
}
const ROBOT: Tragac = { gleda: 0.05, zabuna: 0, previdi: 0 };
const SPRETAN: Tragac = { gleda: 0.2, zabuna: 0.012, previdi: 0.06 };
const SPOR: Tragac = { gleda: 0.36, zabuna: 0.05, previdi: 0.18 };
const KORAK = 0.15;

function odigraj({ gleda, zabuna, previdi }: Tragac, b: BrojkeRatnika, sjeme: number): Ratnici {
  const slucaj = sijac(sjeme);
  const igra = new Ratnici(b, slucaj);
  const cekaj = (s: number) => {
    for (let t = 0; t < s && !igra.gotovo; t += KADAR) igra.osvjezi(KADAR);
  };
  let pregledani = new Set<number>();
  let jama = -1;
  while (!igra.gotovo) {
    if (igra.jama !== jama) [jama, pregledani] = [igra.jama, new Set()];
    const novi = igra.kipovi.map((_, i) => i).filter((i) => igra.vidi(i) && !pregledani.has(i));
    let cilj: number | undefined;
    for (const i of novi) {
      const { trake, iza } = igra.kipovi[i]!;
      const nosi = trake !== 'nema' || iza !== 'nista';
      cekaj(nosi ? gleda : gleda / 3);
      pregledani.add(i);
      if (i === igra.pravi ? slucaj() >= previdi : nosi && slucaj() < zabuna) {
        cilj = i;
        break;
      }
    }
    // Ako u svjetlu nema ničega, svijetli dalje prema najbližem nepregledanom kipu.
    const ostali = igra.kipovi.map((_, i) => i).filter((i) => !pregledani.has(i));
    if (cilj === undefined && !ostali.length) pregledani.clear();
    const { stupaca } = igra.podaciJame;
    const udaljenost = (i: number) => Math.abs((i % stupaca) - igra.stupac) + Math.abs(Math.floor(i / stupaca) - igra.redak);
    const kamo = cilj ?? ostali.sort((x, y) => udaljenost(x) - udaljenost(y))[0];
    if (kamo === undefined) continue;
    const [dx, dy] = [Math.sign((kamo % stupaca) - igra.stupac), Math.sign(Math.floor(kamo / stupaca) - igra.redak)];
    if (cilj === undefined) {
      if (dx) igra.pomakni(dx, 0);
      else igra.pomakni(0, dy);
      cekaj(KORAK);
      continue;
    }
    while (igra.odabran !== cilj && !igra.gotovo) {
      igra.pomakni(Math.sign((cilj % stupaca) - igra.stupac), 0);
      igra.pomakni(0, Math.sign(Math.floor(cilj / stupaca) - igra.redak));
      cekaj(KORAK);
    }
    igra.odaberi();
    cekaj(igra.ceka + KADAR);
  }
  return igra;
}
const ocjena = (igra: Ratnici, b: typeof pravi): Ocjena => (igra.stigao ? ocjenaPoVremenu(igra.vrijeme, { ...b.vrijeme, prolaz: b.trajanje }) : 'lose');
const udio = (tko: Tragac, b: typeof pravi = pravi) => udioOcjena(150, (sjeme) => ocjena(odigraj(tko, b, sjeme), b));

describe('tko je pravi', () => {
  it('u svakoj jami točno je jedan pravi, a na početku ga lampa ne pokaže', () => {
    for (const b of [pravi, lakse]) {
      for (let sjeme = 1; sjeme <= 40; sjeme++) {
        const igra = new Ratnici(b, sijac(sjeme));
        for (let j = 0; j < b.jame.length; j++) {
          expect(igra.kipovi.filter(({ trake, iza }) => trake === 'zelene' && iza === 'kulen').length).toBe(1);
          expect(igra.vidi(igra.pravi)).toBe(false);
          igra.obasjaj(igra.pravi);
          expect(igra.vidi(igra.pravi)).toBe(true);
          expect(igra.odaberi()).toBe('nasao');
          while (igra.ceka && !igra.gotovo) igra.osvjezi(KADAR);
        }
        expect(igra.stigao).toBe(true);
      }
    }
  });

  it('jama stane na ekran', () => {
    for (const { redaka, stupaca } of [...pravi.jame, ...pravi.lakse.jame]) {
      expect(stupaca * pravi.razmak.x).toBeLessThanOrEqual(300);
      expect(redaka * pravi.razmak.y).toBeLessThanOrEqual(150);
    }
  });

  it('krivi kip stoji vremena i ne može se pokazati dvaput', () => {
    const igra = new Ratnici(pravi, sijac(4));
    expect(igra.odaberi()).toBe('krivi');
    expect(igra.odaberi()).toBeUndefined();
    while (igra.ceka && !igra.gotovo) igra.osvjezi(KADAR);
    expect(igra.vrijeme).toBeCloseTo(pravi.kazna, 1);
    expect(igra.odaberi()).toBeUndefined();
    expect(igra.gresaka).toBe(1);
  });

  it('tko nasumce pokazuje, ne prođe', () => {
    for (let sjeme = 1; sjeme <= 20; sjeme++) {
      const slucaj = sijac(sjeme + 100);
      const igra = new Ratnici(pravi, sijac(sjeme));
      while (!igra.gotovo) {
        igra.obasjaj(Math.floor(slucaj() * igra.kipovi.length));
        igra.odaberi();
        do igra.osvjezi(KADAR);
        while (igra.ceka && !igra.gotovo);
      }
      expect(igra.stigao).toBe(false);
    }
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      const n = (tko: Tragac, b = pravi) => Array.from({ length: 12 }, (_, i) => odigraj(tko, b, i + 1)).map((g) => `${g.vrijeme.toFixed(0)}/${g.gresaka}/${g.nadeno}`).join(' ');
      console.log('pravi', JSON.stringify(rezultati), '\n', n(ROBOT), '|', n(SPRETAN), '|', n(SPOR), '|', n(SPOR, lakse));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
  });
});

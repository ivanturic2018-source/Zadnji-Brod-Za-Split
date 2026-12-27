/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { ocjenaPoUdarcima, type Ocjena } from '../src/sustavi/pravila';
import { POLA_RIJEKE, POLA_SPLAVI, Splav, type BrojkeSplavi } from '../src/sustavi/splav';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { splav } = miniigre;
const lakse = { ...splav, ...splav.lakse };

interface Kormilar {
  /** Koliko piksela unaprijed gleda. */
  vidi: number;
  /** Koliko često odlučuje i koliko mu je važno da ima mjesta sa strane. */
  odlucuje: number;
  rezerva: number;
  /** Koliko griješi u procjeni mjesta. */
  rasap: number;
}
const ROBOT: Kormilar = { vidi: 210, odlucuje: 0.03, rezerva: 7, rasap: 0 };
const SPRETAN: Kormilar = { vidi: 165, odlucuje: 0.16, rezerva: 5, rasap: 7 };
const SPOR: Kormilar = { vidi: 125, odlucuje: 0.27, rezerva: 3, rasap: 13 };

function odigraj({ vidi, odlucuje, rezerva, rasap }: Kormilar, b: BrojkeSplavi, sjeme: number): Splav {
  const slucaj = sijac(sjeme);
  const igra = new Splav(b, slucaj);
  const greska = new Map(igra.prepreke.map((p) => [p, (slucaj() * 2 - 1) * rasap]));
  let doOdluke = 0;
  let smjer = 0;
  while (!igra.gotovo) {
    doOdluke -= KADAR;
    if (doOdluke <= 0) {
      doOdluke = odlucuje;
      const ispred = igra.prepreke.filter((p) => !p.udarena && p.s > igra.s - 25 && p.s - igra.s < vidi);
      const zauzeto = (x: number) =>
        ispred.reduce((zbroj, p) => {
          const kad = Math.max(0, (p.s - igra.s) / b.brzina);
          const nade = p.x + greska.get(p)! + (p.vrsta === 'bivol' ? p.vx * kad : 0);
          const fali = p.r + POLA_SPLAVI + rezerva - Math.abs(nade - x);
          // Najbliži red je važniji od svega iza njega.
          return zbroj + Math.max(0, fali) * (p.s - ispred[0]!.s < 34 ? 1 : 0.05);
        }, 0);
      const rub = POLA_RIJEKE - POLA_SPLAVI - 6;
      let [cilj, najbolje] = [igra.x, Infinity];
      for (let x = -rub; x <= rub; x += 4) {
        const cijena = zauzeto(x) * 10 + Math.abs(x - igra.x) * 0.35;
        if (cijena < najbolje) [cilj, najbolje] = [x, cijena];
      }
      // Računa i na to da splav nakon puštanja još klizi.
      const doci = igra.x + igra.vx * 0.3;
      smjer = Math.abs(cilj - doci) < 4 ? 0 : Math.sign(cilj - doci);
    }
    igra.osvjezi(KADAR, smjer);
  }
  return igra;
}
const ocjena = (igra: Splav, b: BrojkeSplavi = splav): Ocjena => (igra.stigao ? ocjenaPoUdarcima(igra.udaraca, b.udaraca) : 'lose');
const udio = (tko: Kormilar, b: BrojkeSplavi = splav) => udioOcjena(150, (sjeme) => ocjena(odigraj(tko, b, sjeme), b));

describe('splav', () => {
  it('u svakom redu ostane prolaz, i do njega se stigne', () => {
    for (const b of [splav, lakse]) {
      for (let sjeme = 1; sjeme <= 40; sjeme++) {
        const { prepreke } = new Splav(b, sijac(sjeme));
        for (const p of prepreke.filter((q) => q.vrsta === 'stijena')) {
          const red = prepreke.filter((q) => q.vrsta === 'stijena' && Math.abs(q.s - p.s) < 30).map((q) => q.x).sort((x, y) => x - y);
          const rubovi = [-POLA_RIJEKE - p.r, ...red, POLA_RIJEKE + p.r];
          const najsiri = Math.max(...rubovi.slice(1).map((x, i) => x - rubovi[i]! - 2 * p.r));
          expect(najsiri).toBeGreaterThan(POLA_SPLAVI * 2 + 16);
        }
      }
    }
  });

  it('pažljiv kormilar prođe gotovo bez udarca, u obje težine', () => {
    for (const b of [splav, lakse]) {
      const udarci = Array.from({ length: 40 }, (_, i) => odigraj(ROBOT, b, i + 1)).map((g) => g.udaraca);
      expect(udarci.reduce((x, y) => x + y, 0) / 40).toBeLessThan(0.8);
    }
  });

  it('tko samo sjedi, ne prođe odlično, a ipak stigne', () => {
    for (let sjeme = 1; sjeme <= 20; sjeme++) {
      const igra = new Splav(splav, sijac(sjeme));
      while (!igra.gotovo) igra.osvjezi(KADAR, 0);
      expect(igra.stigao).toBe(true);
      expect(ocjena(igra)).not.toBe('odlicno');
    }
  });

  it('splav kasni za kormilom i klizi nakon što se pusti', () => {
    const igra = new Splav({ ...splav, brzaci: { ...splav.brzaci, broj: 0 } }, sijac(1));
    for (let i = 0; i < 20; i++) igra.osvjezi(KADAR, 1);
    const x = igra.x;
    igra.osvjezi(KADAR, 0);
    expect(igra.x).toBeGreaterThan(x);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      const n = (tko: Kormilar, b: BrojkeSplavi = splav) => Array.from({ length: 14 }, (_, i) => odigraj(tko, b, i + 1)).map((g) => `${g.vrijeme.toFixed(0)}/${g.udaraca}`).join(' ');
      console.log('splav', JSON.stringify(rezultati), '\n', n(ROBOT), '|', n(SPRETAN), '|', n(SPOR), '|', n(SPOR, lakse));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
  });
});

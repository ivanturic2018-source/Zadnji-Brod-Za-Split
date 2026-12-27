/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import type { Ocjena } from '../src/sustavi/pravila';
import { TRAKE, Utrka, type BrojkeUtrke } from '../src/sustavi/utrka';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { utrka } = miniigre;
const lakse = { ...utrka, ...utrka.lakse };

interface Vozac {
  /** Koliko sekundi unaprijed vidi prepreku i koliko u tome griješi. */
  gleda: number;
  rasap: number;
  /** Koliko često prepreku ne primijeti dok nije prekasno. */
  previdi: number;
}
const ROBOT: Vozac = { gleda: 1, rasap: 0, previdi: 0 };
const SPRETAN: Vozac = { gleda: 0.75, rasap: 0.35, previdi: 0.05 };
const SPOR: Vozac = { gleda: 0.6, rasap: 0.55, previdi: 0.18 };

function odigraj({ gleda, rasap, previdi }: Vozac, b: BrojkeUtrke, sjeme: number): Utrka {
  const slucaj = sijac(sjeme);
  const igra = new Utrka(b, slucaj);
  const vidi = new Map(igra.prepreke.map((p) => [p, slucaj() < previdi ? 0.05 : gleda + (slucaj() * 2 - 1) * rasap * gleda]));
  let odmor = 0;
  while (!igra.gotovo) {
    odmor -= KADAR;
    // Koliko je u kojoj traci čisto; broji se samo ono što je vozač već primijetio.
    const cisto = (t: number) => Math.min(400, ...igra.prepreke.filter((p) => !p.prosla && p.traka === t && p.x > igra.x - 17 && p.x - igra.x < igra.brzina * vidi.get(p)!).map((p) => p.x - igra.x));
    let traka = 0;
    let zvono = false;
    const ovdje = cisto(igra.traka);
    if (ovdje < 400 && odmor <= 0) {
      const kamo = TRAKE.filter((t) => t !== igra.traka && Math.abs(t - igra.traka) === 1 && cisto(t) > 34)
        // Iz susjedne trake se može i dalje, ako je tek ona iza nje slobodna.
        .map((t) => ({ t, d: Math.max(cisto(t), cisto(Math.min(2, Math.max(0, 2 * t - igra.traka))) - 60) }))
        .sort((x, y) => y.d - x.d)[0];
      if (kamo && kamo.d > ovdje + 20) [traka, odmor] = [kamo.t - igra.traka, 0.2];
      else if (ovdje < 110 && !igra.doZvona) zvono = true;
    }
    igra.osvjezi(KADAR, { traka, zvono });
  }
  return igra;
}
/** Odlično je pobijediti baku, a prolaz stići malo iza nje; isto računa i scena. */
const ocjena = (igra: Utrka): Ocjena => (!igra.stigao ? 'lose' : igra.vrijeme < igra.bakinoVrijeme ? 'odlicno' : igra.vrijeme <= igra.bakinoVrijeme + utrka.kasni.prolaz ? 'prolaz' : 'lose');
const udio = (tko: Vozac, b: BrojkeUtrke = utrka) => udioOcjena(150, (sjeme) => ocjena(odigraj(tko, b, sjeme)));

describe('utrka biciklima', () => {
  it('nikad nisu zatvorene sve tri trake, a do slobodne se uvijek stigne', () => {
    for (let sjeme = 1; sjeme <= 40; sjeme++) {
      const { prepreke } = new Utrka(utrka, sijac(sjeme));
      for (const p of prepreke) expect(new Set(prepreke.filter((q) => Math.abs(q.x - p.x) < 25).map((q) => q.traka)).size).toBeLessThan(3);
    }
  });

  it('pažljiv vozač prođe gotovo bez sudara, u obje težine', () => {
    for (const b of [utrka, lakse]) for (let sjeme = 1; sjeme <= 30; sjeme++) expect(odigraj(ROBOT, b, sjeme).sudara).toBeLessThanOrEqual(2);
  });

  it('zvono makne biciklista, a sanduk ne', () => {
    for (const vrsta of ['bicikl', 'sanduk'] as const) {
      const igra = new Utrka(utrka, sijac(2));
      igra.prepreke.splice(0, Infinity, { x: 80, traka: 1, vrsta, prosla: false, izgled: 0 });
      expect(igra.osvjezi(KADAR, { traka: 0, zvono: true })).toBe('zvono');
      expect(igra.prepreke[0]!.traka === 1).toBe(vrsta === 'sanduk');
      expect(igra.osvjezi(KADAR, { traka: 0, zvono: true })).toBeUndefined();
    }
  });

  it('tko samo sjedi i vozi ravno, ne pobijedi', () => {
    for (let sjeme = 1; sjeme <= 20; sjeme++) {
      const igra = new Utrka(utrka, sijac(sjeme));
      while (!igra.gotovo) igra.osvjezi(KADAR, { traka: 0, zvono: false });
      expect(ocjena(igra)).not.toBe('odlicno');
    }
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      const n = (tko: Vozac, b: BrojkeUtrke = utrka) => Array.from({ length: 11 }, (_, i) => odigraj(tko, b, i + 1)).map((g) => `${(g.vrijeme - g.bakinoVrijeme).toFixed(1)}/${g.sudara}`).join(' ');
      console.log('utrka', JSON.stringify(rezultati), new Utrka(utrka).bakinoVrijeme, '\n', n(ROBOT), '|', n(SPRETAN), '|', n(SPOR), '|', n(SPOR, lakse));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
  });
});

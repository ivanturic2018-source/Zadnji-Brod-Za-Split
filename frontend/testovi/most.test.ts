/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { Most, type BrojkeMosta } from '../src/sustavi/most';
import { ocjenaPoUdarcima, type Ocjena } from '../src/sustavi/pravila';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { most } = miniigre;
const lakse = { ...most, ...most.lakse };

interface Setac {
  /** Koliko sekundi kasni za onim što vidi, i koliko nagiba trpi prije nego što reagira. */
  kasni: number;
  trpi: number;
  /** Kad primijeti majmuna, kao dio njegova penjanja. */
  majmun: number;
}
const ROBOT: Setac = { kasni: 0.05, trpi: 0.05, majmun: 0.2 };
const SPRETAN: Setac = { kasni: 0.27, trpi: 0.16, majmun: 0.45 };
const SPOR: Setac = { kasni: 0.4, trpi: 0.26, majmun: 0.8 };

function odigraj({ kasni, trpi, majmun }: Setac, b: BrojkeMosta, sjeme: number): Most {
  const slucaj = sijac(sjeme);
  const igra = new Most(b, slucaj);
  const povijest: number[] = [];
  let prije = 0;
  let pazi = majmun;
  while (!igra.gotovo) {
    povijest.push(igra.nagib + (igra.nagib - prije) * 16);
    prije = igra.nagib;
    const vidi = povijest[povijest.length - 1 - Math.round(kasni / KADAR)] ?? 0;
    if (igra.majmun !== undefined && igra.majmun > pazi) {
      igra.otjeraj();
      pazi = majmun + (slucaj() - 0.4) * 0.5;
    }
    igra.osvjezi(KADAR, Math.abs(vidi) < trpi ? 0 : -Math.sign(vidi));
  }
  return igra;
}
const ocjena = (igra: Most, b: BrojkeMosta): Ocjena => (igra.stigao ? ocjenaPoUdarcima(igra.udaraca, b.udaraca) : 'lose');
const udio = (tko: Setac, b: BrojkeMosta = most) => udioOcjena(150, (sjeme) => ocjena(odigraj(tko, b, sjeme), b));

describe('stakleni most', () => {
  it('uvijek je rješiv: pažljiv šetač prijeđe gotovo bez panike, u obje težine', () => {
    for (const b of [most, lakse]) for (let sjeme = 1; sjeme <= 40; sjeme++) expect(ocjena(odigraj(ROBOT, b, sjeme), b)).toBe('odlicno');
  });

  it('tko ne dira ništa, stalno sjedi i ne prođe', () => {
    for (let sjeme = 1; sjeme <= 20; sjeme++) {
      const igra = new Most(most, sijac(sjeme));
      while (!igra.gotovo) igra.osvjezi(KADAR, 0);
      expect(ocjena(igra, most)).toBe('lose');
    }
  });

  it('nalet se prvo najavi, a tek onda gura', () => {
    const igra = new Most({ ...most, majmun: { ...most.majmun, broj: 0 } }, sijac(2));
    while (igra.osvjezi(KADAR, 0) !== 'najava');
    const nagib = igra.nagib;
    igra.osvjezi(KADAR, 0);
    expect(igra.nagib).toBeCloseTo(nagib, 6);
    for (let t = 0; t < most.vjetar.najava + 0.4; t += KADAR) igra.osvjezi(KADAR, 0);
    expect(Math.sign(igra.nagib)).toBe(igra.vjetar.smjer);
  });

  it('majmun koji se popne do kraja nešto uzme, a otjeran ne', () => {
    const doMajmuna = () => {
      const igra = new Most(most, sijac(5));
      while (igra.majmun === undefined) igra.osvjezi(KADAR, -Math.sign(igra.nagib));
      return igra;
    };
    const pazljiv = doMajmuna();
    expect(pazljiv.otjeraj()).toBe(true);
    expect(pazljiv.otjeraj()).toBe(false);
    const spor = doMajmuna();
    const prije = spor.udaraca;
    let ukrao = false;
    for (let t = 0; t < most.majmun.penje + 3 && !ukrao; t += KADAR) ukrao = spor.osvjezi(KADAR, -Math.sign(spor.nagib)) === 'ukrao';
    expect(ukrao).toBe(true);
    expect(spor.udaraca).toBeGreaterThan(prije);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const r = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) console.log('most', JSON.stringify(r), [ROBOT, SPRETAN, SPOR].map((k) => Array.from({ length: 12 }, (_, i) => odigraj(k, most, i + 1)).map((g) => `${g.vrijeme.toFixed(0)}/${g.udaraca}`).join(' ')).join(' | '));
    expect(r.robot.odlicno).toBeGreaterThan(0.95);
    expect(r.spretan.odlicno).toBeGreaterThan(0.25);
    expect(r.spretan.odlicno).toBeLessThan(0.95);
    expect(r.spor.odlicno).toBeLessThan(0.35);
    expect(r.sporLakse.lose).toBeLessThan(0.15);
  });
});

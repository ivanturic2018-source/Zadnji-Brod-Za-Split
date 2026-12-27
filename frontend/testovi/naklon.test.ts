/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { Naklon, PRED_JELENOM, type BrojkeNaklona } from '../src/sustavi/naklon';
import { ocjenaPoUdarcima, type Ocjena } from '../src/sustavi/pravila';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { naklon } = miniigre;
const lakse = { ...naklon, ...naklon.lakse };

interface Trkac {
  /** Koliko ranije od zadnjeg trenutka se počne klanjati, u sekundama, i koliko u tome griješi. */
  prije: number;
  rasap: number;
  /** Koliko često pobrka naklon i skok. */
  zbuni: number;
}
const ROBOT: Trkac = { prije: 0.26, rasap: 0.03, zbuni: 0 };
const SPRETAN: Trkac = { prije: 0.36, rasap: 0.24, zbuni: 0.025 };
const SPOR: Trkac = { prije: 0.5, rasap: 0.42, zbuni: 0.08 };

function odigraj({ prije, rasap, zbuni }: Trkac, b: BrojkeNaklona, sjeme: number): Naklon {
  const slucaj = sijac(sjeme);
  const igra = new Naklon(b, slucaj);
  const plan = new Map(igra.susreti.map((s) => [s, { pomak: (slucaj() + slucaj() - 1) * rasap, krivo: slucaj() < zbuni }]));
  let skocio: unknown;
  while (!igra.gotovo) {
    const iduci = igra.susreti.find((s) => s.stanje === 'ceka');
    let klanja = false;
    let skok = false;
    if (iduci) {
      const { pomak, krivo } = plan.get(iduci)!;
      const v = b.brzina * igra.tempo;
      const jelen = (iduci.vrsta === 'jelen') !== krivo;
      if (jelen) klanja = iduci.x - PRED_JELENOM - igra.x < Math.max(0.02, prije + pomak) * v * b.uNaklonu;
      else if (skocio !== iduci && iduci.x - igra.x < (0.29 + pomak * 0.45) * v) [skok, skocio] = [true, iduci];
    }
    igra.osvjezi(KADAR, { klanja, skok });
  }
  return igra;
}
const ocjena = (igra: Naklon): Ocjena => (igra.stigao ? ocjenaPoUdarcima(igra.ugriza, naklon.udaraca) : 'lose');
const udio = (tko: Trkac, b: BrojkeNaklona = naklon) => udioOcjena(200, (sjeme) => ocjena(odigraj(tko, b, sjeme)));

describe('naklon', () => {
  it('prvo dolazi jelen pa lane, a između susreta uvijek ima mjesta', () => {
    for (let sjeme = 1; sjeme < 20; sjeme++) {
      const { susreti } = new Naklon(naklon, sijac(sjeme));
      expect(susreti.slice(0, 2).map((s) => s.vrsta)).toEqual(['jelen', 'lane']);
      expect(susreti.length).toBeGreaterThan(18);
      for (let i = 1; i < susreti.length; i++) expect(susreti[i]!.x - susreti[i - 1]!.x).toBeGreaterThanOrEqual(naklon.razmak.od);
    }
  });

  it('svaki raspored može se proći bez ijednog ugriza, u obje težine', () => {
    for (const b of [naklon, lakse]) {
      for (let sjeme = 1; sjeme <= 40; sjeme++) {
        const igra = odigraj({ prije: 0.2, rasap: 0, zbuni: 0 }, b, sjeme);
        expect([igra.stigao, igra.ugriza], `${sjeme}`).toEqual([true, 0]);
      }
    }
  });

  it('tko se stalno klanja, sustigne ga krdo, a tko samo trči, vrijeđa jelene', () => {
    for (const klanja of [true, false]) {
      const igra = new Naklon(naklon, sijac(2));
      while (!igra.gotovo) igra.osvjezi(KADAR, { klanja, skok: false });
      expect(ocjena(igra)).toBe('lose');
    }
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      const n = (tko: Trkac, b: BrojkeNaklona = naklon) => Array.from({ length: 11 }, (_, i) => odigraj(tko, b, i + 1).ugriza).sort((a, c) => a - c).join(' ');
      console.log('naklon', JSON.stringify(rezultati), odigraj(ROBOT, naklon, 1).vrijeme, '\n', n(ROBOT), '|', n(SPRETAN), '|', n(SPOR), '|', n(SPOR, lakse));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
  });
});

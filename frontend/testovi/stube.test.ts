/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { ocjenaPoVremenu, type Ocjena } from '../src/sustavi/pravila';
import { STUPAC, Stube, type BrojkeStuba } from '../src/sustavi/stube';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { stube } = miniigre;
const lakse = { ...stube, ...stube.lakse };

interface Trkac {
  /** Koliko piksela prije ruba bi skočio, i koliko u tome griješi. */
  prije: number;
  rasap: number;
  /** Koliko često nešto ne primijeti dok nije prekasno. */
  previdi: number;
}
const ROBOT: Trkac = { prije: 7, rasap: 0, previdi: 0 };
const SPRETAN: Trkac = { prije: 9, rasap: 7, previdi: 0.05 };
const SPOR: Trkac = { prije: 12, rasap: 13, previdi: 0.16 };

function odigraj({ prije, rasap, previdi }: Trkac, b: BrojkeStuba, sjeme: number): Stube {
  const slucaj = sijac(sjeme);
  const igra = new Stube(b, slucaj);
  // Za svaku prepreku trkač unaprijed odluči gdje će skočiti; nakon neuspjeha odlučuje ponovno.
  let odluka = new Map<unknown, number>();
  const kad = (sto: unknown) => {
    if (!odluka.has(sto)) odluka.set(sto, slucaj() < previdi ? -20 : prije + (slucaj() * 2 - 1) * rasap);
    return odluka.get(sto)!;
  };
  let stoji = 0;
  while (!igra.gotovo) {
    const i = Math.floor(igra.x / STUPAC);
    // Tko zapne za hrpicu, malo se začudi pa skoči.
    let skok = stoji > 0.35;
    if (!igra.uZraku && !igra.posrce) {
      for (let k = i + 1; k < i + 5; k++) {
        const rupa = igra.stupci[k] === null && igra.stupci[k - 1] !== null;
        if ((rupa || igra.hrpice.includes(k)) && k * STUPAC - igra.x <= kad(k) + (rupa ? 0 : 5)) skok = true;
      }
      for (const p of igra.pomela) if (!p.gotov && p.x > igra.x && p.x - igra.x < 40 + (kad(p) - prije) * 1.6) skok = true;
    }
    if (skok) for (const k of [...odluka.keys()]) if (typeof k === 'number' && k <= i + 1) odluka.delete(k);
    const { padova, x } = igra;
    igra.osvjezi(KADAR, { smjer: 1, skok, drzi: true });
    stoji = igra.x === x && !igra.posrce ? stoji + KADAR : 0;
    if (igra.padova > padova) odluka = new Map();
  }
  return igra;
}
const ocjena = (igra: Stube, b: typeof stube): Ocjena => (igra.stigao ? ocjenaPoVremenu(igra.vrijeme, b.vrijeme) : 'lose');
const udio = (tko: Trkac, b: typeof stube = stube) => udioOcjena(150, (sjeme) => ocjena(odigraj(tko, b, sjeme), b));

describe('stube na Kineskom zidu', () => {
  it('Zid je svaki put drukčiji, a uvijek kreće običnom rupom i završi čvrstim tlom', () => {
    const oblici = new Set<string>();
    for (let sjeme = 1; sjeme <= 30; sjeme++) {
      const igra = new Stube(stube, sijac(sjeme));
      oblici.add(igra.stupci.join());
      expect(igra.stupci.findIndex((v, i) => v !== igra.stupci[0] && i > 0)).toBe(igra.stupci.indexOf(null));
      expect(igra.stupci.slice(-10)).not.toContain(null);
      // Rupa nikad nije šira od skoka.
      expect(Math.max(...igra.stupci.map((v) => (v === null ? 'x' : ' ')).join('').split(' ').map((r) => r.length))).toBeLessThanOrEqual(stube.rupa.do);
    }
    expect(oblici.size).toBeGreaterThan(25);
  });

  it('pažljiv trkač stigne bez pada, u obje težine', () => {
    for (const b of [stube, lakse]) {
      for (let sjeme = 1; sjeme <= 40; sjeme++) {
        const igra = odigraj(ROBOT, b, sjeme);
        expect(igra.stigao, `sjeme ${sjeme}`).toBe(true);
        expect(igra.padova, `sjeme ${sjeme}`).toBe(0);
      }
    }
  });

  it('tko samo trči i ne skače, zapne na prvoj rupi, ali može nastaviti', () => {
    const igra = new Stube(stube, sijac(3));
    while (!igra.gotovo) igra.osvjezi(KADAR, { smjer: 1, skok: false, drzi: false });
    expect(igra.stigao).toBe(false);
    expect(igra.padova).toBeGreaterThan(5);
    expect(igra.x).toBeGreaterThan(40);
  });

  it('dulje držanje znači viši skok', () => {
    const visina = (drzi: boolean) => {
      const igra = new Stube(stube, sijac(3));
      const tlo = igra.y;
      let najvise = 0;
      for (let i = 0; i < 60; i++) {
        igra.osvjezi(KADAR, { smjer: 0, skok: i === 0, drzi });
        najvise = Math.max(najvise, igra.y - tlo);
      }
      expect(igra.y).toBe(tlo);
      return najvise;
    };
    expect(visina(true)).toBeGreaterThan(24);
    expect(visina(false)).toBeLessThan(12);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      const n = (tko: Trkac, b = stube) => Array.from({ length: 12 }, (_, i) => odigraj(tko, b, i + 1)).map((g) => `${g.vrijeme.toFixed(0)}/${g.padova}/${g.udaraca}`).join(' ');
      console.log('stube', JSON.stringify(rezultati), '\n', n(ROBOT), '|', n(SPRETAN), '|', n(SPOR), '|', n(SPOR, lakse));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
  });
});

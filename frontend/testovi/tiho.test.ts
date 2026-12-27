/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { ocjenaPoVremenu, type Ocjena } from '../src/sustavi/pravila';
import { Tiho, type BrojkeTihe } from '../src/sustavi/tiho';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { tiho } = miniigre;
const lakse = { ...tiho, ...tiho.lakse };

interface Izvlacitelj {
  /** Koliko sekundi treba da reagira na uho i koliko u tome griješi. */
  kasni: number;
  rasap: number;
  /** Na kojem šuškanju pusti i koliko čeka nakon što panda zaspi. */
  sum: number;
  oprez: number;
}
const ROBOT: Izvlacitelj = { kasni: 0.1, rasap: 0, sum: 0.92, oprez: 0 };
const SPRETAN: Izvlacitelj = { kasni: 0.33, rasap: 0.16, sum: 0.78, oprez: 0.25 };
const SPOR: Izvlacitelj = { kasni: 0.47, rasap: 0.24, sum: 0.68, oprez: 0.5 };

function odigraj({ kasni, rasap, sum, oprez }: Izvlacitelj, b: BrojkeTihe, sjeme: number): Tiho {
  const slucaj = sijac(sjeme);
  const igra = new Tiho(b, slucaj);
  let drzi = true;
  let doPromjene = 0;
  while (!igra.gotovo) {
    const mir: boolean = igra.stanje === 'spava' && igra.sum < (drzi ? sum : 0.12) && !igra.morapustiti;
    if (mir === drzi) doPromjene = 0;
    else {
      // Odluka stigne do prsta tek nakon reakcije.
      doPromjene ||= drzi ? Math.max(0.05, kasni + (slucaj() * 2 - 1) * rasap) : oprez + 0.1;
      doPromjene -= KADAR;
      if (doPromjene <= 0) [drzi, doPromjene] = [mir, 0];
    }
    igra.osvjezi(KADAR, drzi);
  }
  return igra;
}
const ocjena = (igra: Tiho, b: typeof tiho): Ocjena => (igra.stigao ? ocjenaPoVremenu(igra.vrijeme, b.vrijeme) : 'lose');
const udio = (tko: Izvlacitelj, b: typeof tiho = tiho) => udioOcjena(200, (sjeme) => ocjena(odigraj(tko, b, sjeme), b));

describe('tiho', () => {
  it('uho se uvijek trzne prije pogleda, i to dovoljno prije da se stigne pustiti', () => {
    for (const b of [tiho, lakse]) {
      expect(b.trza.od).toBeGreaterThan(0.3);
      const igra = new Tiho(b, sijac(5));
      let prije = igra.stanje;
      while (!igra.gotovo) {
        igra.osvjezi(KADAR, false);
        if (igra.stanje === 'gleda' && prije !== 'gleda') expect(prije).toBe('trza');
        prije = igra.stanje;
      }
      expect(igra.uhvacenih).toBe(0);
    }
  });

  it('tko samo drži, ne izvuče ga: ili šuška ili ga vidi', () => {
    for (let sjeme = 1; sjeme <= 20; sjeme++) {
      const igra = new Tiho(tiho, sijac(sjeme));
      while (!igra.gotovo) igra.osvjezi(KADAR, true);
      expect(igra.stigao).toBe(false);
      expect(igra.uhvacenih).toBe(1);
    }
  });

  it('tko brzo pritišće i pušta, ne prođe bolje od onoga tko pazi', () => {
    for (let sjeme = 1; sjeme <= 20; sjeme++) {
      const igra = new Tiho(tiho, sijac(sjeme));
      for (let i = 0; !igra.gotovo; i++) igra.osvjezi(KADAR, i % 8 < 5);
      expect(ocjena(igra, tiho)).not.toBe('odlicno');
    }
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      const n = (tko: Izvlacitelj, b = tiho) => Array.from({ length: 12 }, (_, i) => odigraj(tko, b, i + 1)).map((g) => `${g.vrijeme.toFixed(0)}/${g.uhvacenih}`).join(' ');
      console.log('tiho', JSON.stringify(rezultati), '\n', n(ROBOT), '|', n(SPRETAN), '|', n(SPOR), '|', n(SPOR, lakse));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
  });
});

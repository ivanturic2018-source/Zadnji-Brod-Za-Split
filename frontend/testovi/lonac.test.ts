/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { Lonac, type BrojkeLonca } from '../src/sustavi/lonac';
import { ocjenaPoBroju, type Ocjena } from '../src/sustavi/pravila';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { lonac } = miniigre;
const lakse = { ...lonac, ...lonac.lakse };

interface Kuhar {
  odlucuje: number;
  /** Koliko pikselâ griješi u procjeni mjesta, i vidi li papričice. */
  rasap: number;
  cuva: boolean;
}
const ROBOT: Kuhar = { odlucuje: 0.03, rasap: 0, cuva: true };
const SPRETAN: Kuhar = { odlucuje: 0.17, rasap: 11, cuva: true };
const SPOR: Kuhar = { odlucuje: 0.3, rasap: 21, cuva: false };

function odigraj({ odlucuje, rasap, cuva }: Kuhar, b: BrojkeLonca, sjeme: number): Lonac {
  const slucaj = sijac(sjeme);
  const igra = new Lonac(b, slucaj);
  const vidi = new Map(igra.padalice.map((p) => [p, p.x + (slucaj() * 2 - 1) * rasap]));
  let [doOdluke, smjer] = [0, 0];
  while (!igra.gotovo) {
    doOdluke -= KADAR;
    // Kroz paru se ne vidi, pa se zadnja odluka samo nastavi.
    if (doOdluke <= 0 && igra.para < 0.3) {
      doOdluke = odlucuje;
      const iduca = igra.padalice.find((p) => !p.gotova && p.vrsta === 'okruglica');
      let cilj = iduca ? vidi.get(iduca)! : igra.x;
      const ljuta = igra.padalice.find((p) => !p.gotova && p.vrsta === 'papricica' && p.stize - igra.vrijeme < 0.5);
      if (cuva && ljuta && ljuta.stize < (iduca?.stize ?? 0) && Math.abs(ljuta.x - igra.x) < b.polje + 26) {
        const s = Math.sign(cilj - ljuta.x) || 1;
        // Pričeka s one strane s koje je, ili pobjegne na onu na koju ionako ide.
        cilj = Math.sign(igra.x - ljuta.x) === s ? Math.max(cilj * s, (ljuta.x + s * (b.polje + 6)) * s) * s : ljuta.x - s * (b.polje + 8);
      }
      const d = cilj - igra.x;
      smjer = Math.abs(d) < 5 ? 0 : Math.sign(d);
    }
    igra.osvjezi(KADAR, smjer);
  }
  return igra;
}
const ocjena = (igra: Lonac, b: BrojkeLonca): Ocjena => ocjenaPoBroju(igra.ulovljeno, b.okruglica);
const udio = (tko: Kuhar, b: BrojkeLonca = lonac) => udioOcjena(150, (sjeme) => ocjena(odigraj(tko, b, sjeme), b));

describe('ljuti lonac', () => {
  it('uvijek je rješiv: do svake se okruglice stigne, a papričica nikad nije na njezinu mjestu', () => {
    for (const b of [lonac, lakse]) {
      for (let sjeme = 1; sjeme <= 60; sjeme++) {
        const { padalice } = new Lonac(b, sijac(sjeme));
        const okruglice = padalice.filter((p) => p.vrsta === 'okruglica');
        expect(okruglice.length).toBe(b.okruglica.ukupno);
        okruglice.slice(1).forEach((p, i) => expect(Math.abs(p.x - okruglice[i]!.x)).toBeLessThan((p.stize - okruglice[i]!.stize) * b.brzina));
        for (const ljuta of padalice.filter((p) => p.vrsta === 'papricica')) {
          const i = okruglice.findIndex((p) => p.stize > ljuta.stize);
          for (const p of [okruglice[i - 1]!, okruglice[i]!]) expect(Math.abs(p.x - ljuta.x)).toBeGreaterThan(b.polje);
        }
      }
    }
  });

  it('tko samo čeka na sredini, ne prođe', () => {
    for (let sjeme = 1; sjeme <= 20; sjeme++) {
      const igra = new Lonac(lonac, sijac(sjeme));
      while (!igra.gotovo) igra.osvjezi(KADAR, 0);
      expect(ocjena(igra, lonac)).toBe('lose');
    }
  });

  it('papričica digne paru, a ona se nakon nekog vremena raziđe', () => {
    const igra = new Lonac({ ...lonac, papricica: 10 }, sijac(3));
    const ljuta = igra.padalice.find((p) => p.vrsta === 'papricica')!;
    while (igra.vrijeme < ljuta.stize - KADAR) igra.osvjezi(KADAR, Math.abs(ljuta.x - igra.x) < 4 ? 0 : Math.sign(ljuta.x - igra.x));
    igra.x = ljuta.x;
    igra.osvjezi(KADAR * 2, 0);
    expect(igra.ljutih).toBe(1);
    expect(igra.para).toBeGreaterThan(1);
    igra.osvjezi(lonac.zamuti, 0);
    expect(igra.para).toBe(0);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const r = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) console.log('lonac', JSON.stringify(r), [ROBOT, SPRETAN, SPOR].map((k) => Array.from({ length: 12 }, (_, i) => odigraj(k, lonac, i + 1)).map((g) => `${g.ulovljeno}/${g.ljutih}`).join(' ')).join(' | '), new Lonac(lonac, sijac(1)).trajanje.toFixed(0));
    expect(r.robot.odlicno).toBeGreaterThan(0.9);
    expect(r.spretan.odlicno).toBeGreaterThan(0.25);
    expect(r.spretan.odlicno).toBeLessThan(0.95);
    expect(r.spor.odlicno).toBeLessThan(0.35);
    expect(r.sporLakse.lose).toBeLessThan(0.15);
  });
});

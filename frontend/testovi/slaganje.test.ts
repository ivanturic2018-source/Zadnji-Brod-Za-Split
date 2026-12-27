/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { ocjenaPoVremenu, type Ocjena } from '../src/sustavi/pravila';
import { DIJELOVI, DOSEG, POD, Slaganje, VISINA_KOLICA, VISINE, type BrojkeSlaganja, type Komad } from '../src/sustavi/slaganje';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { slaganje } = miniigre;
const lakse = { ...slaganje, ...slaganje.lakse };

interface Slagar {
  /** Koliko sekundi treba da prepozna komad i koliko često pogriješi u boji ili obliku. */
  gleda: number;
  zabuna: number;
  /** Koliko piksela promaši sredinu i na koliko se odmiče od krivoga komada. */
  rasap: number;
  bjezi: number;
}
const ROBOT: Slagar = { gleda: 0.05, zabuna: 0, rasap: 0, bjezi: 1 };
const SPRETAN: Slagar = { gleda: 0.45, zabuna: 0.05, rasap: 7, bjezi: 0.85 };
const SPOR: Slagar = { gleda: 0.85, zabuna: 0.16, rasap: 13, bjezi: 0.5 };

function odigraj({ gleda, zabuna, rasap, bjezi }: Slagar, b: BrojkeSlaganja, sjeme: number): Slaganje {
  const slucaj = sijac(sjeme);
  const igra = new Slaganje(b, sijac(sjeme + 5000));
  /** Kad je komad prvi put viđen i što igrač o njemu misli. */
  const mislim = new Map<Komad, { kad: number; pravi: boolean; odmak: number; pazi: boolean }>();
  while (!igra.gotovo) {
    const { treba, vrh } = igra;
    for (const k of igra.komadi) {
      if (mislim.has(k)) continue;
      const jest = !!treba && k.sto === treba.sto && k.oblik === treba.oblik && k.boja === treba.boja;
      const slican = !!treba && k.sto === treba.sto;
      const grijesi = slucaj() < (slican ? zabuna : zabuna / 8);
      mislim.set(k, { kad: igra.vrijeme, pravi: jest !== grijesi, odmak: (slucaj() * 2 - 1) * rasap, pazi: slucaj() < bjezi });
    }
    const vidi = igra.komadi.filter((k) => k.y < vrh && igra.vrijeme - mislim.get(k)!.kad > gleda);
    const cilj = vidi.find((k) => mislim.get(k)!.pravi);
    // Krivi komad koji će uskoro pasti baš na kolica.
    const opasan = vidi.find((k) => !mislim.get(k)!.pravi && mislim.get(k)!.pazi && vrh - k.y < 34 && Math.abs(k.x - igra.x) < b.hvata + 4);
    let smjer = 0;
    if (opasan && (!cilj || vrh - opasan.y < vrh - cilj.y)) {
      smjer = Math.sign(igra.x - opasan.x) || 1;
      if (Math.abs(igra.x + smjer * 20) > DOSEG) smjer = -smjer;
    } else if (cilj) {
      const razlika = cilj.x + mislim.get(cilj)!.odmak - igra.x;
      smjer = Math.abs(razlika) < 2 ? 0 : Math.sign(razlika);
    } else smjer = Math.abs(igra.x) < 4 ? 0 : -Math.sign(igra.x) * 0.5;
    igra.osvjezi(KADAR, smjer);
  }
  return igra;
}
const ocjena = (igra: Slaganje, b: typeof slaganje): Ocjena => (igra.stigao ? ocjenaPoVremenu(igra.vrijeme, { ...b.vrijeme, prolaz: b.trajanje }) : 'lose');
const udio = (tko: Slagar, b: typeof slaganje = slaganje) => udioOcjena(150, (sjeme) => ocjena(odigraj(tko, b, sjeme), b));
/** Kolica stoje točno ispod komada koji treba, a od ostalih bježe. */
const doPrvog = (igra: Slaganje, uvjet: (k: Komad) => boolean) => {
  for (let i = 0; i < 60 * 60; i++) {
    const k = igra.komadi.find(uvjet);
    igra.x = k ? k.x : -DOSEG * 3;
    const dogadaj = igra.osvjezi(KADAR, 0);
    if (dogadaj && dogadaj.vrsta !== 'razbio') return dogadaj;
  }
  throw new Error('Ništa nije palo na kolica.');
};
const jest = (igra: Slaganje) => (k: Komad) => k.sto === igra.treba?.sto && k.oblik === igra.treba.oblik && k.boja === igra.treba.boja;

describe('slaganje ratnika', () => {
  it('slaže se odozdo, a svaki sljedeći dio sjeda više', () => {
    const igra = new Slaganje(slaganje, sijac(3));
    const visine: number[] = [];
    DIJELOVI.forEach((_, i) => {
      expect(igra.treba?.sto).toBe(i);
      visine.push(igra.vrh);
      expect(doPrvog(igra, jest(igra)).vrsta).toBe(i < 2 ? 'sjeo' : 'gotov');
    });
    expect(visine).toEqual([POD - VISINA_KOLICA, POD - VISINA_KOLICA - VISINE[0], POD - VISINA_KOLICA - VISINE[0] - VISINE[1]]);
    expect(igra.slozeno).toBe(1);
  });

  it('krivi komad se razbije, kolica stanu, a složeno ostane', () => {
    const igra = new Slaganje(slaganje, sijac(5));
    doPrvog(igra, jest(igra));
    const krivi = (k: Komad) => !jest(igra)(k);
    expect(doPrvog(igra, krivi).vrsta).toBe('krivi');
    expect(igra.naKolicima.length).toBe(1);
    expect(igra.gresaka).toBe(1);
    const { x } = igra;
    igra.osvjezi(KADAR, x > 0 ? -1 : 1);
    expect(igra.x).toBe(x);
  });

  it('pravi komad dolazi dovoljno često i do svakoga se stigne', () => {
    for (const b of [slaganje, lakse]) {
      for (let sjeme = 1; sjeme <= 30; sjeme++) {
        const igra = new Slaganje(b, sijac(sjeme));
        igra.x = DOSEG * 5;
        let bez = 0;
        const videni = new Set<Komad>();
        for (let i = 0; i < 60 * 30; i++) {
          igra.x = DOSEG * 5;
          igra.osvjezi(KADAR, 0);
          for (const k of igra.komadi.filter((k) => !videni.has(k))) {
            videni.add(k);
            bez = jest(igra)(k) ? 0 : bez + 1;
            // Dok pravi pada, drugi takav ne dolazi, pa ih ukupno može biti nešto više.
            expect(bez).toBeLessThanOrEqual(b.najviseKrivih + 4);
            expect(Math.abs(k.x)).toBeLessThanOrEqual(DOSEG);
          }
        }
        expect(videni.size).toBeGreaterThan(15);
      }
      // S jednog kraja poda na drugi stigne se prije nego što komad padne do najvišeg mjesta.
      const najbrzi = Math.max(...b.ratnici.map((r) => r.pada));
      expect((DOSEG * 2 - b.hvata) / b.kolica).toBeLessThan(b.najava + (POD - VISINA_KOLICA) / najbrzi);
    }
  });

  it('tko samo stoji, ne prođe', () => {
    for (let sjeme = 1; sjeme <= 20; sjeme++) {
      const igra = new Slaganje(slaganje, sijac(sjeme));
      while (!igra.gotovo) igra.osvjezi(KADAR, 0);
      expect(igra.stigao).toBe(false);
    }
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      const n = (tko: Slagar, b = slaganje) => Array.from({ length: 14 }, (_, i) => odigraj(tko, b, i + 1)).map((g) => `${g.vrijeme.toFixed(0)}/${g.gresaka}/${g.slozeno}`).join(' ');
      console.log('slaganje', JSON.stringify(rezultati), '\n', n(ROBOT), '|', n(SPRETAN), '|', n(SPOR), '|', n(SPOR, lakse));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
  });
});

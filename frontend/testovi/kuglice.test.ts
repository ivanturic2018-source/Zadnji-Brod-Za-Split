/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { Kuglice, type BrojkeKuglica } from '../src/sustavi/kuglice';
import { ocjenaPoBroju } from '../src/sustavi/pravila';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { kuglice } = miniigre;
/** Prstom se kuglica dodirne izravno, pa je tijesta više. */
const prstima = { ...kuglice, ...kuglice.prstima };
const lakse = { ...kuglice, ...kuglice.lakse };

interface Kuhar {
  /** Koliko treba da odluči i koliko traje jedan pomak štapića, u sekundama. */
  misli: number;
  pomak: number;
  /** Koliko često okrene prerano, jer mu se učini zlatno. */
  zuri: number;
}
const ROBOT: Kuhar = { misli: 0.15, pomak: 0.07, zuri: 0 };
const SPRETAN: Kuhar = { misli: 0.32, pomak: 0.13, zuri: 0.04 };
const SPOR: Kuhar = { misli: 0.65, pomak: 0.2, zuri: 0.12 };
const PRSTOM: Kuhar = { misli: 0.45, pomak: 0.03, zuri: 0.05 };

function odigraj({ misli, pomak, zuri }: Kuhar, b: BrojkeKuglica, sjeme: number): Kuglice {
  const slucaj = sijac(sjeme);
  const igra = new Kuglice(b, slucaj);
  const gdje = (i: number) => [i % b.stupaca, Math.floor(i / b.stupaca)] as const;
  const put = (a: number, c: number) => Math.abs(gdje(a)[0] - gdje(c)[0]) + Math.abs(gdje(a)[1] - gdje(c)[1]);
  let ruka = 7;
  let cilj = -1;
  let kada = 0;
  while (!igra.gotovo) {
    if (cilj < 0) {
      // Najhitnija je ona kojoj je do ugljena ostalo najmanje, a koja je već zlatna ili samo što nije.
      const izbor = igra.rupe
        .map((r, i) => ({ i, k: igra.koliko(r), zauzeta: igra.stanje(r) !== undefined }))
        .filter(({ k, zauzeta }) => zauzeta && k > (slucaj() < zuri * KADAR * 4 ? 0.75 : 0.97))
        .sort((x, y) => Number(x.k > igra.zagori) - Number(y.k > igra.zagori) || y.k - x.k);
      if (izbor[0]) {
        cilj = izbor[0].i;
        kada = igra.vrijeme + misli + put(ruka, cilj) * pomak;
      } else {
        // Dok ništa nije zlatno, ruka već krene prema onoj koja će to prva postati.
        const iduca = igra.rupe.map((r, i) => ({ i, k: igra.stanje(r) ? igra.koliko(r) : 0 })).sort((x, y) => y.k - x.k)[0]!;
        if (iduca.k > 0.4 && put(ruka, iduca.i) && slucaj() < KADAR / (misli + pomak)) ruka = iduca.i;
      }
    } else if (igra.vrijeme >= kada) {
      igra.okreni(cilj);
      ruka = cilj;
      cilj = -1;
    }
    igra.osvjezi(KADAR);
  }
  return igra;
}
const udio = (tko: Kuhar, b: BrojkeKuglica & { kuglica: typeof kuglice.kuglica } = kuglice) => udioOcjena(120, (sjeme) => ocjenaPoBroju(odigraj(tko, b, sjeme).gotovih, b.kuglica));

describe('kuglice', () => {
  it('prerano je kaša, u zlatnom se prvo okrene pa skine, a prekasno je ugljen', () => {
    const igra = new Kuglice({ ...kuglice, hirovitost: 0 }, sijac(1));
    const prva = () => igra.rupe.findIndex((r) => igra.stanje(r) !== undefined);
    while (prva() < 0) igra.osvjezi(KADAR);
    const i = prva();
    const doStanja = (s: string) => {
      while (igra.stanje(igra.rupe[i]!) !== s) igra.osvjezi(KADAR);
    };
    doStanja('zlatno');
    expect(igra.okreni(i)).toBe('okrenuta');
    expect(igra.stanje(igra.rupe[i]!)).toBe('sirovo');
    doStanja('zlatno');
    expect(igra.okreni(i)).toBe('gotova');
    expect(igra.okreni(i)).toBeUndefined();
    expect([igra.gotovih, igra.upropasteno]).toEqual([1, 0]);
    while (!igra.rupe.some((r) => igra.stanje(r) === 'sirovo')) igra.osvjezi(KADAR);
    const j = igra.rupe.findIndex((r) => igra.stanje(r) === 'sirovo');
    expect(igra.okreni(j)).toBe('kasa');
    expect(igra.upropasteno).toBe(1);
  });

  it('nikad nije više tijesta nego što piše, a uvijek ga ima', () => {
    const igra = new Kuglice(kuglice, sijac(4));
    while (!igra.gotovo) {
      igra.osvjezi(KADAR);
      const punih = igra.rupe.filter((r) => r.prazna !== Infinity).length;
      expect(punih).toBeLessThanOrEqual(kuglice.puno.do);
      expect(punih).toBeGreaterThanOrEqual(kuglice.puno.od);
      igra.rupe.forEach((r, i) => igra.stanje(r) === 'zagorjelo' && igra.okreni(i));
    }
    expect(igra.gotovih).toBe(0);
  });

  it('težina: odlično je moguće, ali nije zajamčeno, a prstom nije teže', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), prstom: udio(PRSTOM, prstima), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      const n = (tko: Kuhar, b: BrojkeKuglica = kuglice) => Array.from({ length: 11 }, (_, i) => odigraj(tko, b, i + 1)).map((g) => `${g.gotovih}/${g.upropasteno}`).join(' ');
      console.log('kuglice', JSON.stringify(rezultati), '\n', n(ROBOT), '|', n(SPRETAN), '|', n(PRSTOM, prstima), '|', n(SPOR), '|', n(SPOR, lakse));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.prstom.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.prstom.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
  });
});

/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import zadaci from '../src/podaci/melodije-zadataka.json';
import { Caj, POKRETI, type BrojkeCaja } from '../src/sustavi/caj';
import { ocjenaPoPostotku } from '../src/sustavi/pravila';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { caj } = miniigre;
const lakse = { ...caj, ...caj.lakse };

interface Gost {
  /** Koliko najviše pogriješi u ritmu, u sekundama. */
  rasap: number;
  /** Koliko često ponovi krivi pokret, a koliko često nijedan. */
  zbuni: number;
  propusti: number;
}
const ROBOT: Gost = { rasap: 0.05, zbuni: 0, propusti: 0 };
const SPRETAN: Gost = { rasap: 0.17, zbuni: 0.05, propusti: 0.04 };
const SPOR: Gost = { rasap: 0.29, zbuni: 0.12, propusti: 0.1 };

function odigraj({ rasap, zbuni, propusti }: Gost, brojke: BrojkeCaja, sjeme: number): number {
  const slucaj = sijac(sjeme);
  const igra = new Caj(brojke, slucaj);
  const plan = igra.znakovi
    .map((z) => ({ kada: z.kada + (slucaj() + slucaj() - 1) * rasap, pokret: slucaj() < zbuni ? POKRETI[Math.floor(slucaj() * 5)]! : z.pokret, propusti: slucaj() < propusti }))
    .filter((p) => !p.propusti)
    .sort((a, b) => a.kada - b.kada);
  while (!igra.gotovo) {
    igra.osvjezi(KADAR);
    while (plan[0] && plan[0].kada <= igra.vrijeme) igra.pritisni(plan.shift()!.pokret);
  }
  return igra.posto;
}
const udio = (tko: Gost, brojke: BrojkeCaja & { posto: typeof caj.posto } = caj) => udioOcjena(200, (sjeme) => ocjenaPoPostotku(odigraj(tko, brojke, sjeme), brojke.posto));

describe('čaj', () => {
  it('pokreti padaju točno na dobe ili pola dobe melodije koja svira', () => {
    expect(caj.tempo).toBe(zadaci.caj.tempo);
    const pola = 30 / caj.tempo;
    const { znakovi } = new Caj(caj, sijac(1));
    expect(znakovi.length).toBeGreaterThan(40);
    for (const { kada } of znakovi) {
      expect(Math.abs(kada / pola - Math.round(kada / pola))).toBeLessThan(1e-6);
      expect(kada).toBeGreaterThanOrEqual(caj.putuje);
      expect(kada).toBeLessThan(caj.trajanje);
    }
  });

  it('mobitel zazvoni u svakoj ceremoniji, a u lakšoj su uz njega samo dva pokreta', () => {
    for (let sjeme = 1; sjeme <= 30; sjeme++) {
      expect(new Caj(caj, sijac(sjeme)).znakovi.some((z) => z.pokret === 'radnja')).toBe(true);
      expect(new Set(new Caj(lakse, sijac(sjeme)).znakovi.map((z) => z.pokret)).size).toBeLessThanOrEqual(3);
    }
  });

  it('jedan znak vrijedi jednom, krivi pokret je promašaj, a pritisak u prazno ništa', () => {
    const igra = new Caj(caj, sijac(3));
    expect(igra.pritisni('lijevo')).toBeUndefined();
    const [prvi, drugi] = igra.znakovi;
    while (igra.vrijeme < prvi!.kada) igra.osvjezi(KADAR);
    expect(igra.pritisni(prvi!.pokret)?.tocno).toBe(true);
    while (igra.vrijeme < drugi!.kada) igra.osvjezi(KADAR);
    expect(igra.pritisni(POKRETI.find((p) => p !== drugi!.pokret)!)?.tocno).toBe(false);
    expect([igra.pogodaka, igra.niz]).toEqual([1, 0]);
  });

  it('usklađivanje s glazbom nikad ne preskoči više od pola dobe', () => {
    const igra = new Caj(caj, sijac(4));
    igra.vrijeme = 10;
    for (let i = 0; i < 900; i++) igra.uskladi(73.1, KADAR);
    expect(Math.abs(igra.vrijeme - 10)).toBeLessThanOrEqual(30 / caj.tempo + 0.01);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) console.log('čaj', JSON.stringify(rezultati), new Caj(caj, sijac(1)).znakovi.length);
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
  });
});

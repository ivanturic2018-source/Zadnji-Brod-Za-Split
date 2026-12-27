/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { ocjenaPoVremenu, type Ocjena } from '../src/sustavi/pravila';
import { naStazi, Uspon, VRSTE, visinaUspona, type BrojkeUspona, type Strana } from '../src/sustavi/uspon';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { uspon } = miniigre;
const lakse = { ...uspon, ...uspon.lakse };

interface Planinar {
  /** Koliko najviše promaši vrh udaha, u sekundama, i koliko često uopće ne udahne. */
  rasap: number;
  preskoci: number;
  /** Koliko često bira napamet, a inače gleda koliko mu je daha ostalo. */
  napamet: number;
}
const ROBOT: Planinar = { rasap: 0.05, preskoci: 0, napamet: 0 };
const SPRETAN: Planinar = { rasap: 0.17, preskoci: 0.06, napamet: 0.1 };
const SPOR: Planinar = { rasap: 0.3, preskoci: 0.2, napamet: 0.4 };

/** Koliko bi trajala dionica s ovoliko daha, uz odmor ako ponestane; računa i na zrak koji će putem uhvatiti. */
function cijena(b: BrojkeUspona, vrsta: (typeof VRSTE)[number], dah: number): number {
  const { traje, trosi } = b.staze[vrsta];
  const ostane = dah - traje * (trosi - (0.75 * b.udah) / b.ciklus);
  return traje + Math.max(0, 45 - Math.min(100, ostane)) * 0.09;
}

function odigraj({ rasap, preskoci, napamet }: Planinar, b: BrojkeUspona, sjeme: number): Uspon {
  const slucaj = sijac(sjeme);
  const igra = new Uspon(b, slucaj);
  let kada = b.ciklus / 2;
  let biranoZa = -1;
  while (!igra.gotovo) {
    let strana: Strana | undefined;
    if (igra.iduca && biranoZa !== igra.postaja && igra.dio > 0.5) {
      biranoZa = igra.postaja;
      const { lijevo, desno } = igra.iduca;
      const lijevoBolje = slucaj() < napamet ? slucaj() < 0.5 : cijena(b, lijevo, igra.dah) <= cijena(b, desno, igra.dah);
      strana = lijevoBolje ? 'lijevo' : 'desno';
    }
    const udah = igra.vrijeme >= kada;
    if (udah) kada = (Math.floor(kada / b.ciklus) + 1.5) * b.ciklus + (slucaj() + slucaj() - 1) * rasap;
    igra.osvjezi(KADAR, { ...(strana && { strana }), udah: udah && slucaj() >= preskoci });
  }
  return igra;
}

const ocjena = (igra: Uspon): Ocjena => (igra.naVrhu ? ocjenaPoVremenu(igra.vrijeme, uspon.vrijeme) : 'lose');
const udio = (tko: Planinar, b: BrojkeUspona = uspon) => udioOcjena(200, (sjeme) => ocjena(odigraj(tko, b, sjeme)));

describe('uspon', () => {
  it('na svakom raskrižju su dvije različite staze, a prva dionica je bez izbora', () => {
    for (let sjeme = 1; sjeme < 20; sjeme++) {
      const { dionice } = new Uspon(uspon, sijac(sjeme));
      expect(dionice.length).toBe(uspon.postaja);
      dionice.forEach(({ lijevo, desno }, i) => expect(lijevo === desno).toBe(i === 0));
    }
  });

  it('i tko ne radi ništa stigne do vrha prije kraja, ali sporo', () => {
    const vremena = Array.from({ length: 40 }, (_, i) => {
      const igra = new Uspon(uspon, sijac(i + 1));
      while (!igra.gotovo) igra.osvjezi(KADAR);
      return igra;
    });
    for (const igra of vremena) expect(ocjena(igra)).not.toBe('odlicno');
  });

  it('udah vrijedi jednom po ciklusu, a izvan zlatnog kruga je kašalj', () => {
    const igra = new Uspon(uspon, sijac(1));
    while (igra.vrijeme < uspon.ciklus / 2) igra.osvjezi(KADAR);
    igra.dah = 50;
    expect(igra.osvjezi(KADAR, { udah: true })).toBe('udah');
    expect(igra.dah).toBeGreaterThan(60);
    const dah = igra.dah;
    igra.osvjezi(KADAR, { udah: true });
    expect(igra.dah).toBeLessThan(dah);
    while (igra.vrijeme < uspon.ciklus * 1.1) igra.osvjezi(KADAR);
    expect(igra.osvjezi(KADAR, { udah: true })).toBe('kasalj');
  });

  it('bez daha Mate sjedne, pa ustane i nastavi', () => {
    const igra = new Uspon(uspon, sijac(1));
    igra.dah = 0.01;
    expect(igra.osvjezi(KADAR)).toBe('sjeo');
    const { dio } = igra;
    for (let t = 0; t < uspon.sjedi - 0.1; t += KADAR) igra.osvjezi(KADAR);
    expect(igra.dio).toBe(dio);
    for (let t = 0; t < 0.3; t += KADAR) igra.osvjezi(KADAR);
    expect(igra.dio).toBeGreaterThan(dio);
  });

  it('staze se spajaju na raskrižjima i ostaju na ekranu', () => {
    for (const vrsta of VRSTE) {
      for (const strana of ['lijevo', 'desno'] as const) {
        for (let dio = 0; dio <= 1; dio += 0.05) {
          const { x, y } = naStazi(3, uspon.postaja, strana, vrsta, dio);
          expect(Math.min(x, 320 - x)).toBeGreaterThan(60);
          expect(y).toBeGreaterThan(0);
          expect(y).toBeLessThan(visinaUspona(uspon.postaja));
        }
        expect(naStazi(3, 10, strana, vrsta, 1).x).toBeCloseTo(naStazi(4, 10, strana, vrsta, 0).x);
        expect(naStazi(3, 10, strana, vrsta, 1).y).toBeCloseTo(naStazi(4, 10, strana, vrsta, 0).y);
      }
    }
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse), nista: udio({ rasap: 0, preskoci: 1, napamet: 1 }) };
    if (import.meta.env.VITE_TEZINA) {
      const v = (tko: Planinar, b: BrojkeUspona = uspon) => Array.from({ length: 11 }, (_, i) => Math.round(odigraj(tko, b, i + 1).vrijeme)).sort((a, b2) => a - b2).join(' ');
      console.log('uspon', JSON.stringify(rezultati), '\n', v(ROBOT), '|', v(SPRETAN), '|', v(SPOR), '|', v(SPOR, lakse));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
  });
});

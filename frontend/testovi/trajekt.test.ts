/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { ocjenaPoUdarcima, type Ocjena } from '../src/sustavi/pravila';
import { DUBINA_REDA, GAT, POLA, Pristajanje, type BrojkePristajanja } from '../src/sustavi/pristajanje';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { trajekt } = miniigre;
const lakse = { ...trajekt, ...trajekt.lakse };

interface Kapetan {
  /** Koliko često odlučuje, koliko kasni i koliko griješi u procjeni sredine mjesta. */
  odlucuje: number;
  kasni: number;
  rasap: number;
  /** Koliko brzo se usudi prilaziti. */
  hrabrost: number;
}
const ROBOT: Kapetan = { odlucuje: 0.03, kasni: 0, rasap: 0, hrabrost: 1 };
const SPRETAN: Kapetan = { odlucuje: 0.18, kasni: 0.23, rasap: 8, hrabrost: 0.95 };
const SPOR: Kapetan = { odlucuje: 0.22, kasni: 0.29, rasap: 10, hrabrost: 0.8 };
const CEKALISTE = 156;

function odigraj({ odlucuje, kasni, rasap, hrabrost }: Kapetan, b: BrojkePristajanja, sjeme: number): Pristajanje {
  const slucaj = sijac(sjeme);
  const igra = new Pristajanje(b, slucaj);
  const proslost: { x: number; y: number; vx: number; vy: number }[] = [];
  let [doOdluke, sx, sy, redni, greska, ulazi] = [0, 0, 0, -1, 0, false];
  while (!igra.gotovo) {
    if (igra.odlazi) proslost.length = 0;
    if (igra.redni !== redni) [redni, greska, ulazi] = [igra.redni, (slucaj() * 2 - 1) * rasap, false];
    proslost.push({ x: igra.x, y: igra.y, vx: igra.vx, vy: igra.vy });
    doOdluke -= KADAR;
    if (doOdluke <= 0) {
      doOdluke = odlucuje;
      const vidi = proslost[Math.max(0, proslost.length - 1 - Math.round(kasni / KADAR))]!;
      const sredina = igra.mjestoX + (igra.y > GAT + DUBINA_REDA + POLA.y + 4 ? greska : greska * 0.3);
      const poravnat = Math.abs(vidi.x - sredina) < 7 && Math.abs(vidi.vx) < 16 + kasni * 20;
      // Kreće tek kad mu nijedna džunka neće doći na put dok prolazi.
      const cisto = igra.dzunke.every(({ x, vx }) => [0, 0.5, 1, 1.5, 2, 2.5].every((t) => Math.abs(x + vx * t - igra.x) > 34));
      if (!ulazi && poravnat && cisto && vidi.y > 140) ulazi = true;
      const doGata = vidi.y - POLA.y - GAT;
      const zeljenaY = !ulazi ? Math.max(-40, Math.min(40, (CEKALISTE - vidi.y) * 2)) : poravnat || doGata > DUBINA_REDA + 12 ? -hrabrost * (doGata > 40 ? 56 : 24) : 0;
      const zeljenaX = Math.max(-52, Math.min(52, (sredina - vidi.x) * 1.7));
      const naredi = (sto: number, sada: number, prag: number) => (Math.abs(sto - sada) < prag ? 0 : Math.sign(sto - sada));
      // Tko sporije reagira, zato i rjeđe pritišće: male razlike pusti da se same smire.
      sx = naredi(zeljenaX, vidi.vx, 5 + kasni * 45);
      sy = naredi(zeljenaY, vidi.vy, 6 + kasni * 30);
    }
    igra.osvjezi(KADAR, sx, sy);
  }
  return igra;
}
const ocjena = (igra: Pristajanje, b: BrojkePristajanja): Ocjena => (igra.stigao ? ocjenaPoUdarcima(igra.udaraca, b.udaraca) : 'lose');
const udio = (tko: Kapetan, b: BrojkePristajanja = trajekt) => udioOcjena(150, (sjeme) => ocjena(odigraj(tko, b, sjeme), b));

describe('trajekt', () => {
  it('svako je mjesto šire od trajekta, a svako iduće je uže i drugdje', () => {
    for (const b of [trajekt, lakse]) {
      expect(b.pristani.length).toBe(3);
      b.pristani.forEach(({ mjesto }, i) => {
        expect(mjesto).toBeGreaterThan(POLA.x * 2 + 14);
        if (i) expect(mjesto).toBeLessThan(b.pristani[i - 1]!.mjesto);
      });
    }
  });

  it('polako se pristane, a brzo se odbije od gata', () => {
    for (const [vy, dogadaj] of [[-trajekt.mekano + 4, 'pristao'], [-90, 'tvrdo']] as const) {
      const igra = new Pristajanje(trajekt, sijac(2));
      igra.dzunke = [];
      Object.assign(igra, { x: igra.mjestoX, y: GAT + POLA.y + 4, vy });
      let javi: unknown;
      for (let i = 0; i < 30 && !javi; i++) javi = igra.osvjezi(KADAR, 0, 0);
      expect(javi).toBe(dogadaj);
      expect(igra.udaraca).toBe(dogadaj === 'tvrdo' ? 1 : 0);
    }
  });

  it('svaki pristan treba stvarno doseći: nakon prvog trajekt se vrati na otvoreno', () => {
    const igra = new Pristajanje(trajekt, sijac(6));
    const prvo = igra.mjestoX;
    igra.dzunke = [];
    Object.assign(igra, { x: prvo, y: GAT + POLA.y + 4, vy: -10 });
    let javi: unknown;
    for (let i = 0; i < 30 && !javi; i++) javi = igra.osvjezi(KADAR, 0, 0);
    expect(javi).toBe('pristao');
    javi = undefined;
    while (!javi) javi = igra.osvjezi(KADAR, 0, 0);
    expect(javi).toBe('krece');
    expect(igra.redni).toBe(1);
    expect(igra.udaraca).toBe(0);
    expect(igra.y - POLA.y).toBeGreaterThan(GAT + DUBINA_REDA + 40);
    expect(Math.abs(igra.mjestoX - prvo)).toBeGreaterThanOrEqual(55);
    // Tko dalje samo stoji, ne pristane nigdje.
    igra.dzunke = [];
    while (!igra.gotovo) igra.osvjezi(KADAR, 0, 0);
    expect(igra.redni).toBe(1);
  });

  it('kroz privezane brodove se ne može proći', () => {
    for (let sjeme = 1; sjeme <= 10; sjeme++) {
      const igra = new Pristajanje(trajekt, sijac(sjeme));
      igra.dzunke = [];
      igra.x = igra.mjestoX + (igra.mjestoX > 160 ? -80 : 80);
      for (let i = 0; i < 60 * 12; i++) {
        igra.osvjezi(KADAR, 0, -1);
        const uMjestu = Math.abs(igra.x - igra.mjestoX) <= trajekt.pristani[0]!.mjesto / 2;
        if (!uMjestu) expect(igra.y - POLA.y).toBeGreaterThan(GAT + DUBINA_REDA - 3);
      }
      expect(igra.udaraca).toBeGreaterThan(3);
    }
  });

  it('pažljiv kapetan pristane triput gotovo bez udarca, u obje težine', () => {
    for (const b of [trajekt, lakse]) {
      const partije = Array.from({ length: 40 }, (_, i) => odigraj(ROBOT, b, i + 1));
      expect(partije.filter((g) => g.stigao).length).toBe(40);
      expect(partije.reduce((zbroj, g) => zbroj + g.udaraca, 0) / 40).toBeLessThan(0.7);
    }
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      const n = (tko: Kapetan, b: BrojkePristajanja = trajekt) => Array.from({ length: 14 }, (_, i) => odigraj(tko, b, i + 1)).map((g) => `${g.vrijeme.toFixed(0)}/${g.udaraca}`).join(' ');
      console.log('trajekt', JSON.stringify(rezultati), '\n', n(ROBOT), '|', n(SPRETAN), '|', n(SPOR), '|', n(SPOR, lakse));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
  });
});

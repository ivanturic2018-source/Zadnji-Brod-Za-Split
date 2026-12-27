import { describe, expect, it, vi } from 'vitest';
import { sirinaTeksta } from '../src/grafika/font';
import { naKarti } from '../src/grafika/karta';
import karta from '../src/podaci/karta.json';
import { preklop, rasporediNatpise } from '../src/sucelje/natpisiKarte';

vi.mock('phaser', () => ({ default: {} }));

const gradovi = karta.ruta.map((m) => ({ ...naKarti(m.lon, m.lat), naziv: m.naziv, natpis: m.natpis, tekst: sirinaTeksta(m.naziv) }));
const PLOCA = { x: 12, y: 14, sirina: 128, visina: 67 };

describe('imena na karti', () => {
  it.each(karta.ruta.slice(0, -1).map((m, i) => [m.naziv, karta.ruta[i + 1]!.naziv, i] as const))('%s - %s: ništa se ne preklapa', (_od, _do, i) => {
    const koji = [...new Set([i, i + 1, gradovi.length - 1])];
    const okviri = rasporediNatpise(koji.map((k) => ({ ...gradovi[k]!, kulen: k === i || k === i + 1 })), gradovi.filter((_, k) => !koji.includes(k)), PLOCA);
    okviri.forEach((o, k) => {
      expect(o.x).toBeGreaterThanOrEqual(0);
      expect(o.x + o.sirina).toBeLessThanOrEqual(320);
      expect(o.y).toBeGreaterThanOrEqual(14);
      expect(o.y + o.visina).toBeLessThanOrEqual(180);
      expect(preklop(o, PLOCA)).toBe(0);
      for (const drugi of okviri.slice(k + 1)) expect(preklop(o, drugi)).toBe(0);
      for (const g of koji) expect(preklop(o, { x: gradovi[g]!.x - 1, y: gradovi[g]!.y - 1, sirina: 4, visina: 4 })).toBe(0);
    });
  });
});

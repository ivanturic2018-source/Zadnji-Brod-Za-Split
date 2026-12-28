import { describe, expect, it } from 'vitest';
import karta from '../src/podaci/karta.json';
import { izracunajBodove, NAJVISE_BODOVA } from '../src/sustavi/bodovi';
import type { Ocjena } from '../src/sustavi/pravila';

const mjesta = karta.ruta.map((m) => m.mjesto);

function ishod({ minute = 3660, kulen = 0, suvenira = 0, poziva = 0, odlicnih = 0 }) {
  const miniIgre: Record<string, Ocjena> = Object.fromEntries(
    mjesta.map((mjesto, i) => [mjesto, i < odlicnih ? 'odlicno' : i % 2 ? 'prolaz' : 'lose']),
  );
  return { minute, kulen, suveniri: mjesta.slice(0, suvenira), mamaPozivi: mjesta.slice(0, poziva), miniIgre };
}

describe('bodovi', () => {
  it('najviše ih je 3450', () => {
    const bodovi = izracunajBodove(ishod({ minute: 2790, kulen: 100, suvenira: 15, poziva: 14, odlicnih: 15 }));
    expect(bodovi).toEqual({ kulen: 1000, vrijeme: 600, suveniri: 750, mamaPozivi: 350, miniIgre: 750, ukupno: 3450 });
    expect(NAJVISE_BODOVA).toBe(3450);
  });

  it('primjer iz dokumenta: 3450 minuta, 78 %, 7 suvenira, 5 javljanja, 4 odlične igre', () => {
    const bodovi = izracunajBodove(ishod({ minute: 3450, kulen: 78, suvenira: 7, poziva: 5, odlicnih: 4 }));
    expect(bodovi.ukupno).toBe(780 + 420 + 350 + 125 + 200);
  });

  it.each([
    [2710, 600],
    [3360, 600],
    [3361, 598],
    [3659, 2],
    [3660, 0],
    [3661, 0],
    [9999, 0],
  ])('dolazak nakon %i minuta vrijedi %i bodova', (minute, vrijeme) => {
    expect(izracunajBodove(ishod({ minute })).vrijeme).toBe(vrijeme);
  });

  it('"Prolaz" i "Loše" ne donose bodove', () => {
    expect(izracunajBodove(ishod({}))).toMatchObject({ miniIgre: 0, ukupno: 0 });
  });
});

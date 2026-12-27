import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import tekstovi from '../../frontend/src/podaci/ljestvica.json' with { type: 'json' };
import { imaBazuNaInternetu, oblikuj, sRacunala } from '../../feedback/preuzmi.mts';
import { otvoriBazu } from '../src/baza/baza.ts';
import pravila from '../src/pravila.json' with { type: 'json' };
import { provjeriKomentar } from '../src/provjere/komentar.ts';

const provjeri = (komentar: unknown) => provjeriKomentar({ nadimak: 'Mate', komentar });

describe('komentar', () => {
  it('smije imati interpunkciju, kvačice i sličice, a duljina se broji po znakovima', () => {
    for (const komentar of ['Odlično! Čak i "Blokovi" <3', 'Jozo 🐓', '🐓'.repeat(200)]) {
      expect(provjeri(komentar)).toEqual({ unos: { nadimak: 'Mate', komentar } });
    }
  });

  it('postaje jedan redak bez nevidljivih znakova', () => {
    expect(provjeri('  Dobra\r\nigra\u0000 \u202Eza\u200B  sve ')).toEqual({ unos: { nadimak: 'Mate', komentar: 'Dobra igra za sve' } });
  });

  it.each([['prazan', '  '], ['jedan znak', 'a'], ['predug', 'a'.repeat(201)], ['nevidljiv', '\u200B\u200B\u200B'], ['broj', 5], ['nema ga', undefined]])(
    'odbija: %s',
    (_opis, komentar) => expect(provjeri(komentar)).toEqual({ greska: expect.stringMatching(/komentar/i) }),
  );

  it('traži ispravan nadimak i objekt', () => {
    expect(provjeriKomentar({ komentar: 'Dobro' })).toEqual({ greska: 'Nedostaje nadimak.' });
    for (const tijelo of [null, [], 'Dobro']) expect(provjeriKomentar(tijelo)).toHaveProperty('greska');
  });

  it('igra ima iste granice', () => {
    expect(tekstovi.komentar).toMatchObject(pravila.komentar);
    expect(tekstovi.nadimak).toEqual(pravila.nadimak);
  });
});

describe('datoteka u mapi feedback', () => {
  it('ima ime, vrijeme i tekst svakog komentara', () => {
    const tekst = oblikuj([{ nadimak: 'Đuro', komentar: 'Najbolji kulen.', vrijeme_unosa: '2026-12-25T21:30:00Z' }]);
    expect(tekst).toMatch(/^Komentari igrača: 1\n\nĐuro, .*22:30\nNajbolji kulen\.\n$/);
    expect(oblikuj([])).toContain('Još nema komentara.');
  });

  it('dok baze na internetu nema, čita onu na računalu, najnovije prvo', () => {
    const mapa = mkdtempSync(join(tmpdir(), 'ljestvica-'));
    try {
      const putanja = join(mapa, 'proba.db');
      expect(sRacunala(putanja)).toEqual([]);
      const baza = otvoriBazu(putanja);
      baza.komentiraj({ nadimak: 'Mate', komentar: 'Prvi' });
      baza.komentiraj({ nadimak: 'Sir Jozo', komentar: 'Drugi' });
      // Čita se i dok ljestvica radi.
      expect(sRacunala(putanja).map((r) => r.komentar)).toEqual(['Drugi', 'Prvi']);
      baza.zatvori();
    } finally {
      rmSync(mapa, { recursive: true });
    }
  });

  it('po broju baze zna postoji li ona na internetu, a komentar se ne računa', () => {
    expect(imaBazuNaInternetu('{ "binding": "BAZA", "database_id": "abc" }')).toBe(true);
    expect(imaBazuNaInternetu('{ "binding": "BAZA" }')).toBe(false);
    expect(imaBazuNaInternetu('  // ovdje dođe "database_id"')).toBe(false);
  });
});

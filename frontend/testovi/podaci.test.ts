/// <reference types="vite/client" />
import { describe, expect, it, vi } from 'vitest';
import izbornik from '../src/podaci/izbornik.json';
import karta from '../src/podaci/karta.json';
import krajevi from '../src/podaci/melodije.json';
import zadaci from '../src/podaci/melodije-zadataka.json';
import miniigre from '../src/podaci/miniigre.json';
import odjeca from '../src/podaci/odjeca.json';
import pravila from '../src/podaci/pravila.json';
import tajna from '../src/podaci/tajna.json';
import zavrseci from '../src/podaci/zavrseci.json';
import zbirka from '../src/podaci/zbirka.json';
import sucelje from '../src/podaci/sucelje.json';
import { SIRINA_ENERGIJE, STUPCI, TRAKA_IZNOS, TRAKA_X } from '../src/sucelje/stupci';
import { sirinaTeksta, uFontu } from '../src/grafika/font';
import { POLICA } from '../src/grafika/vitrina';
import { REDOSLIJED } from '../src/grafika/ploca';
import { duljinaZapisa, frekvencija, KRAJEVI, sloziMelodiju, ZADACI } from '../src/sustavi/melodija';
import { MJESTA } from '../src/sustavi/mjesto';
import { popuni } from '../src/sustavi/tekst';
import { danISat } from '../src/sustavi/vrijeme';

// Širina slova ne ovisi o Phaseru, a on bez preglednika ne radi.
vi.mock('phaser', () => ({ default: {} }));

const svi = import.meta.glob('../src/podaci/**/*.json', { import: 'default', eager: true }) as Record<string, unknown>;
const tekstovi = (x: unknown): string[] => (typeof x === 'string' ? [x] : typeof x === 'object' && x !== null ? Object.values(x).flatMap(tekstovi) : []);
const preduga = (tekst: string, sirina: number) => tekst.split('\n').filter((redak) => sirinaTeksta(redak) > sirina);

describe('mjesta', () => {
  it('petnaest ih je, redom iz dokumenta', () => {
    expect(karta.ruta.map((m) => m.mjesto)).toEqual([...MJESTA]);
    expect(karta.ruta.map((m) => m.naziv)).toEqual([
      'Tokio', 'Drift arena', 'Planina Fuji', 'Kyoto', 'Nara', 'Osaka', 'Šangaj', 'Peking', 'Kineski zid', "Xi'an", 'Chengdu', 'Chongqing', 'Zhangjiajie', 'Guilin', 'Hong Kong',
    ]);
  });

  it('mama zove svugdje osim u Hong Kongu', () => {
    expect(pravila.bezMaminaPoziva).toEqual(['hong-kong']);
  });
});

describe('znakovi', () => {
  it.each(Object.keys(svi).filter((f) => !f.includes('melodije')).map((f) => [f.split('/podaci/')[1]!, f]))('%s: font ima svako slovo', (_ime, f) => {
    // Bez oznaka poput "{broj}", koje se prije ispisa zamijene, i bez zapisa boja.
    const ispisano = tekstovi(svi[f]).filter((t) => !t.startsWith('#')).flatMap((t) => t.replace(/\{\w+\}/g, '').split('\n'));
    for (const redak of ispisano) expect(uFontu(redak)).toBe(redak);
  });

  it('font ima znakove svih triju valuta', () => {
    for (const { valuta } of karta.ruta) expect(uFontu(valuta)).toBe(valuta);
  });

  it('naslov stane na preklopnu ploču i ima sva slova', () => {
    expect(izbornik.naslov.join(' ')).toBe('ZADNJI BROD ZA SPLIT');
    for (const red of izbornik.naslov) {
      expect(red.length).toBeLessThanOrEqual(11);
      for (const slovo of red) expect(REDOSLIJED).toContain(slovo);
    }
  });
});

describe('tekstovi stanu u okvire', () => {
  it('opis kartice ima najviše dva retka i ne dođe do Mate', () => {
    const { nema, ostecena, igra, ...kamo } = izbornik.nastavi;
    const spremljene = Object.values(kamo).map((k) => popuni(igra, { vrijeme: '30.12. 20:00', novac: 1888, valuta: 'HK$', kulen: 100, kamo: k }));
    for (const opis of [...izbornik.stavke.map((s) => s.opis), izbornik.zakljucano.opis, nema.opis, ostecena.opis, ...spremljene]) {
      expect(preduga(opis, 168)).toEqual([]);
      expect(opis.split('\n').length).toBeLessThanOrEqual(2);
    }
  });

  it('kartica i njezina oznaka stanu u isti redak', () => {
    const ime = Object.fromEntries(izbornik.stavke.map((s) => [s.id, s.natpis]));
    const parovi = [
      ...izbornik.stavke.map((s) => [s.natpis, popuni(s.stanje ?? '', { broj: 19, ukupno: 19 })]),
      ...karta.ruta.map((m) => [ime.nastavi, m.naziv]),
      [ime.tajna, izbornik.zakljucano.stanje],
    ] as [string, string][];
    for (const [natpis, stanje] of parovi) expect(sirinaTeksta(natpis) + sirinaTeksta(stanje), natpis).toBeLessThan(160 - 20 - 5 - 6);
  });

  it('pitanja i pomoć za tajni level', () => {
    const { zamjena, ostecena } = izbornik;
    const ploca = [popuni(zamjena.naslov, { mjesto: 'Drift arena' }), zamjena.tekst, ostecena.naslov, ostecena.tekst];
    for (const tekst of ploca) expect(preduga(tekst, 272)).toEqual([]);
    for (const { gdje, tekst } of tajna.koraci) for (const t of [gdje, tekst]) expect(preduga(t, 148)).toEqual([]);
    for (const savjet of Object.values(tajna.savjet)) expect(preduga(savjet, 164)).toEqual([]);
  });

  it('odjeća i završeci', () => {
    // Uz naziv odjeće desno stoji i može li se obući.
    for (const { naziv, opis } of odjeca.stavke) {
      expect(sirinaTeksta(naziv)).toBeLessThan(180);
      expect(preduga(opis, 264)).toEqual([]);
    }
    for (const { naziv, trag } of zavrseci.zavrseci) {
      // Naslov u jednom retku pa trag u najviše dva; ploča ih ima tri.
      expect(preduga(popuni(odjeca.kljuc, { zavrsetak: naziv, trag: '' }), 264)).toEqual([]);
      expect(sirinaTeksta(trag)).toBeLessThan(2 * 250);
    }
    for (const kljuc of Object.values(odjeca.kljucIgre)) expect(preduga(kljuc, 264)).toEqual([]);
  });
});

describe('traka sa stanjem', () => {
  it('ni najduži rok ni trocifren iznos u bilo kojoj valuti ne uđe u iduću ikonu', () => {
    const { sat, rok, novac, energija, kulen } = TRAKA_X;
    expect(sat + sirinaTeksta('28.12. 20:00')).toBeLessThan(rok);
    for (const tekst of [popuni(sucelje.rok.ostalo, { trajanje: '58 h 55 min' }), popuni(sucelje.rok.kasni, { trajanje: '20 h 55 min' })]) expect(rok + sirinaTeksta(tekst), tekst).toBeLessThan(novac);
    for (const { valuta } of karta.ruta) expect(novac + TRAKA_IZNOS + sirinaTeksta(`188 ${valuta}`), valuta).toBeLessThan(energija);
    expect(energija + SIRINA_ENERGIJE + 15 + sirinaTeksta('100')).toBeLessThan(kulen);
  });
});

describe('cijene u izboru', () => {
  it('nijedna ne uđe u ikonu iduće, ni u jednoj valuti, i zadnja stane na ploču', () => {
    const { minute, energija, novac, kulen } = STUPCI;
    const kraj = (x: number, tekst: string) => x + TRAKA_IZNOS + sirinaTeksta(tekst);
    const iznosi = Object.values(pravila.radnje) as { minute?: number; energija?: number; novac?: number }[];
    for (const r of iznosi) {
      expect(kraj(minute, `+${r.minute ?? 0} min`)).toBeLessThan(energija);
      expect(kraj(energija, `${r.energija ?? 0}`)).toBeLessThan(novac);
      for (const { valuta } of karta.ruta) expect(kraj(novac, `+${Math.abs(r.novac ?? 0)} ${valuta}`), valuta).toBeLessThan(kulen);
    }
    expect(kraj(kulen, '-11 %')).toBeLessThan(294);
  });
});

describe('početak', () => {
  it('izbornik pokazuje isti sat u kojem igra kreće', () => {
    const nova = izbornik.stavke.find((s) => s.id === 'nova')!;
    expect(danISat(0)).toBe(`8.1. ${nova.stanje}`);
    expect(nova.opis).toContain('8. siječnja, 9:00');
  });
});

describe('melodije', () => {
  it.each([...KRAJEVI, ...ZADACI])('%s: note točno popune taktove i sve su u dosegu', (kraj) => {
    const { note, akordi } = duljinaZapisa(kraj);
    expect(note).toBe(akordi);
    expect(akordi).toBe({ ...krajevi, ...zadaci }[kraj].akordi.length * 8);
    const slozena = sloziMelodiju(kraj);
    for (const nota of slozena.note) {
      expect(nota.pocetak).toBeGreaterThanOrEqual(0);
      expect(nota.pocetak).toBeLessThan(slozena.trajanje);
      expect(nota.frekvencija).toBeGreaterThan(50);
      expect(nota.frekvencija).toBeLessThan(1400);
    }
  });

  it('ima ih za Japan, Kinu, oba nova levela i luku i po jedna za svaku mini igru, bez iste melodije dvaput', () => {
    expect(new Set(karta.ruta.map((m) => m.kraj))).toEqual(new Set(['japan', 'kina', 'chongqing', 'zhangjiajie', 'luka']));
    const igre = Object.keys(miniigre).filter((i) => i !== 'zajednicko');
    expect([...ZADACI].sort()).toEqual([...igre, 'trk'].sort());
    const zapisi = Object.values({ ...krajevi, ...zadaci }).map((m) => m.note);
    expect(new Set(zapisi).size).toBe(zapisi.length);
  });

  it('one koje se slušaju minutama ne ponavljaju se prečesto', () => {
    for (const kraj of KRAJEVI) expect(sloziMelodiju(kraj).trajanje, kraj).toBeGreaterThan(30);
  });

  it('A4 je 440 Hz, a oktava više dvostruko', () => {
    expect(frekvencija('A4')).toBeCloseTo(440);
    expect(frekvencija('A5')).toBeCloseTo(880);
    expect(frekvencija('Bb4')).toBeCloseTo(frekvencija('A#4'));
    expect(() => frekvencija('H4')).toThrow();
  });
});

describe('vitrina', () => {
  it('ima policu za suvenir iz svakog mjesta i još jednu, a naslovi stanu uz "Natrag"', () => {
    expect(POLICA.mjesta).toBe(karta.ruta.length + 1);
    expect(POLICA.prva + POLICA.mjesta * POLICA.korak).toBeLessThanOrEqual(POLICA.sirina);
    for (const naslov of [zbirka.naslov, zbirka.puna]) expect(sirinaTeksta(naslov)).toBeLessThan(300 - sirinaTeksta(zbirka.natrag.natpis));
  });
});

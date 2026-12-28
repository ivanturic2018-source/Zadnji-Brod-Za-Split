import { describe, expect, it } from 'vitest';
import pravila from '../src/podaci/pravila.json';
import { danISat, dobaDana, doBroda, KONACNI_ROK, naVrijeme, PORUKA_O_ROKU, sat, trajanje, vazeciRok } from '../src/sustavi/vrijeme';

const ROK = 3540;

describe('sat u igri', () => {
  it('kreće 8. siječnja u 9:00', () => {
    expect(danISat(0)).toBe('8.1. 09:00');
    expect(sat(0)).toEqual({ sati: 9, minute: 0 });
  });

  it('u ponoć prelazi u idući dan, a na kraju mjeseca u veljaču', () => {
    expect(danISat(899)).toBe('8.1. 23:59');
    expect(danISat(900)).toBe('9.1. 00:00');
    expect(danISat(23 * 24 * 60 + 900)).toBe('1.2. 00:00');
  });
});

describe('sat u Kini', () => {
  it('od Šangaja je sat unatrag, a vrijeme do broda ostaje isto', () => {
    expect(danISat(1000, 'osaka')).toBe('9.1. 01:40');
    expect(danISat(1000, 'sangaj')).toBe('9.1. 00:40');
    expect(danISat(900, 'hong-kong')).toBe('8.1. 23:00');
    expect(dobaDana(420, 'osaka')).toBe('zalazak');
    expect(dobaDana(420, 'peking')).toBe('dan');
  });
});

describe('trajanje', () => {
  it.each([
    [0, '0 min'],
    [45, '45 min'],
    [60, '1 h'],
    [75, '1 h 15 min'],
    [180, '3 h'],
    [ROK, '59 h'],
  ])('%i minuta piše se "%s"', (minute, tekst) => {
    expect(trajanje(minute)).toBe(tekst);
  });
});

describe('rok za brod', () => {
  it('točno 3540 minuta još je na vrijeme, a minuta više nije', () => {
    expect(pravila.rok).toBe(ROK);
    expect(naVrijeme(ROK, ROK)).toBe(true);
    expect(naVrijeme(ROK + 1, ROK)).toBe(false);
  });

  it('tajfun ga pomakne za dva sata, i na kraju vrijedi samo taj', () => {
    expect(PORUKA_O_ROKU[0]).toBe('chongqing');
    // U igrama spremljenima prije novih levela poruka se čula u Guilinu.
    expect(vazeciRok({ obavljeno: ['guilin/rok'] })).toBe(KONACNI_ROK);
    expect(vazeciRok({ obavljeno: ['tokio/mama'] })).toBe(ROK);
    expect(vazeciRok({ obavljeno: [PORUKA_O_ROKU.join('/')] })).toBe(KONACNI_ROK);
    expect(KONACNI_ROK).toBe(ROK + 120);
    expect(naVrijeme(KONACNI_ROK)).toBe(true);
    expect(naVrijeme(KONACNI_ROK + 1)).toBe(false);
  });

  it('traka pokazuje koliko je ostalo ili koliko Mate kasni', () => {
    expect(doBroda(0, ROK)).toBe('brod za 59 h');
    expect(doBroda(ROK, ROK)).toBe('brod za 0 min');
    expect(doBroda(ROK + 90, ROK)).toBe('kasniš 1 h 30 min');
  });
});

describe('doba dana', () => {
  // Siječanj na istoku: noć 17:30-6:30, zora 6:30-8, dan 8-16, zalazak 16-17:30; igra kreće u 9:00.
  it.each([
    [0, 'dan'],
    [419, 'dan'],
    [420, 'zalazak'],
    [509, 'zalazak'],
    [510, 'noc'],
    [900, 'noc'],
    [1289, 'noc'],
    [1290, 'zora'],
    [1379, 'zora'],
    [1380, 'dan'],
  ])('nakon %i minuta je %s', (minute, doba) => {
    expect(dobaDana(minute)).toBe(doba);
  });
});

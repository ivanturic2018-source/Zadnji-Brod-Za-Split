import { beforeEach, describe, expect, it } from 'vitest';
import { obrisi, pohraniSamoUMemoriju, procitaj, zapisi } from '../src/sustavi/pohrana';
import { provjeriPostavke } from '../src/sustavi/postavke';
import { novoStanje, type Stanje } from '../src/sustavi/pravila';
import { obrisiIgru, provjeriZapis, spremiIgru, ucitajIgru } from '../src/sustavi/spremanje';
import { KONACNI_ROK, vazeciRok } from '../src/sustavi/vrijeme';
import { dodajUZbirku, provjeriZbirku, ucitajZbirku } from '../src/sustavi/zbirka';

pohraniSamoUMemoriju();

const stanje: Stanje = {
  ...novoStanje(),
  minute: 742,
  novac: 14,
  energija: 65,
  kulen: 78,
  jozoBudio: true,
  odluke: { tokio: 'A', drift: 'C' },
  obavljeno: ['tokio/hrana', 'drift/posao'],
  mamaPozivi: ['tokio'],
  suveniri: ['tokio', 'drift'],
  miniIgre: { tokio: 'odlicno', drift: 'lose' },
};
const zapis = { verzija: 1, mjesto: 'fuji', gotovaMiniIgra: false, stanje };

beforeEach(() => {
  obrisiIgru();
  obrisi('zbirka');
});

describe('spremljena igra', () => {
  it('vrati se ista kakva je spremljena', () => {
    expect(ucitajIgru()).toEqual({ vrsta: 'nema' });
    spremiIgru({ mjesto: 'fuji', gotovaMiniIgra: true, stanje });
    expect(ucitajIgru()).toEqual({ vrsta: 'igra', mjesto: 'fuji', gotovaMiniIgra: true, stanje });
    obrisiIgru();
    expect(ucitajIgru()).toEqual({ vrsta: 'nema' });
  });

  it('pamti i mjesto na mapi, a stara igra bez njega i dalje vrijedi', () => {
    spremiIgru({ mjesto: 'fuji', gotovaMiniIgra: false, x: 412, stanje });
    expect(ucitajIgru()).toMatchObject({ vrsta: 'igra', x: 412 });
    expect(provjeriZapis(zapis)).not.toHaveProperty('x');
  });

  it('stara igra iza Chongqinga zna za tajfun, a preskočena mjesta joj se ne vraćaju', () => {
    const uGuilinu = provjeriZapis({ ...zapis, mjesto: 'guilin' });
    expect(uGuilinu).toMatchObject({ vrsta: 'igra', mjesto: 'guilin', stanje: { odluke: stanje.odluke } });
    if (uGuilinu.vrsta === 'igra') expect(vazeciRok(uGuilinu.stanje)).toBe(KONACNI_ROK);
    const uChengduu = provjeriZapis({ ...zapis, mjesto: 'chengdu' });
    expect(uChengduu).toMatchObject({ stanje });
  });

  it.each<[string, unknown]>([
    ['položaj koji nije broj', { ...zapis, x: 'lijevo' }],
    ['nije objekt', 'kulen'],
    ['nečitljiv JSON', null],
    ['prazan objekt', {}],
    ['druga verzija', { ...zapis, verzija: 99 }],
    ['nepoznato mjesto', { ...zapis, mjesto: 'atlantida' }],
    ['ime koje postoji na svakom objektu', { ...zapis, mjesto: 'constructor' }],
    ['nema stanja', { ...zapis, stanje: undefined }],
    ['tekst umjesto broja', { ...zapis, stanje: { ...stanje, minute: '742' } }],
    ['negativno vrijeme', { ...zapis, stanje: { ...stanje, minute: -1 } }],
    ['decimalan novac', { ...zapis, stanje: { ...stanje, novac: 1.5 } }],
    ['previše kulena', { ...zapis, stanje: { ...stanje, kulen: 101 } }],
    ['nepoznat način', { ...zapis, stanje: { ...stanje, odluke: { tokio: 'D' } } }],
    ['nepoznata ocjena', { ...zapis, stanje: { ...stanje, miniIgre: { tokio: 'super' } } }],
    ['isti suvenir dvaput', { ...zapis, stanje: { ...stanje, suveniri: ['tokio', 'tokio'] } }],
    ['popis koji nije popis', { ...zapis, stanje: { ...stanje, mamaPozivi: 'tokio' } }],
  ])('oštećena se prepozna: %s', (_opis, vrijednost) => {
    expect(provjeriZapis(vrijednost)).toEqual({ vrsta: 'ostecena' });
  });

  it('igra iz prve ili druge igre ovdje ne vrijedi', () => {
    for (const mjesto of ['vukovar', 'dublin']) expect(provjeriZapis({ ...zapis, mjesto })).toEqual({ vrsta: 'ostecena' });
  });

  it('ispravna prođe provjeru', () => {
    expect(provjeriZapis(zapis).vrsta).toBe('igra');
  });
});

describe('vitrina', () => {
  it('pamti svaki suvenir i završetak jednom, i nakon brisanja igre', () => {
    dodajUZbirku('suveniri', 'osaka');
    dodajUZbirku('suveniri', 'osaka');
    dodajUZbirku('zavrseci', 'sin');
    obrisiIgru();
    expect(ucitajZbirku()).toEqual({ suveniri: ['osaka'], zavrseci: ['sin'] });
  });

  it('iz oštećenog zapisa spasi što se može', () => {
    expect(provjeriZbirku(null)).toEqual({ suveniri: [], zavrseci: [] });
    expect(provjeriZbirku({ suveniri: ['peking', 7], zavrseci: 'sve' })).toEqual({ suveniri: ['peking'], zavrseci: [] });
  });
});

describe('postavke', () => {
  it('neispravnu vrijednost zamijeni početnom, a ostale zadrži', () => {
    const pocetne = provjeriPostavke(undefined);
    expect(provjeriPostavke({ glazba: 9, zvukovi: 0, brzinaTeksta: 'munjevito', lakseMiniIgre: true })).toEqual({
      ...pocetne,
      zvukovi: 0,
      lakseMiniIgre: true,
    });
  });
});

describe('pohrana', () => {
  it('razlikuje ono čega nema od onoga što se ne može pročitati', () => {
    expect(procitaj('toga-nema')).toBeUndefined();
    zapisi('proba', { a: 1 });
    expect(procitaj('proba')).toEqual({ a: 1 });
  });
});

describe('igra spremljena prije nove priče', () => {
  it('učita se, i kad pamti čamac i razgovore kojih više nema', () => {
    const stanje = { minute: 1300, novac: 25, energija: 70, kulen: 80, jozoBudio: false, odluke: { tokio: 'B' }, miniIgre: { tokio: 'prolaz' }, suveniri: ['tokio'], mamaPozivi: ['tokio'], obavljeno: ['fuji/camac', 'osaka/camac', 'osaka/yuka'] };
    expect(provjeriZapis({ verzija: 1, mjesto: 'osaka', gotovaMiniIgra: false, x: 600, stanje })).toEqual({ vrsta: 'igra', mjesto: 'osaka', gotovaMiniIgra: false, x: 600, stanje });
  });
});

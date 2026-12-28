/// <reference types="vite/client" />
import { describe, expect, it, vi } from 'vitest';
import mjesta from '../src/podaci/mjesta.json';
import { SLIKE } from '../src/grafika/registar';
import { VRHOVI } from '../src/grafika/uvod';
import { MJESTA } from '../src/sustavi/mjesta';
import type { PodaciMjesta } from '../src/sustavi/mjesto';
import { likovi, opciTekstovi, tekstoviMjesta, type Redak } from '../src/sustavi/razgovori';

vi.mock('phaser', () => ({ default: {} }));

const podaci = (ime: string) => mjesta[ime as keyof typeof mjesta] as PodaciMjesta;
const sviTekstovi = import.meta.glob('../src/podaci/**/*.json', { import: 'default', eager: true }) as Record<string, unknown>;
/** Sve što igrač može pročitati, bez imena polja i slika. */
const niske = (x: unknown): string[] =>
  typeof x === 'string' ? [x] : typeof x === 'object' && x !== null ? Object.entries(x).flatMap(([k, v]) => (['slika', 'animacija', 'tko', 'lik', 'id'].includes(k) ? [] : niske(v))) : [];
const redci = (x: unknown): Redak[] =>
  typeof x !== 'object' || x === null ? [] : 'tko' in x && 'tekst' in x ? [x as Redak] : Object.values(x).flatMap(redci);

describe('gospodin koji spava', () => {
  it.each(MJESTA)('%s: spava ondje gdje nikome ne smeta', (ime) => {
    const { spavac, likovi: naMapi, tocke, pocetakX, sirina } = podaci(ime);
    const pola = SLIKE[`spavac-${ime}`]!.sirina / 2;
    expect(spavac).toBeGreaterThan(pocetakX + 160);
    expect(spavac + pola).toBeLessThan(sirina - 40);
    // Lik je širok 16 piksela, a uz njega treba stati i Mate.
    for (const { lik, x } of naMapi) expect(Math.abs(x - spavac), lik).toBeGreaterThanOrEqual(pola + 8);
    // Do hrane, posla i suvenira se dođe, a da se ne ponudi on.
    for (const x of [tocke.hrana, tocke.posao, tocke.suvenir]) expect(Math.abs(x - spavac)).toBeGreaterThanOrEqual(22);
    const [redak, ...ostalo] = tekstoviMjesta(ime)!.spavac;
    expect(ostalo).toEqual([]);
    expect(redak!.tko).toBe('mate');
    expect(redak!.tekst).toMatch(/Pusti čovjeka, neka spava\./);
  });

  it('na svakom mjestu Mate kaže malo drukčije', () => {
    expect(new Set(MJESTA.map((ime) => tekstoviMjesta(ime)!.spavac[0]!.tekst)).size).toBe(MJESTA.length);
  });

  it('nema imena, a u snu dvaput spomene senf', () => {
    expect(likovi.hrkac.ime).toBe('Gospodin koji spava');
    expect(opciTekstovi.spavac.uputa).toBe('Gospodin koji spava');
    const uSnu = redci(sviTekstovi['../src/podaci/voznje.json']).filter(({ tko }) => tko === 'hrkac');
    expect(uSnu.filter(({ tekst }) => /senf/i.test(tekst)).length).toBe(2);
    // Budan ne kaže ništa: sve je mrmljanje.
    for (const { tekst } of uSnu) expect(tekst).toMatch(/\.\.\.$/);
  });

  it('na slici cilja vrh hrenovke je jedan piksel ispred kulena', () => {
    expect(VRHOVI.hrenovka - VRHOVI.kulen).toBe(1);
  });
});

describe('čuvanje iznenađenja', () => {
  const prije = Object.entries(sviTekstovi).filter(([f]) => !f.endsWith('/zavrseci.json'));

  it('sudac H se prije kraja nigdje ne spominje', () => {
    for (const [f, sadrzaj] of prije) {
      const tekst = niske(f.endsWith('/likovi.json') ? { ...(sadrzaj as object), sudac: undefined } : sadrzaj).join('\n');
      expect(tekst, f).not.toMatch(/sudac H|suca H|gospodin H\b/i);
    }
  });

  it('hrenovka se nakon utrke više ne spominje, osim u obratu i špici', () => {
    for (const [f, sadrzaj] of prije) if (!f.endsWith('/uvod.json')) expect(niske(sadrzaj).join('\n'), f).not.toMatch(/hrenovk/i);
    const { zavrseci } = sviTekstovi['../src/podaci/zavrseci.json'] as { zavrseci: unknown };
    expect(JSON.stringify(zavrseci)).not.toMatch(/hrenovk/i);
  });

  it('od starih obrata nije ostalo ništa', () => {
    const sve = Object.values(sviTekstovi).flatMap(niske).join('\n');
    expect(sve).not.toMatch(/mjesto iza|iza ugla i gledala|Iza mamina glasa|puta sam ti mahao|prekvalificira|iz čamca/i);
  });
});

describe('vizualne fore', () => {
  const FORE = ['automat-rukav', 'znak-sunce', 'patka-stalak', 'list-kovceg', 'red-jelen', 'kraj-reda', 'usisavac-plese', 'brzina-bake', 'trazi-se-opeka', 'ratnik-rucak', 'panda-pauza', 'kormoran-rucak', 'galeb-kapetan'];

  it('svaki level ima točno jednu, i nije ispod gospodina koji spava', () => {
    MJESTA.forEach((ime, i) => {
      const fora = podaci(ime).predmeti.filter(({ slika }) => FORE.includes(slika));
      expect(fora.map(({ slika }) => slika)).toEqual([FORE[i]]);
      const { x, slika } = fora[0]!;
      const pola = SLIKE[`spavac-${ime}`]!.sirina / 2;
      expect(x > podaci(ime).spavac + pola - 8 || x + SLIKE[slika]!.sirina < podaci(ime).spavac - pola + 8, ime).toBe(true);
    });
  });
});

/// <reference types="vite/client" />
import { describe, expect, it, vi } from 'vitest';
import mjesta from '../src/podaci/mjesta.json';
import { SLIKE } from '../src/grafika/registar';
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
    // Tko se vozi žičarom, zauzima i cijeli svoj put.
    const pola = SLIKE[`spavac-${ime}`]!.sirina / 2 + (podaci(ime).spavacVozi ?? 0);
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

  it('hrče, a ime mu se sazna tek u spavaćem vlaku', () => {
    expect(likovi.hrkac.ime).toBe('Gospodin koji hrče');
    expect(opciTekstovi.spavac).toEqual({ uputa: 'Gospodin koji hrče', poslije: 'Gospodin H', od: 'xian' });
    const voznje = sviTekstovi['../src/podaci/voznje.json'] as Record<string, unknown>;
    const spominju = Object.entries(voznje).filter(([, v]) => niske(v).some((t) => /gospodin H\b/i.test(t))).map(([iz]) => iz);
    expect(spominju).toEqual(['xian']);
    expect(niske(voznje).join('\n')).not.toMatch(/senf/i);
  });

  it('jedini tragovi: treći glas, polje na papiru i prazno polje', () => {
    const drift = niske(sviTekstovi['../src/podaci/razgovori/drift.json']);
    expect(drift).toContain('Treći glas nije stigao ni na finale. Tko šuti, slaže se.');
    expect(redci((sviTekstovi['../src/podaci/voznje.json'] as Record<string, unknown>).fuji).some(({ slika }) => slika === 'papir-pecat')).toBe(true);
    expect(niske(sviTekstovi['../src/podaci/razgovori/hong-kong.json'])).toContain('Jedno je polje prazno. Prazna polja ne čitam. Za njih nisam plaćena.');
  });
});

describe('čuvanje iznenađenja', () => {
  const prije = Object.entries(sviTekstovi).filter(([f]) => !f.endsWith('/zavrseci.json'));

  const tekstovi = (f: string, sadrzaj: unknown) => niske(f.endsWith('/likovi.json') ? { ...(sadrzaj as object), 'gospodin-h': undefined, stipe: undefined } : sadrzaj).join('\n');

  it('tko je gospodin H i zašto je važan ne piše nigdje prije kraja', () => {
    const smije = ['/voznje.json', '/opcenito.json'];
    for (const [f, sadrzaj] of prije) {
      if (!smije.some((s) => f.endsWith(s))) expect(tekstovi(f, sadrzaj), f).not.toMatch(/gospodin H\b/i);
      expect(tekstovi(f, sadrzaj), f).not.toMatch(/sudac|suca|član komisije|jastuči/i);
    }
  });

  it('kapetana nitko ne prepozna, a čamac i kofer iz uvoda nitko ne spominje', () => {
    for (const [f, sadrzaj] of prije) expect(tekstovi(f, sadrzaj), f).not.toMatch(/stip[aeiu]|voznom redu|čam(ac|cu|ca)|kofer/i);
    const slike = JSON.stringify(prije.filter(([f]) => !f.endsWith('/likovi.json')).map(([, s]) => s));
    expect(slike).not.toMatch(/stipe|kapetan-mase/);
  });

  it('kulen je pobjednik: nigdje ne piše drukčije', () => {
    expect(niske(prije.map(([, s]) => s)).join('\n')).not.toMatch(/hrenovk|kulen (nije pobijedio|je bio drugi)/i);
  });

  it('od starih obrata nije ostalo ništa', () => {
    const sve = Object.values(sviTekstovi).flatMap(niske).join('\n');
    expect(sve).not.toMatch(/mjesto iza|iza ugla i gledala|Iza mamina glasa|puta sam ti mahao|prekvalificira|iz čamca|štoperic/i);
  });
});

describe('vizualne fore', () => {
  const FORE = ['automat-rukav', 'znak-sunce', 'patka-stalak', 'list-kovceg', 'red-jelen', 'kraj-reda', 'usisavac-plese', 'brzina-bake', 'trazi-se-opeka', 'ratnik-rucak', 'panda-pauza', 'putokaz-katovi', 'salter-majmuni', 'kormoran-rucak', 'galeb-kapetan'];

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

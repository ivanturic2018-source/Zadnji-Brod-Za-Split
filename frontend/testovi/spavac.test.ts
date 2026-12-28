/// <reference types="vite/client" />
import { describe, expect, it, vi } from 'vitest';
import mjesta from '../src/podaci/mjesta.json';
import { RASPOREDI } from '../src/grafika/ZatvorenoVozilo';
import { SLIKE } from '../src/grafika/registar';
import { MJESTA } from '../src/sustavi/mjesta';
import type { PodaciMjesta } from '../src/sustavi/mjesto';
import { likovi, opciTekstovi, tekstoviMjesta, type Redak } from '../src/sustavi/razgovori';

vi.mock('phaser', () => ({ default: { GameObjects: { Container: class {} }, Events: { EventEmitter: class {} } } }));

const podaci = (ime: string) => mjesta[ime as keyof typeof mjesta] as PodaciMjesta;
const sviTekstovi = import.meta.glob('../src/podaci/**/*.json', { import: 'default', eager: true }) as Record<string, unknown>;
const SPAVA_U = MJESTA.filter((ime) => podaci(ime).spavac !== undefined);
/** Sve što igrač može pročitati, bez imena polja i slika. */
const niske = (x: unknown): string[] =>
  typeof x === 'string' ? [x] : typeof x === 'object' && x !== null ? Object.entries(x).flatMap(([k, v]) => (['slika', 'animacija', 'tko', 'lik', 'id'].includes(k) ? [] : niske(v))) : [];
const redci = (x: unknown): Redak[] =>
  typeof x !== 'object' || x === null ? [] : 'tko' in x && 'tekst' in x ? [x as Redak] : Object.values(x).flatMap(redci);

describe('gospodin koji spava', () => {
  it('na levelima ga ima tu i tamo, a u vlaku uvijek', () => {
    expect(SPAVA_U).toEqual(['tokio', 'nara', 'zid', 'chengdu', 'hong-kong']);
    const voznje = sviTekstovi['../src/podaci/voznje.json'] as Record<string, { vozilo: keyof typeof RASPOREDI; dijelovi: unknown }>;
    const vlakovi = Object.entries(voznje).filter(([, { vozilo }]) => /vlak|metro/.test(vozilo));
    expect(vlakovi.map(([iz]) => iz)).toEqual(['tokio', 'drift', 'nara', 'sangaj', 'xian', 'chongqing', 'guilin']);
    expect(vlakovi.length).toBeGreaterThan(SPAVA_U.length);
    for (const [iz, { vozilo, dijelovi }] of vlakovi) {
      const { vozac, uz, hrkac } = RASPOREDI[vozilo] as { vozac: string; uz?: { lik: string }; hrkac?: number };
      expect(vozac === 'hrkac' || uz?.lik === 'hrkac' || hrkac !== undefined, iz).toBe(true);
      expect(redci(dijelovi).some(({ tko, tekst }) => tko === 'hrkac' && tekst.startsWith('Hrrrr')), iz).toBe(true);
    }
  });

  it('nitko više ne spominje novine', () => {
    expect(Object.values(sviTekstovi).flatMap(niske).join('\n')).not.toMatch(/novin(e|a|ama)\b/i);
    expect(likovi.hrkac.izgled.spava).toBe(true);
  });

  it.each(SPAVA_U)('%s: spava ondje gdje nikome ne smeta', (ime) => {
    const { spavac = 0, likovi: naMapi, tocke, pocetakX, sirina } = podaci(ime);
    const pola = SLIKE[`spavac-${ime}`]!.sirina / 2;
    expect(spavac).toBeGreaterThan(pocetakX + 160);
    expect(spavac + pola).toBeLessThan(sirina - 40);
    // Lik je širok 16 piksela, a uz njega treba stati i Mate.
    for (const { lik, x } of naMapi) expect(Math.abs(x - spavac), lik).toBeGreaterThanOrEqual(pola + 8);
    // Do hrane, posla i suvenira se dođe, a da se ne ponudi on.
    for (const x of [tocke.hrana, tocke.posao, tocke.suvenir]) expect(Math.abs(x - spavac)).toBeGreaterThanOrEqual(22);
    const [redak, ...ostalo] = tekstoviMjesta(ime)!.spavac!;
    expect(ostalo).toEqual([]);
    expect(redak!.tko).toBe('mate');
    expect(redak!.tekst).toMatch(/Pusti čovjeka, neka spava\./);
  });

  it('gdje ga nema, nitko o njemu ne govori, a gdje ga ima, Mate svaki put kaže drukčije', () => {
    for (const ime of MJESTA) expect(tekstoviMjesta(ime)!.spavac !== undefined, ime).toBe(SPAVA_U.includes(ime));
    expect(new Set(SPAVA_U.map((ime) => tekstoviMjesta(ime)!.spavac![0]!.tekst)).size).toBe(SPAVA_U.length);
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
    expect(niske(prije.map(([, s]) => s)).join('\n')).not.toMatch(/kulen (nije pobijedio|je bio drugi)/i);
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
      const { spavac } = podaci(ime);
      if (spavac === undefined) return;
      const { x, slika } = fora[0]!;
      const pola = SLIKE[`spavac-${ime}`]!.sirina / 2;
      expect(x > spavac + pola - 8 || x + SLIKE[slika]!.sirina < spavac - pola + 8, ime).toBe(true);
    });
  });
});

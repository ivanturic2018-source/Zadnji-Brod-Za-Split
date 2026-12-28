import { describe, expect, it, vi } from 'vitest';
import dvor from '../src/podaci/dvor.json';
import mjesta from '../src/podaci/mjesta.json';
import { MJESTA } from '../src/sustavi/mjesta';
import type { PodaciMjesta } from '../src/sustavi/mjesto';
import { likovi, tekstoviMjesta, type ImeLika, type Redak } from '../src/sustavi/razgovori';

vi.mock('phaser', () => ({ default: {} }));

const podaci = (ime: string) => mjesta[ime as keyof typeof mjesta] as PodaciMjesta;
/** Ime bez zanimanja i bez zadnjeg -a, da se prepozna i u padežu: "Haruka" je i "Haruku". */
const korijen = (lik: string) => likovi[lik as ImeLika].ime.split(' ').at(-1)!.replace(/a$/, '');
/** Gdje na mapi, kao dio njezine širine, smije stajati onaj za koga se tako kaže. */
const GDJE: [RegExp, od: number, doX: number][] = [
  [/na početku/, 0, 0.3],
  [/na sredini/, 0.35, 0.65],
  [/na kraju/, 0.7, 1],
  // Zhangjiajie: Huang stoji ondje gdje staklo počinje, ni koraka dalje.
  [/kod staklenog mosta/, 0.55, 0.65],
  // Kyoto: čajna kuća stoji iza vrta s pijeskom.
  [/iza vrta/, 0.5, 0.75],
];

describe('dolazak na level', () => {
  it.each(MJESTA)('%s: govore samo vozač i Mate, a vozač nije s tog levela', (ime) => {
    const { vozac, likovi: naMapi } = podaci(ime);
    const { uvod } = tekstoviMjesta(ime)!;
    expect(new Set(uvod.map(({ tko }) => tko))).toEqual(new Set([vozac, 'mate']));
    for (const redak of uvod) expect(Object.keys(redak).filter((k) => k === 'slika' || k === 'naslov')).toEqual([]);
    expect(naMapi.map(({ lik }) => lik)).not.toContain(vozac);
  });

  it.each(MJESTA)('%s: vozač kaže koga tražiti i gdje, a taj ondje i stoji', (ime) => {
    const { vozac, likovi: naMapi, sirina } = podaci(ime);
    const { uvod, likovi: razgovori } = tekstoviMjesta(ime)!;
    const glavni = Object.entries(razgovori).find(([, r]) => 'izbor' in r!)![0];
    const vozaceve = uvod.filter(({ tko }) => tko === vozac).map(({ tekst }) => tekst);
    const i = vozaceve.findIndex((t) => t.includes(korijen(glavni)));
    expect(i, `nitko ne spominje: ${korijen(glavni)}`).toBeGreaterThanOrEqual(0);
    // Ime i mjesto stanu u jednu ili dvije rečenice zaredom.
    const uputa = vozaceve.slice(i, i + 2).join(' ');
    expect(uputa).toMatch(/[Tt]raži/);
    const tvrdnje = GDJE.filter(([rijec]) => rijec.test(uputa));
    expect(tvrdnje.length, uputa).toBeGreaterThan(0);
    const dio = naMapi.find(({ lik }) => lik === glavni)!.x / sirina;
    for (const [rijec, od, doX] of tvrdnje) expect(dio >= od && dio <= doX, `${rijec} ${dio}`).toBe(true);
  });

  it('na dvoru vodi lampion: govori samo Mate, a car je na kraju', () => {
    const { dolazak } = dvor as { dolazak: Redak[] };
    for (const { tko, slika } of dolazak) {
      expect([null, 'mate']).toContain(tko);
      expect(slika).toBeUndefined();
    }
    expect(dolazak.some(({ tekst }) => /Lampion/.test(tekst) && /cara, na kraju dvora/.test(tekst))).toBe(true);
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** Preglednik u kojem je igrač već igrao prve dvije igre; sve tri dijele istu pohranu. */
let zapisi: Map<string, string>;
beforeEach(() => {
  zapisi = new Map();
  vi.resetModules();
  vi.stubGlobal('localStorage', {
    getItem: (kljuc: string) => zapisi.get(kljuc) ?? null,
    setItem: (kljuc: string, vrijednost: string) => void zapisi.set(kljuc, vrijednost),
    removeItem: (kljuc: string) => void zapisi.delete(kljuc),
  });
});
afterEach(() => vi.unstubAllGlobals());

const STARE = { glazba: 1, zvukovi: 2, brzinaTeksta: 'brzo', lakseMiniIgre: true };
const ucitaj = () => import('../src/sustavi/postavke');

describe('pohrana uz prve dvije igre', () => {
  it('sve sprema pod svojim prefiksom, a spremljene igre iz busa i aviona ne dira', async () => {
    const tude = { 'zadnji-bus/igra': '"bus"', 'zadnji-let/igra': '"let"' };
    for (const [k, v] of Object.entries(tude)) zapisi.set(k, v);
    const { obrisi, procitaj, zapisi: spremi } = await import('../src/sustavi/pohrana');
    expect(procitaj('igra')).toBeUndefined();
    spremi('igra', { mjesto: 'tokio' });
    expect(Object.fromEntries(zapisi)).toEqual({ ...tude, 'zadnji-brod/igra': '{"mjesto":"tokio"}' });
    obrisi('igra');
    expect(Object.fromEntries(zapisi)).toEqual(tude);
  });

  it('postavke preuzme iz druge igre, a promjenu zapiše samo u svoje', async () => {
    zapisi.set('zadnji-let/postavke', JSON.stringify(STARE));
    zapisi.set('zadnji-bus/postavke', JSON.stringify({ ...STARE, glazba: 5 }));
    const { postavke, promijeniPostavke } = await ucitaj();
    expect(postavke()).toEqual(STARE);
    promijeniPostavke({ glazba: 4 });
    expect(JSON.parse(zapisi.get('zadnji-brod/postavke')!)).toEqual({ ...STARE, glazba: 4 });
    expect(JSON.parse(zapisi.get('zadnji-let/postavke')!)).toEqual(STARE);
  });

  it('tko je igrao samo prvu igru, dobije njezine', async () => {
    zapisi.set('zadnji-bus/postavke', JSON.stringify(STARE));
    expect((await ucitaj()).postavke()).toEqual(STARE);
  });

  it('svoje postavke imaju prednost, a oštećene tuđe ne smetaju', async () => {
    zapisi.set('zadnji-let/postavke', JSON.stringify(STARE));
    zapisi.set('zadnji-brod/postavke', JSON.stringify({ ...STARE, glazba: 4 }));
    expect((await ucitaj()).postavke().glazba).toBe(4);
    vi.resetModules();
    zapisi.clear();
    zapisi.set('zadnji-let/postavke', '{ovo nije json');
    const { postavke, provjeriPostavke } = await ucitaj();
    expect(postavke()).toEqual(provjeriPostavke(undefined));
  });
});

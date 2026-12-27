import { beforeEach, describe, expect, it, vi } from 'vitest';
import podaci from '../src/podaci/odjeca.json';
import zavrseci from '../src/podaci/zavrseci.json';
import { STILOVI } from '../src/grafika/odjeca';
import { ODJECA, odabrana, odjecaZa, otkljucana, zapamtiOdjecu } from '../src/sustavi/odjeca';
import { obrisi, zapisi } from '../src/sustavi/pohrana';
import { dodajUZbirku } from '../src/sustavi/zbirka';

/** Pohrana preglednika kakvu dijele sve tri igre. */
const pohrana = new Map<string, string>();
const pisanja: string[] = [];
vi.stubGlobal('localStorage', {
  getItem: (k: string) => pohrana.get(k) ?? null,
  setItem: (k: string, v: string) => (pisanja.push(k), pohrana.set(k, v)),
  removeItem: (k: string) => (pisanja.push(k), pohrana.delete(k)),
});
beforeEach(() => {
  pohrana.clear();
  ['zbirka', 'odjeca'].forEach(obrisi);
  pisanja.length = 0;
});

describe('Matina odjeća', () => {
  it('svaki završetak otključava točno jedan komad, a svaki komad ima crtež', () => {
    expect(ODJECA.flatMap((o) => o.zavrsetak ?? []).sort()).toEqual(zavrseci.zavrseci.map(({ id }) => id).sort());
    expect(ODJECA.map(({ id }) => id).sort()).toEqual(Object.keys(STILOVI).sort());
    expect(Object.fromEntries(zavrseci.zavrseci.map(({ id }) => [id, odjecaZa(id)?.id]))).toEqual({
      legenda: 'kimono', brzina: 'kombinezon', sin: 'dzemper', medalja: 'panda', mol: 'kapetan', kuhar: 'pregaca',
    });
  });

  it('na početku je dostupna samo putna jakna', () => {
    expect(ODJECA.filter(otkljucana)).toEqual([podaci.stavke[0]]);
    expect(odabrana()).toBe('obicna');
  });

  it('završetak otključa svoju, i ona ostane na Mati', () => {
    dodajUZbirku('zavrseci', 'legenda');
    zapamtiOdjecu('kimono');
    expect(odabrana()).toBe('kimono');
    expect(ODJECA.filter(otkljucana)).toHaveLength(2);
  });

  it('zaključana, nepoznata ili oštećena znači putnu jaknu', () => {
    for (const zapis of ['kimono', 'zlatni', 7, null, { id: 'kimono' }]) {
      zapisi('odjeca', zapis);
      expect(odabrana()).toBe('obicna');
    }
  });

  it.each([['ljetna', 'zadnji-bus/zbirka'], ['zimska', 'zadnji-let/zbirka']])('%s je poklon za završenu stariju igru, a njezini se podaci samo čitaju', (id, kljuc) => {
    const poklon = ODJECA.find((o) => o.id === id)!;
    for (const zapis of ['', '{', 'null', '{"zavrseci":[]}', '{"suveniri":["vukovar"]}']) {
      pohrana.set(kljuc, zapis);
      expect(otkljucana(poklon), zapis).toBe(false);
    }
    const zavrsena = '{"suveniri":[],"zavrseci":["sin"]}';
    pohrana.set(kljuc, zavrsena);
    // Jedna završena igra ne otključava poklon druge.
    expect(ODJECA.filter((o) => o.igra && otkljucana(o)).map((o) => o.id)).toEqual([id]);
    zapamtiOdjecu(id);
    expect(odabrana()).toBe(id);
    expect(pisanja.every((k) => k.startsWith('zadnji-brod/'))).toBe(true);
    expect(pohrana.get(kljuc)).toBe(zavrsena);
  });
});

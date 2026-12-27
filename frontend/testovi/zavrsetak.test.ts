import { describe, expect, it, vi } from 'vitest';
import pravila from '../src/podaci/pravila.json';
import { MJESTA } from '../src/sustavi/mjesto';
import likovi from '../src/podaci/likovi.json';
import odjeca from '../src/podaci/odjeca.json';
import zavrseciJson from '../src/podaci/zavrseci.json';
import trk from '../src/podaci/trk.json';
import { sirinaTeksta } from '../src/grafika/font';
import { IMENA_SLIKA } from '../src/grafika/vitrina';
import type { Redak } from '../src/sustavi/razgovori';
import { kulenKadar, mamaPamti, MAMINIH_POZIVA, obrat, odaberiZavrsetak, suputnici, zavrseci, type Prizor } from '../src/sustavi/zavrsetak';
import { KONACNI_ROK } from '../src/sustavi/vrijeme';

// Širina slova ne ovisi o Phaseru, a on bez preglednika ne radi.
vi.mock('phaser', () => ({ default: {} }));

const sPozivom = MJESTA.filter((m) => !pravila.bezMaminaPoziva.includes(m));
const ishod = (minute: number, kulen: number, suvenira = 0, poziva = 12) => ({
  minute,
  kulen,
  suveniri: MJESTA.slice(0, suvenira),
  mamaPozivi: sPozivom.slice(0, poziva),
});
const STIGAO = KONACNI_ROK;
const KASNI = KONACNI_ROK + 1;

describe('odabir završetka', () => {
  it.each([
    ['legenda', STIGAO, 80, 13, 12],
    ['legenda', 0, 100, 13, 12],
    // Za Legendu mora biti ispunjeno baš sve
    ['brzina', STIGAO, 79, 13, 12],
    ['brzina', STIGAO, 100, 12, 12],
    ['brzina', STIGAO, 100, 13, 11],
    ['brzina', STIGAO, 60, 0, 0],
    ['sin', STIGAO, 59, 13, 12],
    ['sin', STIGAO, 20, 0, 0],
    ['medalja', STIGAO, 19, 13, 12],
    ['medalja', STIGAO, 0, 0, 0],
    // Minutu nakon roka više nije važno koliko je sve ostalo dobro
    ['mol', KASNI, 100, 13, 12],
    ['mol', KASNI, 20, 0, 0],
    ['kuhar', KASNI, 19, 13, 12],
    ['kuhar', 9000, 0, 0, 0],
  ])('%s: %i minuta, %i %% kulena, %i suvenira, %i javljanja', (id, minute, kulen, suvenira, poziva) => {
    expect(odaberiZavrsetak(ishod(minute, kulen, suvenira, poziva)).id).toBe(id);
  });

  it('za svaki mogući ishod postoji završetak', () => {
    for (const minute of [0, STIGAO, KASNI, 10000]) {
      for (let kulen = 0; kulen <= 100; kulen++) expect(odaberiZavrsetak(ishod(minute, kulen))).toBeDefined();
    }
  });

  it('svih šest ima ime iz dokumenta i trag za vitrinu', () => {
    expect(Object.fromEntries(zavrseci.map((z) => [z.id, z.naziv]))).toEqual({
      legenda: 'Legenda od Istoka do Rive',
      brzina: 'Najbrži na Rivi',
      sin: 'Dobar sin',
      medalja: 'Dvije medalje, nula kulena',
      mol: 'Večera na molu',
      kuhar: 'Kuhar na teretnom brodu',
    });
    for (const { trag } of zavrseci) expect(trag).not.toBe('');
  });
});

const prizoriZa = ({ uvjet, prizori }: (typeof zavrseci)[number]): Prizor[] => [...obrat(uvjet.naVrijeme), ...prizori];
const redci = (prizori: Prizor[]): Redak[] => prizori.flatMap((p) => p.dijelovi.flatMap((d) => d.redci));

describe('priče na kraju', () => {
  it.each(zavrseci.map((z) => [z.id, z] as const))('%s: u njemu su oba obrata i na kraju piše kartica', (_id, zavrsetak) => {
    const sve = redci(prizoriZa(zavrsetak));
    const kaze = (tko: string, dio: string) => sve.some((r) => r.tko === tko && r.tekst.includes(dio));
    // Prvi obrat: kapetan je Stipe, i opet se prekvalificirao.
    expect(kaze('stipe', 'prekvalificira')).toBe(true);
    expect(kaze('stipe', 'Na moru bar ima pramac.')).toBe(true);
    expect(sve.some((r) => r.tekst.includes('Četiri puta sam ti mahao'))).toBe(true);
    // Drugi: mama je cijelim putem bila jedno mjesto iza i donijela je ručak u kutiji.
    expect(sve.some((r) => r.tekst.includes('Jesi jeo?'))).toBe(true);
    expect(kaze('mama', 'uvijek jedno mjesto iza')).toBe(true);
    expect(kaze('mama', 'u kutiji je')).toBe(true);
    expect(zavrsetak.kartica.split('\n').length).toBe(2);
    for (const red of zavrsetak.kartica.split('\n')) expect(sirinaTeksta(red), red).toBeLessThanOrEqual(276);
  });

  it('svaki lik i predmet kojeg priča pomakne stvarno stoji na pozornici', () => {
    for (const prizor of zavrseci.flatMap(prizoriZa)) {
      const { pozornica: p, dijelovi } = prizor;
      const predmeti = [...p.predmeti, ...(p.ispred ?? [])].map(({ slika }) => slika);
      expect(new Set(predmeti.filter((s) => s !== 'palma')).size).toBe(predmeti.filter((s) => s !== 'palma').length);
      const glumci = new Set<string>(p.glumci.map(({ lik }) => lik));
      const skriveni = new Set([...p.predmeti, ...(p.ispred ?? [])].filter(({ skriveno }) => skriveno).map(({ slika }) => slika));
      for (const d of dijelovi) {
        if (d.ulazi) glumci.add(d.ulazi.lik);
        if (d.odlazi) expect(glumci.has(d.odlazi.lik)).toBe(true);
        for (const slika of [...(d.makni ?? []), ...(d.pokazi ?? [])]) expect(predmeti).toContain(slika);
        for (const slika of d.pokazi ?? []) expect(skriveni.delete(slika), slika).toBe(true);
        for (const { tko } of d.redci) if (tko && tko !== 'mate' && !p.svi) expect(glumci.has(tko), tko).toBe(true);
      }
      // Ništa ne ostane sakriveno zauvijek.
      expect([...skriveni]).toEqual([]);
      if (prizor.natpis) expect(sirinaTeksta(prizor.natpis)).toBeLessThan(300);
    }
  });

  it('govore samo likovi koji postoje, a rečenica stane u okvir', () => {
    const sve = redci([...obrat(true), ...obrat(false), ...zavrseci.flatMap(({ prizori }) => prizori)]);
    for (const { tko, tekst } of sve) {
      if (tko) expect(Object.keys(likovi)).toContain(tko);
      expect(sirinaTeksta(tekst), tekst).toBeLessThan(3 * 246 - 60);
    }
  });

  it('nigdje se ne najavljuje nastavak', () => {
    const sve = JSON.stringify([zavrseci, obrat(true), obrat(false)]);
    for (const rijec of ['pozivnic', 'nastavak', 'idući put', 'sljedeć', 'prvenstvo u']) expect(sve.toLowerCase()).not.toContain(rijec);
  });

  it('svaki završetak ima svoju sliku i otključa točno jedan komad odjeće', () => {
    for (const { id } of zavrseci) {
      expect(IMENA_SLIKA).toContain(id);
      expect(odjeca.stavke.filter((o) => 'zavrsetak' in o && o.zavrsetak === id).length).toBe(1);
    }
  });

  it('mama se žali tek od trećeg propuštenog poziva', () => {
    expect(MAMINIH_POZIVA).toBe(12);
    expect(mamaPamti({ mamaPozivi: sPozivom.slice(0, 10) })).toEqual([]);
    expect(mamaPamti({ mamaPozivi: sPozivom.slice(0, 9) })[0]!.tekst).toContain('Zvala sam te 12 puta, a 3 puta');
    expect([100, 60, 59, 20, 19, 1, 0].map(kulenKadar)).toEqual([0, 0, 1, 1, 2, 2, 3]);
  });
});

describe('špica', () => {
  it('popis stane desno od pramca, a kartica "Kraj" na ploču', () => {
    for (const { naslov, redci: r } of zavrseciJson.spica.popis) for (const t of [naslov, ...r]) expect(sirinaTeksta(t), t).toBeLessThanOrEqual(2 * (320 - 208));
    for (const t of zavrseciJson.spica.kraj.tekst.split('\n')) expect(sirinaTeksta(t)).toBeLessThanOrEqual(276);
  });
});

describe('trk do broda', () => {
  it('navija po netko iz svakog mjesta, i to jednim retkom', () => {
    const navijaju = new Set(trk.susreti.flatMap((s) => s.likovi));
    expect(suputnici().length).toBe(38);
    // Svi osim onih koji nisu ljudi ili ih je previše za jedan dok.
    expect(suputnici().filter((lik) => !navijaju.has(lik))).toEqual([]);
    let prije = 0;
    for (const s of trk.susreti as { x: number; tekst: string; tekstKasno?: string }[]) {
      expect(s.x).toBeGreaterThan(prije);
      expect(s.x).toBeLessThan(trk.kraj);
      prije = s.x;
      for (const t of [s.tekst, s.tekstKasno ?? '']) expect(sirinaTeksta(t), t).toBeLessThanOrEqual(304);
    }
    for (const { tekst } of [trk.pocetak, trk.pocetakKasno]) expect(sirinaTeksta(tekst), tekst).toBeLessThanOrEqual(304);
  });
});

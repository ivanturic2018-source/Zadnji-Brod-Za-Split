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
import { kulenKadar, mamaPamti, MAMINIH_POZIVA, obrat, odaberiZavrsetak, suputnici, zavrseci, type Korak, type Prizor } from '../src/sustavi/zavrsetak';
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

const samoPrizori = (koraci: Korak[]): Prizor[] => koraci.filter((k): k is Prizor => 'dijelovi' in k);
const povrati = (stigao: boolean) => obrat(stigao).flatMap((k) => ('povrat' in k ? [k.povrat] : []));
const prizoriZa = ({ uvjet, prizori }: (typeof zavrseci)[number]): Prizor[] => [...samoPrizori(obrat(uvjet.naVrijeme)), ...prizori];
const redci = (prizori: Prizor[]): Redak[] => prizori.flatMap((p) => p.dijelovi.flatMap((d) => d.redci));

describe('veliki obrat', () => {
  it.each([true, false])('stigao na vrijeme: %s, sve ide redom', (stigao) => {
    const tekst = redci(samoPrizori(obrat(stigao))).map(({ tekst }) => tekst).join('\n');
    const redom = ['Čak i ovdje.', 'se prvi put probudi', 'Ja sam sudac H. Trinaest vas mjesta čekam.', 'Prvo mjesto: hrenovka. Drugo: kulen.', 'Drugi?', 'Za dužinu senfa.', 'kulen nije vozilo?', 'mogao sam avionom?', 'U deset i četrdeset.', 'Zašto me niste probudili?', 'Jesi jeo?', 'Da sam letio', 'Jel moj prvak na broju?', '...Na broju je.', 'Drugi.', 'TKO JE TO REKAO?', 'pojede omotnicu'];
    let od = 0;
    for (const dio of redom) {
      const gdje = tekst.indexOf(dio, od);
      expect(gdje, dio).toBeGreaterThanOrEqual(od);
      od = gdje + dio.length;
    }
    expect(povrati(stigao).map((p) => p.map(({ mjesto }) => mjesto))).toEqual([['nara', 'chengdu', 'zid', 'hong-kong'], ['tokio']]);
    for (const { opis } of povrati(stigao).flat()) expect(sirinaTeksta(opis), opis).toBeLessThanOrEqual(304);
  });

  it('glazba stane na "Drugi?" i vrati se tek kad nazove teta Kata', () => {
    const [prvi, ...ostali] = samoPrizori(obrat(true));
    expect(prvi!.dijelovi.find(({ redci: r }) => r[0]?.tekst === 'Drugi?')!.glazba).toBe(null);
    for (const { pozornica } of ostali) expect(pozornica.glazba).toBe(null);
    expect(ostali.at(-1)!.dijelovi.find(({ glazba }) => glazba)!.redci[0]!.tekst).toContain('Teta Kata');
  });

  it('u Legendi sudac kaže zadnju riječ', () => {
    const zadnji = redci(zavrseci.find(({ id }) => id === 'legenda')!.prizori).findLast(({ tko }) => tko === 'sudac')!;
    expect(zadnji.tekst).toBe('Da ste me probudili u Tokiju, ne biste se mami javili ni jednom s puta.');
  });
});

describe('priče na kraju', () => {
  it.each(zavrseci.map((z) => [z.id, z] as const))('%s: na kraju piše kartica', (_id, zavrsetak) => {
    expect(zavrsetak.kartica.split('\n').length).toBe(2);
    for (const red of zavrsetak.kartica.split('\n')) expect(sirinaTeksta(red), red).toBeLessThanOrEqual(276);
  });

  it('svaki lik i predmet kojeg priča pomakne stvarno stoji na pozornici', () => {
    for (const prizor of zavrseci.flatMap(prizoriZa)) {
      const { pozornica: p, dijelovi } = prizor;
      const predmeti = [...p.predmeti, ...(p.ispred ?? [])].map(({ slika }) => slika);
      expect(new Set(predmeti.filter((s) => s !== 'palma')).size).toBe(predmeti.filter((s) => s !== 'palma').length);
      const glumci = new Set<string>(p.glumci.map(({ lik }) => lik));
      if (p.gospodin) glumci.add('sudac').add('hrkac');
      const skriveni = new Set([...p.predmeti, ...(p.ispred ?? [])].filter(({ skriveno }) => skriveno).map(({ slika }) => slika));
      for (const d of dijelovi) {
        if (d.ulazi) glumci.add(d.ulazi.lik);
        if (d.gospodin) expect(p.gospodin).toBeDefined();
        if (d.kadar) expect(predmeti).toContain(d.kadar.slika);
        if (d.odlazi) expect(glumci.has(d.odlazi.lik)).toBe(true);
        for (const slika of [...(d.makni ?? []), ...(d.pokazi ?? [])]) expect(predmeti).toContain(slika);
        for (const slika of d.pokazi ?? []) expect(skriveni.delete(slika), slika).toBe(true);
        for (const { tko } of d.redci) // Teta Kata se javi mobitelom.
        if (tko && tko !== 'mate' && !(tko === 'kata' && p.gospodin) && !p.svi) expect(glumci.has(tko), tko).toBe(true);
      }
      // Ništa ne ostane sakriveno zauvijek.
      expect([...skriveni]).toEqual([]);
      if (prizor.natpis) expect(sirinaTeksta(prizor.natpis)).toBeLessThan(300);
    }
  });

  it('govore samo likovi koji postoje, a rečenica stane u okvir', () => {
    const sve = redci([...samoPrizori(obrat(true)), ...samoPrizori(obrat(false)), ...zavrseci.flatMap(({ prizori }) => prizori)]);
    for (const { tko, tekst } of sve) {
      if (tko) expect(Object.keys(likovi)).toContain(tko);
      expect(sirinaTeksta(tekst), tekst).toBeLessThan(3 * 246 - 60);
    }
  });

  it('nigdje se ne najavljuje nastavak', () => {
    const sve = JSON.stringify([zavrseci, obrat(true), obrat(false)]);
    for (const rijec of ['pozivnic', 'nastavak', 'idući put', 'sljedeć', 'prvenstvo u']) expect(sve.toLowerCase().replace('sljedeća stanica: more', '')).not.toContain(rijec);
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
  it('sudac i pobjednik su na popisu', () => {
    const popis = JSON.stringify(zavrseciJson.spica.popis);
    for (const dio of ['gospodin H, spavao 13 puta', 'hrenovka', 'nije bila dostupna za komentar']) expect(popis).toContain(dio);
  });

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

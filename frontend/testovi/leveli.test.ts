/// <reference types="vite/client" />
import { describe, expect, it, vi } from 'vitest';
import karta from '../src/podaci/karta.json';
import krajevi from '../src/podaci/melodije.json';
import likovi from '../src/podaci/likovi.json';
import miniigre from '../src/podaci/miniigre.json';
import mjesta from '../src/podaci/mjesta.json';
import poslovi from '../src/podaci/poslovi.json';
import pravila from '../src/podaci/pravila.json';
import uvod from '../src/podaci/uvod.json';
import voznje from '../src/podaci/voznje.json';
import zadaci from '../src/podaci/melodije-zadataka.json';
import priprema from '../src/scene/Priprema.ts?raw';
import registar from '../src/grafika/registar.ts?raw';
import { sirinaTeksta } from '../src/grafika/font';
import { STUPCI } from '../src/sucelje/stupci';
import { MJESTA, type ImeMjesta } from '../src/sustavi/mjesta';
import type { PodaciMjesta } from '../src/sustavi/mjesto';
import { iscrpljen, novoStanje, prespavaj, primijeni, ucinak, ucinakOcjene, ucinakVoznje, zbroji, type Stanje, type Ucinak } from '../src/sustavi/pravila';
import { opciTekstovi, tekstoviMjesta, type Redak } from '../src/sustavi/razgovori';
import { popuni } from '../src/sustavi/tekst';
import { danISat, KONACNI_ROK, KRAJ_PUTA } from '../src/sustavi/vrijeme';
import { imaVoznju, voznjaIz, type Voznja } from '../src/sustavi/voznje';
import { granice } from '../../backend/src/pravila.json';

vi.mock('phaser', () => ({ default: {} }));

/** Leveli koji su već napravljeni, redom. */
const gotova = Object.keys(mjesta) as (keyof typeof mjesta)[];
const { zajednicko: _i, ...igre } = miniigre;
const { zajednicko: _p, ...sviPoslovi } = poslovi;
const podaci = (ime: string) => mjesta[ime as keyof typeof mjesta] as PodaciMjesta;
const recenice = (x: unknown): Redak[] =>
  typeof x !== 'object' || x === null ? [] : 'tko' in x && 'tekst' in x ? [x as Redak] : Object.values(x).flatMap(recenice);
const sve = recenice([gotova.map(tekstoviMjesta), opciTekstovi, voznje]);
const PLOCA = 276;
const preduga = (tekst: string, sirina: number) => tekst.split('\n').filter((r) => sirinaTeksta(r) > sirina);
/** Koliko mjesta ostaje natpisu prije prve cijene u retku. */
const doCijene = (cijena: object) => Math.min(20 + PLOCA, ...Object.entries(STUPCI).filter(([sto]) => (cijena as Record<string, number>)[sto]).map(([, x]) => x)) - 24;

describe('gotovi leveli', () => {
  it('idu od početka puta, bez rupa, i svaki ima sve što treba', () => {
    expect(gotova).toEqual(MJESTA.slice(0, gotova.length));
    expect(Object.keys(sviPoslovi)).toEqual(gotova);
    expect(Object.keys(voznje)).toEqual(gotova.filter((m) => Object.hasOwn(pravila.voznje, m)));
    for (const ime of gotova) {
      expect(Object.keys(igre)).toContain(podaci(ime).miniigra);
      const t = tekstoviMjesta(ime)!;
      expect(t.mama !== undefined && podaci(ime).mamaZoveX !== undefined).toBe(!pravila.bezMaminaPoziva.includes(ime));
      expect(t.tocke.suvenir.poslije[0]).toMatchObject({ slika: `suvenir-${ime}`, naslov: expect.stringContaining('Suvenir') });
    }
  });

  it('svaki lik na mapi ima što reći: glavni barem šest rečenica, ostali barem tri', () => {
    for (const ime of gotova) {
      const { likovi: naMapi, sirina } = podaci(ime);
      const t = tekstoviMjesta(ime)!;
      expect(naMapi.map(({ lik }) => lik).sort()).toEqual(Object.keys(t.likovi).sort());
      for (const { x } of naMapi) expect(x).toBeLessThan(sirina - 10);
      for (const [lik, razgovor] of Object.entries(t.likovi)) {
        expect(recenice(t).filter(({ tko }) => tko === lik).length, lik).toBeGreaterThanOrEqual('izbor' in razgovor ? 6 : 3);
      }
    }
  });

  it('govore samo likovi koji postoje, a rečenica stane u okvir', () => {
    for (const { tko, tekst } of sve) {
      if (tko !== null) expect(Object.keys(likovi)).toContain(tko);
      // Tri retka teksta uz portret, s malo rezerve za prijelom.
      expect(sirinaTeksta(tekst), tekst).toBeLessThan(3 * 246 - 60);
    }
  });

  it('odgovori ne ulaze u cijene, a upute ne izlaze s ploče', () => {
    for (const ime of gotova) {
      const t = tekstoviMjesta(ime)!;
      for (const razgovor of Object.values(t.likovi)) {
        if (!('izbor' in razgovor!)) continue;
        for (const n of ['A', 'B', 'C'] as const) expect(preduga(razgovor.izbor[n].natpis, doCijene(pravila.radnje[n])), n).toEqual([]);
        expect(preduga(razgovor.obavijest, 250)).toEqual([]);
      }
      expect(preduga(t.polazak.zaglavlje, PLOCA)).toEqual([]);
      for (const l of Object.values(t.likovi)) if ('izbor' in l!) expect(preduga(l.izbor.zaglavlje, 252)).toEqual([]);
    }
    // Kad nečega nema dovoljno, to piše umjesto naslova, u jednom retku.
    for (const poruka of Object.values(opciTekstovi.nedostaje)) expect(preduga(poruka, 252)).toEqual([]);
    for (const [ime, { pitanje, odgovori, dolazak, dijelovi }] of Object.entries(voznje) as [string, Voznja][]) {
      expect(preduga(pitanje, PLOCA), ime).toEqual([]);
      expect(preduga(dolazak, 300), ime).toEqual([]);
      expect(odgovori.length).toBe(3);
      const presjedanja = dijelovi.flatMap((d) => d.presjedanje ?? []);
      for (const { opis } of presjedanja) expect(preduga(opis, 300), ime).toEqual([]);
      expect(presjedanja.reduce((zbroj, p) => zbroj + p.minute, 0)).toBeLessThan(pravila.voznje[ime as keyof typeof pravila.voznje]);
      for (const { natpis, ucinak: u } of odgovori) {
        expect(preduga(natpis, doCijene(u))).toEqual([]);
        expect(Object.keys(u)).not.toContain('minute');
        for (const promjena of Object.values(u)) expect(Math.abs(promjena)).toBeLessThanOrEqual(5);
      }
    }
    for (const igra of [...Object.values(igre), ...Object.values(sviPoslovi)]) {
      for (const p of [igra, { ...igra, ...igra.lakse }]) {
        for (const upute of [popuni(p.upute, p), popuni(p.uputeDodir, p)]) {
          expect(upute).not.toMatch(/[{}]/);
          expect(preduga(upute, PLOCA)).toEqual([]);
          expect(upute.split('\n').length).toBe(2);
        }
      }
      for (const polje of Object.keys(igra.lakse)) expect(Object.keys(igra)).toContain(polje);
    }
    for (const igra of Object.values(igre)) for (const komentar of Object.values(igra.komentari)) expect(preduga(komentar, PLOCA)).toEqual([]);
  });

  it('kraj i mini igra imaju svoje melodije, a mini igra je brža', () => {
    for (const ime of gotova) {
      const kraj = karta.ruta.find((m) => m.mjesto === ime)!.kraj as keyof typeof krajevi;
      expect(Object.keys(krajevi)).toContain(kraj);
      expect(zadaci[podaci(ime).miniigra as keyof typeof zadaci].tempo).toBeGreaterThan(krajevi[kraj].tempo);
    }
  });

  it('sitni posao traje najviše 15 sekundi, a neuspjeh donosi pola plaće', () => {
    for (const posao of Object.values(sviPoslovi)) {
      expect(posao.trajanje).toBeLessThanOrEqual(15);
      expect(posao.cilj).toBeLessThanOrEqual(posao.ukupno);
      expect(recenice(posao.neuspjeh).length).toBeGreaterThan(0);
    }
    expect(pravila.radnje.posaoLose).toEqual({ ...pravila.radnje.posao, novac: pravila.radnje.posao.novac / 2 });
  });
});

describe('uvodna priča', () => {
  it('osam dijelova (utrka su tri slike), zadnji je "Tvoj cilj", i igra kreće u 9:00', () => {
    expect(uvod.kadrovi.length + 1).toBe(8 + 2);
    expect(uvod.kadrovi[0]).toMatchObject({ crno: true, tekst: 'Trebalo je trajati tri dana.' });
    expect(uvod.cilj.naslov).toBe('Tvoj cilj');
    expect(danISat(0)).toBe(`8.1. ${uvod.polazak}`);
  });

  it('koristi samo slike i animacije koje postoje', () => {
    for (const { slika, animacija } of uvod.kadrovi.flatMap((k) => k.dijelovi as { slika: string; animacija?: string }[])) {
      expect(new RegExp(`^\\s*'?${slika}'?: \\{`, 'm').test(registar) || Object.hasOwn(likovi, slika.replace('lik-', '')), slika).toBe(true);
      if (animacija) expect(priprema.includes(`'${animacija}'`) || Object.hasOwn(likovi, animacija.replace('-stoji', '')), animacija).toBe(true);
    }
  });

  it('tekst stane na ploču', () => {
    for (const { tekst } of uvod.kadrovi) expect(tekst.split('\n').reduce((redova, r) => redova + Math.ceil((sirinaTeksta(r) + 20) / 235), 0), tekst).toBeLessThanOrEqual(3);
    const [dan, sat] = danISat(pravila.rok, KRAJ_PUTA).split(' ');
    for (const { tekst } of uvod.cilj.stavke) expect(preduga(popuni(tekst, { novac: 20, dan, sat }), 132)).toEqual([]);
  });
});

describe('rok za brod', () => {
  const put = (radnje: (mjesto: ImeMjesta) => Ucinak[]): { stanje: Stanje; zaspao: boolean } => {
    let stanje = novoStanje();
    let zaspao = false;
    const obavi = (u: Ucinak) => {
      stanje = primijeni(stanje, u);
      zaspao ||= iscrpljen(stanje);
    };
    for (const mjesto of MJESTA) {
      radnje(mjesto).forEach(obavi);
      if (Object.hasOwn(pravila.voznje, mjesto)) obavi(ucinakVoznje(pravila.voznje[mjesto as keyof typeof pravila.voznje]));
    }
    return { stanje, zaspao };
  };
  /** Sve što se u mjestu može: dva razgovora (ili koliko ih stvarno ima), posao, hrana, mama i rad kao način. */
  const sveRadnje = (mjesto: ImeMjesta): Ucinak[] => {
    const sporednih = Object.hasOwn(mjesta, mjesto) ? podaci(mjesto).likovi.length - 1 : 2;
    return [
      ...Array.from({ length: sporednih }, () => ucinak('razgovor')),
      ucinak('hrana'), ucinak('posao'),
      ...(pravila.bezMaminaPoziva.includes(mjesto) ? [] : [ucinak('mama')]),
      zbroji(ucinak('osnovno'), ucinak('B')), ucinakOcjene('odlicno'),
    ];
  };

  it('brod kreće 10. siječnja u 19:00 po satu u Hong Kongu, a nakon tajfuna u 21:00', () => {
    expect(danISat(pravila.rok, KRAJ_PUTA)).toBe('10.1. 19:00');
    expect(danISat(KONACNI_ROK, KRAJ_PUTA)).toBe('10.1. 21:00');
    const uUvodu = recenice(tekstoviMjesta('tokio')!.uvod).map((r) => r.tekst).join(' ');
    expect(uUvodu).toContain('10. siječnja u 19 sati');
  });

  it('najbrži put stigne s rezervom i prije tajfuna, i nitko ne može biti brži', () => {
    const { stanje, zaspao } = put(() => [zbroji(ucinak('osnovno'), ucinak('A')), ucinakOcjene('odlicno')]);
    expect(zaspao).toBe(false);
    expect(stanje.minute).toBe(2710);
    expect(pravila.rok - stanje.minute).toBeGreaterThan(600);
  });

  it('ni najsporiji mogući put ne prijeđe granicu koju prima ljestvica', () => {
    let stanje = novoStanje();
    const obavi = (u: Ucinak) => {
      stanje = primijeni(stanje, u);
      if (iscrpljen(stanje)) stanje = prespavaj(stanje);
    };
    for (const mjesto of MJESTA) {
      // Sve što traje, najskuplji način i najgora ocjena, a energiju ne vraća ničim.
      sveRadnje(mjesto).slice(0, -1).forEach((u) => obavi({ ...u, energija: Math.min(0, u.energija ?? 0) }));
      obavi(ucinakOcjene('lose'));
      if (!imaVoznju(mjesto)) continue;
      obavi({ energija: Math.min(...voznjaIz(mjesto).odgovori.map((o) => o.ucinak.energija ?? 0)) });
      obavi({ minute: pravila.voznje[mjesto] });
    }
    expect(stanje.minute).toBeGreaterThan(KONACNI_ROK);
    expect(stanje.minute).toBeLessThan(granice.minute.do);
  });

  it('tko radi baš sve, jedva stigne: četiri lošije mini igre još prođu, pet više ne', () => {
    const { stanje, zaspao } = put(sveRadnje);
    expect(zaspao).toBe(false);
    const rezerva = KONACNI_ROK - stanje.minute;
    const { minute: kazna } = ucinakOcjene('prolaz') as { minute: number };
    expect(rezerva).toBeGreaterThanOrEqual(4 * kazna);
    expect(rezerva).toBeLessThan(5 * kazna);
    expect(stanje).toMatchObject({ kulen: 100 });
    expect(stanje.novac).toBeGreaterThan(20);
  });
});

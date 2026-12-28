/// <reference types="vite/client" />
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sirinaTeksta } from '../src/grafika/font';
import registar from '../src/grafika/registar.ts?raw';
import dvor from '../src/podaci/dvor.json';
import likovi from '../src/podaci/likovi.json';
import { igra } from '../src/sustavi/stanje';
import { naklona, nakonMiniIgre, zapamti } from '../src/sustavi/tajna';
import { izracunajBodove } from '../src/sustavi/bodovi';
import type { ImeMjesta } from '../src/sustavi/mjesto';
import { obrisi, pohraniSamoUMemoriju } from '../src/sustavi/pohrana';
import { novoStanje } from '../src/sustavi/pravila';
import { provjeriZapis, type Zapis } from '../src/sustavi/spremanje';
import { oznaka, tragDoTajne, type Oznaka } from '../src/sustavi/trag';
import { dodajUZbirku, prosaoIgru } from '../src/sustavi/zbirka';

// Stanje igre javlja promjene preko Phaserova odašiljača; ovdje ih nitko ne sluša.
vi.mock('phaser', () => ({ default: { Events: { EventEmitter: class { emit(): void {} } } } }));

pohraniSamoUMemoriju();
beforeEach(() => obrisi('zbirka'));

const zapis = (mjesto: ImeMjesta, gotovaMiniIgra: boolean, pecat: boolean, ...oznake: Oznaka[]): Zapis => ({
  vrsta: 'igra',
  mjesto,
  gotovaMiniIgra,
  stanje: { ...novoStanje(), suveniri: pecat ? ['fuji'] : [], obavljeno: oznake.map(oznaka) },
});
const NAKLONI: Oznaka[] = ['naklon-1', 'naklon-2', 'naklon-3'];
const ISPOCETKA = { koraci: [false, false, false], jos: false };

describe('pomoć za tajni level', () => {
  it('nudi se tek nakon prvog završetka, a sam suvenir nije dovoljan', () => {
    expect(prosaoIgru()).toBe(false);
    dodajUZbirku('suveniri', 'fuji');
    expect(prosaoIgru()).toBe(false);
    dodajUZbirku('zavrseci', 'mol');
    expect(prosaoIgru()).toBe(true);
  });

  it('bez čitljive spremljene igre sve kreće od početka', () => {
    expect(tragDoTajne({ vrsta: 'nema' })).toEqual(ISPOCETKA);
    expect(tragDoTajne({ vrsta: 'ostecena' })).toEqual(ISPOCETKA);
  });

  it('prati pečat, tri naklona i lampion', () => {
    expect(tragDoTajne(zapis('tokio', false, false))).toEqual({ koraci: [false, false, false], jos: true });
    expect(tragDoTajne(zapis('fuji', true, true))).toEqual({ koraci: [true, false, false], jos: true });
    expect(tragDoTajne(zapis('xian', false, true, 'naklon-1'))).toEqual({ koraci: [true, false, false], jos: true });
    expect(tragDoTajne(zapis('xian', true, true, ...NAKLONI))).toEqual({ koraci: [true, true, false], jos: true });
    expect(tragDoTajne(zapis('xian', true, true, ...NAKLONI, 'usao'))).toEqual({ koraci: [true, true, true], jos: true });
  });

  it.each([
    ['pečat je ostao na Fujiju', zapis('fuji', true, false)],
    ['ratnik nije dobio sva tri naklona prije mini igre', zapis('xian', true, true, 'naklon-1')],
    ['lampion je odbijen', zapis('xian', true, true, ...NAKLONI, 'odbio')],
    ['dvor je već iza njega', zapis('xian', true, true, ...NAKLONI, 'usao', 'gotovo')],
    ["Xi'an je daleko iza", zapis('hong-kong', false, true, ...NAKLONI)],
  ])('šalje u novu igru kad: %s', (_opis, spremljena) => expect(tragDoTajne(spremljena)).toEqual(ISPOCETKA));

  it('ništa s tog puta ne ulazi u bodove, a igra se i dalje može učitati', () => {
    const prije = { ...novoStanje(), minute: 1500, kulen: 70 };
    const poslije = { ...prije, obavljeno: [...NAKLONI, 'usao', 'hua', 'car', 'slozeno', 'cijel', 'kulen', 'gotovo'].map((o) => oznaka(o as Oznaka)) };
    expect(izracunajBodove(poslije)).toEqual(izracunajBodove(prije));
    expect(provjeriZapis({ verzija: 1, mjesto: 'xian', gotovaMiniIgra: true, stanje: poslije }).vrsta).toBe('igra');
  });
});

describe('put do dvora i natrag', () => {
  it('lampion čeka samo onoga tko se ratniku naklonio triput, i samo jednom', () => {
    igra.novaIgra();
    expect(nakonMiniIgre('xian')).toEqual(['Karta', { iz: 'xian' }]);
    zapamti('naklon-1');
    zapamti('naklon-2');
    expect([naklona(), nakonMiniIgre('xian')[0]]).toEqual([2, 'Karta']);
    zapamti('naklon-3');
    expect(nakonMiniIgre('xian')).toEqual(['Lampion', { smjer: 'odlazak' }]);
    expect(nakonMiniIgre('chengdu')[0]).toBe('Karta');
    zapamti('usao');
    expect(nakonMiniIgre('xian')[0]).toBe('Dvor');
    zapamti('gotovo');
    expect(nakonMiniIgre('xian')[0]).toBe('Karta');
  });

  it('tko odbije lampion, putuje dalje, a iz Hong Konga se ide na trk', () => {
    igra.novaIgra();
    for (const o of [...NAKLONI, 'odbio'] as const) zapamti(o);
    expect(nakonMiniIgre('xian')[0]).toBe('Karta');
    expect(nakonMiniIgre('hong-kong')).toEqual(['Trk', {}]);
  });
});

describe('dvor cara', () => {
  type Recenica = { tko: string | null; tekst: string; slika?: string; ako?: string };
  const recenice = (x: unknown): Recenica[] => (typeof x !== 'object' || x === null ? [] : 'tko' in x && 'tekst' in x ? [x as Recenica] : Object.values(x).flatMap(recenice));
  const sve = recenice(dvor);

  it('govore samo likovi koji postoje, sve slike imaju crtež, a rečenica stane u okvir', () => {
    for (const { tko, tekst, slika } of sve) {
      if (tko !== null) expect(Object.keys(likovi)).toContain(tko);
      if (slika) expect(registar).toContain(`'${slika}': {`);
      expect(sirinaTeksta(tekst), tekst).toBeLessThan(3 * 246 - 60);
    }
  });

  it('car ima barem šest rečenica, a majstorica i pisar barem tri; Sir Jozo nijednu', () => {
    const broj = (lik: string) => sve.filter(({ tko }) => tko === lik).length;
    expect(broj('car')).toBeGreaterThanOrEqual(6);
    for (const lik of ['hua', 'wen']) expect(broj(lik), lik).toBeGreaterThanOrEqual(3);
    expect(Object.keys(likovi)).not.toContain('jozo');
  });

  it('Su nakon povratka spomene kako su ratnici složeni, i to točno jednom', () => {
    for (const kako of ['cijel', 'krivo'] as const) {
      const cuje = dvor.lampion.su.filter((r) => !('ako' in r) || r.ako === oznaka(kako));
      expect(cuje.filter(({ tko }) => tko === 'su').length).toBe(3);
    }
  });

  it('upute i opisi u mraku stanu na ekran', () => {
    const { lampion, sat, uputa, hua, wen, jozo, car, ratnik, poslije, mama } = dvor;
    const redci = (tekst: string) => tekst.split('\n');
    for (const t of [lampion.put, lampion.povratak].flatMap(redci)) expect(sirinaTeksta(t), t).toBeLessThan(300);
    for (const t of [uputa, hua.uputa, wen.uputa, jozo.uputa, car.uputa, ratnik.uputa, poslije.uputa, poslije.obavijest].flatMap(redci)) expect(sirinaTeksta(t), t).toBeLessThan(230);
    for (const t of [lampion.pitanje, lampion.skreni, lampion.odbij, car.zaglavlje, car.slozi, car.razgledaj, mama.zaglavlje]) expect(sirinaTeksta(t), t).toBeLessThan(260);
    expect(sirinaTeksta(sat)).toBeLessThan(90);
  });
});

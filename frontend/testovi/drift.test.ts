/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import poslovi from '../src/podaci/poslovi.json';
import { CILJ, Drift, iduciZavoj, POLA_CESTE, STAZA, START, SVIJET, type BrojkeDrifta, type Upravljanje } from '../src/sustavi/drift';
import { ocjenaPoBroju, type Ocjena } from '../src/sustavi/pravila';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { drift } = miniigre;
const lakse = { ...drift, ...drift.lakse };

interface Igrac {
  /** Koliko kasni za onim što vidi, u sekundama. */
  kasni: number;
  /** Koliko radijana najviše pogriješi u procjeni smjera. */
  krivo: number;
  /** Koliko u zavoju okrene autić više nego što treba, da ga zanese; bez ručne ne kliže. */
  hrabrost: number;
  rucna: 'zavoj' | 'stalno' | 'nikad';
}
const VOZAC: Igrac = { kasni: 0.1, krivo: 0, hrabrost: 0, rucna: 'nikad' };
const ROBOT: Igrac = { kasni: 0.1, krivo: 0, hrabrost: 0.6, rucna: 'zavoj' };
const SPRETAN: Igrac = { kasni: 0.2, krivo: 0.18, hrabrost: 0.42, rucna: 'zavoj' };
const SPOR: Igrac = { kasni: 0.32, krivo: 0.42, hrabrost: 0.32, rucna: 'zavoj' };

const kutIzmedu = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

function odigraj(igrac: Igrac, brojke: BrojkeDrifta, sjeme: number): Drift {
  const slucaj = sijac(sjeme);
  const igra = new Drift(brojke);
  const red: { kada: number; sto: Upravljanje }[] = [];
  let sada: Upravljanje = { smjer: 0, rucna: false };
  let iduca = 0;
  let greska = 0;
  while (!igra.gotovo) {
    if (igra.vrijeme >= iduca) {
      iduca = igra.vrijeme + 0.09;
      const naprijed = Math.round((22 + igra.brzina * (0.16 + igrac.kasni)) / 4);
      const cilj = STAZA[Math.min(STAZA.length - 1, igra.tocka + naprijed)]!;
      const { zavoj } = STAZA[Math.min(STAZA.length - 1, igra.tocka + Math.round(naprijed * 0.6))]!;
      const rucna = igrac.rucna === 'stalno' || (igrac.rucna === 'zavoj' && zavoj !== 0);
      // Čovjek računa i na volan koji je već okrenuo, a koji još nije djelovao.
      let kut = igra.kut;
      for (let t = igra.vrijeme, i = 0, tada = sada; t < igra.vrijeme + igrac.kasni; t += KADAR) {
        while (red[i] && red[i]!.kada <= t) tada = red[i++]!.sto;
        kut += tada.smjer * (tada.rucna ? brojke.volanRucna : brojke.volan) * KADAR;
      }
      if (slucaj() < 0.25) greska = (slucaj() * 2 - 1) * igrac.krivo;
      const zeli = Math.atan2(cilj.y - igra.y, cilj.x - igra.x) + (rucna ? Math.sign(zavoj) * igrac.hrabrost : 0);
      const razlika = kutIzmedu(zeli, kut) + greska;
      red.push({ kada: igra.vrijeme + igrac.kasni, sto: { smjer: Math.abs(razlika) < 0.12 ? 0 : Math.sign(razlika), rucna } });
    }
    while (red[0] && red[0].kada <= igra.vrijeme) sada = red.shift()!.sto;
    igra.osvjezi(KADAR, sada);
  }
  return igra;
}

const ocjena = (igra: Drift, bodova = drift.bodova): Ocjena => (igra.uCilju ? ocjenaPoBroju(igra.bodova, bodova) : 'lose');
const udio = (igrac: Igrac, brojke: typeof drift = drift) => udioOcjena(40, (sjeme) => ocjena(odigraj(igrac, brojke, sjeme), brojke.bodova));

describe('drift', () => {
  it('staza stane u garažu, a katovi se ne preklapaju', () => {
    for (const { x, y } of STAZA) {
      expect(Math.min(x, SVIJET.sirina - x, y - 16, SVIJET.visina - y)).toBeGreaterThan(POLA_CESTE);
    }
    STAZA.forEach((a, i) => STAZA.slice(i + 40).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(2 * POLA_CESTE + 6)));
  });

  it('tko samo sjedi doklizi uz ogradu, ali bez bodova', () => {
    const igra = new Drift(drift);
    while (!igra.gotovo) igra.osvjezi(KADAR, { smjer: 0, rucna: false });
    expect(igra.udaraca).toBeGreaterThan(0);
    expect(ocjena(igra)).toBe('lose');
  });

  it('staza se može proći bez udarca, u obje težine, i s rezervom', () => {
    for (const brojke of [drift, lakse]) {
      const igra = odigraj(VOZAC, brojke, 1);
      expect(igra.uCilju).toBe(true);
      expect(igra.udaraca).toBe(0);
      expect(igra.vrijeme).toBeLessThan(brojke.trajanje * 0.75);
    }
  });

  it('udarac briše niz, ali ne ono što je već upisano', () => {
    const igra = new Drift(drift);
    while (igra.tocka < 90) igra.osvjezi(KADAR, { smjer: 0, rucna: false });
    igra.upisano = 50;
    let najviseNiz = 0;
    while (!igra.gotovo) {
      const dogadaj = igra.osvjezi(KADAR, { smjer: 1, rucna: true });
      najviseNiz = Math.max(najviseNiz, igra.niz);
      if (dogadaj === 'udarac') break;
    }
    expect(najviseNiz).toBeGreaterThan(0);
    expect([igra.niz, igra.upisano]).toEqual([0, 50]);
  });

  it('vrtnja u krug ne donosi zlato', () => {
    for (const smjer of [-1, 1]) {
      const igra = new Drift(drift);
      while (!igra.gotovo) igra.osvjezi(KADAR, { smjer, rucna: true });
      expect(igra.bodova).toBeLessThan(drift.bodova.prolaz);
    }
  });

  it('od zida se uvijek može maknuti, i kad se gleda ravno u njega', () => {
    const igra = new Drift(drift);
    igra.kut = Math.PI / 2;
    for (let t = 0; t < 2; t += KADAR) igra.osvjezi(KADAR, { smjer: 0, rucna: false });
    for (let t = 0; t < 1.6; t += KADAR) igra.osvjezi(KADAR, { smjer: igra.kut > 0.1 ? -1 : 0, rucna: false });
    expect(Math.abs(igra.kut)).toBeLessThan(0.3);
    expect(igra.brzina).toBeGreaterThan(40);
  });

  it('Jozina strelica pokazuje prvi sljedeći zavoj', () => {
    expect(iduciZavoj(START, 5)).toBeUndefined();
    expect(iduciZavoj(START, 100)).toMatchObject({ smjer: -1, ostro: false });
    expect(iduciZavoj(CILJ)).toBeUndefined();
    const okuka = STAZA.findIndex((t) => Math.abs(t.zavoj) > 1 / 60);
    expect(iduciZavoj(okuka)).toMatchObject({ smjer: 1, ostro: true, za: 0 });
  });

  it('težina: bez klizanja nema prolaza, a s njim je odlično moguće, ali nije zajamčeno', () => {
    const rezultati = { vozac: udio(VOZAC), stalno: udio({ ...SPRETAN, rucna: 'stalno' }), robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      console.log(rezultati);
      const bodovi = (igrac: Igrac) => Array.from({ length: 12 }, (_, i) => odigraj(igrac, drift, i + 1).bodova).sort((a, b) => a - b).join(' ');
      console.log({ robot: bodovi(ROBOT), stalno: bodovi({ ...SPRETAN, rucna: 'stalno' }), spretan: bodovi(SPRETAN), spor: bodovi(SPOR) });
    }
    expect(rezultati.vozac.lose).toBe(1);
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
  });
});

describe('brisanje guma', () => {
  it('i najblatnije gume stignu se obrisati mirnim tempom', () => {
    const { drift: posao } = poslovi;
    for (const p of [posao, { ...posao, ...posao.lakse }]) {
      const potezaUSekundi = (p.cilj * p.poteza.do) / (p.trajanje - p.cilj * (p.odlazi + 0.3));
      expect(potezaUSekundi).toBeLessThan(5);
    }
  });
});

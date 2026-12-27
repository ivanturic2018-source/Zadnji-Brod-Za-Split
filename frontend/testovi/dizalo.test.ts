/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { Dizalo, OKNA_X, type BrojkeDizala, type Okno } from '../src/sustavi/dizalo';
import { ocjenaPoVremenu, type Ocjena } from '../src/sustavi/pravila';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { dizalo } = miniigre;
const lakse = { ...dizalo, ...dizalo.lakse };

interface Lovac {
  /** Koliko treba da vidi da su se vrata otvorila ili da odluči kamo će, u sekundama. */
  kasni: number;
  /** Koliko često izabere bilo koje dizalo umjesto najboljeg. */
  napamet: number;
}
const ROBOT: Lovac = { kasni: 0.05, napamet: 0 };
const SPRETAN: Lovac = { kasni: 0.3, napamet: 0.18 };
const SPOR: Lovac = { kasni: 0.6, napamet: 0.55 };

/** Koliko sekundi do trenutka kad se kabina otvori na katu tako da odande kreće gore; provjerava se vožnjom unaprijed. */
function doGore(b: BrojkeDizala, o: Okno, kat: number): number {
  let t = o.otvoreno;
  let { gdje, smjer } = o;
  if (o.otvoreno && gdje === kat && (smjer > 0 || gdje === o.od) && gdje < o.do) return 0;
  if (!o.otvoreno) {
    const iduci = smjer > 0 ? Math.floor(gdje) + 1 : Math.ceil(gdje) - 1;
    t += Math.abs(iduci - gdje) * o.putuje;
    gdje = iduci;
  }
  for (let i = 0; i < 60; i++) {
    if (gdje >= o.do) smjer = -1;
    if (gdje <= o.od) smjer = 1;
    if (gdje === kat && smjer > 0) return t;
    t += b.stoji + o.putuje;
    gdje += smjer;
  }
  return Infinity;
}

function odigraj({ kasni, napamet }: Lovac, b: BrojkeDizala, sjeme: number): Dizalo {
  const slucaj = sijac(sjeme);
  const igra = new Dizalo(b, slucaj);
  let cilj: Okno | undefined;
  let ceka = 0;
  while (!igra.gotovo) {
    ceka -= KADAR;
    let smjer = 0;
    if (igra.vozi) {
      cilj = undefined;
      const { vozi } = igra;
      // Izlazi se na vrhu okna, ili prije ako odavde nešto uskoro ide još više.
      const vrh = vozi.otvoreno > 0 && (vozi.gdje >= vozi.do || vozi.smjer < 0) && vozi.gdje > 0;
      if (vrh && ceka < -kasni) smjer = vozi.x > 160 ? -1 : 1;
      if (!vrh) ceka = 0;
    } else {
      if (!cilj) {
        const { kat, x } = igra.mate;
        const izbor = igra.okna.filter((o) => o.od <= kat && o.do > kat);
        const ocijeni = (o: Okno) => {
          const put = Math.abs(o.x - x) / b.brzinaMate + kasni;
          let t = doGore(b, o, kat);
          while (t < put) t += (o.do - o.od) * 2 * (o.putuje + b.stoji);
          return (t + (o.do - kat) * (o.putuje + b.stoji)) / (o.do - kat);
        };
        cilj = slucaj() < napamet ? izbor[Math.floor(slucaj() * izbor.length)] : [...izbor].sort((p, q) => ocijeni(p) - ocijeni(q))[0];
        ceka = kasni;
      }
      const odmak = cilj!.x - igra.mate.x;
      const dolje = cilj!.otvoreno > 0 && cilj!.gdje === igra.mate.kat && cilj!.smjer < 0 && cilj!.gdje > cilj!.od;
      // Pred vratima koja idu dolje čeka korak sa strane.
      const doCilja = dolje ? odmak - 18 * Math.sign(odmak || 1) : odmak;
      if (ceka < 0 && Math.abs(doCilja) > 3) smjer = Math.sign(doCilja);
    }
    igra.osvjezi(KADAR, smjer);
  }
  return igra;
}
const ocjena = (igra: Dizalo, prag = dizalo.vrijeme): Ocjena => (igra.stigao ? ocjenaPoVremenu(igra.vrijeme, prag) : 'lose');
const udio = (tko: Lovac, b: BrojkeDizala & { vrijeme: typeof dizalo.vrijeme } = dizalo) => udioOcjena(150, (sjeme) => ocjena(odigraj(tko, b, sjeme), b.vrijeme));

describe('dizalo', () => {
  it('sa svakog kata nešto vodi gore, i nikad se dvije kabine ne sudare u istom oknu', () => {
    for (const b of [dizalo, lakse]) {
      for (let sjeme = 1; sjeme <= 60; sjeme++) {
        const { okna } = new Dizalo(b, sijac(sjeme));
        for (let kat = 0; kat < b.katova; kat++) expect(okna.some((o) => o.od <= kat && o.do > kat), `${sjeme}/${kat}`).toBe(true);
        for (const x of OKNA_X) {
          const redom = okna.filter((o) => o.x === x).sort((p, q) => p.od - q.od);
          for (let i = 1; i < redom.length; i++) expect(redom[i]!.od).toBeGreaterThan(redom[i - 1]!.do);
        }
      }
    }
  });

  it('kabina vozi samo svoj raspon, staje na svakom katu i uvijek je na cijelom broju dok je otvorena', () => {
    const igra = new Dizalo(dizalo, sijac(3));
    for (let t = 0; t < 60; t += KADAR) {
      igra.osvjezi(KADAR, 0);
      for (const o of igra.okna) {
        expect(o.gdje).toBeGreaterThanOrEqual(o.od);
        expect(o.gdje).toBeLessThanOrEqual(o.do);
        if (o.otvoreno) expect(Number.isInteger(o.gdje)).toBe(true);
      }
    }
  });

  it('tko stoji pred vratima uđe, a izađe tek kad se otvore i krene u stranu', () => {
    const igra = new Dizalo(dizalo, sijac(5));
    const okno = igra.okna.find((o) => o.od === 0 && o.do > 1)!;
    igra.mate.x = okno.x;
    while (igra.osvjezi(KADAR, 0) !== 'usao');
    while (okno.otvoreno) igra.osvjezi(KADAR, 0);
    igra.osvjezi(KADAR, 1);
    expect(igra.vozi).toBe(okno);
    while (!okno.otvoreno) igra.osvjezi(KADAR, 0);
    expect(igra.osvjezi(KADAR, 1)).toBe('izasao');
    expect(igra.mate.kat).toBe(okno.gdje);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      const n = (tko: Lovac, b: BrojkeDizala = dizalo) => Array.from({ length: 11 }, (_, i) => Math.round(odigraj(tko, b, i + 1).vrijeme)).sort((p, q) => p - q).join(' ');
      console.log('dizalo', JSON.stringify(rezultati), '\n', n(ROBOT), '|', n(SPRETAN), '|', n(SPOR), '|', n(SPOR, lakse));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
  });
});

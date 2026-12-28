/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { DODIR, OTOK, POLJE, Prijelaz, TRAKE, type BrojkePrijelaza, type Smjer } from '../src/sustavi/prijelaz';
import { ocjenaPoUdarcima, type Ocjena } from '../src/sustavi/pravila';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { prijelaz } = miniigre;

interface Igrac {
  /** Koliko kasni za onim što vidi, u sekundama. */
  kasni: number;
  /** Koliko sekundi najviše pogriješi kad procjenjuje gdje će tko biti. */
  krivo: number;
  /** Koliko često umjesto promišljenog koraka samo krene prema kulenu. */
  zuri: number;
}
const ROBOT: Igrac = { kasni: 0.2, krivo: 0, zuri: 0 };
const SPRETAN: Igrac = { kasni: 0.25, krivo: 0.12, zuri: 0.04 };
const SPOR: Igrac = { kasni: 0.4, krivo: 0.35, zuri: 0.16 };

const PLAN = 0.15;
/** Koliko koraka unaprijed gleda i koliko mogućnosti usput zadrži. */
const DUBINA = 11;
const SNOP = 34;
const REZERVA = 4;
const znak = (n: number) => (Math.abs(n) < 5 ? 0 : Math.sign(n));

/** Prati snop mogućih putova bez sudara i vraća prvi korak onoga koji najviše približi kulenu. */
function smisli(igra: Prijelaz, brzina: number, { x, y }: Smjer, od: number): Smjer {
  const gore = Math.sign(igra.kulen.y - y);
  const izbori: Smjer[] = [{ x: 0, y: gore }, { x: 1, y: gore }, { x: -1, y: gore }, { x: 0, y: 0 }, { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: -gore }];
  type Put = { x: number; y: number; prvi?: Smjer; ocjena: number };
  let snop: Put[] = [{ x, y, ocjena: 0 }];
  for (let i = 0; i < DUBINA; i++) {
    const t = od + i * PLAN;
    const novi = new Map<number, Put>();
    for (const put of snop) {
      for (const s of izbori) {
        const korak = (brzina * PLAN) / Math.max(1, Math.hypot(s.x, s.y));
        const nx = Math.min(POLJE.desno, Math.max(POLJE.lijevo, put.x + s.x * korak));
        const ny = Math.min(POLJE.dolje, Math.max(POLJE.gore - 5, put.y + s.y * korak));
        const kljuc = Math.round(nx / 4) * 1000 + Math.round(ny / 4);
        if (novi.has(kljuc) || igra.dira((put.x + nx) / 2, (put.y + ny) / 2, t + PLAN / 2, REZERVA) || igra.dira(nx, ny, t + PLAN, REZERVA)) continue;
        novi.set(kljuc, { x: nx, y: ny, prvi: put.prvi ?? s, ocjena: -Math.abs(igra.kulen.y - ny) - Math.abs(igra.kulen.x - nx) * 0.5 });
      }
    }
    if (!novi.size) break;
    snop = [...novi.values()].sort((a, b) => b.ocjena - a.ocjena).slice(0, SNOP);
  }
  return snop[0]!.prvi ?? { x: 0, y: 0 };
}

function odigraj(igrac: Igrac, brojke: BrojkePrijelaza, sjeme: number): Prijelaz {
  const slucaj = sijac(sjeme);
  const igra = new Prijelaz(brojke, slucaj);
  const red: { kada: number; smjer: Smjer }[] = [];
  let smjer: Smjer = { x: 0, y: 0 };
  let iduca = 0;
  /** Gdje će Mate biti kad pritisak napokon stigne: dotad vrijedi ono što je već naumio. */
  const ondje = () => {
    let { x, y } = igra.mate;
    let s = smjer;
    for (let t = igra.vrijeme, i = 0; t < igra.vrijeme + igrac.kasni; t += KADAR) {
      while (red[i] && red[i]!.kada <= t) s = red[i++]!.smjer;
      const korak = (brojke.brzinaMate * KADAR) / Math.max(1, Math.hypot(s.x, s.y));
      x = Math.min(POLJE.desno, Math.max(POLJE.lijevo, x + s.x * korak));
      y = Math.min(POLJE.dolje, Math.max(POLJE.gore - 5, y + s.y * korak));
    }
    return { x, y };
  };
  while (!igra.gotovo) {
    if (igra.vrijeme >= iduca) {
      iduca = igra.vrijeme + PLAN;
      const zuri = slucaj() < igrac.zuri;
      red.push({ kada: igra.vrijeme + igrac.kasni, smjer: zuri ? { x: znak(igra.kulen.x - igra.mate.x), y: znak(igra.kulen.y - igra.mate.y) } : smisli(igra, brojke.brzinaMate, ondje(), igrac.kasni + (slucaj() * 2 - 1) * igrac.krivo) });
    }
    while (red[0] && red[0].kada <= igra.vrijeme) smjer = red.shift()!.smjer;
    igra.osvjezi(KADAR, smjer);
  }
  return igra;
}

const ocjena = (igra: Prijelaz): Ocjena => (igra.stigao ? ocjenaPoUdarcima(igra.sudara, prijelaz.udaraca) : 'lose');
const udio = (igrac: Igrac, brojke: BrojkePrijelaza = prijelaz, partija = 40) => udioOcjena(partija, (sjeme) => ocjena(odigraj(igrac, brojke, sjeme)));

describe('prijelaz', () => {
  it('tko stoji na pločniku, ne sudari se ni s kim i ne stigne nikamo', () => {
    const igra = new Prijelaz(prijelaz, sijac(3));
    while (!igra.gotovo) igra.osvjezi(KADAR, { x: 0, y: 0 });
    expect([igra.sudara, igra.prijedeno, igra.stigao]).toEqual([0, 0, false]);
  });

  it('predahnuti se može samo na otoku i na pločnicima', () => {
    for (let i = 1; i < TRAKE.length; i++) if (i !== 3) expect(TRAKE[i]! - TRAKE[i - 1]!).toBeLessThanOrEqual(2 * DODIR.y);
    for (const y of TRAKE) expect(Math.abs(y - OTOK)).toBeGreaterThan(DODIR.y);
    expect(TRAKE[0]! - POLJE.gore).toBeGreaterThan(DODIR.y);
    expect(POLJE.pocetak - TRAKE.at(-1)!).toBeGreaterThan(DODIR.y);
  });

  it('kulen nakon svakog prelaska pobjegne na drugu stranu', () => {
    const igra = new Prijelaz(prijelaz, sijac(5));
    const strane = [igra.kulen.y];
    while (!igra.gotovo) if (igra.osvjezi(KADAR, smisli(igra, prijelaz.brzinaMate, igra.mate, 0)) === 'preko' && !igra.stigao) strane.push(igra.kulen.y);
    expect(strane).toEqual([POLJE.gore, POLJE.pocetak, POLJE.gore]);
  });

  it('svaki raspored može se prijeći bez ijednog sudara i na vrijeme', () => {
    for (const brojke of [prijelaz, { ...prijelaz, ...prijelaz.lakse }]) {
      for (let sjeme = 1; sjeme <= 25; sjeme++) {
        const igra = odigraj({ kasni: 0, krivo: 0, zuri: 0 }, brojke, sjeme);
        expect(igra.stigao, `${sjeme}`).toBe(true);
        expect(igra.sudara, `${sjeme}`).toBeLessThanOrEqual(prijelaz.udaraca.odlicno);
      }
    }
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, { ...prijelaz, ...prijelaz.lakse }) };
    if (import.meta.env.VITE_TEZINA) console.log(rezultati, odigraj(ROBOT, prijelaz, 1).vrijeme);
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.8);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.95);
    expect(rezultati.spor.odlicno).toBeLessThan(0.35);
    expect(rezultati.sporLakse.lose).toBeLessThan(0.15);
    // Simulacija je duga, a uz ostale testove dijeli procesor.
  }, 20000);
});

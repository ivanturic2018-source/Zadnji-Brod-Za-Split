import { describe, expect, it } from 'vitest';
import poslovi from '../src/podaci/poslovi.json';
import { Konop, STRANE } from '../src/sustavi/konop';
import { Ravnoteza } from '../src/sustavi/ravnoteza';
import { KADAR, sijac } from './pomoc';

const uz = <T extends { lakse: object }>(posao: T): T[] => [posao, { ...posao, ...posao.lakse }];

/** Koliko metara očisti tko snijeg prebaci čim hrpa naraste do zadane veličine. */
function lopata(p: typeof poslovi.fuji, prebaciNa: number): number {
  let [x, hrpa, baca] = [0, 0, 0];
  for (let t = 0; t < p.trajanje; t += KADAR) {
    baca = Math.max(0, baca - KADAR);
    if (baca) continue;
    if (hrpa >= prebaciNa) [baca, hrpa] = [p.baca + hrpa * p.bacaHrpu, 0];
    else if (hrpa < p.najvise) {
      const korak = (p.brzina / (1 + hrpa * p.otpor)) * KADAR;
      x += korak;
      hrpa += korak * p.raste;
    }
  }
  return Math.floor(x / 10);
}

/** Dokle digne zmaja tko špagu pušta kod zadane napetosti, a na vjetar reagira s ovolikim zakašnjenjem. */
function zmaj(p: typeof poslovi.peking, pustiNa: number, kasni: number): { visina: number; puklo: boolean } {
  let [visina, napetost, najvise, vuce] = [4, 0, 0, true];
  const krug = (p.zapuh.svakih.od + p.zapuh.svakih.do) / 2 + p.zapuh.traje;
  for (let t = 0; t < p.trajanje; t += KADAR) {
    const puse = t % krug > krug - p.zapuh.traje;
    const zna = t > kasni && (t - kasni) % krug > krug - p.zapuh.traje;
    vuce = !zna && napetost < (vuce ? pustiNa : pustiNa * 0.4);
    napetost = Math.max(0, napetost + ((vuce ? p.zateze : -p.popusta) + (puse ? p.zapuh.jacina * (vuce ? 1 : 0.35) : 0)) * KADAR);
    najvise = Math.max(najvise, napetost);
    visina += (vuce ? p.dize : puse ? 3 : -p.tone) * KADAR;
  }
  return { visina, puklo: najvise >= 100 };
}

describe('sitni poslovi', () => {
  it('zmaj: tko na vrijeme popušta, digne ga dovoljno visoko, a tko samo vuče, pukne mu špaga', () => {
    for (const p of uz(poslovi.peking)) {
      const pazljiv = zmaj(p, 55, 0.3);
      expect(pazljiv.puklo).toBe(false);
      expect(pazljiv.visina).toBeGreaterThan(p.cilj);
      expect(zmaj(p, Infinity, Infinity).puklo).toBe(true);
    }
  });

  it('etikete: kutija dođe dovoljno i za onoga tko svaku četvrtu propusti', () => {
    for (const p of uz(poslovi.sangaj)) {
      // Prva stiže već na početku, a zadnja mora stići do pečata prije kraja.
      const stigne = Math.floor((p.trajanje - 206 / p.brzina) / p.razmak) + 2;
      expect(stigne * 0.75).toBeGreaterThan(p.cilj);
      // Prolazak kroz polje traje dovoljno da se stigne pritisnuti.
      expect((p.polje * 2) / p.brzina).toBeGreaterThan(0.35);
    }
  });

  it('snijeg: tko ga na vrijeme prebacuje, stigne i s rezervom, a tko samo gura, zapne', () => {
    for (const p of uz(poslovi.fuji)) {
      for (const naHrpi of [0.35, 0.6, 1]) expect(lopata(p, naHrpi), `${naHrpi}`).toBeGreaterThan(p.cilj);
      expect(lopata(p, Infinity)).toBeLessThan(p.cilj);
    }
  });

  it('keksi: i tko svaki drugi put propusti sredinu, stigne složiti toranj', () => {
    const [ZAMAH, STANKA] = [74, 0.08];
    for (const p of uz(poslovi.nara)) {
      let t = 0;
      for (let i = 0; i < p.cilj; i++) t += (i % 2 ? 1 : 3) * (ZAMAH / (p.brzina + i * p.ubrzanje)) + p.pada + STANKA;
      expect(t).toBeLessThan(p.trajanje);
    }
  });

  it('narudžbe: i tko svaki put trči preko pola terase, uz pola sekunde razmišljanja, stigne', () => {
    const POLA_TERASE = 110;
    for (const p of uz(poslovi.osaka)) expect(p.cilj * (0.5 + POLA_TERASE / p.brzina + p.predah)).toBeLessThan(p.trajanje);
  });

  it('opeke: i tko broji polako i jednom pogriješi, stigne do cilja', () => {
    for (const p of uz(poslovi.zid)) {
      // Pola sekunde snalaženja i petina sekunde po opeki, za prosječnu hrpu.
      const poHrpi = 0.5 + 0.2 * ((p.opeka.od + p.opeka.do) / 2) + p.predah;
      expect(p.cilj * poHrpi + poHrpi + p.kazna).toBeLessThan(p.trajanje);
    }
  });

  it('rezanci: jedan potez ne može preskočiti zeleno, a cilj se stigne i uz jedno pucanje', () => {
    const [POTEZ, ODLUKA] = [0.24, 0.35];
    for (const p of uz(poslovi.xian)) {
      expect(p.zeleno.do - p.zeleno.od).toBeGreaterThan(p.potez.do);
      const poteza = Math.ceil((p.zeleno.od - 10) / ((p.potez.od + p.potez.do) / 2 - p.steze * POTEZ));
      const jedno = poteza * POTEZ + ODLUKA + p.predah;
      // Pucanje poništi jedno presavijanje, pa ga treba ponoviti.
      expect((Math.log2(p.cilj) + 2) * jedno + p.puklo).toBeLessThan(p.trajanje);
      expect(2 ** Math.round(Math.log2(p.ukupno))).toBe(p.ukupno);
    }
  });

  it('bambus: tko ga ispravlja uz kašnjenje, donese dovoljno, a tko ne dira, ne donese', () => {
    const donese = (p: typeof poslovi.chengdu, kasni: number, sjeme: number) => {
      const teret = new Ravnoteza(p, sijac(sjeme));
      const povijest: number[] = [];
      let broj = p.ukupno;
      let prije = 0;
      for (let t = 0; t < p.trajanje; t += KADAR) {
        povijest.push(teret.nagib + (teret.nagib - prije) * 14);
        prije = teret.nagib;
        const vidi = povijest[povijest.length - 1 - Math.round(kasni / KADAR)] ?? 0;
        if (teret.osvjezi(KADAR, kasni === Infinity || Math.abs(vidi) < 0.1 ? 0 : -Math.sign(vidi))) broj = Math.max(0, broj - 1);
      }
      return broj;
    };
    for (const p of uz(poslovi.chengdu)) {
      const uspjelo = Array.from({ length: 40 }, (_, i) => donese(p, 0.2, i + 1)).filter((broj) => broj >= p.cilj).length;
      expect(uspjelo).toBeGreaterThan(32);
      for (let sjeme = 1; sjeme <= 10; sjeme++) expect(donese(p, Infinity, sjeme)).toBeLessThan(p.cilj);
    }
  });

  it('nosač: tko drži motku uz kašnjenje, popne se dovoljno, a tko ne dira, zapne', () => {
    const stuba = (p: typeof poslovi.chongqing, kasni: number, sjeme: number) => {
      const teret = new Ravnoteza(p, sijac(sjeme));
      const povijest: number[] = [];
      let [prijedeno, prije] = [0, 0];
      for (let t = 0; t < p.trajanje; t += KADAR) {
        povijest.push(teret.nagib + (teret.nagib - prije) * 14);
        prije = teret.nagib;
        const vidi = povijest[povijest.length - 1 - Math.round(kasni / KADAR)] ?? 0;
        teret.osvjezi(KADAR, kasni === Infinity || Math.abs(vidi) < 0.1 ? 0 : -Math.sign(vidi));
        if (Math.abs(teret.nagib) < p.granica) prijedeno += p.hod * KADAR;
      }
      return prijedeno;
    };
    for (const p of uz(poslovi.chongqing)) {
      const uspjelo = Array.from({ length: 40 }, (_, k) => stuba(p, 0.2, k + 1)).filter((broj) => broj >= p.cilj).length;
      expect(uspjelo).toBeGreaterThan(32);
      for (let sjeme = 1; sjeme <= 10; sjeme++) expect(stuba(p, Infinity, sjeme)).toBeLessThan(p.cilj);
    }
  });

  it('staklo: majmun dodaje dovoljno otisaka, a stigne i tko svaki put prijeđe tri ploče', () => {
    for (const p of uz(poslovi.zhangjiajie)) {
      expect(2 + p.trajanje / p.novi).toBeGreaterThan(p.cilj * 1.5);
      // Pogled, tri pritiska i brisanje.
      expect(p.cilj * (0.45 + 3 * 0.17 + 0.25)).toBeLessThan(p.trajanje);
      expect(p.najvise).toBeGreaterThan(2);
    }
  });

  it('mreže: i tko svaki čvor gleda tri četvrtine sekunde i dvaput pogriješi, stigne', () => {
    for (const p of uz(poslovi.guilin)) expect(p.cilj * 0.75 + Math.floor(p.cilj / p.poMrezi) * p.novaMreza + 2 * p.zapetljan).toBeLessThan(p.trajanje);
  });

  it('konop: tko drži polagan ritam, stigne, a tko stane, konop mu klizi natrag', () => {
    for (const p of uz(poslovi['hong-kong'])) {
      const mota = (razmak: number) => {
        const konop = new Konop(p);
        let [doIduceg, i] = [razmak, 2];
        for (let t = 0; t < p.trajanje; t += KADAR) {
          konop.osvjezi(KADAR);
          doIduceg -= KADAR;
          if (doIduceg > 0) continue;
          doIduceg = razmak;
          konop.povuci(konop.iduca ?? STRANE[i % 4]!);
          i++;
        }
        return konop.namotaja;
      };
      expect(mota(0.38)).toBeGreaterThanOrEqual(p.cilj);
      expect(mota(p.popusta + 0.1)).toBeLessThan(2);
    }
  });

  it('konop: kreće s bilo koje strane, ali samo u jednom smjeru', () => {
    const konop = new Konop({ popusta: 1 });
    expect(konop.povuci('dolje')).toBe(true);
    expect(konop.povuci('desno')).toBe(false);
    for (const strana of ['lijevo', 'gore', 'desno'] as const) expect(konop.povuci(strana)).toBe(true);
    expect(konop.namotaja).toBe(1);
  });

  it('lišće: cilj ostavlja barem trećinu listova na miru', () => {
    for (const p of uz(poslovi.kyoto)) expect(p.cilj).toBeLessThanOrEqual((p.ukupno * 2) / 3);
  });
});

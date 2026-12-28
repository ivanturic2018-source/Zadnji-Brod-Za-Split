import { OSNOVNE } from './palete';
import type { Platno } from './platno';

const O = OSNOVNE.obrub;
const PAPIR = '#f7f1df';
const SIJEDA = '#8d83a3';
const KAPUT = { osnovni: '#8a7a5a', svijetli: '#ab9a74', tamni: '#665a42' };
const SAL = '#b8352f';
const HLACE = '#4a4660';
const KOZA = '#eeb489';
const DRVO = { osnovno: '#a5703f', svijetlo: '#cf9a5c', tamno: '#7a4f2c' };

export const SPAVAC = { sirina: 58, visina: 32 };
/** S pandom u Chengduu. */
export const SPAVAC_SIROKI = { sirina: 74, visina: 48 };
/** Visina ležaja, mjereno od dna slike. */
const SJEDALO = 12;

/** Jastučić za put, s jednom prugom. Uvijek isti. */
export function nacrtajJastucic(p: Platno, x: number, y: number): void {
  p.r(x + 1, y, 10, 8, O).r(x, y + 1, 12, 6, O).r(x + 1, y + 1, 10, 6, '#7fa89a').r(x + 2, y + 1, 7, 1, '#a9cabd').r(x + 5, y + 1, 2, 6, '#f0dfae').r(x + 1, y + 6, 10, 1, '#5d8478');
}

/**
 * Gospodin u kaputu i šalu, na leđima, nosom prema nebu. (x, y) je lijevi rub glave na ležaju.
 * Kad udahne (kadar 1), trbuh se digne, a usta se širom otvore.
 */
export function nacrtajUspavanog(p: Platno, x: number, y: number, dah = 0, jastuk = false): void {
  // Ispod glave jastučić ili smotani rukav
  if (jastuk) nacrtajJastucic(p, x, y - 7);
  else p.r(x, y - 5, 13, 5, O).r(x + 1, y - 4, 11, 4, KAPUT.tamni).r(x + 1, y - 4, 11, 1, KAPUT.osnovni);
  // Noge i cipele, vrhovima uvis
  p.r(x + 33, y - 8, 15, 8, O).r(x + 34, y - 7, 13, 6, HLACE).r(x + 34, y - 7, 13, 1, '#66618a').r(x + 45, y - 13, 6, 13, O).r(x + 46, y - 12, 4, 11, '#8a5232').r(x + 46, y - 12, 1, 11, '#b0714a');
  // Trbuh
  p.r(x + 12, y - 12, 23, 12, O).r(x + 13, y - 11, 21, 10, KAPUT.osnovni).r(x + 13, y - 3, 21, 2, KAPUT.tamni);
  p.r(x + 16, y - 14 - dah, 14, 4 + dah, O).r(x + 17, y - 13 - dah, 12, 4 + dah, KAPUT.osnovni).r(x + 17, y - 13 - dah, 12, 1, KAPUT.svijetli);
  // Ruke sklopljene na trbuhu
  p.r(x + 15, y - 9 - dah, 14, 5, O).r(x + 16, y - 8 - dah, 10, 3, KAPUT.svijetli).r(x + 25, y - 8 - dah, 3, 3, KOZA);
  // Glava iz profila: tjeme lijevo, brada desno
  p.r(x + 1, y - 14, 11, 12, O).r(x, y - 12, 13, 8, O).r(x + 2, y - 13, 9, 10, KOZA).r(x + 1, y - 11, 11, 7, KOZA).r(x + 2, y - 5, 8, 2, SIJEDA).r(x + 5, y - 7, 2, 2, '#d99a70');
  // Nos, sklopljeno oko, brk i usta
  p.r(x + 5, y - 16, 4, 3, O).r(x + 6, y - 15, 2, 3, KOZA).r(x + 3, y - 12, 1, 3, O).r(x + 1, y - 13, 1, 2, SIJEDA);
  p.r(x + 8, y - 15, 3, 4, O).r(x + 8, y - 14, 2, 4, SIJEDA);
  p.r(x + 10, y - 13, 2 + dah, 3 + dah, O).r(x + 10, y - 13, 1 + dah, 2 + dah, '#7a2338');
  // Šal, s krajem koji visi
  p.r(x + 11, y - 11, 4, 11, O).r(x + 12, y - 10, 2, 9, SAL).r(x + 11, y - 1, 4, 6, O).r(x + 12, y - 1, 2, 5, SAL);
}

type Podloga = (p: Platno, y: number) => void;

const klupa = (osnovna: string, svijetla: string): Podloga => (p, y) => {
  for (const v of [y - 15, y - 9]) p.r(1, v, 56, 4, O).r(2, v + 1, 54, 2, osnovna).r(2, v + 1, 54, 1, svijetla);
  for (const x of [5, 49]) p.r(x, y - 15, 4, 27, O).r(x + 1, y - 14, 2, 25, '#6b6486');
  p.r(0, y, 58, 4, O).r(1, y + 1, 56, 2, osnovna).r(1, y + 1, 56, 1, svijetla);
};
const lezaljka = (a: string, b: string): Podloga => (p, y) => {
  p.r(0, y, 58, 4, O);
  for (let x = 1; x < 57; x += 6) p.r(x, y + 1, 3, 2, a).r(x + 3, y + 1, Math.min(3, 57 - x - 3), 2, b);
  for (const x of [5, 48]) p.r(x, y + 3, 4, 9, O).r(x + 1, y + 3, 2, 8, DRVO.svijetlo);
};
const kovcezi: Podloga = (p, y) => {
  p.r(0, y, 58, 6, O).r(1, y + 1, 56, 4, '#3f7a8a').r(1, y + 1, 56, 1, '#66a6b4').r(3, y + 5, 24, 7, O).r(4, y + 6, 22, 5, '#c4643a').r(30, y + 5, 25, 7, O).r(31, y + 6, 23, 5, '#7a5aa8').r(13, y + 7, 5, 2, '#ffc247').r(40, y + 7, 5, 2, '#ffc247').r(24, y + 2, 9, 2, '#ffc247');
};

/** Na čemu leži u kojem mjestu. Gdje ga ovdje nema, vozi se vlakom. */
const PODLOGE = {
  tokio: klupa('#3f6cb8', '#6f9cec'),
  nara: klupa('#4f8f4a', '#7fc46a'),
  zid: lezaljka('#3f7a5a', '#f2c04a'),
  'hong-kong': kovcezi,
  brod: lezaljka('#2f6fb8', PAPIR),
  mol: kovcezi,
} satisfies Record<string, Podloga>;

export const nacrtajSpavaca =
  (mjesto: keyof typeof PODLOGE) =>
  (p: Platno, kadar: number): void => {
    const y = SPAVAC.visina - SJEDALO;
    PODLOGE[mjesto](p, y);
    nacrtajUspavanog(p, 4, y, kadar, mjesto === 'brod' || mjesto === 'mol');
  };

/** Pandi na trbuhu. Oboje spavaju, a nitko ne zna tko je prvi počeo. */
export function nacrtajSpavacaChengdu(p: Platno, kadar: number): void {
  const [bijelo, sjena, crno] = ['#fbf6ea', '#d9d2c8', '#3a3044'];
  const dno = SPAVAC_SIROKI.visina;
  for (const x of [9, 28]) p.krug(x, dno - 40, 5, O).krug(x, dno - 40, 4, crno);
  p.krug(18, dno - 15, 16, O).krug(18, dno - 15, 15, bijelo).r(10, dno - 4, 18, 3, sjena);
  p.krug(18, dno - 31, 12, O).krug(18, dno - 31, 11, bijelo);
  for (const x of [13, 23]) p.krug(x, dno - 32, 3, crno).r(x - 1, dno - 31, 3, 1, '#c9c0d4');
  p.r(17, dno - 28, 3, 2, O).r(18, dno - 25, 1, 1, O);
  p.r(22, dno - 3, 48, 3, O).r(23, dno - 3, 46, 2, '#7fc46a');
  nacrtajUspavanog(p, 20, dno - 3, kadar);
  // Šapa preko kaputa
  p.r(6, dno - 11, 12, 9, O).r(7, dno - 10, 10, 7, crno).krug(8, dno - 5, 5, O).krug(8, dno - 5, 4, crno).krug(8, dno - 5, 2, '#8a7a94');
}

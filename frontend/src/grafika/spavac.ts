import { OSNOVNE } from './palete';
import type { Platno } from './platno';

const O = OSNOVNE.obrub;
const PAPIR = '#f7f1df';
const KAPUT = { osnovni: '#8a7a5a', svijetli: '#ab9a74', tamni: '#665a42' };
const SAL = '#b8352f';
const HLACE = '#4a4660';
const KOZA = '#eeb489';
const DRVO = { osnovno: '#a5703f', svijetlo: '#cf9a5c', tamno: '#7a4f2c' };

export const SPAVAC = { sirina: 48, visina: 44 };
/** S društvom: kipovi u Xi'anu i panda u Chengduu. */
export const SPAVAC_SIROKI = { sirina: 68, visina: 48 };
/** Visina sjedala, mjereno od dna slike. */
const SJEDALO = 12;

/** Jastučić za put, s jednom prugom. Uvijek isti. */
export function nacrtajJastucic(p: Platno, x: number, y: number): void {
  p.r(x + 1, y, 10, 8, O).r(x, y + 1, 12, 6, O).r(x + 1, y + 1, 10, 6, '#7fa89a').r(x + 2, y + 1, 7, 1, '#a9cabd').r(x + 5, y + 1, 2, 6, '#f0dfae').r(x + 1, y + 6, 10, 1, '#5d8478');
}

/**
 * Gospodin u kaputu i šalu, s novinama preko lica. (x, y) su njegovi kukovi na sjedalu.
 * Kad udahne, novine se dignu za jedan piksel.
 */
export function nacrtajUspavanog(p: Platno, x: number, y: number, dah = 0, { noge = true, jastuk = false } = {}): void {
  if (noge) p.r(x + 2, y - 5, 13, 6, O).r(x + 3, y - 4, 11, 4, HLACE).r(x + 10, y - 1, 6, 11, O).r(x + 11, y - 2, 4, 11, HLACE).r(x + 10, y + 8, 9, 4, O).r(x + 11, y + 9, 7, 2, '#8a5232');
  p.r(x - 4, y - 17, 12, 18, O).r(x - 3, y - 16, 10, 16, KAPUT.osnovni).r(x - 3, y - 16, 2, 16, KAPUT.tamni).r(x + 4, y - 14, 1, 13, KAPUT.svijetli).r(x + 7, y - 6, 4, 3, KAPUT.osnovni);
  if (jastuk) nacrtajJastucic(p, x - 9, y - 11);
  p.r(x + 1, y - 10, 10, 4, O).r(x + 1, y - 9, 8, 2, KAPUT.svijetli).r(x + 9, y - 9, 1, 2, KOZA);
  p.r(x - 3, y - 28, 10, 11, O).r(x - 2, y - 27, 8, 9, KOZA).r(x - 2, y - 24, 2, 5, '#8d83a3');
  p.r(x - 4, y - 20, 12, 4, O).r(x - 3, y - 19, 10, 2, SAL).r(x + 5, y - 17, 3, 7, O).r(x + 5, y - 17, 2, 6, SAL);
  const v = y - 29 - dah;
  p.r(x, v, 13, 11, O).r(x + 1, v + 1, 11, 9, PAPIR).r(x + 2, v + 2, 9, 1, '#3a3048').r(x + 2, v + 4, 4, 1, '#a39a8e').r(x + 2, v + 6, 4, 1, '#a39a8e').r(x + 2, v + 8, 4, 1, '#a39a8e').r(x + 7, v + 4, 4, 4, '#8d9ab4').r(x + 6, v + 1, 1, 9, '#ddd3bb');
}

type Podloga = (p: Platno, y: number) => void;

const klupa = (osnovna: string, svijetla: string): Podloga => (p, y) => {
  for (const v of [y - 14, y - 8]) p.r(2, v, 44, 4, O).r(3, v + 1, 42, 2, osnovna).r(3, v + 1, 42, 1, svijetla);
  for (const x of [5, 39]) p.r(x, y - 14, 4, 26, O).r(x + 1, y - 13, 2, 24, '#6b6486');
  p.r(1, y, 46, 4, O).r(2, y + 1, 44, 2, osnovna).r(2, y + 1, 44, 1, svijetla);
};
const lezaljka = (a: string, b: string): Podloga => (p, y) => {
  for (let i = 0; i < 24; i++) p.r(2 + i * 0.45, y - 22 + i, 11, 1, O).r(3 + i * 0.45, y - 22 + i, 9, 1, i === 0 ? O : i % 6 < 3 ? a : b);
  p.r(11, y, 34, 4, O);
  for (let x = 12; x < 44; x += 6) p.r(x, y + 1, 3, 2, a).r(x + 3, y + 1, x + 6 > 44 ? 1 : 3, 2, b);
  for (const x of [13, 38]) p.r(x, y + 3, 4, 9, O).r(x + 1, y + 3, 2, 8, DRVO.svijetlo);
};
const sanduci = (boja: string, crta: string): Podloga => (p, y) => {
  for (const [x, w] of [[3, 20], [24, 21]] as const) {
    p.r(x, y, w, SJEDALO, O).r(x + 1, y + 1, w - 2, SJEDALO - 2, boja).r(x + 1, y + 5, w - 2, 1, crta).r(x + 1, y + 9, w - 2, 1, crta);
  }
};
const gume: Podloga = (p, y) => {
  for (let i = 0; i < 3; i++) p.r(6 + (i % 2), y + i * 4, 34, 5, O).r(8 + (i % 2), y + 1 + i * 4, 30, 2, '#5a5674').r(8 + (i % 2), y + 1 + i * 4, 30, 1, '#7d78a0');
};
const kovcezi: Podloga = (p, y) => {
  p.r(2, y, 44, 7, O).r(3, y + 1, 42, 5, '#3f7a8a').r(3, y + 1, 42, 1, '#66a6b4').r(5, y + 6, 38, 6, O).r(6, y + 7, 36, 4, '#c4643a').r(20, y + 8, 6, 2, '#ffc247').r(18, y + 2, 9, 2, '#ffc247');
};
const pletena = (osnovna: string, svijetla: string): Podloga => (p, y) => {
  p.r(5, y - 20, 9, 22, O);
  for (let v = y - 19; v < y + 1; v += 3) p.r(6, v, 7, 2, v % 2 ? osnovna : svijetla);
  p.r(5, y, 36, 4, O).r(6, y + 1, 34, 2, svijetla);
  for (const x of [8, 34]) p.r(x, y + 3, 4, 9, O).r(x + 1, y + 3, 2, 8, osnovna);
};

/** Na čemu spava u kojem mjestu. */
const PODLOGE: Record<string, Podloga> = {
  tokio: klupa('#3f6cb8', '#6f9cec'),
  drift: gume,
  fuji: klupa(DRVO.osnovno, '#ffffff'),
  kyoto: klupa(DRVO.tamno, '#d8432f'),
  nara: klupa('#4f8f4a', '#7fc46a'),
  osaka: sanduci('#e8963c', '#b8641f'),
  sangaj: lezaljka('#e0567a', PAPIR),
  peking: pletena('#b8352f', '#e8705f'),
  zid: lezaljka('#3f7a5a', '#f2c04a'),
  zhangjiajie: lezaljka('#3f7a5a', PAPIR),
  guilin: pletena('#7fae5a', '#cfe08a'),
  'hong-kong': kovcezi,
  brod: lezaljka('#2f6fb8', PAPIR),
  mol: kovcezi,
};

export const nacrtajSpavaca =
  (mjesto: keyof typeof PODLOGE | string) =>
  (p: Platno, kadar: number): void => {
    const y = SPAVAC.visina - SJEDALO;
    PODLOGE[mjesto]!(p, y);
    nacrtajUspavanog(p, 15, y, kadar, { jastuk: mjesto === 'brod' || mjesto === 'mol' });
    // Snijeg na novinama: ovdje je već neko vrijeme
    if (mjesto === 'fuji') p.r(15, y - 31 - kadar, 13, 2, '#ffffff').r(11, y - 19, 4, 2, '#ffffff').r(26, y - 7, 5, 2, '#ffffff');
  };

/** Među ratnicima: stoje dva, a treći sjedi. */
export function nacrtajSpavacaXian(p: Platno, kadar: number): void {
  const GLINA = { osnovna: '#b98a62', svijetla: '#d8ab80', tamna: '#8f6644' };
  const dno = SPAVAC_SIROKI.visina;
  for (const x of [2, 50]) {
    p.r(x + 3, dno - 44, 10, 12, O).r(x + 4, dno - 41, 8, 8, GLINA.svijetla).r(x + 6, dno - 45, 5, 4, O).r(x + 7, dno - 44, 3, 3, GLINA.tamna).r(x + 6, dno - 38, 1, 2, O).r(x + 10, dno - 38, 1, 2, O).r(x + 6, dno - 35, 5, 1, GLINA.tamna);
    p.r(x, dno - 32, 16, 20, O).r(x + 1, dno - 31, 14, 18, GLINA.osnovna).r(x + 1, dno - 31, 3, 18, GLINA.svijetla);
    for (let v = dno - 28; v < dno - 14; v += 4) p.r(x + 4, v, 9, 1, GLINA.tamna);
    p.r(x + 2, dno - 13, 5, 13, O).r(x + 9, dno - 13, 5, 13, O).r(x + 3, dno - 13, 3, 12, GLINA.osnovna).r(x + 10, dno - 13, 3, 12, GLINA.osnovna);
  }
  const y = dno - SJEDALO;
  p.r(20, y, 28, SJEDALO, O).r(21, y + 1, 26, SJEDALO - 2, '#d9cfa8').r(21, y + 5, 26, 1, '#a89a70');
  nacrtajUspavanog(p, 29, y, kadar);
}

/** U kabini žičare: vozi se amo-tamo, a kartu je platio jednom. */
export const SPAVAC_ZICARA = { sirina: 52, visina: 72 };
export function nacrtajSpavacaZicara(p: Platno, kadar: number): void {
  p.r(25, 0, 3, 14, O).r(20, 0, 13, 4, O).r(21, 1, 11, 2, '#c9cfdc');
  p.r(2, 12, 48, 54, O).r(3, 13, 46, 52, '#c4352a').r(3, 13, 46, 2, '#f0644a').r(6, 18, 40, 30, O).r(7, 19, 38, 28, '#ffe2a8').r(3, 58, 46, 7, '#7d2028').r(4, 54, 44, 2, '#ffc45a');
  // Viri iznad ruba, sjedi na klupi koja se ne vidi
  p.isjeceno(7, 14, 38, 33, (q) => nacrtajUspavanog(q, 18, 49, kadar, { noge: false }));
  p.r(25, 48, 2, 17, O);
}

/** Zagrljen s pandom. Oboje spavaju, a nitko ne zna tko je prvi počeo. */
export function nacrtajSpavacaChengdu(p: Platno, kadar: number): void {
  const [bijelo, sjena, crno] = ['#fbf6ea', '#d9d2c8', '#3a3044'];
  const dno = SPAVAC_SIROKI.visina;
  for (const x of [40, 59]) p.krug(x, dno - 40, 5, O).krug(x, dno - 40, 4, crno);
  p.krug(48, dno - 15, 16, O).krug(48, dno - 15, 15, bijelo).r(40, dno - 4, 18, 3, sjena);
  p.krug(50, dno - 31, 12, O).krug(50, dno - 31, 11, bijelo);
  for (const x of [45, 55]) p.krug(x, dno - 32, 3, crno).r(x - 1, dno - 31, 3, 1, '#c9c0d4');
  p.r(49, dno - 28, 3, 2, O).r(50, dno - 25, 1, 1, O);
  nacrtajUspavanog(p, 23, dno - 6, kadar, { noge: false });
  p.r(6, dno - 9, 24, 7, O).r(10, dno - 8, 19, 5, HLACE).r(4, dno - 10, 6, 9, O).r(5, dno - 9, 4, 7, '#8a5232');
  // Šapa preko kaputa, i stražnja koja viri naprijed
  p.r(24, dno - 20, 20, 8, O).r(25, dno - 19, 19, 6, crno).r(21, dno - 19, 5, 6, O).r(22, dno - 18, 4, 4, crno);
  p.krug(58, dno - 6, 6, O).krug(58, dno - 6, 5, crno).krug(59, dno - 6, 2, '#8a7a94');
}

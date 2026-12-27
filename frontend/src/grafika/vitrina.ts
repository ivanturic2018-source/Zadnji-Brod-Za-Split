import { OSNOVNE } from './palete';
import type { Platno } from './platno';

const O = OSNOVNE.obrub;
const DRVO = { srednje: '#a5623f', svijetlo: '#d98a5a', tamno: '#7d432f', dubina: '#4a2a2a' };

/** Tajni pretinac je zadnji: zlatan rub i baršun, jer ga nije radio isti stolar. */
const BARSUN = { osnovni: '#7a1f3a', svijetli: '#9c3050', tamni: '#571429' };
/** Police za suvenir iz svakog mjesta i jedan tajni, svaki 32x32. Šire su od ekrana, pa klize. */
export const POLICA = { prva: 4, korak: 35, y: 82, velicina: 32, mjesta: 14, sirina: 494, visina: 43 };
/** Šest uokvirenih slika na zidu iznad vitrine. */
export const OKVIR = { prvi: 7, korak: 52, y: 28, sirina: 46, visina: 36 };

/** Mamin dnevni boravak: tapeta, vitrina s miljeima i ploča na kojoj piše što je što. */
export function nacrtajSobu(p: Platno): void {
  p.r(0, 0, 320, 68, '#ecd3a8');
  for (let x = 0; x < 320; x += 20) p.r(x, 0, 10, 68, '#e2c290');
  for (let i = 0; i < 16; i++) {
    for (let y = i % 2 ? 22 : 30; y < 66; y += 16) {
      const x = i * 20 + 15;
      // Lijevo iznad slika stoji natpis.
      if (y < 28 && x < 96) continue;
      p.r(x - 1, y, 3, 1, '#c4705a').r(x, y - 1, 1, 3, '#c4705a').r(x, y, 1, 1, '#ffe9b0').r(x + 1, y + 2, 1, 2, '#7a9a5a');
    }
  }

  p.r(0, 66, 320, 58, O).r(0, 67, 320, 13, DRVO.srednje).r(0, 67, 320, 1, DRVO.svijetlo).r(0, 78, 320, 2, DRVO.tamno);
  p.r(0, 80, 320, 37, DRVO.tamno).r(0, 117, 320, 6, DRVO.srednje).r(0, 117, 320, 1, DRVO.svijetlo);

  p.r(0, 124, 320, 56, O).r(1, 125, 318, 54, OSNOVNE.ploca).r(1, 125, 318, 1, OSNOVNE.plocaSvijetla);
}

/** Pretinci vitrine u jednom redu. */
export function nacrtajPolicu(p: Platno): void {
  const { sirina, visina, mjesta, prva, korak } = POLICA;
  p.r(0, 0, sirina, visina - 7, DRVO.tamno).r(0, visina - 7, sirina, 6, DRVO.srednje).r(0, visina - 7, sirina, 1, DRVO.svijetlo);
  for (let i = 0; i < mjesta; i++) {
    const x = prva + i * korak;
    if (i === mjesta - 1) {
      p.r(x - 2, 0, 36, 37, O).r(x - 1, 0, 34, 36, '#e8b43c').r(x - 1, 0, 34, 1, '#ffe08a').r(x, 1, 32, 34, BARSUN.osnovni);
      for (let k = 3; k < 32; k += 7) p.r(x + k, 1, 2, 32, BARSUN.tamni).r(x + k - 1, 1, 1, 32, BARSUN.svijetli);
    } else p.r(x - 1, 0, 34, 36, O).r(x, 1, 32, 34, DRVO.dubina);
    // Milje: ispod svega što vrijedi mora biti milje
    for (let k = 0; k < 4; k++) p.krug(x + 4 + k * 8, 36, 3, '#fffaf0').krug(x + 4 + k * 8, 37, 1, '#d9cbd6');
    p.r(x, 33, 32, 3, '#fffaf0');
  }
}

/** Prazno mjesto na polici, s paučinom u kutu. */
export function nacrtajPraznuPolicu(p: Platno): void {
  p.r(0, 0, 32, 32, DRVO.dubina).r(0, 0, 32, 3, '#3a2024');
  p.linija(0, 9, 9, 0, '#7d5a5a').linija(0, 5, 5, 0, '#7d5a5a').linija(0, 0, 7, 7, '#7d5a5a');
  p.tekst('?', 14, 11, '#b98a72');
}

/** Tajni pretinac dok je prazan: prekriven krpom, ispod koje se nešto ocrtava. */
export function nacrtajPrekriveno(p: Platno): void {
  p.trapez(8, 16, 2, 28, 7, 25, O).trapez(9, 14, 3, 26, 8, 24, '#e9dfe6').linija(12, 9, 8, 31, '#c9b9cc').linija(19, 9, 24, 31, '#c9b9cc').linija(16, 12, 16, 31, '#d9cbd6').trapez(10, 6, 5, 6, 9, 12, '#fffaf0');
  for (let x = 3; x < 29; x += 4) p.r(x, 30, 2, 2, '#c4305f');
  p.tekst('?', 14, 13, '#8a5a78');
}

/* ---------- Slike završetaka, 40x30 ---------- */

function nepoznato(p: Platno): void {
  p.r(0, 0, 40, 30, '#8a6a58').r(0, 0, 40, 2, '#6b4f44').tekst('?', 18, 9, '#ecd3a8');
}

/** Kulen na slici, dug koliko treba. */
function mali(p: Platno, x: number, y: number, w: number): void {
  p.r(x, y, w, 5, O).r(x + 1, y + 1, w - 2, 3, '#a82a2f').r(x + 1, y + 1, w - 2, 1, '#dc5642');
  for (let k = x + 4; k < x + w - 1; k += 5) p.r(k, y, 1, 5, '#f3dba8');
}

function covjek(p: Platno, x: number, y: number, gore: string, kosa: string): void {
  p.r(x, y, 4, 4, kosa).r(x + 1, y + 1, 3, 3, '#f6bf8f').r(x - 1, y + 4, 6, 6, gore).r(x, y + 10, 2, 3, '#33456e').r(x + 3, y + 10, 2, 3, '#33456e');
}

/** Riva noću, vatromet i stol za sve. */
function legenda(p: Platno): void {
  p.r(0, 0, 40, 30, '#343087').r(0, 18, 40, 3, '#27407a').r(0, 21, 40, 9, '#e3cfa0');
  for (const [x, y, boja] of [[8, 6, '#ff8fc0'], [20, 4, '#ffd23f'], [32, 7, '#7dffd0']] as const) for (let k = 0; k < 8; k++) p.r(x + Math.cos((k / 8) * 6.28) * 4, y + Math.sin((k / 8) * 6.28) * 3, 1, 1, boja).r(x, y, 1, 1, '#ffffff');
  for (const [i, x] of [1, 7, 28, 34].entries()) covjek(p, x + 1, 14 + (i % 2), ['#e8407a', '#3f8a5a', '#ffc247', '#3f7ac4'][i]!, i % 2 ? '#d8d4de' : '#2a2036');
  p.r(12, 22, 16, 2, '#ffffff').r(13, 24, 14, 4, '#2ba7b8');
  mali(p, 14, 17, 12);
}

/** Kulen na kotačima prolazi ciljem, a cijela šetnica gleda. */
function brzina(p: Platno): void {
  p.r(0, 0, 40, 30, '#83ccf8').r(0, 14, 40, 5, '#2f8fd0').r(0, 19, 40, 11, '#f0d6a0').r(6, 4, 1, 17, O).r(33, 4, 1, 17, O).r(6, 4, 28, 5, '#e8392f');
  for (let x = 7; x < 33; x += 4) p.r(x, 5, 2, 3, '#ffffff');
  mali(p, 11, 17, 18);
  p.r(12, 22, 16, 1, '#8a5232').krug(15, 24, 2, O).krug(25, 24, 2, O).r(2, 19, 6, 1, '#ffffff').r(0, 22, 7, 1, '#ffffff');
}

/** Drugi tanjur i mamin džemper. */
function sin(p: Platno): void {
  p.r(0, 0, 40, 30, '#f5dfae').r(0, 22, 40, 8, '#c9805a').r(4, 4, 11, 9, '#ffffff').r(5, 5, 9, 7, '#83ccf8');
  covjek(p, 12, 9, '#3f8a5a', '#8a5232');
  covjek(p, 25, 8, '#d8643c', '#5a3a4a');
  p.r(11, 15, 6, 1, '#fffaf0').r(4, 20, 32, 2, '#ffffff').r(5, 22, 30, 5, '#e8392f').r(18, 18, 6, 2, '#e3a85a');
  mali(p, 26, 17, 8);
}

/** Dvije medalje na jednom čavlu. */
function medalja(p: Platno): void {
  p.r(0, 0, 40, 30, '#f5dfae').r(12, 3, 16, 23, '#fdeec8').r(19, 3, 2, 3, O);
  for (const [x, traka] of [[15, '#2f63c4'], [24, '#d8432f']] as const) p.linija(20, 5, x, 15, traka).linija(21, 5, x + 1, 15, traka).krug(x, 19, 4, O).krug(x, 19, 3, '#ffc93f').r(x - 1, 17, 2, 1, '#fff0a0');
}

/** Stol na molu, svijeća i svjetla grada. */
function mol(p: Platno): void {
  p.r(0, 0, 40, 30, '#25246a').r(0, 15, 40, 6, '#27407a').r(0, 21, 40, 9, '#6c7084');
  for (const [x, h] of [[1, 9], [7, 13], [13, 8], [20, 14], [27, 10], [33, 12]] as const) {
    p.r(x, 15 - h, 5, h, '#4a4a8a');
    for (let y = 17 - h; y < 14; y += 3) p.r(x + 1, y, 1, 1, '#ffe9a8').r(x + 3, y + 1, 1, 1, '#ff8fc0');
  }
  covjek(p, 7, 14, '#e9683f', '#8a5232');
  covjek(p, 30, 14, '#d8643c', '#5a3a4a');
  p.r(13, 21, 15, 2, '#ffffff').r(14, 23, 13, 5, '#c99a62').r(26, 17, 1, 4, '#ffffff').r(26, 15, 1, 2, '#ffc247');
  mali(p, 15, 17, 9);
}

/** Lonac, kuhača i jedna špaga. */
function kuhar(p: Platno): void {
  p.r(0, 0, 40, 30, '#a9b8c4').r(0, 23, 40, 7, '#6c7488').krug(8, 9, 6, O).krug(8, 9, 5, '#4f86c4').r(4, 10, 9, 3, '#3a6aa0');
  covjek(p, 12, 10, '#ffffff', '#ffffff');
  p.r(11, 7, 6, 4, '#ffffff').r(20, 13, 17, 12, O).r(21, 14, 15, 10, '#a4acc4').r(21, 14, 15, 2, '#d8643c').linija(17, 15, 25, 12, '#8a5232');
  for (let i = 0; i < 8; i++) p.r(27 + i, 11 + (i % 2), 1, 1, '#f3dba8');
  for (const x of [24, 32]) p.r(x, 5, 1, 4, '#ffffff').r(x + 1, 2, 1, 3, '#ffffff');
}

/** Slika svakog završetka po njegovom id-u; dok ga igrač ne otključa, vidi se "nepoznato". */
const SLIKE_ZAVRSETAKA: Record<string, (p: Platno) => void> = {
  nepoznato,
  legenda,
  brzina,
  sin,
  medalja,
  mol,
  kuhar,
};
export const IMENA_SLIKA = Object.keys(SLIKE_ZAVRSETAKA);

/** Uokvirena slika završetka; okvir se crta zadnji i pokrije sve što viri. */
export function nacrtajUokvireno(p: Platno, ime: string): void {
  p.pomaknuto(3, 3, SLIKE_ZAVRSETAKA[ime]!);
  const { sirina: w, visina: h } = OKVIR;
  for (const [x, y, sirina, visina] of [[0, 0, w, 3], [0, h - 3, w, 3], [0, 0, 3, h], [w - 3, 0, 3, h]] as const) {
    p.r(x, y, sirina, visina, '#c9973f');
  }
  p.r(1, 1, w - 2, 1, '#ffe08a').r(1, 1, 1, h - 2, '#ffe08a');
  for (const [rub, a, b] of [[0, w, h], [2, w - 4, h - 4]] as const) {
    p.r(rub, rub, a, 1, O).r(rub, rub + b - 1, a, 1, O).r(rub, rub, 1, b, O).r(rub + a - 1, rub, 1, b, O);
  }
}

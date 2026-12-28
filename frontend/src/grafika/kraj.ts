import { DRVO } from './japan';
import { OSNOVNE } from './palete';
import type { Platno } from './platno';
import { nacrtajKuhinju } from './uvod';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', tamna: '#7d1f2b', spaga: '#f3dba8' };

/* ---------- Paluba Maestrala ---------- */

/** Paluba noću: ograda, žaruljice i pojas s imenom broda. */
export function nacrtajPalubuMaestrala(p: Platno): void {
  p.r(0, 134, 320, 46, O).r(0, 135, 320, 45, '#b07a4a');
  for (let y = 141; y < 180; y += 8) p.r(0, y, 320, 1, '#8a5a34');
  for (let x = 0; x < 320; x += 46) for (let y = 135, i = 0; y < 180; y += 8, i++) p.r(x + (i % 2) * 22, y, 1, 7, '#8a5a34');
  for (const y of [112, 122]) p.r(0, y, 320, 3, O).r(0, y + 1, 320, 1, BIJELA);
  for (let x = 6; x < 320; x += 34) p.r(x, 110, 4, 26, O).r(x + 1, 111, 2, 24, BIJELA);
  // Pojas za spašavanje
  p.krug(292, 122, 12, O).krug(292, 122, 11, '#e8392f').krug(292, 122, 6, O).krug(292, 122, 5, '#2b3f7a');
  for (const [x, y] of [[290, 111], [290, 129], [281, 120], [299, 120]] as const) p.r(x, y, 4, 4, BIJELA);
  // Zid nadgrađa s vratima i natpisom
  p.r(0, 60, 74, 78, O).r(0, 61, 73, 76, '#f3ecd8').r(0, 61, 73, 3, BIJELA).r(0, 128, 73, 9, '#27407a').r(18, 84, 24, 54, O).r(19, 85, 22, 52, '#3f7ac4').krug(30, 97, 5, O).krug(30, 97, 4, '#ffe9a0').tekst('MAESTRAL', 8, 66, '#27407a');
  p.krug(58, 98, 7, O).krug(58, 98, 6, '#e8b43c').krug(58, 98, 4, '#ffe9a0');
  // Žaruljice od nadgrađa do kraja palube
  for (let x = 74; x < 320; x++) {
    const y = 78 + Math.round(Math.sin(((x - 74) % 82) / 82 * Math.PI) * 9);
    p.r(x, y, 1, 1, O);
    if ((x - 74) % 14 === 6) p.r(x - 1, y + 1, 3, 3, '#ffe27a').r(x, y + 1, 1, 1, '#ffffff');
  }
}

/* ---------- Kuhinja tete Kate ---------- */

/** Koliko je kuhinja spuštena, da ploča s razgovorom ne sakrije čavao. */
const STROP = 50;

/** Ista kuhinja kao na početku, samo s više zida, jer sad ima što na njega objesiti. */
export function nacrtajKuhinjuVeliku(p: Platno): void {
  p.r(0, 0, 320, 180, '#c9805a').r(0, 0, 320, STROP, '#f5dfae');
  p.pomaknuto(0, STROP, (q) => nacrtajKuhinju(q));
  for (const [y, pomak] of [[STROP + 99, 0], [STROP + 114, 16]] as const) {
    p.r(0, y, 320, 1, '#a5623f');
    for (let x = pomak; x < 320; x += 40) p.r(x, y, 1, 18, '#a5623f');
  }
}

export function nacrtajStolKuhinja(p: Platno): void {
  p.r(0, 8, 170, 6, O).r(1, 9, 168, 4, BIJELA).r(4, 13, 162, 16, O).r(5, 13, 160, 15, '#e8392f');
  for (let x = 9; x < 164; x += 10) p.r(x, 13, 5, 15, BIJELA);
  p.r(12, 28, 6, 16, O).r(152, 28, 6, 16, O).r(13, 28, 4, 15, DRVO.osnovno).r(153, 28, 4, 15, DRVO.osnovno);
  for (const x of [18, 46, 112, 140]) p.r(x, 5, 18, 4, O).r(x + 1, 5, 16, 3, '#ffffff').r(x + 5, 3, 8, 3, '#e3a85a');
}

/** Kulen na pladnju: gotovo cijeli, upola, samo vrh ili samo špaga. */
export function nacrtajPladanj(p: Platno, kadar: number): void {
  p.r(0, 18, 54, 4, O).r(1, 18, 52, 3, '#c9d3dc').r(1, 18, 52, 1, BIJELA).r(16, 22, 22, 2, O);
  const duljina = [40, 24, 10, 0][kadar]!;
  if (duljina) {
    p.r(7, 5, duljina, 14, O).r(5, 8, duljina + 3, 8, O).r(8, 6, duljina - 2, 12, KULEN.osnovna).r(6, 9, duljina, 6, KULEN.osnovna).r(9, 7, duljina - 4, 2, KULEN.svijetla).r(8, 16, duljina - 2, 2, KULEN.tamna);
    for (let x = 13; x < 5 + duljina; x += 9) p.r(x, 5, 1, 14, KULEN.spaga);
    // Odrezani kraj i kriške koje su ostale od njega
    if (kadar) p.krug(7 + duljina, 12, 6, O).krug(7 + duljina, 12, 5, '#e08a80').r(5 + duljina, 10, 1, 1, BIJELA).r(8 + duljina, 13, 1, 1, BIJELA);
  } else for (let i = 0; i < 26; i++) p.r(12 + i, 15 + Math.round(Math.sin(i * 0.7) * 2), 1, 2, KULEN.spaga);
  p.r(2, 10, 5, 2, KULEN.spaga);
}

/** Čavao na zidu: 0 prazan, 1 dvije medalje, 2 kulen je opet na svom mjestu. */
export function nacrtajCavao(p: Platno, kadar: number): void {
  if (kadar === 1) {
    p.r(0, 0, 36, 40, O).r(1, 1, 34, 38, '#e8b43c').r(4, 4, 28, 32, '#fdeec8');
    for (const [x, traka] of [[12, '#2f63c4'], [24, '#d8432f']] as const) p.linija(x - 4, 5, x, 18, traka).linija(x + 4, 5, x, 18, traka).linija(x - 3, 5, x, 17, traka).linija(x + 3, 5, x, 17, traka).krug(x, 23, 6, O).krug(x, 23, 5, '#ffc93f').krug(x - 1, 22, 2, '#fff0a0');
    return;
  }
  p.r(17, 0, 4, 4, O).r(18, 4, 2, 3, '#8d83a3');
  if (kadar === 2) {
    p.r(18, 5, 1, 5, KULEN.spaga).r(12, 9, 14, 24, O).r(14, 7, 10, 28, O).r(13, 10, 12, 22, KULEN.osnovna).r(15, 8, 8, 26, KULEN.osnovna).r(14, 11, 3, 18, KULEN.svijetla);
    for (const y of [14, 21, 28]) p.r(12, y, 14, 1, KULEN.spaga);
    p.krug(19, 20, 3, O).krug(19, 20, 2, '#ffc93f');
  }
}

/* ---------- Riva ---------- */

/** Natpis dobrodošlice na dva stupa ukopana u Rivu. */
export function nacrtajNatpisRive(p: Platno): void {
  for (const x of [0, 146]) p.r(x, 0, 4, 60, O).r(x + 1, 1, 2, 58, '#c9a06a').r(x + 1, 1, 1, 58, '#e8c48a').r(x - 2, 57, 8, 5, O).r(x - 1, 58, 6, 3, '#9a96a4');
  p.r(0, 2, 150, 17, O).r(1, 3, 148, 15, BIJELA).r(1, 3, 148, 2, '#e8392f').r(1, 16, 148, 2, '#27407a').tekst('DOBRO DOŠAO, KULENE!', 24, 5, '#27407a');
}

export function nacrtajStolRiva(p: Platno): void {
  p.r(0, 8, 96, 5, O).r(1, 9, 94, 3, BIJELA).r(3, 12, 90, 14, O).r(4, 12, 88, 13, BIJELA);
  for (let x = 6; x < 92; x += 12) p.trapez(x, 10, x + 4, 2, 12, 8, '#2ba7b8');
  p.r(10, 26, 5, 8, O).r(81, 26, 5, 8, O);
  for (const x of [8, 76]) p.r(x, 2, 11, 7, O).r(x + 1, 3, 9, 5, '#5f9a7a').r(x + 10, 4, 4, 2, O).r(x + 2, 0, 1, 2, '#ffffff').r(x + 5, -1, 1, 3, '#ffffff');
}

/** Ciljna crta na Rivi: dvije stolice iz kafića i konop. */
export function nacrtajCilj(p: Platno): void {
  for (const x of [0, 46]) p.r(x, 12, 3, 26, O).r(x + 1, 13, 1, 24, '#c9d3dc').r(x, 24, 14, 4, O).r(x + 1, 25, 12, 2, '#e8963c').r(x + 11, 27, 3, 11, O).r(x + 1, 14, 2, 9, '#e8963c');
  p.r(2, 14, 46, 2, '#e8392f').okvir(12, 2, 30, 13, '#27407a', O).tekst('CILJ', 18, 3, '#ffd66a');
}

/* ---------- Mol u Hong Kongu ---------- */

/** Rub mola noću; ispod je voda, a iza svjetla grada. */
export function nacrtajMolNocu(p: Platno): void {
  p.r(0, 138, 320, 42, O).r(0, 139, 320, 41, '#6c7084').r(0, 139, 320, 4, '#9a9eb0').r(0, 143, 320, 1, O);
  for (let x = 10; x < 320; x += 62) p.r(x, 144, 1, 36, '#565a70');
  p.r(0, 160, 320, 1, '#565a70');
  for (const x of [22, 286]) p.r(x, 128, 16, 5, O).r(x + 1, 129, 14, 3, '#8a86b8').r(x + 3, 133, 10, 11, O).r(x + 4, 133, 8, 10, '#5d5a8c');
}

/** Sanduci pretvoreni u stol, sa stolnjakom iz mamine torbe. */
export function nacrtajStolMol(p: Platno): void {
  for (const x of [6, 48, 90]) p.r(x, 16, 38, 24, O).r(x + 1, 17, 36, 22, '#c99a62').r(x + 1, 24, 36, 2, '#8a6a40').r(x + 1, 32, 36, 2, '#8a6a40');
  p.r(0, 10, 134, 6, O).r(1, 11, 132, 4, BIJELA).r(4, 15, 126, 11, O).r(5, 15, 124, 10, BIJELA);
  for (let x = 8; x < 126; x += 12) p.r(x, 15, 5, 10, '#7fb0e8').r(x, 19, 5, 2, BIJELA);
  // Plastične kutije, svijeća i čajnik
  for (const [x, boja] of [[10, '#ff8a62'], [30, '#7fd0a0'], [96, '#7fb0e8']] as const) p.r(x, 3, 17, 8, O).r(x + 1, 4, 15, 6, '#e8f2f6').r(x + 1, 6, 15, 4, '#e3a85a').r(x, 2, 17, 3, O).r(x + 1, 3, 15, 1, boja);
  p.r(120, 2, 4, 9, O).r(121, 3, 2, 8, BIJELA).r(121, -1, 2, 3, '#ffc247');
}

/* ---------- Teretni brod ---------- */

/** Brodska kuhinja: sve je zavareno, osim lonaca. */
export function nacrtajKuhinjuBroda(p: Platno): void {
  p.r(0, 0, 320, 180, '#a9b8c4').r(0, 126, 320, 54, '#6c7488').r(0, 125, 320, 1, O);
  for (let x = 0; x < 320; x += 40) p.r(x, 0, 1, 125, '#8f9fae').r(x + 1, 0, 1, 125, '#c4d0da');
  for (let y = 134; y < 180; y += 12) for (let x = (y % 24) ? 0 : 10; x < 320; x += 20) p.r(x, y, 7, 1, '#8a93a8');
  p.r(0, 18, 320, 5, O).r(0, 19, 320, 3, '#d8a03c');
  // Prozor, polica i viseće tave
  p.krug(48, 60, 20, O).krug(48, 60, 19, '#d8a03c').krug(48, 60, 15, O).krug(48, 60, 14, '#4f86c4').r(35, 64, 27, 8, '#3a6aa0').r(38, 62, 20, 1, '#a4d4f0');
  p.r(88, 40, 96, 4, O).r(89, 41, 94, 2, '#e4ebf2');
  for (const [x, r] of [[100, 8], [122, 7], [144, 9], [166, 7]] as const) p.r(x, 44, 2, 9, O).krug(x + 1, 53 + r, r, O).krug(x + 1, 53 + r, r - 1, '#5a5f74').krug(x - 1, 51 + r, r - 4, '#8f97b0');
  // Štednjak s velikim loncima
  p.r(196, 84, 116, 60, O).r(197, 85, 114, 58, '#e4ebf2').r(197, 85, 114, 4, '#ffffff').r(204, 100, 44, 36, O).r(205, 101, 42, 34, '#3f445c').r(210, 106, 32, 16, '#ff9a4a').r(256, 100, 48, 36, '#c4d0da');
  for (const x of [208, 216, 224, 232]) p.krug(x, 94, 2, '#d8432f');
  for (const [x, w, h] of [[202, 44, 28], [256, 46, 34]] as const) p.r(x, 85 - h, w, h, O).r(x + 1, 86 - h, w - 2, h - 2, '#a4acc4').r(x + 1, 86 - h, w - 2, 3, '#e4ebf2').r(x - 4, 92 - h, 5, 4, O).r(x + w - 1, 92 - h, 5, 4, O).r(x + 5, 82 - h, 3, 5, '#ffffff90').r(x + 18, 78 - h, 3, 8, '#ffffff70').r(x + 30, 81 - h, 3, 5, '#ffffff90');
}

/** Pult s krumpirima; oguljeni su lijevo, a ostali su još dugo ostali. */
export function nacrtajPult(p: Platno): void {
  p.r(0, 14, 150, 6, O).r(1, 15, 148, 4, '#e4ebf2').r(4, 20, 142, 28, O).r(5, 20, 140, 27, '#8f9fae');
  for (const x of [38, 75, 112]) p.r(x, 20, 1, 27, O);
  for (const [x, y] of [[92, 10], [102, 9], [112, 10], [122, 9], [132, 10], [97, 4], [107, 3], [117, 4], [127, 3], [112, -2]] as const) p.krug(x, y, 5, O).krug(x, y, 4, '#b98a52').r(x - 1, y - 1, 1, 1, '#8a6236');
}

/** Paluba kontejneraša u zoru. */
export function nacrtajPalubu(p: Platno): void {
  p.r(0, 146, 320, 34, O).r(0, 147, 320, 33, '#8a4a3f').r(0, 147, 320, 3, '#b86a58');
  for (let x = 0; x < 320; x += 32) p.r(x, 150, 1, 30, '#6f3a34');
  for (const [x, y, boja, tamna] of [[176, 104, '#3f8a5a', '#2a6443'], [250, 104, '#e8643c', '#b8472f'], [214, 62, '#ffc247', '#cf8a2a']] as const) {
    p.r(x, y, 74, 42, O).r(x + 1, y + 1, 72, 40, boja);
    for (let k = x + 5; k < x + 72; k += 6) p.r(k, y + 3, 2, 36, tamna);
  }
  p.r(0, 126, 176, 2, O).r(0, 136, 176, 2, O).r(0, 127, 176, 1, BIJELA);
  for (let x = 4; x < 176; x += 24) p.r(x, 124, 3, 23, O).r(x + 1, 125, 1, 22, BIJELA);
}

/* ---------- Kapetan, dok se ne okrene ---------- */

export function nacrtajKapetanaSLedja(p: Platno): void {
  p.r(4, 17, 8, 7, O).r(5, 17, 3, 5, '#27407a').r(9, 17, 2, 5, '#27407a').r(5, 22, 3, 1, '#8a5232').r(9, 22, 3, 1, '#8a5232');
  p.r(3, 10, 10, 8, O).r(4, 11, 8, 6, '#33456e').r(7, 11, 2, 6, '#ffc247').r(4, 1, 9, 10, O).r(5, 4, 7, 5, '#e8e2ee').r(6, 9, 5, 1, '#f0b080').r(4, 1, 9, 3, O).r(5, 1, 7, 2, '#27407a');
}

export function nacrtajPortretSLedja(p: Platno): void {
  p.r(0, 0, 32, 32, '#2ba7b8').r(0, 24, 32, 8, '#268f9e').trapez(8, 16, 2, 28, 25, 7, O).trapez(9, 14, 3, 26, 26, 6, '#33456e').r(14, 26, 4, 6, '#ffc247');
  p.r(12, 21, 8, 5, O).r(13, 21, 6, 4, '#d99a6c').r(5, 12, 22, 6, O).r(6, 13, 20, 4, '#f0b080').r(7, 5, 18, 18, O).r(8, 8, 16, 14, '#e8e2ee').r(8, 19, 16, 1, '#c4bccb').r(6, 0, 20, 10, O).r(7, 1, 18, 8, '#27407a').r(7, 7, 18, 1, '#ffc247');
}

/** Potvrda s vrha Fujija: tri crte za potpis. */
export function nacrtajPapirSPecatom(p: Platno): void {
  p.r(0, 0, 32, 32, '#a9c9e8').r(5, 1, 22, 30, O).r(6, 2, 20, 28, BIJELA).r(9, 4, 14, 1, '#6b7a9e').r(9, 6, 10, 1, '#a39a8e');
  for (const [i, x] of [8, 14, 20].entries()) {
    p.r(x, 9, 5, 5, '#6b7a9e').r(x + 1, 10, 3, 3, BIJELA);
    if (i < 2) p.linija(x + 1, 12, x + 3, 10, '#27407a');
  }
  p.krug(18, 22, 6, '#d8432f').krug(18, 22, 4, BIJELA).trapez(17, 2, 14, 8, 19, 5, '#d8432f');
}

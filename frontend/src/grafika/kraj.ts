import { DRVO } from './japan';
import { OSNOVNE } from './palete';
import type { Platno } from './platno';
import { nacrtajKuhinju } from './uvod';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', tamna: '#7d1f2b', spaga: '#f3dba8' };

/* ---------- Kabine na brodu ---------- */

/** Dvije kabine u presjeku. Zid je tanak, i to je važno. */
export function nacrtajKabine(p: Platno): void {
  p.r(0, 0, 320, 180, '#1f7288').r(0, 24, 320, 3, '#7fdbe0');
  for (const [x, w] of [[8, 176], [192, 120]] as const) {
    p.r(x, 28, w, 132, O).r(x + 1, 29, w - 2, 130, '#f3e3c0').r(x + 1, 134, w - 2, 25, '#a5623f').r(x + 1, 134, w - 2, 1, O).r(x + 1, 128, w - 2, 6, '#d98a5a');
    for (let k = x + 12; k < x + w - 4; k += 16) p.r(k, 29, 1, 99, '#e3cd9e');
    for (let k = x + 6; k < x + w; k += 22) p.r(k, 135, 1, 24, '#7d432f');
  }
  // Okrugli prozori s morem
  for (const x of [96, 252]) {
    p.krug(x, 66, 19, O).krug(x, 66, 18, '#e8b43c').krug(x, 66, 14, O).krug(x, 66, 13, '#5f78cc');
    for (let y = 68; y < 80; y++) {
      const pola = Math.floor(Math.sqrt(Math.max(0, 169 - (y - 66) ** 2)));
      p.r(x - pola, y, pola * 2 + 1, 1, y % 4 ? '#3a4f9a' : '#6f86cc');
    }
    p.r(x - 5, 58, 1, 1, BIJELA).r(x + 4, 61, 1, 1, BIJELA);
  }
  // Matin krevet
  p.r(14, 108, 64, 5, O).r(14, 98, 5, 46, O).r(15, 99, 3, 44, DRVO.svijetlo).r(74, 108, 5, 36, O).r(75, 109, 3, 34, DRVO.svijetlo).r(19, 109, 55, 14, O).r(20, 110, 53, 5, BIJELA).r(20, 114, 53, 8, '#3f7ac4').r(22, 103, 18, 7, O).r(23, 104, 16, 5, '#ffffff');
  // Mjesto za vozilo, s crtama kao na parkiralištu
  p.r(120, 122, 50, 6, O).r(121, 123, 48, 4, DRVO.svijetlo).r(124, 128, 4, 18, O).r(162, 128, 4, 18, O).r(122, 121, 1, 2, '#ffd23f').r(168, 121, 1, 2, '#ffd23f');
  p.okvir(122, 78, 46, 20, '#27407a', O).tekst('VOZILA', 129, 81, '#ffd66a');
  // Susjedna kabina: isti krevet, zrcalno
  p.r(268, 108, 40, 5, O).r(303, 98, 5, 46, O).r(304, 99, 3, 44, DRVO.svijetlo).r(268, 109, 35, 14, O).r(269, 110, 33, 5, BIJELA).r(269, 114, 33, 8, '#d8643c');
  p.r(170, 30, 8, 5, '#fff2c0').r(228, 30, 14, 5, '#fff2c0');
}

/** Zastor na susjednoj kabini; iza njega netko šuška vrećicom. */
export function nacrtajZastor(p: Platno): void {
  p.r(0, 0, 118, 130, O).r(1, 1, 116, 128, '#c4392f');
  for (let x = 1; x < 117; x += 8) p.r(x, 1, 3, 128, '#e8604a').r(x + 5, 1, 2, 128, '#8f2a2a');
  p.r(0, 0, 118, 5, O).r(1, 1, 116, 3, '#e8b43c').okvir(34, 44, 50, 24, BIJELA, O).tekst('Zauzeto', 41, 50, O);
}

/* ---------- Kuhinja tete Kate ---------- */

/** Koliko je kuhinja spuštena, da ploča s razgovorom ne sakrije čavao. */
const STROP = 50;

/** Ista kuhinja kao na početku, samo s više zida, jer sad ima što na njega objesiti. */
export function nacrtajKuhinjuVeliku(p: Platno): void {
  p.r(0, 0, 320, 180, '#c9805a').r(0, 0, 320, STROP, '#f5dfae');
  p.pomaknuto(0, STROP, (q) => nacrtajKuhinju(q, 0, true));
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

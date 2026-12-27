import { CRIJEP, DRVO, krov, papir, visiLampion } from './japan';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { napisiZnakove } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const TRAVA = { osnovna: '#9cb45a', svijetla: '#b9cc74', tamna: '#74903f' };
const DLAKA = { osnovna: '#b0703f', svijetla: '#d0935a', tamna: '#8a5230', trbuh: '#f0dcb8' };

/* ---------- Kulise: rade i kao pozadina mini igre, pa se točno ponavljaju ---------- */

/** Brda i golemi krov hrama iznad šume. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const val = (x: number, k: number, f = 0) => Math.sin((x / sirina) * Math.PI * 2 * k + f);
  for (let x = 0; x < sirina; x++) {
    const y = 78 - Math.round(val(x, 2) * 10 + val(x, 5, 1) * 4);
    p.r(x, y, 1, 180 - y, '#a4bfa9');
    const y2 = 96 - Math.round(val(x, 3, 2) * 6 + val(x, 7) * 3);
    p.r(x, y2, 1, 180 - y2, '#86a888');
  }
  // Hram: dva krova jedan iznad drugoga i zlatni ukrasi na sljemenu
  const cx = 240;
  p.r(cx - 44, 74, 88, 40, '#e9dcc4');
  for (let x = cx - 40; x < cx + 42; x += 12) p.r(x, 74, 4, 40, '#a5604a');
  for (const [y, w, h] of [[46, 108, 16], [76, 138, 12]] as const) for (let i = 0; i < h; i++) p.r(cx - w / 2 + (1 - (i / h) ** 0.7) * w * 0.2, y + i, w - (1 - (i / h) ** 0.7) * w * 0.4, 1, i < 2 ? '#94a2bc' : '#66769a');
  p.r(cx - 44, 62, 88, 14, '#e9dcc4').r(cx - 30, 42, 60, 5, '#66769a').r(cx - 33, 38, 4, 8, '#e8b43c').r(cx + 29, 38, 4, 8, '#e8b43c').r(cx - 12, 68, 24, 9, '#7a4a3a');
  const rnd = sijac(801);
  for (let x = 6; x < sirina - 6; x += 9) p.krug(x, 112 + rnd() * 5, 6 + rnd() * 3, rnd() < 0.5 ? '#6f9468' : '#7fa474');
  p.r(0, 116, sirina, 64, '#7fa474');
}

function stablo(p: Platno, x: number, dno: number, r: number, boja: string, tamna: string): void {
  p.r(x - 2, dno - r * 1.4, 5, r * 1.4, O).r(x - 1, dno - r * 1.4, 3, r * 1.4 - 1, DRVO.tamno);
  for (const [dx, dy, k] of [[-0.6, -1.6, 0.7], [0.6, -1.5, 0.7], [0, -2.1, 0.85]] as const) p.krug(x + dx * r, dno + dy * r, k * r + 1, O);
  for (const [dx, dy, k] of [[-0.6, -1.6, 0.7], [0.6, -1.5, 0.7], [0, -2.1, 0.85]] as const) p.krug(x + dx * r, dno + dy * r, k * r, tamna).krug(x + dx * r - 1, dno + dy * r - 2, k * r - 2, boja);
}

export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(802);
  for (let x = 0; x < sirina; x++) {
    const y = 128 - Math.round(Math.sin((x / sirina) * Math.PI * 6) * 3);
    p.r(x, y, 1, 180 - y, TRAVA.tamna).r(x, y, 1, 2, TRAVA.osnovna);
  }
  for (let x = 26; x < sirina - 26; x += 44 + rnd() * 26) {
    const [boja, tamna] = [['#6f9a4a', '#4f7a3c'], ['#d98a4a', '#b0643a'], ['#7fa85a', '#5a8446']][Math.floor(rnd() * 3)]! as [string, string];
    stablo(p, Math.round(x), 134 + Math.round(rnd() * 5), 13 + rnd() * 7, boja, tamna);
  }
}

/** Travnjak s pješčanom stazom. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(803);
  p.r(0, 141, sirina, 39, TRAVA.osnovna).r(0, 141, sirina, 1, TRAVA.svijetla);
  for (let i = 0; i < sirina / 3; i++) p.r(rnd() * (sirina - 2), 142 + rnd() * 37, 1, 2 + rnd() * 2, rnd() < 0.5 ? TRAVA.tamna : TRAVA.svijetla);
  p.r(0, 150, sirina, 14, '#e3cd9a').r(0, 150, sirina, 1, '#b89a62').r(0, 164, sirina, 1, '#b89a62');
  for (let i = 0; i < sirina / 6; i++) p.r(rnd() * (sirina - 3), 152 + rnd() * 11, 2, 1, rnd() < 0.5 ? '#cdb47e' : '#f0dfb4');
}

/* ---------- Jeleni ---------- */

export const JELEN = { sirina: 44, visina: 40 };

/** Kadrovi: 0 stoji, 1 trepne, 2 klanja se, 3 i 4 trči, 5 pase, 6 žvače. Gleda udesno. */
export function nacrtajJelena(p: Platno, kadar: number): void {
  const trci = kadar === 3 || kadar === 4;
  const noge = kadar === 3 ? [[5, -4], [11, 3], [23, -3], [28, 5]] : kadar === 4 ? [[8, 3], [10, -3], [25, 3], [27, -2]] : [[7, 0], [11, 0], [23, 0], [27, 0]];
  const skok = kadar === 3 ? -2 : 0;
  for (const [x, pomak] of noge) p.linija(x!, 26 + skok, x! + pomak!, 38, O).linija(x! + 1, 26 + skok, x! + 1 + pomak!, 38, DLAKA.tamna).linija(x! + 2, 26 + skok, x! + 2 + pomak!, 38, O).r(x! + pomak!, 38, 4, 2, O);
  p.r(6, 16 + skok, 26, 13, O).r(4, 18 + skok, 30, 9, O).r(7, 17 + skok, 24, 11, DLAKA.osnovna).r(5, 19 + skok, 28, 7, DLAKA.osnovna).r(8, 17 + skok, 20, 2, DLAKA.svijetla).r(9, 26 + skok, 20, 2, DLAKA.trbuh);
  for (const [x, y] of [[11, 20], [16, 21], [21, 20], [14, 23], [19, 24], [25, 22]] as const) p.r(x, y + skok, 2, 1, DLAKA.trbuh);
  p.r(1, 16 + skok, 5, 6, O).r(2, 17 + skok, 3, 4, BIJELA);
  // Vrat i glava: gore, u naklonu ili u travi
  const [gx, gy] = kadar === 2 ? [35, 20] : kadar === 5 ? [35, 30] : trci ? [34, 7] : [32, 5];
  for (let i = 0; i <= 8; i++) p.krug(29 + ((gx - 29) * i) / 8, 19 + skok + ((gy + 3 - 19 - skok) * i) / 8, 4, O);
  for (let i = 0; i <= 8; i++) p.krug(29 + ((gx - 29) * i) / 8, 19 + skok + ((gy + 3 - 19 - skok) * i) / 8, 3, DLAKA.osnovna);
  p.r(gx - 4, gy - 2, 10, 8, O).r(gx - 3, gy - 1, 8, 6, DLAKA.osnovna).r(gx + 4, gy + 1, 5, 5, O).r(gx + 4, gy + 2, 4, 3, DLAKA.svijetla).r(gx + 7, gy + 2, 1, 1, O);
  p.r(gx - 6, gy - 2, 4, 3, O).r(gx - 5, gy - 2, 2, 2, DLAKA.svijetla);
  if (kadar === 1 || kadar === 2) p.r(gx + 1, gy + 2, 2, 1, O);
  else p.r(gx + 1, gy + 1, 2, 2, O).r(gx + 1, gy + 1, 1, 1, '#ffffff');
  // Rogovi
  p.linija(gx - 1, gy - 2, gx - 4, gy - 8, O).linija(gx, gy - 2, gx - 3, gy - 8, '#e3cfa8').linija(gx - 3, gy - 5, gx, gy - 8, '#e3cfa8').linija(gx + 2, gy - 2, gx + 4, gy - 8, O).linija(gx + 1, gy - 2, gx + 3, gy - 8, '#e3cfa8').linija(gx + 3, gy - 5, gx + 6, gy - 7, '#e3cfa8');
  // Karta za brod mu viri iz usta
  if (kadar === 6) p.r(gx + 6, gy + 3, 9, 6, O).r(gx + 7, gy + 4, 7, 4, BIJELA).r(gx + 8, gy + 5, 5, 1, '#2f63c4');
}

/** Lane: kadar 0 spava sklupčano, 1 podigne glavu. */
export function nacrtajLane(p: Platno, kadar: number): void {
  p.r(3, 5, 20, 10, O).r(1, 7, 24, 7, O).r(4, 6, 18, 8, DLAKA.svijetla).r(2, 8, 22, 5, DLAKA.svijetla).r(4, 12, 18, 2, DLAKA.trbuh);
  for (const [x, y] of [[7, 8], [11, 9], [15, 8], [9, 11], [13, 11]] as const) p.r(x, y, 2, 1, BIJELA);
  const y = kadar ? 0 : 7;
  p.r(18, y, 9, 7, O).r(19, y + 1, 7, 5, DLAKA.svijetla).r(16, y, 4, 3, O).r(17, y + 1, 2, 1, DLAKA.trbuh).r(25, y + 3, 2, 2, O);
  if (kadar) p.r(22, y + 2, 2, 2, O).r(19, 5, 5, 3, DLAKA.svijetla);
  else p.r(21, y + 3, 3, 1, O);
}

/** Broj 7 za razgovor: pristojan, s kartom u ustima. */
export function nacrtajPortretJelena(p: Platno): void {
  p.r(0, 0, 32, 32, '#cfe0a0').r(0, 24, 32, 8, '#b4c98a');
  p.linija(9, 8, 4, 0, O).linija(10, 8, 5, 0, '#e3cfa8').linija(6, 3, 10, 1, '#e3cfa8').linija(22, 8, 27, 0, O).linija(21, 8, 26, 0, '#e3cfa8').linija(25, 3, 21, 1, '#e3cfa8');
  p.trapez(10, 12, 5, 22, 24, 8, O).trapez(11, 10, 6, 20, 25, 7, DLAKA.osnovna);
  p.r(0, 9, 9, 6, O).r(1, 10, 7, 4, DLAKA.svijetla).r(23, 9, 9, 6, O).r(24, 10, 7, 4, DLAKA.svijetla);
  p.trapez(8, 16, 10, 12, 6, 20, O).trapez(9, 14, 11, 10, 7, 18, DLAKA.osnovna).r(12, 8, 8, 3, DLAKA.svijetla);
  p.r(10, 13, 4, 4, O).r(18, 13, 4, 4, O).r(11, 13, 1, 1, '#ffffff').r(19, 13, 1, 1, '#ffffff').r(12, 19, 8, 6, DLAKA.trbuh).r(14, 19, 4, 3, O).r(15, 22, 2, 2, O);
  // Rozeta s brojem i ostatak karte
  p.r(15, 24, 14, 6, O).r(16, 25, 12, 4, BIJELA).r(17, 26, 7, 1, '#2f63c4').krug(7, 27, 4, O).krug(7, 27, 3, '#d8432f').r(6, 25, 3, 1, BIJELA).r(8, 26, 1, 3, BIJELA);
}

/* ---------- Predmeti ---------- */

export function nacrtajStablo(p: Platno): void {
  p.r(30, 56, 11, 42, O).r(31, 56, 9, 41, DRVO.tamno).r(31, 56, 3, 41, DRVO.osnovno).linija(33, 62, 18, 44, O).linija(34, 62, 19, 44, DRVO.osnovno).linija(38, 60, 52, 42, O);
  const grane = [[18, 38, 16], [52, 36, 16], [35, 20, 19], [28, 44, 12], [46, 48, 11]] as const;
  for (const [x, y, r] of grane) p.krug(x, y, r, O);
  for (const [x, y, r] of grane) p.krug(x, y, r - 1, '#b0643a');
  for (const [x, y, r] of grane) p.krug(x - 1, y - 2, r - 4, '#d98a4a').krug(x - 3, y - 5, Math.max(2, r - 10), '#f0b060');
}

/** Znak za posjetitelje: jelen i kako se klanja. Piše "jelen". */
export function nacrtajZnak(p: Platno): void {
  p.r(13, 20, 4, 22, O).r(14, 20, 2, 21, DRVO.svijetlo).r(0, 0, 30, 26, O).r(1, 1, 28, 24, '#f2d23c').r(1, 1, 28, 1, '#ffeb8a');
  napisiZnakove(p, 'jelen', 5, 3, O, true);
  p.r(5, 17, 8, 3, O).r(4, 18, 1, 5, O).r(12, 19, 1, 4, O).r(12, 14, 4, 4, O).r(20, 18, 2, 5, O).r(17, 16, 5, 2, O).krug(16, 17, 1, O);
}

export function nacrtajStandRezanci(p: Platno): void {
  p.r(6, 18, 3, 58, O).r(87, 18, 3, 58, O);
  krov(p, 2, 2, 92, 16, { osnovni: '#3f6a8a', svijetli: '#6f9ab4', tamni: '#2f4f6a' });
  p.r(9, 19, 78, 34, '#ffe2a0').r(9, 19, 78, 1, O).okvir(26, 22, 42, 15, DRVO.tamno, O);
  napisiZnakove(p, 'udon', 31, 26, BIJELA, true);
  p.r(2, 48, 92, 28, O).r(3, 49, 90, 26, DRVO.osnovno).r(3, 49, 90, 4, DRVO.svijetlo);
  for (let x = 10; x < 88; x += 12) p.r(x, 55, 1, 20, DRVO.tamno);
  for (const x of [14, 36, 58]) p.r(x, 41, 14, 8, O).r(x + 1, 42, 12, 6, '#d8432f').r(x + 2, 40, 10, 3, '#fff1c4').r(x + 4, 39, 2, 1, '#7fae5a').r(x + 5, 33, 1, 5, '#ffffffc0').r(x + 9, 31, 1, 6, '#ffffffc0');
  p.r(76, 32, 10, 17, O).r(77, 33, 8, 15, '#8f95a4').r(77, 33, 8, 2, '#c4c9d4');
  visiLampion(p, 4, 26);
}

export function nacrtajSvjetlaRezanaca(p: Platno): void {
  p.r(9, 37, 66, 12, '#ffd98c80').krug(4, 33, 9, '#ff8a4a40').krug(4, 33, 4, '#ffd98cb0');
}

/** Hram s velikim zvonom. */
export function nacrtajHram(p: Platno): void {
  krov(p, 8, 4, 160, 26);
  p.r(22, 30, 132, 16, O).r(23, 31, 130, 14, '#e9dcc4');
  for (let x = 26; x < 152; x += 14) p.r(x, 31, 5, 14, DRVO.crveno);
  krov(p, 2, 42, 172, 15);
  p.r(14, 57, 148, 44, O).r(15, 58, 146, 43, '#c9b08a');
  for (const x of [18, 48, 78, 108, 138]) p.r(x, 57, 9, 44, O).r(x + 1, 58, 7, 42, DRVO.crveno).r(x + 1, 58, 2, 42, DRVO.crvenoSvijetlo);
  for (const x of [27, 57, 117]) papir(p, x, 62, 21, 38, 3, 4);
  // Zvono i greda kojom se udara
  p.r(87, 58, 21, 42, '#4a3a44').r(93, 58, 9, 4, O).r(90, 62, 15, 21, O).r(91, 63, 13, 19, '#7f9a7a').r(92, 63, 3, 19, '#a9c4a0').r(91, 76, 13, 1, O).r(89, 82, 17, 3, O).r(90, 83, 15, 1, '#a9c4a0');
  p.r(6, 99, 164, 9, O).r(7, 100, 162, 3, '#c4c0b4').r(7, 104, 162, 3, '#a4a094');
  for (const x of [38, 133]) p.r(x, 0, 5, 7, O).r(x + 1, 1, 3, 5, '#e8b43c');
}

export function nacrtajSvjetlaHrama(p: Platno): void {
  for (const x of [27, 57, 117]) p.r(x + 1, 63, 19, 36, '#ffe08a80');
}

/** Štand s keksima za jelene; na svakom je svežanj omotan papirom. */
export function nacrtajStandKeksi(p: Platno): void {
  p.r(4, 8, 3, 54, O).r(71, 8, 3, 54, O).r(0, 0, 78, 14, O);
  for (let x = 1; x < 77; x += 10) p.r(x, 1, 5, 11, '#e8b43c').r(x + 5, 1, Math.min(5, 77 - x - 5), 11, BIJELA);
  p.r(0, 34, 78, 28, O).r(1, 35, 76, 26, DRVO.osnovno).r(1, 35, 76, 4, DRVO.svijetlo);
  for (const x of [8, 26, 44]) for (let i = 0; i < 4; i++) p.r(x + (i % 2), 31 - i * 4, 14, 4, O).r(x + 1 + (i % 2), 31 - i * 4, 12, 3, i % 2 ? '#d9a85a' : '#c4903f').r(x + 5 + (i % 2), 31 - i * 4, 4, 3, BIJELA);
  p.r(62, 22, 9, 13, O).r(63, 23, 7, 11, '#8fd4e8').okvir(20, 43, 38, 14, BIJELA, O);
  // Slika na pultu govori kome je namijenjeno
  p.r(30, 49, 10, 4, DLAKA.osnovna).r(39, 46, 4, 4, DLAKA.osnovna).r(31, 53, 1, 3, O).r(38, 53, 1, 3, O).r(40, 44, 1, 2, O).r(42, 44, 1, 2, O);
}

/** Ulaz u park i kućica čuvarice. */
export function nacrtajUlazPark(p: Platno): void {
  p.r(26, 24, 46, 50, O).r(27, 25, 44, 49, '#7a9a5a').r(27, 25, 44, 2, '#a4c47a').okvir(33, 33, 20, 16, '#ffe2a0', O).r(57, 32, 11, 42, O).r(58, 33, 9, 40, DRVO.osnovno).r(65, 52, 1, 3, O).r(31, 48, 24, 3, O).r(32, 48, 22, 2, DRVO.svijetlo);
  krov(p, 21, 8, 56, 17, { osnovni: '#8a5a3f', svijetli: '#b57f55', tamni: '#5f3d33' });
  for (let x = 0; x < 24; x += 7) p.r(x, 52, 4, 22, O).r(x + 1, 53, 2, 20, DRVO.svijetlo);
  p.r(0, 58, 26, 3, O).r(0, 59, 26, 1, DRVO.svijetlo).r(0, 67, 26, 3, O).r(0, 68, 26, 1, DRVO.svijetlo);
}

export function nacrtajDrvenogJelena(p: Platno): void {
  p.r(3, 27, 26, 4, O).r(4, 28, 24, 2, DRVO.tamno);
  p.pomaknuto(1, 0, (q) => {
    for (const x of [6, 10, 19, 23]) q.r(x, 19, 3, 9, O).r(x + 1, 19, 1, 8, '#e0b070');
    q.r(4, 12, 23, 10, O).r(5, 13, 21, 8, '#e0b070').r(6, 13, 18, 2, '#f3cf94').r(20, 5, 7, 10, O).r(21, 6, 5, 9, '#e0b070').r(20, 3, 10, 7, O).r(21, 4, 8, 5, '#e0b070').r(26, 5, 1, 2, O).linija(22, 3, 19, -1, O).linija(26, 3, 28, -1, O);
    q.r(12, 15, 6, 5, DRVO.crveno).r(14, 16, 2, 3, BIJELA);
  });
}

/* ---------- Posao: keksi ---------- */

export function nacrtajStolKeksi(p: Platno): void {
  p.prijelaz(0, 0, 320, 110, ['#8fc4e4', '#c4e0ec', '#eef2d8']);
  for (let x = 12; x < 320; x += 38) stablo(p, x, 112, 20, '#7fa85a', '#5a8446');
  p.r(0, 108, 320, 57, TRAVA.osnovna).r(0, 108, 320, 1, TRAVA.svijetla);
  // Publika s rogovima
  p.pomaknuto(18, 98, (q) => nacrtajJelena(q, 0));
  p.zrcaljeno(262, 98, JELEN.sirina, (q) => nacrtajJelena(q, 0));
  p.r(84, 150, 152, 15, O).r(85, 151, 150, 14, DRVO.osnovno).r(85, 151, 150, 3, DRVO.svijetlo).r(140, 146, 40, 5, O).r(141, 147, 38, 3, BIJELA);
}

/** Jedan keks, s papirnatom trakom. */
export function nacrtajKeks(p: Platno): void {
  p.r(1, 0, 32, 9, O).r(0, 1, 34, 7, O).r(1, 1, 32, 7, '#d9a85a').r(2, 1, 30, 2, '#f0c884').r(1, 7, 32, 1, '#b07f3a').r(13, 1, 8, 7, BIJELA).r(16, 3, 2, 3, DRVO.crveno);
  for (const x of [5, 9, 24, 28]) p.r(x, 4, 1, 1, '#b07f3a');
}

/* ---------- Lokalni vlak ---------- */

export const LOKALNI = { sirina: 288, visina: 72 };

export function nacrtajLokalniVlak(p: Platno): void {
  const { sirina: w, visina: h } = LOKALNI;
  p.r(3, 3, w - 6, h - 13, O).r(1, 7, w - 2, h - 20, O).r(4, 4, w - 8, h - 15, '#f2b632').r(2, 8, w - 4, h - 22, '#f2b632').r(4, 4, w - 8, 3, '#ffd66a').r(2, 44, w - 4, 8, '#8a3f2a').r(2, 52, w - 4, 2, BIJELA);
  p.r(20, 0, 46, 4, O).r(21, 1, 44, 2, '#c4c9d4').r(214, 0, 46, 4, O).r(215, 1, 44, 2, '#c4c9d4');
  for (const [x, sir] of [[12, 34], [92, 40], [136, 34], [214, 34]] as const) p.r(x - 2, 14, sir + 4, 28, O).izbrisi(x, 16, sir, 24).r(x, 16, sir, 1, '#ffffff80');
  // Broj 7 ima svoje mjesto do vrata
  p.isjeceno(214, 16, 34, 24, (q) => q.pomaknuto(207, 14, (o) => nacrtajJelena(o, 6)));
  for (const x of [52, 176]) p.r(x, 10, 34, 50, O).r(x + 1, 11, 15, 48, '#e0a02a').r(x + 18, 11, 15, 48, '#e0a02a').okvir(x + 4, 16, 9, 22, '#8fd4e8', O).okvir(x + 21, 16, 9, 22, '#8fd4e8', O);
  p.r(254, 13, 30, 26, O).r(255, 14, 28, 24, '#8fd4e8').linija(260, 34, 270, 16, '#e9fbff').r(282, 46, 5, 6, O).r(283, 47, 3, 4, '#fff2c0');
  p.r(10, h - 11, w - 20, 5, O);
  for (const x of [36, 60, 226, 250]) p.krug(x, h - 7, 6, O).krug(x, h - 7, 4, '#8a9aa8').krug(x, h - 7, 1, O);
}

/** Predgrađe: kuće se zbijaju, a između njih izviruju prvi veliki natpisi. */
export function nacrtajPredgrade(p: Platno, krug: number): void {
  const rnd = sijac(811);
  for (let x = 0; x < krug - 20; x += 24 + rnd() * 14) {
    const h = 34 + rnd() * 34;
    p.r(x, 146 - h, 22, h, '#93a5bf').r(x, 146 - h, 22, 1, '#b4c4d8');
    for (let y = 150 - h; y < 140; y += 6) for (let k = x + 3; k < x + 18; k += 5) p.r(k, y, 3, 3, rnd() < 0.3 ? '#ffe3a3' : '#7a8caa');
  }
  for (let x = 0, i = 0; x < krug - 40; i++) {
    const w = 38 + Math.floor(rnd() * 18);
    const y = 112 + Math.floor(rnd() * 12);
    p.r(x + 2, y + 10, w - 4, 162 - y, O).r(x + 3, y + 11, w - 6, 160 - y, ['#e3d6bc', '#c9b49a', '#dfe4e8'][i % 3]!);
    krov(p, x, y, w, 12, i % 2 ? CRIJEP : { osnovni: '#8a5a4a', svijetli: '#b57f65', tamni: '#5f3d38' });
    p.okvir(x + 8, y + 17, 11, 9, '#8fd4e8', O).okvir(x + w - 18, y + 17, 9, 9, '#ffe3a3', O);
    x += w + 3;
  }
  // Prva hobotnica na krovu: Osaka je blizu
  p.krug(250, 92, 13, O).krug(250, 92, 12, '#e0453a').r(241, 100, 4, 12, '#e0453a').r(248, 102, 4, 11, '#e0453a').r(255, 100, 4, 12, '#e0453a').krug(245, 90, 3, BIJELA).krug(255, 90, 3, BIJELA).r(245, 90, 2, 2, O).r(255, 90, 2, 2, O).krug(250, 97, 2, O);
}

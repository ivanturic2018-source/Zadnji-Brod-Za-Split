import { nacrtajOsobu } from './osobe';
import { OSNOVNE } from './palete';
import type { Platno } from './platno';
import { PROLAZNICI } from './tokio';

/** Po jedna sitna fora u pozadini svakog levela. Nitko o njima ne govori; tko ih vidi, vidi ih. */

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const DRVO = '#a5703f';

function stup(p: Platno, x: number, y: number, h: number): void {
  p.r(x, y, 4, h, O).r(x + 1, y, 2, h - 1, '#c9d3dc');
}

/** Drift arena: suncu ovdje nije dopušten ulaz. Nema ni parkirnu kartu. */
export function nacrtajSunceZabranjeno(p: Platno): void {
  stup(p, 13, 28, 26);
  p.krug(15, 15, 14, O).krug(15, 15, 13, '#d8432f').krug(15, 15, 10, BIJELA).krug(15, 15, 4, '#ffc247');
  for (const [x, y] of [[15, 8], [15, 22], [8, 15], [22, 15], [10, 10], [20, 10], [10, 20], [20, 20]] as const) p.r(x, y, 1, 1, '#e8963c');
  for (const d of [0, 1, 2]) p.linija(7 + d, 6, 23 + d, 22, '#d8432f');
  p.okvir(0, 32, 31, 13, OSNOVNE.ploca, O).tekst('0-24', 4, 32, BIJELA);
}

/** Fuji: patka je došla vidjeti kako je ispala i ponijela svoj stalak. */
export function nacrtajPatku(p: Platno): void {
  p.linija(7, 14, 2, 27, O).linija(8, 14, 8, 27, O).linija(8, 14, 14, 27, O);
  p.r(2, 5, 13, 10, O).r(3, 6, 11, 8, '#4a4660').r(0, 7, 4, 6, O).r(1, 8, 2, 4, '#8fd4e8').r(5, 3, 5, 3, O);
  p.r(17, 17, 17, 9, O).r(16, 19, 19, 6, O).r(18, 18, 15, 7, '#a9825a').r(23, 19, 8, 4, '#8a6236').r(33, 16, 4, 5, O).r(33, 17, 3, 3, '#a9825a');
  p.krug(19, 11, 5, O).krug(19, 11, 4, '#3f8a5a').r(16, 15, 6, 2, BIJELA).r(17, 10, 2, 2, BIJELA).r(17, 10, 1, 1, O).r(12, 12, 4, 3, O).r(12, 12, 3, 2, '#ffc247').r(21, 26, 2, 3, '#e8963c').r(28, 26, 2, 3, '#e8963c');
}

/** Kyoto: list koji uporno pada u vrt, s kovčegom. Ovaj put ostaje dulje. */
export function nacrtajListSKovcegom(p: Platno): void {
  p.poligon([[8, 0], [15, 6], [14, 13], [8, 18], [2, 13], [1, 6]], () => O).poligon([[8, 1], [14, 7], [13, 12], [8, 17], [3, 12], [2, 7]], (x) => (x < 8 ? '#e8743c' : '#c4502a')).r(8, 3, 1, 16, '#7d2f1f').linija(8, 8, 12, 6, '#7d2f1f').linija(8, 8, 4, 6, '#7d2f1f').linija(8, 12, 12, 10, '#7d2f1f').linija(8, 12, 4, 10, '#7d2f1f');
  p.r(6, 19, 1, 4, O).r(10, 19, 1, 4, O).r(5, 22, 3, 1, O).r(9, 22, 3, 1, O);
  p.r(16, 13, 12, 10, O).r(17, 14, 10, 8, '#3f7a8a').r(20, 11, 4, 3, O).r(21, 12, 2, 1, '#83ccf8').r(18, 14, 1, 8, '#ffc247').r(25, 14, 1, 8, '#ffc247');
}

/** Nara: u redu za kekse stoji i jelen. Ima i broj. */
export function nacrtajRedSJelenom(p: Platno): void {
  p.pomaknuto(48, 14, (q) => nacrtajOsobu(q, PROLAZNICI[1]!, 0));
  p.pomaknuto(0, 14, (q) => nacrtajOsobu(q, PROLAZNICI[4 % PROLAZNICI.length]!, 0));
  const [k, s] = ['#b9794a', '#8a5232'];
  // Uspravan, pristojan, s papirićem u kopitu
  p.r(26, 32, 5, 6, O).r(34, 32, 5, 6, O).r(27, 31, 3, 6, s).r(35, 31, 3, 6, s).r(24, 16, 17, 18, O).r(25, 17, 15, 16, k).r(31, 18, 7, 14, '#f0dcb4').r(27, 20, 2, 2, BIJELA).r(26, 26, 2, 2, BIJELA);
  p.r(29, 5, 12, 12, O).r(30, 6, 10, 10, k).r(39, 9, 6, 6, O).r(39, 10, 5, 4, '#f0dcb4').r(43, 10, 2, 2, O).r(36, 8, 2, 2, O).r(26, 6, 4, 4, O).r(27, 7, 3, 2, k);
  for (const x of [31, 37]) p.r(x, 0, 1, 6, s).r(x - 2, 1, 2, 1, s).r(x - 2, -1, 1, 2, s).r(x + 1, 2, 2, 1, s);
  p.r(38, 20, 6, 3, O).r(38, 21, 5, 1, k).r(42, 15, 8, 10, O).r(43, 16, 6, 8, BIJELA).r(44, 17, 4, 1, '#d8432f').r(47, 18, 1, 2, '#d8432f').r(46, 20, 1, 3, '#d8432f');
}

/** Osaka: red je dulji od dana. */
export function nacrtajKrajReda(p: Platno): void {
  stup(p, 27, 26, 28);
  p.okvir(0, 0, 58, 28, '#d8432f', O).r(2, 2, 54, 1, '#ff8a72').tekst('Kraj reda:', 6, 2, BIJELA).tekst('sutra', 17, 13, '#ffe27a');
}

/** Šangaj: usisavač vježba s plesnom skupinom. Drži lepezu. */
export function nacrtajUsisavac(p: Platno): void {
  p.r(1, 14, 20, 8, O).r(3, 12, 16, 11, O).r(2, 15, 18, 5, '#dfe8ea').r(4, 13, 14, 3, '#f4f8fa').r(2, 19, 18, 1, '#8f97a8').krug(11, 15, 2, '#5fc4e8').r(5, 21, 3, 2, '#3a3048').r(14, 21, 3, 2, '#3a3048');
  p.linija(17, 13, 22, 7, O).poligon([[22, 8], [17, 1], [24, -1], [30, 3]], () => O).poligon([[22, 7], [18, 2], [24, 0], [29, 3]], (x) => (x % 3 ? '#e0567a' : '#ffc247'));
}

/** Peking: ograničenje je šezdeset. Za bake vrijedi drugo pravilo. */
export function nacrtajBrzinuZaBake(p: Platno): void {
  stup(p, 19, 28, 26);
  p.krug(21, 14, 14, O).krug(21, 14, 13, '#d8432f').krug(21, 14, 10, BIJELA).tekst('60', 15, 7, O);
  p.okvir(0, 31, 43, 13, BIJELA, O).tekst('bake 61', 3, 31, '#27407a');
}

/** Kineski zid: jedna opeka nedostaje, i netko je ozbiljno traži. */
export function nacrtajTraziSeOpeka(p: Platno): void {
  for (const x of [4, 42]) p.r(x, 8, 4, 44, O).r(x + 1, 9, 2, 42, DRVO);
  p.okvir(0, 0, 50, 38, '#fdf3d0', O).tekst('Traži se', 5, 1, '#a92c33');
  p.r(13, 16, 24, 11, O).r(14, 17, 22, 9, '#b8604a').r(14, 17, 22, 2, '#d98a6a').r(18, 20, 2, 2, O).r(29, 20, 2, 2, O).r(22, 23, 5, 1, O);
  p.r(8, 30, 34, 1, '#a39a8e').r(12, 33, 26, 1, '#a39a8e');
}

/** Xi'an: jedan je ratnik izašao na ručak. Dvije tisuće godina je dugo. */
export function nacrtajRatnikaNaRucku(p: Platno): void {
  const [g, s, t] = ['#b98a62', '#d8ab80', '#8f6644'];
  p.r(6, 0, 7, 5, O).r(7, 1, 4, 3, t).r(4, 3, 12, 12, O).r(5, 4, 10, 10, s).r(8, 7, 1, 2, O).r(12, 7, 1, 2, O).r(8, 10, 6, 1, t).r(8, 11, 5, 1, O);
  p.r(2, 14, 16, 20, O).r(3, 15, 14, 18, g).r(3, 15, 3, 18, s);
  for (let y = 18; y < 32; y += 4) p.r(6, y, 10, 1, t);
  p.r(4, 33, 5, 13, O).r(11, 33, 5, 13, O).r(5, 33, 3, 12, g).r(12, 33, 3, 12, g);
  // Salveta pod bradom i lepinja u ruci
  p.trapez(6, 9, 8, 5, 14, 8, BIJELA).r(6, 14, 9, 1, '#d8432f').r(14, 19, 9, 4, O).r(14, 20, 8, 2, g).r(20, 13, 11, 9, O).r(21, 14, 9, 3, '#e3a85a').r(21, 17, 9, 1, '#74b345').r(21, 18, 9, 1, '#8a3a2a').r(21, 19, 9, 2, '#d18f45').r(28, 13, 3, 3, O);
}

/** Chengdu: panda je na pauzi. Od otvaranja. */
export function nacrtajPanduNaPauzi(p: Platno): void {
  const [b, c] = ['#fbf6ea', '#3a3044'];
  for (const x of [9, 27]) p.krug(x, 7, 5, O).krug(x, 7, 4, c);
  p.krug(18, 33, 14, O).krug(18, 33, 13, b).krug(18, 15, 12, O).krug(18, 15, 11, b);
  for (const x of [13, 23]) p.krug(x, 15, 3, c).r(x, 14, 1, 1, BIJELA);
  p.r(17, 18, 3, 2, O).r(16, 21, 5, 1, O);
  for (const x of [7, 29]) p.krug(x, 44, 5, O).krug(x, 44, 4, c).krug(x, 44, 2, '#8a7a94');
  p.okvir(-1 + 1, 27, 40, 14, '#ffc247', O).tekst('Pauza', 6, 27, O);
  for (const x of [1, 34]) p.r(x, 31, 6, 6, O).r(x + 1, 32, 4, 4, c);
}

/** Guilin: kormoran pred roštiljem, sa salvetom i jasnim stavom. */
export function nacrtajKormoranaZaRucak(p: Platno): void {
  p.r(5, 14, 14, 16, O).r(6, 15, 12, 14, '#33384a').r(8, 17, 4, 10, '#4f5670').r(3, 24, 5, 5, O).r(4, 25, 4, 3, '#33384a').r(12, 5, 5, 11, O).r(13, 6, 3, 10, '#33384a').r(11, 0, 9, 8, O).r(12, 1, 7, 6, '#33384a').r(16, 2, 2, 2, BIJELA).r(17, 2, 1, 1, O).r(19, 3, 8, 3, O).r(19, 4, 7, 1, '#ffc247').r(25, 5, 2, 2, O);
  p.trapez(12, 6, 10, 8, 13, 7, BIJELA).r(10, 30, 2, 4, '#e8963c').r(14, 30, 2, 4, '#e8963c').r(9, 33, 9, 1, '#e8963c');
  stup(p, 45, 12, 22);
  p.okvir(24, 8, 46, 14, BIJELA, O).tekst('Moja riba', 27, 8, '#27407a');
}

/** Hong Kong: galeb se već ukrcao. Ima kapu, kovčeg i retrovizor. */
export function nacrtajGalebaKapetana(p: Platno): void {
  p.r(4, 30, 26, 12, O).r(5, 31, 24, 10, '#a5623f').r(5, 31, 24, 2, '#cf8a5c').r(9, 31, 2, 10, '#ffc247').r(23, 31, 2, 10, '#ffc247').r(14, 28, 6, 3, O);
  p.r(6, 14, 18, 13, O).r(4, 18, 6, 6, O).r(7, 15, 16, 11, BIJELA).r(7, 17, 11, 6, '#9aa4bc').r(4, 19, 5, 3, '#6b6486').r(12, 26, 2, 3, '#e8963c').r(17, 26, 2, 3, '#e8963c');
  p.r(16, 5, 11, 11, O).r(17, 6, 9, 10, BIJELA).r(22, 9, 2, 2, O).r(26, 10, 7, 4, O).r(26, 11, 6, 2, '#ffc247');
  p.r(14, 1, 14, 6, O).r(15, 2, 11, 3, BIJELA).r(15, 5, 15, 2, O).r(15, 5, 13, 1, '#27407a').r(19, 3, 3, 2, '#ffc247');
}

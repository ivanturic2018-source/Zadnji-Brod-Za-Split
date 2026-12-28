import type { Dio } from '../sustavi/slaganje';
import { krov, visiLampion } from './japan';
import { nacrtajJozu } from './likovi';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const GLINA = { osnovna: '#c08a62', svijetla: '#dcae84', tamna: '#96684a', najtamnija: '#6e4a3a' };
const CRVENA = { osnovna: '#b8352f', svijetla: '#d9564a', tamna: '#7f2530' };
const CRNA = { osnovna: '#4a3a50', svijetla: '#6a566e', tamna: '#362a3e' };
const ZLATO = { osnovno: '#e8b43c', svijetlo: '#ffe08a', tamno: '#a8752a' };
const KAMEN = { osnovni: '#d9b48c', svijetli: '#efd2ac', tamni: '#b48c6c' };
const CRIJEP = { osnovni: '#4a5468', svijetli: '#76849c', tamni: '#343c50' };

/* ---------- Dijelovi ratnika ---------- */

/** Ratnici su nekoć bili obojeni. Tri boje razlikuju se i po svjetlini, ne samo po tonu. */
const ODORA = [
  { osnovna: '#b02f3a', svijetla: '#dc6052', tamna: '#7a2034' },
  { osnovna: '#6fc4b0', svijetla: '#b4f0dc', tamna: '#3f8a80' },
  { osnovna: '#f0c044', svijetla: '#ffe899', tamna: '#b47e26' },
] as const;
/** Kadar dijela: stopala, odnosno donji rub, uvijek su na dnu, a sredina je na x = 16. */
export const DIO = { sirina: 32, visina: 26, kadrova: 27 };
export const kadarDijela = ({ sto, oblik, boja }: Dio): number => sto * 9 + oblik * 3 + boja;

function noge(p: Platno, oblik: number, b: (typeof ODORA)[number]): void {
  if (oblik === 0) {
    // Dugačak skut s naborima
    p.r(9, 22, 6, 4, O).r(17, 22, 6, 4, O).r(10, 23, 4, 2, GLINA.tamna).r(18, 23, 4, 2, GLINA.tamna);
    p.trapez(9, 14, 5, 22, 7, 17, O).trapez(10, 12, 6, 20, 7, 16, b.osnovna).r(6, 21, 20, 2, b.tamna);
    for (const [x, x2] of [[13, 11], [16, 16], [19, 21]] as const) p.linija(x, 9, x2, 20, b.tamna);
    p.linija(11, 9, 8, 20, b.svijetla);
  }
  if (oblik === 1) {
    // Hlače i visoke čizme
    for (const x of [8, 17]) p.r(x, 9, 7, 17, O).r(x + 1, 10, 5, 9, b.osnovna).r(x + 1, 10, 1, 9, b.svijetla).r(x + 1, 18, 5, 7, CRNA.osnovna).r(x + 1, 18, 5, 1, CRNA.svijetla).r(x - 1, 24, 8, 2, O).r(x, 24, 6, 1, CRNA.svijetla);
    p.r(8, 7, 16, 6, O).r(9, 7, 14, 5, b.osnovna).r(9, 7, 14, 1, b.svijetla).r(9, 11, 14, 1, b.tamna);
  }
  if (oblik === 2) {
    // Kleči: jedno koljeno gore, drugo na podu
    p.r(3, 20, 14, 6, O).r(4, 21, 12, 4, b.tamna).r(2, 22, 4, 4, O).r(3, 23, 3, 2, CRNA.svijetla);
    p.r(15, 12, 12, 7, O).r(16, 13, 10, 5, b.osnovna).r(16, 13, 10, 1, b.svijetla).r(21, 16, 7, 10, O).r(22, 17, 5, 7, b.osnovna).r(22, 17, 1, 7, b.svijetla).r(20, 23, 10, 3, O).r(21, 24, 8, 1, CRNA.svijetla);
    p.r(8, 7, 16, 14, O).r(9, 7, 14, 13, b.osnovna).r(9, 7, 14, 1, b.svijetla).r(9, 18, 14, 2, b.tamna);
  }
}

function trup(p: Platno, oblik: number, b: (typeof ODORA)[number]): void {
  if (oblik === 2) p.trapez(6, 20, 1, 30, 9, 17, O).trapez(7, 18, 2, 28, 10, 15, b.osnovna).linija(6, 12, 3, 23, b.svijetla).linija(26, 12, 29, 23, b.tamna);
  // Ruke
  if (oblik !== 1) for (const x of [4, 23]) p.r(x, 9, 5, 16, O).r(x + 1, 10, 3, 9, oblik ? CRNA.osnovna : b.osnovna).r(x + 1, 10, 3, 2, oblik ? CRNA.svijetla : b.svijetla).r(x + 1, 20, 3, 4, GLINA.svijetla);
  p.r(7, 8, 18, 18, O);
  if (oblik === 0) {
    // Oklop od pločica
    p.r(8, 9, 16, 16, b.tamna);
    for (let y = 10; y < 25; y += 4) for (let x = 8 + ((y / 4) % 2 ? 0 : 2); x < 23; x += 4) p.r(x, y, 3, 3, b.osnovna).r(x, y, 3, 1, b.svijetla);
    p.r(12, 8, 8, 3, CRNA.osnovna).r(12, 8, 8, 1, CRNA.svijetla);
  }
  if (oblik === 1) {
    // Haljina s preklopljenim ovratnikom i sklopljenim rukavima
    p.r(8, 9, 16, 16, b.osnovna).r(8, 9, 1, 16, b.svijetla);
    p.linija(12, 9, 18, 16, O).linija(13, 9, 19, 16, BIJELA).linija(19, 9, 14, 14, O).linija(18, 9, 14, 13, BIJELA);
    p.r(4, 10, 5, 11, O).r(5, 11, 4, 9, b.osnovna).r(23, 10, 5, 11, O).r(23, 11, 4, 9, b.tamna);
    p.r(5, 16, 22, 7, O).r(6, 17, 20, 5, b.osnovna).r(6, 17, 20, 1, b.svijetla).r(13, 17, 6, 4, GLINA.svijetla).r(16, 17, 1, 4, GLINA.tamna).r(8, 23, 16, 2, b.tamna);
  }
  if (oblik === 2) {
    // Plašt i tamni prsni oklop s vrpcama
    p.r(8, 9, 16, 16, CRNA.osnovna).r(8, 9, 16, 1, CRNA.svijetla);
    for (let y = 12; y < 25; y += 4) p.r(8, y, 16, 1, CRNA.tamna);
    p.krug(16, 17, 4, O).krug(16, 17, 3, b.osnovna).r(14, 15, 2, 2, b.svijetla);
    for (const x of [8, 20]) p.r(x, 8, 4, 5, b.osnovna).r(x, 8, 4, 1, b.svijetla);
  }
}

function glava(p: Platno, oblik: number, b: (typeof ODORA)[number]): void {
  p.r(13, 22, 6, 4, O).r(14, 22, 4, 4, GLINA.tamna).r(10, 10, 12, 14, O).r(9, 14, 14, 5, O).r(11, 11, 10, 12, GLINA.svijetla).r(10, 15, 1, 3, GLINA.osnovna).r(21, 15, 1, 3, GLINA.osnovna).r(20, 12, 1, 10, GLINA.osnovna);
  p.r(12, 15, 3, 2, BIJELA).r(17, 15, 3, 2, BIJELA).r(13, 15, 1, 2, O).r(18, 15, 1, 2, O).r(12, 14, 3, 1, GLINA.najtamnija).r(17, 14, 3, 1, GLINA.najtamnija).r(16, 16, 1, 3, GLINA.tamna);
  if (oblik !== 1) p.r(12, 19, 8, 1, GLINA.najtamnija).r(11, 20, 1, 1, GLINA.najtamnija).r(20, 20, 1, 1, GLINA.najtamnija).r(14, 21, 4, 1, '#8a4a3a');
  else p.r(14, 20, 4, 1, '#8a4a3a');
  if (oblik === 0) {
    // Punđa na vrh glave, vezana vrpcom
    p.r(10, 9, 12, 4, O).r(11, 9, 10, 3, CRNA.osnovna).r(12, 9, 5, 1, CRNA.svijetla).krug(19, 5, 4, O).krug(19, 5, 3, CRNA.osnovna).r(18, 3, 2, 1, CRNA.svijetla);
    p.r(15, 7, 8, 3, O).r(16, 8, 6, 1, b.svijetla).r(22, 8, 2, 7, O).r(22, 9, 1, 5, b.osnovna).r(11, 11, 10, 1, b.osnovna);
  }
  if (oblik === 1) {
    // Meka kapa do ušiju
    p.r(9, 5, 14, 9, O).r(11, 3, 10, 3, O).r(10, 6, 12, 7, b.osnovna).r(12, 4, 8, 2, b.osnovna).r(12, 4, 5, 1, b.svijetla).r(10, 6, 2, 5, b.svijetla).r(10, 12, 12, 1, b.tamna).r(9, 13, 2, 7, O).r(21, 13, 2, 7, O).r(10, 13, 1, 6, b.tamna).r(21, 13, 1, 6, b.tamna);
  }
  if (oblik === 2) {
    // Generalska kapa s dva krila
    p.r(9, 7, 14, 6, O).r(10, 8, 12, 4, b.osnovna).r(10, 8, 12, 1, b.svijetla);
    p.trapez(4, 5, 8, 6, 0, 9, O).trapez(23, 5, 18, 6, 0, 9, O).trapez(5, 3, 9, 4, 1, 7, b.osnovna).trapez(24, 3, 19, 4, 1, 7, b.osnovna).linija(5, 1, 9, 7, b.svijetla).linija(24, 1, 19, 7, b.svijetla);
    p.r(14, 5, 4, 4, O).r(15, 6, 2, 3, ZLATO.svijetlo);
  }
}

const CRTACI = [noge, trup, glava];

export function nacrtajDio(p: Platno, kadar: number): void {
  CRTACI[Math.floor(kadar / 9)]!(p, Math.floor(kadar / 3) % 3, ODORA[kadar % 3]!);
}

/** Cijeli ratnik od triju dijelova; dno je na y = 60. */
export const CIJELI = { sirina: 32, visina: 60 };
function cijeli(p: Platno, oblici: readonly [number, number, number], boja: readonly [number, number, number]): void {
  [34, 17, 0].forEach((y, i) => p.pomaknuto(0, y, (q) => CRTACI[i]!(q, oblici[i]!, ODORA[boja[i]!]!)));
}

const CETA = [[[1, 0, 0], [1, 0, 2]], [[0, 1, 1], [2, 2, 0]], [[0, 2, 2], [0, 1, 0]], [[2, 0, 0], [0, 0, 1]], [[1, 2, 1], [1, 2, 1]], [[0, 0, 0], [1, 1, 0]]] as const;

/** Šest ratnika iz gotove čete. */
export function nacrtajRatnika(p: Platno, kadar: number): void {
  const [oblici, boja] = CETA[kadar]!;
  cijeli(p, oblici, boja);
}

/* ---------- Dvor ---------- */

/** Palače jedna iza druge i brdo za koje svi tvrde da je obično. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  p.trapez(300, 40, 190, 260, 74, 66, '#b06a7c').trapez(300, 40, 262, 116, 74, 28, '#c07c86').r(0, 128, sirina, 52, '#a05c74');
  const palaca = (x: number, y: number, w: number, boja: string, krovna: string) => {
    for (const [dy, s] of [[0, 1], [15, 0.72], [28, 0.46]] as const) {
      const sir = Math.round(w * s);
      p.r(x - sir / 2 + 6, y - dy, sir - 12, 18, boja);
      for (let i = 0; i < 8; i++) p.r(x - sir / 2 + Math.round((8 - i) ** 1.4 / 2.4), y - dy - 8 + i, sir - 2 * Math.round((8 - i) ** 1.4 / 2.4), 1, krovna);
    }
    p.r(x - w / 2 - 4, y + 16, w + 8, 40, '#b8687a');
    for (let k = x - w / 2 + 12; k < x + w / 2 - 10; k += 9) p.r(k, y + 2, 4, 12, '#ffd98c');
  };
  palaca(86, 104, 132, '#c4606c', '#8a4a6e');
  palaca(490, 100, 150, '#c4606c', '#8a4a6e');
}

/** Crveni zid dvora s trijemom u cijeloj duljini. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  p.r(0, 96, sirina, 60, O).r(0, 97, sirina, 58, CRVENA.tamna);
  for (let x = 8; x < sirina; x += 38) {
    p.r(x + 8, 101, 24, 36, O).r(x + 9, 102, 22, 34, '#e8a05a').r(x + 9, 102, 22, 12, '#ffcf7a');
    for (let k = 1; k < 4; k++) p.r(x + 9 + k * 5.5, 102, 1, 34, CRVENA.tamna);
    for (const y of [109, 118, 127]) p.r(x + 9, y, 22, 1, CRVENA.tamna);
    p.r(x, 96, 6, 52, O).r(x + 1, 97, 4, 50, CRVENA.osnovna).r(x + 1, 97, 1, 50, CRVENA.svijetla).r(x - 1, 142, 8, 6, O).r(x, 143, 6, 4, KAMEN.tamni);
  }
  p.r(0, 80, sirina, 18, O).r(0, 81, sirina, 16, CRIJEP.osnovni).r(0, 81, sirina, 2, CRIJEP.svijetli);
  for (let x = 2; x < sirina; x += 6) p.r(x, 83, 1, 12, CRIJEP.tamni).krug(x + 3, 95, 2, CRIJEP.tamni).r(x + 3, 95, 1, 1, CRIJEP.svijetli);
  p.r(0, 146, sirina, 34, KAMEN.tamni);
}

/** Kamene ploče i crveni sag od vrata do prijestolja. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(2101);
  p.r(0, 141, sirina, 39, O).r(0, 142, sirina, 38, KAMEN.osnovni).r(0, 142, sirina, 2, KAMEN.svijetli);
  for (const [y, w] of [[147, 26], [165, 38], [173, 42]] as const) {
    p.r(0, y, sirina, 1, KAMEN.tamni);
    for (let x = Math.floor(rnd() * w); x < sirina; x += w) p.r(x, y, 1, 8, KAMEN.tamni);
  }
  p.r(0, 150, sirina, 13, O).r(0, 151, sirina, 11, CRVENA.osnovna).r(0, 151, sirina, 1, ZLATO.svijetlo).r(0, 153, sirina, 1, ZLATO.osnovno).r(0, 159, sirina, 1, ZLATO.osnovno).r(0, 161, sirina, 1, ZLATO.tamno);
  for (let x = 6; x < sirina; x += 18) p.r(x, 156, 4, 1, CRVENA.svijetla).r(x + 1, 155, 2, 3, CRVENA.svijetla);
}

/** Ulazna vrata dvora: dva tornja i prolaz u kojem čeka lampion. */
export function nacrtajVrata(p: Platno): void {
  for (const x of [0, 82]) {
    p.r(x, 34, 36, 86, O).r(x + 1, 35, 34, 84, KAMEN.osnovni).r(x + 1, 35, 34, 1, KAMEN.svijetli);
    for (let y = 43; y < 119; y += 8) {
      p.r(x + 1, y, 34, 1, KAMEN.tamni);
      for (let k = (y % 16) + 2; k < 34; k += 13) p.r(x + k, y, 1, 8, KAMEN.tamni);
    }
    p.r(x + 6, 20, 24, 16, O).r(x + 7, 21, 22, 14, CRVENA.osnovna).r(x + 12, 24, 12, 8, '#ffcf7a').r(x + 17, 24, 1, 8, CRVENA.tamna);
    krov(p, x, 8, 36, 13, CRIJEP);
  }
  p.r(36, 40, 46, 80, O).r(37, 41, 44, 79, '#4a2f4c').r(37, 41, 44, 9, CRVENA.osnovna).r(37, 49, 44, 1, ZLATO.osnovno).r(37, 41, 44, 1, CRVENA.svijetla);
  // Krila su širom otvorena, a kroz prolaz se vidi noć iz koje je Mate došao.
  p.trapez(40, 38, 46, 26, 52, 68, '#2f2a5c').r(52, 60, 1, 1, BIJELA).r(63, 70, 1, 1, BIJELA).r(57, 82, 1, 1, BIJELA).r(48, 92, 22, 1, '#6a6a9c');
  for (const x of [37, 73]) {
    p.r(x, 50, 8, 70, O).r(x + 1, 51, 6, 68, CRVENA.tamna);
    for (let y = 55; y < 116; y += 8) p.r(x + 2, y, 1, 1, ZLATO.svijetlo).r(x + 5, y, 1, 1, ZLATO.svijetlo);
  }
}

/** Radionica: police s glavama i ušima, a do njih peć. Kadar 1 je kad vatra zatitra. */
export const RADIONICA = { sirina: 178, visina: 96 };
export function nacrtajRadionicu(p: Platno, kadar: number): void {
  for (const x of [6, 98]) p.r(x, 14, 5, 82, O).r(x + 1, 14, 3, 81, GLINA.tamna);
  p.r(8, 20, 92, 74, O).r(9, 21, 90, 72, '#7a4a48');
  for (const [i, y] of [42, 63, 84].entries()) {
    p.r(11, y, 86, 4, O).r(12, y + 1, 84, 2, GLINA.svijetla);
    if (i === 0) for (let k = 0; k < 5; k++) p.isjeceno(12 + k * 17, 17, 17, 25, (q) => q.pomaknuto(4 + k * 17, 17, (z) => glava(z, (k * 2) % 3, ODORA[k % 3]!)));
    // Uši, u parovima
    if (i === 1) for (let k = 0; k < 14; k++) p.r(14 + k * 6, y - 7, 4, 6, O).r(15 + k * 6, y - 6, 2, 4, k % 5 === 3 ? '#e8b08a' : GLINA.svijetla).r(15 + k * 6 + (k % 2), y - 5, 1, 2, GLINA.tamna);
    if (i === 2) for (let k = 0; k < 6; k++) p.r(15 + k * 13, y - 15, 5, 15, O).r(16 + k * 13, y - 14, 3, 13, GLINA.osnovna).r(16 + k * 13, y - 14, 3, 3, GLINA.svijetla).r(14 + k * 13, y - 16, 8, 3, O).r(15 + k * 13, y - 15, 6, 1, GLINA.svijetla);
  }
  krov(p, 0, 6, 108, 15, { osnovni: '#c4945a', svijetli: '#e8c07c', tamni: '#96683c' });
  // Peć s kupolom
  p.krug(143, 62, 32, O).r(111, 62, 65, 34, O).krug(143, 62, 31, GLINA.osnovna).r(112, 62, 63, 33, GLINA.osnovna).krug(135, 52, 12, GLINA.svijetla).krug(136, 53, 11, GLINA.osnovna);
  for (const y of [50, 60, 70, 80]) for (let x = 116 + (y % 20 ? 0 : 7); x < 170; x += 15) p.r(x, y, 7, 1, GLINA.tamna);
  p.r(136, 14, 15, 20, O).r(137, 15, 13, 18, GLINA.tamna).r(134, 12, 19, 4, O).r(135, 13, 17, 2, GLINA.svijetla);
  p.krug(143, 76, 15, O).r(128, 76, 31, 20, O).krug(143, 77, 13, kadar ? '#ff9a3c' : '#f27a2f').r(130, 77, 27, 19, kadar ? '#ff9a3c' : '#f27a2f');
  for (const [x, h] of [[133, 9], [139, 14], [145, 11], [151, 8]] as const) p.trapez(x + 1, 1, x - 1, 6, 95 - h - (kadar && x % 2 ? 3 : 0), h + (kadar && x % 2 ? 3 : 0), '#ffe08a');
}

/** Red gotovih ratnika u punoj boji. */
export const RED = { sirina: 214, visina: 72 };
export function nacrtajRed(p: Platno): void {
  for (let i = 0; i < 7; i++) p.pomaknuto(4 + i * 29, 0, (q) => q.isjeceno(0, 0, 32, 60, (z) => {
    const [oblici, boja] = CETA[(i * 5 + 2) % 6]!;
    cijeli(z, oblici, boja);
  }));
  p.r(0, 60, 214, 12, O).r(1, 61, 212, 10, KAMEN.osnovni).r(1, 61, 212, 2, KAMEN.svijetli);
  for (let x = 30; x < 210; x += 29) p.r(x, 61, 1, 10, KAMEN.tamni);
}

/** Postolje na kojem Sir Jozo pozira. */
export function nacrtajPostolje(p: Platno): void {
  p.r(3, 5, 28, 22, O).r(4, 6, 26, 20, KAMEN.osnovni).r(4, 6, 3, 20, KAMEN.svijetli).r(0, 0, 34, 6, O).r(1, 1, 32, 4, KAMEN.svijetli).r(0, 26, 34, 5, O).r(1, 27, 32, 3, KAMEN.tamni);
  p.r(10, 11, 14, 9, O).r(11, 12, 12, 7, ZLATO.osnovno).r(11, 12, 12, 1, ZLATO.svijetlo).r(13, 15, 8, 1, ZLATO.tamno);
}

/** Kip kokota: gotov do krijeste. Noge mu nisu jednake, ali zato je jedna u zraku. */
export function nacrtajKip(p: Platno): void {
  const g = GLINA;
  p.r(2, 40, 34, 12, O).r(3, 41, 32, 10, g.tamna).r(3, 41, 32, 2, g.osnovna).r(18, 30, 4, 11, O).r(19, 30, 2, 10, g.svijetla).r(23, 29, 8, 4, O).r(24, 30, 6, 2, g.svijetla);
  p.krug(18, 23, 10, O).krug(18, 23, 9, g.osnovna).r(22, 6, 11, 19, O).r(23, 7, 9, 18, g.osnovna).r(23, 7, 2, 16, g.svijetla).trapez(2, 8, 8, 8, 8, 14, O).trapez(3, 6, 9, 6, 9, 12, g.osnovna).linija(4, 10, 10, 19, g.svijetla);
  p.r(32, 11, 5, 5, O).r(32, 12, 4, 3, g.svijetla).r(28, 10, 2, 2, O).krug(16, 24, 5, g.tamna).krug(15, 23, 4, g.svijetla).r(24, 2, 3, 5, O).r(25, 3, 1, 4, g.svijetla);
}

/** Jozo s generalskom kapom. Pristaje mu bolje nego što bi itko priznao. */
export function nacrtajJozuGenerala(p: Platno, kadar: number): void {
  p.pomaknuto(0, 6, (q) => nacrtajJozu(q, kadar));
  p.r(7, 4, 10, 4, O).r(8, 5, 8, 2, CRVENA.osnovna).r(8, 5, 8, 1, CRVENA.svijetla).trapez(5, 3, 8, 3, 0, 5, O).trapez(15, 3, 13, 3, 0, 5, O).linija(6, 1, 9, 4, ZLATO.svijetlo).linija(16, 1, 14, 4, ZLATO.svijetlo).r(11, 3, 2, 2, ZLATO.osnovno);
}

/** Portret mirno podnosi i kapu; ostatak je onaj uobičajeni. */
export function nacrtajPortretGenerala(p: Platno, portret: (p: Platno) => void): void {
  portret(p);
  p.r(7, 2, 20, 8, O).r(8, 3, 18, 6, CRVENA.osnovna).r(8, 3, 18, 2, CRVENA.svijetla).r(8, 8, 18, 1, ZLATO.osnovno).r(14, 2, 5, 6, O).r(15, 3, 3, 5, ZLATO.svijetlo).linija(8, 2, 3, 0, O).linija(26, 2, 30, 0, O);
}

/** Stol pisara Wena: bambusovi svici, naslagani visoko kao zbog poreza. */
export function nacrtajPisarnicu(p: Platno): void {
  const svitak = (x: number, y: number) => {
    p.r(x, y, 18, 9, O).r(x + 1, y + 1, 16, 7, '#cfae62').r(x + 1, y + 1, 16, 2, '#ecd694');
    for (let k = 4; k < 17; k += 4) p.r(x + k, y + 1, 1, 7, '#96783c');
    p.r(x + 6, y, 2, 9, CRVENA.osnovna);
  };
  for (const [x, y] of [[0, 59], [18, 59], [4, 51], [20, 51], [9, 43], [13, 35]] as const) svitak(x, y);
  p.r(38, 44, 66, 5, O).r(39, 45, 64, 3, CRVENA.osnovna).r(39, 45, 64, 1, CRVENA.svijetla).r(42, 49, 5, 19, O).r(95, 49, 5, 19, O).r(43, 49, 3, 18, CRVENA.tamna).r(96, 49, 3, 18, CRVENA.tamna);
  // Razmotan svitak, tuš i kist
  p.r(48, 41, 30, 4, O).r(49, 42, 28, 2, '#ecd694');
  for (let x = 51; x < 77; x += 3) p.r(x, 42, 1, 2, '#96783c');
  p.r(82, 39, 8, 6, O).r(83, 40, 6, 4, CRNA.osnovna).linija(87, 39, 92, 28, O).linija(88, 39, 93, 28, GLINA.svijetla);
}

/** Prijestolje na stubama, pod krovom koji drže četiri crvena stupa. */
export const PRIJESTOLJE = { sirina: 230, visina: 134 };
export function nacrtajPrijestolje(p: Platno): void {
  // Dvorana iza stupova
  p.r(20, 26, 190, 82, O).r(21, 27, 188, 80, '#5a2338').r(21, 27, 188, 12, CRVENA.tamna);
  for (let x = 30; x < 206; x += 12) p.r(x, 30, 6, 5, ZLATO.tamno).r(x + 1, 31, 4, 3, ZLATO.osnovno);
  // Paravan i prijestolje
  p.r(76, 42, 78, 54, O).r(77, 43, 76, 52, ZLATO.osnovno).r(79, 45, 72, 48, '#8a2a3a');
  for (const [x, y] of [[90, 57], [138, 57], [98, 74], [130, 74]] as const) p.krug(x, y, 5, ZLATO.tamno).krug(x, y, 4, ZLATO.svijetlo).krug(x + 1, y, 3, '#8a2a3a');
  p.r(96, 62, 38, 34, O).r(97, 63, 36, 32, ZLATO.osnovno).r(97, 63, 36, 2, ZLATO.svijetlo).r(102, 67, 26, 26, '#4a2f5c').r(90, 80, 8, 16, O).r(132, 80, 8, 16, O).r(91, 81, 6, 15, ZLATO.osnovno).r(133, 81, 6, 15, ZLATO.osnovno).r(91, 81, 6, 1, ZLATO.svijetlo).r(133, 81, 6, 1, ZLATO.svijetlo);
  // Stupovi i lampioni
  for (const x of [26, 60, 162, 196]) p.r(x, 24, 9, 74, O).r(x + 1, 25, 7, 72, CRVENA.osnovna).r(x + 1, 25, 2, 72, CRVENA.svijetla).r(x - 1, 92, 11, 6, O).r(x, 93, 9, 4, KAMEN.osnovni);
  for (const x of [48, 182]) visiLampion(p, x, 32, CRVENA.svijetla, 20);
  krov(p, 6, 4, 218, 22, CRIJEP);
  for (const x of [40, 114, 188]) p.r(x - 3, 1, 7, 4, O).r(x - 2, 1, 5, 2, ZLATO.osnovno);
  // Stube
  for (let i = 0; i < 5; i++) {
    const y = 96 + i * 7;
    p.r(18 - i * 4, y, 194 + i * 8, 8, O).r(19 - i * 4, y + 1, 192 + i * 8, 6, KAMEN.osnovni).r(19 - i * 4, y + 1, 192 + i * 8, 1, KAMEN.svijetli);
    p.r(88 - i * 2, y + 1, 54 + i * 4, 6, CRVENA.osnovna).r(88 - i * 2, y + 1, 54 + i * 4, 1, CRVENA.svijetla).r(88 - i * 2, y + 1, 1, 6, ZLATO.osnovno).r(141 + i * 2, y + 1, 1, 6, ZLATO.osnovno);
  }
}

/** Kulen od terakote: isti kao pravi, samo što nema paprike. I ne miriše. I vječan je. */
export function nacrtajKulenOdGline(p: Platno): void {
  const g = GLINA;
  p.r(3, 27, 26, 5, O).r(4, 28, 24, 3, CRVENA.osnovna).r(4, 28, 24, 1, CRVENA.svijetla);
  p.r(5, 14, 22, 13, O).r(3, 16, 26, 9, O).r(6, 15, 20, 11, g.osnovna).r(4, 17, 24, 7, g.osnovna).r(6, 15, 20, 3, g.svijetla).r(6, 24, 20, 2, g.tamna);
  for (const x of [10, 16, 22]) p.r(x, 14, 1, 13, g.najtamnija).r(x + 1, 15, 1, 11, g.svijetla);
  p.r(0, 18, 4, 5, O).r(1, 19, 3, 3, g.tamna).r(28, 18, 4, 5, O).r(28, 19, 3, 3, g.tamna);
  // Uzica je također od gline, i carski žig
  p.linija(10, 14, 16, 5, O).linija(22, 14, 16, 5, O).linija(11, 14, 16, 6, g.svijetla).linija(21, 14, 17, 6, g.svijetla).r(14, 2, 5, 5, O).r(15, 3, 3, 3, g.svijetla);
  p.r(12, 18, 4, 5, CRVENA.osnovna).r(13, 19, 2, 1, '#ffd98c').r(13, 21, 2, 1, '#ffd98c');
}

/* ---------- Mini igra ---------- */

/** Radionica iznutra: skela pri vrhu, a dolje utaban pod po kojem voze kolica. */
export function nacrtajSkele(p: Platno, skela: number, pod: number): void {
  const rnd = sijac(2117);
  p.r(0, 0, 320, 180, '#6e4248');
  for (let i = 0; i < 260; i++) p.r(rnd() * 318, rnd() * pod, 2 + rnd() * 6, 1, rnd() < 0.5 ? '#7a4c50' : '#623a42');
  // Kroz vrata straga vidi se dvor u sumrak
  p.r(188, 74, 62, pod - 74, O).r(189, 75, 60, pod - 75, '#f29a62').r(189, 75, 60, 24, '#d9707a').r(189, 99, 60, 12, '#e88468').trapez(196, 40, 190, 52, 108, 8, '#7a4a6e').r(198, 116, 38, pod - 116, '#a8505c');
  p.r(185, 70, 68, 5, O).r(186, 71, 66, 3, GLINA.tamna);
  // Stupovi skele i daske
  for (const x of [72, 156, 262, 312]) p.r(x, skela, 5, pod - skela, O).r(x + 1, skela, 3, pod - skela, '#96683c').r(x + 1, skela, 1, pod - skela, '#c4945a');
  p.r(68, skela, 252, 7, O).r(68, skela + 1, 252, 5, '#c4945a').r(68, skela + 1, 252, 1, '#e8c07c');
  for (let x = 90; x < 320; x += 34) p.r(x, skela + 1, 1, 5, '#96683c');
  // Pod
  p.r(0, pod, 320, 180 - pod, O).r(0, pod + 1, 320, 180 - pod, '#a87a58').r(0, pod + 1, 320, 2, '#c89a74');
  for (let i = 0; i < 90; i++) p.r(rnd() * 318, pod + 4 + rnd() * 20, 2 + rnd() * 6, 1, rnd() < 0.5 ? '#bc8e68' : '#8a6048');
}

/** Okvir cijelog tajnog levela: crveni lak, zlatni meandar i žad u kutovima. */
export const OKVIR_DVORA = { sirina: 320, visina: 165, rub: 9 };
export function nacrtajOkvir(p: Platno): void {
  const { sirina: w, visina: h, rub: r } = OKVIR_DVORA;
  for (const [x, y, sx, sy] of [[0, 0, w, r], [0, h - r, w, r], [0, 0, r, h], [w - r, 0, r, h]] as const) p.r(x, y, sx, sy, CRVENA.osnovna);
  // Vanjski i unutarnji zlatni rub, pa tamna crta prema slici
  for (const [d, boja] of [[0, O], [1, ZLATO.osnovno], [r - 2, ZLATO.svijetlo], [r - 1, O]] as const) p.r(d, d, w - 2 * d, 1, boja).r(d, h - 1 - d, w - 2 * d, 1, boja).r(d, d, 1, h - 2 * d, boja).r(w - 1 - d, d, 1, h - 2 * d, boja);
  p.r(2, 2, w - 4, 1, CRVENA.svijetla).r(2, 2, 1, h - 4, CRVENA.svijetla);
  // Meandar: isti zavoj, okrenut prema gore pa prema dolje
  const zavoj = (x: number, y: number, dolje: boolean) => {
    const red = (k: number) => y + (dolje ? 3 - k : k);
    p.r(x, red(0), 6, 1, ZLATO.osnovno).r(x + 5, y, 1, 4, ZLATO.osnovno).r(x + 2, red(3), 4, 1, ZLATO.osnovno).r(x + 2, red(2), 1, 1, ZLATO.osnovno);
  };
  for (let x = 26, i = 0; x < w - 30; x += 8, i++) for (const y of [3, h - 7]) zavoj(x, y, i % 2 === 1);
  for (let y = 26, i = 0; y < h - 28; y += 8, i++) for (const x of [2, w - 8]) p.r(x + 1, y, 4, 1, ZLATO.osnovno).r(x + (i % 2 ? 1 : 4), y, 1, 5, ZLATO.osnovno).r(x + 2, y + 4, 2, 1, ZLATO.osnovno);
  // Kutovi: zlatna ploča sa žadom i dva oblaka uz nju
  for (const [x, y, dx, dy] of [[0, 0, 1, 1], [w - 1, 0, -1, 1], [0, h - 1, 1, -1], [w - 1, h - 1, -1, -1]] as const) {
    const [cx, cy] = [x + dx * 7, y + dy * 7];
    for (const [ox, oy] of [[x + dx * 18, y + dy * 5], [x + dx * 5, y + dy * 18]] as const) p.krug(ox, oy, 4, O).krug(ox, oy, 3, ZLATO.osnovno).krug(ox, oy, 1, CRVENA.tamna);
    p.krug(cx, cy, 8, O).krug(cx, cy, 7, ZLATO.osnovno).krug(cx, cy, 5, ZLATO.tamno).krug(cx, cy, 4, '#4f9a88').krug(cx - 1, cy - 1, 2, '#8fdcc0').r(cx, cy, 1, 1, O);
  }
}

/** Svitak na kojem je naslikan naručeni ratnik; (0, 0) je lijevi gornji kut. */
export const SVITAK = { sirina: 58, visina: 104 };
export function nacrtajSvitak(p: Platno): void {
  p.r(4, 4, 50, 96, O).r(5, 5, 48, 94, '#f0dcae').r(5, 5, 2, 94, '#fff1d0').r(51, 5, 2, 94, '#cfae7c');
  for (const y of [0, 97]) p.r(0, y, 58, 7, O).r(1, y + 1, 56, 5, CRVENA.osnovna).r(1, y + 1, 56, 1, CRVENA.svijetla).r(0, y + 1, 4, 5, ZLATO.osnovno).r(54, y + 1, 4, 5, ZLATO.osnovno);
}

export const KOLICA = { sirina: 36, visina: 14 };
export function nacrtajKolica(p: Platno, kadar: number): void {
  p.r(0, 0, 36, 6, O).r(1, 1, 34, 4, '#c4945a').r(1, 1, 34, 1, '#e8c07c');
  for (const x of [8, 27]) p.krug(x, 9, 4, O).krug(x, 9, 3, '#96683c').r(kadar ? x - 2 : x, kadar ? 9 : 7, kadar ? 5 : 1, kadar ? 1 : 5, '#e8c07c');
}

const SEGRTI: Izgled[] = ['#6fc4b0', '#f0c044', '#dc6052'].map((gore) => ({ koza: '#e4b088', kosa: '#3a2c38', frizura: 'pundja', gore, dolje: '#7a5a48', kratke: true, pozadina: '#e6c4a0' }));
export function nacrtajSegrta(p: Platno, kadar: number): void {
  nacrtajOsobu(p, SEGRTI[Math.floor(kadar / 4)]!, kadar % 4);
}

/** Krhotine: ono što ostane od dijela kojeg nitko nije uhvatio. */
export function nacrtajKrhotine(p: Platno, kadar: number): void {
  const s = kadar * 3;
  for (const [x, y, w] of [[10 - s, 5 - kadar, 5], [15, 3 - kadar, 4], [20 + s, 5 - kadar, 5], [6 - s, 7, 3], [25 + s, 7, 3]] as const) p.r(x, y, w, 4, O).r(x + 1, y + 1, w - 2, 2, GLINA.svijetla);
}

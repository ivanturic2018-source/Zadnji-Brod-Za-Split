import { CRIJEP, DRVO, fenjer, krov, papir, visiLampion, vrata } from './japan';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { napisiZnakove } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const BAMBUS = { osnovni: '#7fae4a', svijetli: '#a9cf66', tamni: '#4f8040' };
const KAMEN = { osnovni: '#b4ab9a', svijetli: '#cfc7b4', tamni: '#8f8778' };

/* ---------- Kulise ---------- */

/** Pagoda na pet katova. */
function pagoda(p: Platno, cx: number, dno: number): void {
  for (let i = 0; i < 5; i++) {
    const w = 62 - i * 7;
    const y = dno - 15 - i * 15;
    p.r(cx - w / 2 + 10, y + 5, w - 20, 11, O).r(cx - w / 2 + 11, y + 5, w - 22, 10, '#c4574a');
    for (let x = cx - w / 2 + 14; x < cx + w / 2 - 12; x += 6) p.r(x, y + 8, 3, 5, '#f3d8b0');
    for (let k = 0; k < 7; k++) p.r(cx - w / 2 + (6 - k) * 1.6, y - 1 + k, w - (6 - k) * 3.2, 1, k < 1 ? '#8f9dbc' : '#5f6f94');
    p.r(cx - w / 2 - 2, y + 3, 4, 2, '#5f6f94').r(cx + w / 2 - 2, y + 3, 4, 2, '#5f6f94').r(cx - w / 2, y + 6, w, 1, '#3f4c70');
  }
  p.r(cx, dno - 98, 2, 23, O);
  for (let i = 0; i < 5; i++) p.r(cx - 2, dno - 95 + i * 3, 6, 1, '#e8b43c');
}

export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(701);
  for (let x = 0; x < sirina; x++) {
    const y = 72 - Math.round(Math.sin(x * 0.017 + 0.6) * 14 + Math.sin(x * 0.043) * 5);
    p.r(x, y, 1, 180 - y, '#9fb8c4');
  }
  for (let x = 0; x < sirina; x += 4) {
    const y = 92 - Math.sin(x * 0.02 + 2) * 9 - rnd() * 4;
    p.krug(x, y, 5, ['#7f9f7a', '#94b07f', '#c98a5a', '#b06a50'][Math.floor(rnd() * 4)]!).r(x - 5, y, 11, 180 - y, '#7f9f7a');
  }
  pagoda(p, 236, 112);
  // More krovova ispod brda
  for (let x = -10, i = 0; x < sirina; i++) {
    const w = 34 + rnd() * 22;
    const y = 104 + rnd() * 10;
    p.trapez(x + w * 0.2, w * 0.6, x, w, y, 9, i % 2 ? '#6b7a9a' : '#5c6b8c').r(x + 3, y + 9, w - 6, 60, i % 2 ? '#c9b494' : '#b89f80').r(x + 6, y + 13, w - 12, 5, '#8a6a54');
    x += w - 3;
  }
}

function bambus(p: Platno, x: number, vrh: number, dno: number, boje = BAMBUS): void {
  p.r(x, vrh, 5, dno - vrh, O).r(x + 1, vrh, 3, dno - vrh, boje.osnovni).r(x + 1, vrh, 1, dno - vrh, boje.svijetli);
  for (let y = vrh + 8 + ((x * 7) % 9); y < dno; y += 17) p.r(x, y, 5, 2, boje.tamni).r(x, y - 1, 5, 1, boje.svijetli);
}

/** Niz starih kuća s drvenim rešetkama, a između njih bambus. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(702);
  for (let x = -8, i = 0; x < sirina; i++) {
    if (i % 4 === 3) {
      for (let k = 0; k < 7; k++) bambus(p, x + k * 6, 40 + rnd() * 26, 146);
      x += 44;
      continue;
    }
    const w = 58 + Math.floor(rnd() * 22);
    const y = 60 + Math.floor(rnd() * 14);
    p.r(x + 3, y + 16, w - 6, 132 - y, O).r(x + 4, y + 16, w - 8, 130 - y, i % 2 ? '#7a5344' : '#6a4a42');
    krov(p, x, y, w, 17);
    for (let k = x + 9; k < x + w - 18; k += 16) papir(p, k, y + 22, 12, 13, 3, 2);
    krov(p, x + 1, y + 41, w - 2, 9);
    for (let k = x + 8; k < x + w - 8; k += 4) p.r(k, y + 52, 2, 94 - y + 52, '#4a332f');
    x += w + 1;
  }
}

/** Ulica popločana velikim kamenim pločama. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(703);
  p.r(0, 143, sirina, 37, KAMEN.osnovni).r(0, 142, sirina, 1, O).r(0, 143, sirina, 2, KAMEN.svijetli);
  for (const [y, h, w] of [[146, 7, 26], [153, 9, 34], [162, 11, 44], [173, 7, 52]] as const) {
    p.r(0, y, sirina, 1, KAMEN.tamni);
    for (let x = -Math.floor(rnd() * w); x < sirina; x += w - 4 + Math.floor(rnd() * 9)) {
      p.r(x, y, 1, h, KAMEN.tamni);
      if (rnd() < 0.4) p.r(x + 2, y + 1, w - 10, h - 2, rnd() < 0.5 ? KAMEN.svijetli : '#a69d8c');
    }
  }
  for (let i = 0; i < sirina / 30; i++) p.r(rnd() * sirina, 147 + rnd() * 30, 3, 2, rnd() < 0.5 ? '#c4574a' : '#d98a3c');
}

/* ---------- Kuće i vrt ---------- */

function kucica(p: Platno, w: number, h: number): void {
  p.r(7, 18, w - 14, h - 18, O).r(8, 18, w - 16, h - 18, DRVO.osnovno);
  krov(p, 4, 3, w - 8, 18);
}

export function nacrtajKucu(p: Platno): void {
  kucica(p, 122, 98);
  for (const x of [16, 46, 76]) papir(p, x, 25, 25, 17, 5, 3);
  krov(p, 2, 44, 118, 11);
  p.r(12, 56, 60, 42, O).r(13, 57, 58, 41, DRVO.tamno);
  for (let x = 14; x < 70; x += 4) p.r(x, 57, 2, 41, DRVO.svijetlo);
  p.r(78, 56, 32, 42, O).r(79, 57, 30, 41, '#ffe2a0').r(93, 57, 2, 41, O);
  for (let y = 64; y < 98; y += 7) p.r(79, y, 30, 1, DRVO.tamno);
  for (const x of [79, 94]) p.r(x, 57, 14, 11, '#7a4a8a').krug(x + 7, 62, 2, BIJELA);
}

export function nacrtajSvjetlaKuce(p: Platno): void {
  for (const x of [16, 46, 76]) p.r(x + 1, 26, 23, 15, '#ffd98c90');
  p.r(79, 68, 30, 30, '#ffd98c60');
}

/** Slastičarnica s kolačima od riže. */
export function nacrtajKolace(p: Platno): void {
  kucica(p, 126, 94);
  p.okvir(34, 23, 58, 16, DRVO.crveno, O).r(35, 24, 56, 2, DRVO.crvenoSvijetlo);
  napisiZnakove(p, 'moci', 53, 27, BIJELA, true);
  p.r(14, 42, 98, 52, O).r(15, 43, 96, 51, '#ffe2a0').r(15, 64, 96, 6, O).r(15, 65, 96, 4, DRVO.svijetlo).r(15, 70, 96, 24, DRVO.osnovno);
  for (let x = 18; x < 108; x += 16) p.r(x, 42, 14, 10, O).r(x + 1, 42, 12, 9, '#e58aa0').krug(x + 6, 46, 2, BIJELA);
  // Pladnjevi s trobojnim kolačićima na štapićima
  for (const x of [22, 46, 70]) {
    p.r(x, 61, 20, 4, O).r(x + 1, 61, 18, 3, BIJELA);
    for (let i = 0; i < 3; i++) for (const [k, boja] of ['#f2a0b4', BIJELA, '#a9cf8a'].entries()) p.krug(x + 4 + i * 6, 59 - k * 4, 2, O).r(x + 3 + i * 6, 58 - k * 4, 3, 3, boja);
  }
  p.r(97, 54, 10, 11, O).r(98, 55, 8, 9, '#7fae8a').r(100, 50, 1, 3, '#ffffffb0').r(103, 49, 1, 4, '#ffffffb0');
  visiLampion(p, 9, 32);
  visiLampion(p, 117, 32);
}

export function nacrtajSvjetlaKolaca(p: Platno): void {
  p.r(15, 52, 96, 12, '#ffd98c90');
  for (const x of [9, 117]) p.krug(x, 39, 10, '#ff8a4a40').krug(x, 39, 4, '#ffd98cb0');
}

/** Uže s lampionima između dvije kuće. */
export function nacrtajLampione(p: Platno): void {
  for (let x = 0; x < 52; x++) p.r(x, 1 + Math.round(Math.sin((x / 51) * Math.PI) * 7), 1, 1, O);
  visiLampion(p, 10, 9);
  visiLampion(p, 26, 12, '#f2f0e4');
  visiLampion(p, 42, 9);
}

export function nacrtajSvjetlaLampiona(p: Platno): void {
  for (const [x, y] of [[10, 16], [26, 19], [42, 16]] as const) p.krug(x, y, 11, '#ff9a4a38').krug(x, y, 4, '#ffe3a3c0');
}

export function nacrtajFenjer(p: Platno): void {
  fenjer(p, 0, 0);
}

export function nacrtajSvjetloFenjera(p: Platno): void {
  p.krug(10, 13, 9, '#ffb34740').r(7, 11, 6, 5, '#ffe3a3');
}

/** Kameni vrt: more od pijeska, tri otoka i zid iza njega. */
export function nacrtajVrt(p: Platno): void {
  p.r(0, 14, 160, 34, O).r(1, 20, 158, 27, '#e3d2ac').r(1, 38, 158, 9, '#c9b48c');
  for (let x = -3; x < 162; x += 9) p.r(x, 13, 8, 7, O).r(x + 1, 14, 6, 5, CRIJEP.osnovni).r(x + 1, 14, 6, 1, CRIJEP.svijetli);
  // Bor koji se nagnuo da bolje vidi
  p.linija(26, 47, 34, 14, O).linija(27, 47, 35, 14, DRVO.tamno).linija(28, 47, 36, 14, DRVO.osnovno).linija(33, 24, 52, 15, O);
  for (const [x, y, r] of [[34, 10, 9], [52, 13, 7], [22, 16, 6], [44, 5, 6]] as const) p.krug(x, y, r, O).krug(x, y, r - 1, '#4f8048').r(x - r + 2, y - r + 2, r, 2, '#7fae5a');
  p.trapez(4, 152, 0, 160, 47, 25, O).trapez(5, 150, 1, 158, 48, 23, '#ece4cf');
  for (let y = 51; y < 70; y += 3) p.r(4, y, 152, 1, '#cfc4a8');
  for (const [x, y, w, h] of [[56, 48, 26, 13], [104, 52, 18, 12], [132, 56, 14, 8]] as const) {
    p.r(x - 5, y + h - 2, w + 10, 6, '#ece4cf').r(x - 5, y + h + 1, w + 10, 1, '#cfc4a8').r(x - 3, y + h + 3, w + 6, 1, '#cfc4a8');
    p.trapez(x + w * 0.3, w * 0.4, x, w, y, h + 1, O).trapez(x + w * 0.3 + 1, w * 0.4 - 2, x + 1, w - 2, y + 1, h - 1, '#7f8794').trapez(x + w * 0.3 + 1, w * 0.2, x + 2, w * 0.3, y + 1, h - 2, '#a9afbd').r(x + 2, y + h - 3, w - 5, 2, '#7fae5a');
  }
}

/** Čajna kuća; na zastavi piše "čaj". */
export function nacrtajCajnuKucu(p: Platno): void {
  krov(p, 6, 2, 132, 26, { osnovni: '#a5864a', svijetli: '#cfae6a', tamni: '#7f6438' });
  p.r(14, 28, 116, 66, O).r(15, 29, 114, 65, DRVO.osnovno).r(15, 29, 114, 2, DRVO.svijetlo);
  papir(p, 20, 36, 30, 46, 3, 5);
  papir(p, 96, 36, 30, 46, 3, 5);
  // Otvorena soba s kotlićem i slikom na zidu
  p.r(52, 36, 42, 46, O).r(53, 37, 40, 45, '#f3dfae').r(53, 72, 40, 10, '#b7bd7a').r(62, 42, 12, 22, O).r(63, 43, 10, 20, BIJELA).r(66, 46, 4, 9, O).krug(68, 58, 2, DRVO.crveno);
  p.r(79, 64, 10, 9, O).r(80, 65, 8, 7, '#4a4458').r(82, 62, 4, 3, O).r(83, 57, 1, 4, '#ffffffc0').r(86, 55, 1, 5, '#ffffffc0');
  p.r(8, 82, 128, 6, O).r(9, 83, 126, 4, DRVO.svijetlo).r(16, 88, 6, 8, O).r(122, 88, 6, 8, O).r(56, 88, 34, 8, O).r(57, 89, 32, 6, KAMEN.osnovni);
  p.r(132, 20, 2, 60, O).r(133, 22, 14, 34, O).r(134, 23, 12, 32, '#4f8048');
  napisiZnakove(p, 'caj', 135, 27, BIJELA);
}

export function nacrtajSvjetlaCajneKuce(p: Platno): void {
  p.r(21, 37, 28, 44, '#ffe08a70').r(97, 37, 28, 44, '#ffe08a70').r(53, 37, 40, 36, '#ffd98c50');
}

export function nacrtajVrata(p: Platno): void {
  vrata(p, 3, 4, 58, 84, { osnovno: '#e8502f', svijetlo: '#ff8a5a', tamno: '#b8352a' });
}

/** Kamena lisica s crvenim rupčićem; javlja se na mobitele. */
export function nacrtajLisicu(p: Platno): void {
  p.r(0, 26, 26, 14, O).r(1, 27, 24, 12, KAMEN.osnovni).r(1, 27, 24, 2, KAMEN.svijetli).r(3, 22, 20, 5, O).r(4, 23, 18, 3, KAMEN.svijetli);
  p.trapez(9, 7, 6, 14, 9, 14, O).trapez(10, 5, 7, 12, 10, 12, '#c4c9d4').r(8, 1, 12, 9, O).r(9, 2, 9, 7, '#c4c9d4').r(18, 5, 5, 4, O).r(18, 6, 4, 2, '#c4c9d4').r(8, -1, 3, 4, O).r(13, -1, 3, 4, O).r(14, 4, 2, 2, O);
  p.r(8, 9, 11, 5, DRVO.crveno).r(8, 9, 11, 1, DRVO.crvenoSvijetlo).linija(4, 21, 1, 8, O).linija(5, 21, 2, 8, '#c4c9d4').linija(6, 21, 3, 8, '#a9afbd');
}

export function nacrtajKisobran(p: Platno): void {
  p.linija(16, 12, 16, 30, O).linija(17, 12, 17, 30, DRVO.svijetlo).r(14, 28, 5, 3, O).r(16, 0, 2, 3, O);
  for (let y = 0; y < 13; y++) {
    const pola = Math.round(Math.sqrt(1 - ((13 - y) / 14) ** 2) * 15);
    p.r(16 - pola, y + 2, pola * 2 + 2, 1, O).r(17 - pola, y + 2, pola * 2, 1, y > 8 ? BIJELA : DRVO.crveno);
  }
  for (const dx of [-10, -5, 0, 5, 10]) p.linija(16.5, 3, 17 + dx, 14, DRVO.crvenoTamno);
  p.r(2, 15, 30, 1, O);
}

/* ---------- Posao: vrt odozgo ---------- */

/** Otoci u pijesku; metla ih mora zaobići, a list se o njih odbije. */
export const OTOCI = [{ x: 96, y: 74, r: 15 }, { x: 214, y: 100, r: 18 }, { x: 160, y: 132, r: 9 }] as const;
export const PIJESAK = { x: 14, y: 14, sirina: 292, visina: 140 };

export function nacrtajPijesak(p: Platno): void {
  p.r(0, 0, 320, 165, '#6f9a52');
  const rnd = sijac(709);
  for (let i = 0; i < 260; i++) p.r(rnd() * 320, rnd() * 165, 2, 2, rnd() < 0.5 ? '#5a8446' : '#8ab264');
  const { x, y, sirina: w, visina: h } = PIJESAK;
  p.r(x - 4, y - 4, w + 8, h + 8, O).r(x - 3, y - 3, w + 6, h + 6, '#8f9aa4').r(x - 1, y - 1, w + 2, h + 2, O).r(x, y, w, h, '#efe7d2');
  for (let ky = y + 3; ky < y + h; ky += 4) p.r(x, ky, w, 1, '#d6cbae');
  for (const o of OTOCI) {
    // Krugovi oko kamena kao valovi oko otoka
    for (let r = o.r + 11; r > o.r; r -= 4) p.krug(o.x, o.y, r, '#d6cbae').krug(o.x, o.y, r - 1, '#efe7d2');
    p.krug(o.x, o.y, o.r, O).krug(o.x, o.y, o.r - 1, '#6fa04f').krug(o.x + 1, o.y + 1, o.r - 4, O).krug(o.x, o.y, o.r - 5, '#8f97a4').krug(o.x - 1, o.y - 2, Math.max(1, o.r - 8), '#b4bac6');
  }
}

export function nacrtajList(p: Platno, kadar: number): void {
  const [boja, tamna] = [['#d8432f', '#a92c33'], ['#e8933a', '#b8641f'], ['#e8c23c', '#b8912a']][kadar]!;
  p.r(3, 0, 3, 8, O).r(0, 2, 9, 4, O).r(1, 1, 7, 6, O).r(4, 1, 1, 6, boja!).r(1, 3, 7, 2, boja!).r(2, 2, 5, 4, boja!).r(4, 3, 1, 5, tamna!).r(4, 7, 1, 2, tamna!);
}

export function nacrtajMetlu(p: Platno): void {
  p.krug(18, 18, 17, '#2a1a3828').krug(18, 18, 13, O).krug(18, 18, 12, '#d9b45a');
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    p.linija(18 + Math.cos(a) * 4, 18 + Math.sin(a) * 4, 18 + Math.cos(a) * 15, 18 + Math.sin(a) * 15, i % 2 ? '#a5803a' : '#f0d488');
  }
  p.krug(18, 18, 4, O).krug(18, 18, 3, DRVO.crveno);
}

/* ---------- Mini igra: ceremonija ---------- */

export function nacrtajSobu(p: Platno): void {
  p.r(0, 0, 320, 180, '#e6d3a4').r(0, 0, 320, 52, DRVO.osnovno);
  for (let y = 60; y < 118; y += 6) p.r(0, y, 320, 1, '#d9c490');
  // Papirnate stijene s vrtom iza njih
  for (const x of [8, 62, 232, 286]) papir(p, x, 56, 50, 62, 4, 5);
  p.r(118, 50, 108, 70, O).r(119, 51, 106, 68, '#c9d9a0');
  for (let i = 0; i < 12; i++) bambus(p, 122 + i * 9, 51, 119, i % 3 ? BAMBUS : { osnovni: '#a9c98a', svijetli: '#c4dca4', tamni: '#7fa466' });
  p.r(118, 50, 108, 3, O).r(170, 50, 4, 70, O).r(171, 51, 2, 68, DRVO.svijetlo);
  p.r(0, 118, 320, 3, O).r(0, 119, 320, 1, DRVO.svijetlo);
  // Prostirke
  p.r(0, 121, 320, 59, '#bfc07a');
  for (let y = 123; y < 180; y += 3) p.r(0, y, 320, 1, '#aeb06a');
  for (const [x1, x2] of [[54, 20], [160, 160], [266, 300]] as const) p.linija(x1, 121, x2, 180, '#4f6040').linija(x1 + 1, 121, x2 + 1, 180, '#4f6040');
  p.r(0, 146, 320, 2, '#4f6040');
  // Ognjište s velikim kotlićem
  const k = 42;
  p.trapez(k - 34, 68, k - 40, 80, 152, 18, O).trapez(k - 32, 64, k - 38, 76, 153, 15, '#4a3a34').r(k - 34, 154, 68, 2, '#6f5a50');
  p.krug(k, 136, 24, O).krug(k, 136, 23, '#4f4a5c').r(k - 24, 146, 48, 8, '#4f4a5c').r(k - 24, 154, 48, 2, O).krug(k - 9, 130, 5, '#7a7488').r(k - 22, 138, 44, 2, '#3a3448').r(k - 14, 112, 28, 5, O).r(k - 13, 113, 26, 3, '#7a7488').r(k - 4, 108, 8, 5, O).r(k - 3, 109, 6, 3, '#e8b43c');
  for (const x of [122, 184, 230, 276]) jastuk(p, x);
}

function jastuk(p: Platno, x: number): void {
  p.r(x - 21, 166, 42, 12, O).r(x - 20, 167, 40, 10, '#8a4a7a').r(x - 20, 167, 40, 3, '#b06a9c').r(x - 20, 175, 40, 1, '#6a3560');
}

/** Pokret kao strelica na zlatnoj pločici, a zadnji je mobitel; istim redom kao POKRETI. */
export function nacrtajPokret(p: Platno, kadar: number): void {
  if (kadar === 4) {
    p.r(3, 0, 13, 19, O).r(4, 1, 11, 17, '#d8432f').r(5, 3, 9, 11, '#8fd4e8').r(8, 15, 3, 2, BIJELA).r(6, 5, 7, 1, O).r(6, 8, 7, 1, O);
    p.r(0, 4, 1, 4, '#ffd98c').r(18, 4, 1, 4, '#ffd98c').r(0, 11, 1, 3, '#ffd98c').r(18, 11, 1, 3, '#ffd98c');
    return;
  }
  p.krug(9, 9, 9, O).krug(9, 9, 8, ['#7fc4a4', '#f2c04a', '#f2a0b4', '#8fb4ee'][kadar]!);
  const tocka = (a: number, b: number): [number, number] => [[a, 18 - b], [b, 18 - a], [b, a], [18 - a, b]][kadar] as [number, number];
  // Osnovna strelica pokazuje ulijevo, ostale su okrenute.
  for (let i = 0; i < 6; i++) for (let k = -i; k <= i; k++) p.r(...tocka(4 + i, 9 + k), 1, 1, O);
  for (let i = 0; i < 5; i++) for (let k = -1; k <= 1; k++) p.r(...tocka(10 + i, 9 + k), 1, 1, O);
}

export function nacrtajZdjelicu(p: Platno): void {
  p.r(0, 1, 15, 8, O).r(1, 2, 13, 5, '#c4574a').r(1, 1, 13, 2, BIJELA).r(3, 1, 9, 1, '#8fae4a').r(2, 4, 3, 3, '#e58a6a').r(3, 8, 9, 3, O).r(4, 8, 7, 2, '#a92c33');
}

/* ---------- Rikša i bambusova šuma ---------- */

export const RIKSA = { sirina: 152, visina: 86 };

export function nacrtajRiksu(p: Platno): void {
  // Krov na preklop
  p.trapez(16, 40, 8, 58, 14, 14, O).trapez(17, 38, 10, 54, 15, 12, '#3a3448').r(8, 27, 58, 3, O).r(9, 28, 56, 1, '#7a7494').linija(14, 30, 18, 62, O).linija(15, 30, 19, 62, '#8f95a4').linija(60, 30, 56, 58, O).linija(59, 30, 55, 58, '#8f95a4');
  // Naslon ostaje iza putnika, sjedalo je ispred njih
  p.r(16, 58, 46, 14, O).r(17, 59, 44, 12, DRVO.crveno).r(17, 59, 44, 2, DRVO.crvenoSvijetlo).r(24, 63, 30, 1, '#e8b43c').r(24, 67, 30, 1, '#e8b43c');
  p.linija(58, 66, 104, 71, O).linija(58, 67, 104, 72, '#7a4a3a').linija(58, 68, 104, 73, O).r(103, 70, 43, 4, O).r(103, 71, 42, 2, '#a5684a').r(143, 67, 3, 9, O).r(62, 72, 14, 4, O).r(63, 73, 12, 2, DRVO.svijetlo);
  // Kotač visok gotovo kao putnik
  p.krug(38, 70, 15, O).krug(38, 70, 14, '#3a3448');
  for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) if (Math.hypot(x, y) < 12) p.izbrisi(38 + x, 70 + y, 1, 1);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI;
    p.linija(38 - Math.cos(a) * 12, 70 - Math.sin(a) * 12, 38 + Math.cos(a) * 12, 70 + Math.sin(a) * 12, '#c9a06a');
  }
  p.krug(38, 70, 3, O).krug(38, 70, 2, '#e8b43c');
}

export function nacrtajSumu(p: Platno, krug: number): void {
  const rnd = sijac(713);
  p.r(0, 60, krug, 90, '#a9c98a');
  for (let i = 0; i < 60; i++) p.r((i * krug) / 60 + 1, 0, 3, 148, i % 2 ? '#94b97a' : '#b9d49a');
  for (let i = 0; i < 42; i++) bambus(p, Math.floor((i * krug) / 42) + Math.floor(rnd() * 5), 0, 150);
  // Krošnje na vrhu i crvena vrata duboko u šumi
  for (let i = 0; i < 150; i++) p.r(rnd() * (krug - 9), rnd() * 26, 9, 2, rnd() < 0.5 ? BAMBUS.tamni : BAMBUS.svijetli);
  for (const x of [120, 350]) vrata(p, x, 96, 40, 52);
  p.r(0, 146, krug, 4, '#7f9a5a');
}

export function nacrtajPutKrozSumu(p: Platno, krug: number): void {
  const rnd = sijac(714);
  p.r(0, 148, krug, 32, '#d9c49a').r(0, 148, krug, 1, O).r(0, 149, krug, 2, '#ecdcb8');
  for (let i = 0; i < 150; i++) p.r(rnd() * (krug - 4), 151 + rnd() * 27, 2 + rnd() * 2, 1, rnd() < 0.5 ? '#bfa878' : '#ecdcb8');
  // Niska ograda od pruća
  p.r(0, 134, krug, 2, O);
  for (let x = 0; x < krug; x += 6) p.r(x, 130, 3, 19, O).r(x + 1, 130, 1, 18, '#b08a4a');
}

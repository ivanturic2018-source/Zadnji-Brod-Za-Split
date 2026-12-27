import { DRVO, krov, visiLampion } from './japan';
import { nacrtajMatu, type Kroj } from './likovi';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { PROLAZNICI } from './tokio';
import { napisiZnakove } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const ZID = { osnovna: '#b8352f', svijetla: '#d9564a', tamna: '#8f2a2a' };
const ZLATO = { osnovni: '#e0a63a', svijetli: '#ffd66a', tamni: '#a8752a' };
const SIVA = { osnovna: '#8a8c98', svijetla: '#a6a8b4', tamna: '#6c6e7a' };
const CRIJEP_SIVI = { osnovni: '#5f6470', svijetli: '#868c9a', tamni: '#464a56' };

/* ---------- Kulise ---------- */

/** Zlatni krovovi jedan iza drugoga i paviljon na brdu. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(1101);
  for (let x = 0; x < sirina; x++) {
    const y = 84 - Math.round(Math.sin(x * 0.014 + 1.2) * 13 + Math.sin(x * 0.04) * 4);
    p.r(x, y, 1, 180 - y, '#a9bcae').r(x, y + 14, 1, 170 - y, '#93ab98');
  }
  const cx = 214;
  for (const [y, w] of [[62, 46], [50, 34], [40, 22]] as const) {
    p.r(cx - w / 2 + 6, y, w - 12, 12, '#c4574a');
    for (let k = 0; k < 6; k++) p.r(cx - w / 2 + (5 - k) * 1.6, y - 5 + k, w - (5 - k) * 3.2, 1, k < 1 ? '#ffdf8a' : '#d9a848');
  }
  p.r(cx - 1, 30, 2, 6, '#d9a848');
  const palaca = (x: number, y: number, w: number, blizu: boolean) => {
    p.r(x + 8, y + 12, w - 16, 60, blizu ? '#c4574a' : '#cf7f70');
    for (let k = x + 13; k < x + w - 12; k += 9) p.r(k, y + 12, 3, 60, blizu ? '#a23f3a' : '#b8685c');
    for (let k = 0; k < 13; k++) {
      const uvuci = (1 - (k / 12) ** 0.7) * w * 0.17;
      p.r(x + uvuci, y + k, w - uvuci * 2, 1, k < 2 ? '#ffe08a' : blizu ? '#e0ab45' : '#e3bd70');
    }
    p.r(x - 2, y + 10, 4, 2, '#e0ab45').r(x + w - 2, y + 10, 4, 2, '#e0ab45').r(x + 4, y + 20, w - 8, 2, blizu ? '#3f7a8a' : '#6f9aa4');
  };
  for (const [x, y, w] of [[-20, 88, 96], [110, 92, 78], [260, 88, 104], [400, 92, 90]] as const) palaca(x, y, w, false);
  for (const [x, y, w] of [[50, 102, 90], [176, 100, 118], [340, 102, 100], [462, 104, 80]] as const) palaca(x, y, w, true);
  for (let x = 0; x < sirina; x += 7) p.krug(x, 126 + rnd() * 5, 5 + rnd() * 3, rnd() < 0.5 ? '#6f8f5a' : '#83a368').r(x - 6, 128, 13, 52, '#6f8f5a');
}

/** Hutong: sive kuće bez prozora prema ulici, a iznad zida krošnje. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(1102);
  for (let x = 10; x < sirina - 10; x += 40 + rnd() * 34) {
    p.r(x, 74, 4, 60, O).r(x + 1, 74, 2, 60, DRVO.tamno);
    for (const [dx, dy, r] of [[-9, 0, 9], [8, -2, 10], [0, -10, 10]] as const) p.krug(x + 2 + dx, 74 + dy, r, O).krug(x + 2 + dx, 74 + dy, r - 1, '#7f9f58').krug(x + dx, 72 + dy, r - 5, '#a4bf74');
  }
  for (let x = -4, i = 0; x < sirina; i++) {
    const w = 62 + Math.floor(rnd() * 26);
    const y = 92 + Math.floor(rnd() * 8);
    p.r(x + 2, y + 10, w - 4, 140 - y, O).r(x + 3, y + 11, w - 6, 138 - y, SIVA.osnovna);
    for (let k = y + 14; k < 146; k += 5) p.r(x + 3, k, w - 6, 1, SIVA.tamna);
    krov(p, x, y, w, 12, CRIJEP_SIVI);
    if (i % 2) {
      p.r(x + w / 2 - 10, y + 20, 20, 60, O).r(x + w / 2 - 9, y + 21, 18, 59, ZID.osnovna).r(x + w / 2, y + 21, 1, 59, O).r(x + w / 2 - 4, y + 40, 2, 2, ZLATO.svijetli).r(x + w / 2 + 3, y + 40, 2, 2, ZLATO.svijetli);
    } else p.okvir(x + w / 2 - 8, y + 22, 16, 11, '#5a5f6a', O).r(x + w / 2 - 1, y + 22, 1, 11, O);
    x += w - 1;
  }
}

export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1103);
  p.r(0, 143, sirina, 37, SIVA.osnovna).r(0, 142, sirina, 1, O).r(0, 143, sirina, 2, SIVA.svijetla);
  for (const [y, h, w] of [[146, 7, 20], [153, 8, 26], [161, 9, 32], [170, 10, 38]] as const) {
    p.r(0, y, sirina, 1, SIVA.tamna);
    for (let x = -Math.floor(rnd() * w); x < sirina; x += w) {
      p.r(x, y, 1, h, SIVA.tamna);
      if (rnd() < 0.3) p.r(x + 1, y + 1, w - 2, h - 1, rnd() < 0.5 ? '#9496a4' : '#7f818d');
    }
  }
}

/* ---------- Predmeti ---------- */

/** Svečana vrata na ulazu u ulicu; piše "Peking". */
export function nacrtajSvecanaVrata(p: Platno): void {
  for (const x of [8, 40, 80, 112]) p.r(x, 34, 8, 82, O).r(x + 1, 34, 6, 80, ZID.osnovna).r(x + 1, 34, 2, 80, ZID.svijetla).r(x - 2, 106, 12, 10, O).r(x - 1, 107, 10, 8, '#c9c4b8');
  p.r(6, 40, 116, 10, O).r(7, 41, 114, 8, '#2f7a6a');
  for (let x = 12; x < 118; x += 10) p.r(x, 42, 5, 6, x % 20 ? '#5fa8c4' : ZLATO.svijetli).r(x + 1, 44, 3, 2, BIJELA);
  krov(p, 0, 26, 48, 13, ZLATO);
  krov(p, 80, 26, 48, 13, ZLATO);
  krov(p, 30, 4, 68, 17, ZLATO);
  p.r(40, 21, 48, 20, O).r(41, 22, 46, 18, '#27407a').r(41, 22, 46, 1, ZLATO.svijetli).r(41, 39, 46, 1, ZLATO.svijetli);
  napisiZnakove(p, 'peking', 53, 27, ZLATO.svijetli, true);
}

function bicikl(p: Platno, x: number, y: number, boja: string, kadar = 0): void {
  for (const kx of [x + 7, x + 31]) {
    p.krug(kx, y + 22, 8, O).krug(kx, y + 22, 6, '#c9d3dc').krug(kx, y + 22, 5, '#6c6e7a');
    p.linija(kx - (kadar ? 4 : 0), y + 22 - (kadar ? 0 : 4), kx + (kadar ? 4 : 0), y + 22 + (kadar ? 0 : 4), '#c9d3dc').r(kx, y + 22, 1, 1, O);
  }
  p.linija(x + 7, y + 22, x + 16, y + 10, O).linija(x + 8, y + 22, x + 17, y + 10, boja).linija(x + 16, y + 11, x + 28, y + 11, boja).linija(x + 16, y + 12, x + 28, y + 12, O).linija(x + 18, y + 22, x + 28, y + 11, boja).linija(x + 16, y + 11, x + 18, y + 22, boja).linija(x + 31, y + 22, x + 27, y + 5, O).linija(x + 30, y + 22, x + 26, y + 5, boja);
  p.r(x + 12, y + 7, 9, 3, O).r(x + 24, y + 3, 7, 2, O).krug(x + 18, y + 22, 2, O);
  p.r(x + (kadar ? 14 : 19), y + (kadar ? 20 : 24), 5, 2, O);
}

/** Bakin bicikl: crven, s termosicom čaja i košarom. */
export function nacrtajBakinBicikl(p: Platno): void {
  bicikl(p, 2, 6, ZID.svijetla);
  p.r(31, 6, 12, 9, O).r(32, 7, 10, 7, '#c9a06a').r(32, 9, 10, 1, '#8a6a40').r(35, 1, 4, 7, O).r(36, 2, 2, 5, '#7fd08a');
}

export function nacrtajParkirane(p: Platno): void {
  ['#3f7a8a', '#e8b43c', '#6fa84f', '#d9564a'].forEach((boja, i) => bicikl(p, i * 14, 2 + (i % 2), boja));
}

/** Siva kuća s crvenim vratima i dva kamena lava. */
export function nacrtajSivuKucu(p: Platno): void {
  p.r(6, 20, 114, 66, O).r(7, 21, 112, 65, SIVA.osnovna);
  for (let y = 24; y < 86; y += 5) for (let x = (y % 2) * 6 + 7; x < 116; x += 12) p.r(x, y, 11, 1, SIVA.tamna);
  krov(p, 2, 4, 122, 17, CRIJEP_SIVI);
  p.r(38, 24, 50, 62, O).r(39, 25, 48, 61, '#3f7a6a').r(39, 25, 48, 3, ZLATO.svijetli).r(44, 34, 38, 52, O).r(45, 35, 18, 51, ZID.osnovna).r(64, 35, 17, 51, ZID.osnovna).r(45, 35, 18, 2, ZID.svijetla).r(64, 35, 17, 2, ZID.svijetla);
  for (const x of [59, 67]) p.krug(x, 60, 2, O).r(x - 1, 59, 2, 3, ZLATO.svijetli);
  for (let y = 40; y < 84; y += 9) for (const x of [48, 54, 70, 76]) p.r(x, y, 2, 2, ZLATO.osnovni);
  visiLampion(p, 28, 30, DRVO.crveno, 18);
  visiLampion(p, 98, 30, DRVO.crveno, 18);
  for (const x of [24, 92]) p.r(x, 76, 12, 10, O).r(x + 1, 77, 10, 8, '#c9c4b8').krug(x + 6, 70, 5, O).krug(x + 6, 70, 4, '#d9d4c8').krug(x + 6, 65, 4, O).krug(x + 6, 65, 3, '#d9d4c8').r(x + 5, 64, 1, 1, O).r(x + 8, 64, 1, 1, O);
}

export function nacrtajSvjetlaSiveKuce(p: Platno): void {
  for (const x of [28, 98]) p.krug(x, 39, 12, '#ff6a4a40').krug(x, 39, 5, '#ffd98cc0');
}

/** Crveni zid sa zlatnim crijepom; iza njega se ne vidi ništa, i to je namjerno. */
export function nacrtajCrveniZid(p: Platno): void {
  p.r(2, 14, 160, 64, O).r(3, 15, 158, 63, ZID.osnovna).r(3, 15, 158, 3, ZID.tamna).r(3, 66, 158, 12, '#a29d92').r(3, 66, 158, 1, '#c9c4b8');
  const rnd = sijac(1109);
  for (let i = 0; i < 40; i++) p.r(4 + rnd() * 150, 22 + rnd() * 40, 3 + rnd() * 6, 1, rnd() < 0.5 ? ZID.svijetla : ZID.tamna);
  p.r(0, 4, 164, 12, O);
  for (let x = 1; x < 163; x += 6) p.r(x, 5, 5, 7, ZLATO.osnovni).r(x, 5, 2, 7, ZLATO.svijetli).krug(x + 2, 13, 2, O).krug(x + 2, 13, 1, ZLATO.osnovni);
  p.r(0, 2, 164, 3, O).r(1, 3, 162, 1, ZLATO.svijetli);
}

/** Voće u šećeru, zabodeno u snop slame. */
export function nacrtajVoce(p: Platno): void {
  p.r(21, 24, 4, 38, O).r(22, 24, 2, 37, DRVO.svijetlo).r(12, 58, 22, 4, O).r(12, 12, 22, 24, O).r(13, 13, 20, 22, '#e3bb6a');
  for (let y = 15; y < 34; y += 4) p.r(13, y, 20, 1, '#b8903f');
  for (const [x, y, dx, dy] of [[13, 14, -1, -0.5], [15, 24, -1, 0], [32, 14, 1, -0.5], [31, 24, 1, 0], [18, 12, -0.4, -1], [28, 12, 0.4, -1]] as const) {
    p.linija(x, y, x + dx * 13, y + dy * 13, '#d9b48a');
    for (let i = 1; i <= 3; i++) p.krug(x + dx * i * 4, y + dy * i * 4, 2, O).r(x + dx * i * 4 - 1, y + dy * i * 4 - 1, 3, 3, '#e8302f').r(x + dx * i * 4 - 1, y + dy * i * 4 - 1, 1, 1, '#ffb0a0');
  }
}

/** Radionica majstora Hua: zmajevi se suše na zidu. */
export function nacrtajRadionicu(p: Platno): void {
  p.r(6, 20, 134, 74, O).r(7, 21, 132, 73, SIVA.osnovna);
  for (let y = 24; y < 94; y += 5) p.r(7, y, 132, 1, SIVA.tamna);
  krov(p, 2, 4, 142, 17, CRIJEP_SIVI);
  p.r(12, 26, 122, 68, O).r(13, 27, 120, 67, '#f3dfae');
  p.pomaknuto(16, 28, (q) => nacrtajLastu(q, 0));
  p.pomaknuto(86, 30, (q) => nacrtajRibu(q, 1));
  // Stol s papirom, bambusom i lončićima boje
  p.r(16, 70, 112, 5, O).r(17, 71, 110, 3, DRVO.svijetlo).r(20, 75, 5, 19, O).r(118, 75, 5, 19, O).r(30, 64, 26, 6, O).r(31, 65, 24, 4, BIJELA).krug(42, 67, 1, '#e8302f');
  for (const [x, boja] of [[64, '#e8302f'], [72, '#ffd23f'], [80, '#3f8ac4']] as const) p.r(x, 63, 7, 7, O).r(x + 1, 64, 5, 5, boja);
  for (let i = 0; i < 4; i++) p.linija(94 + i * 5, 69, 98 + i * 5, 58, '#c9a85a');
}

export function nacrtajSvjetlaRadionice(p: Platno): void {
  p.r(13, 27, 120, 43, '#ffe08a48');
}

/** Zmaj lasta: srpasta krila i rašljast rep; kadar je njihaj repa. */
export function nacrtajLastu(p: Platno, kadar: number): void {
  const d = kadar ? 1 : -1;
  // Rašljast rep s dvije trake
  for (const smjer of [-1, 1]) {
    p.trapez(26 + smjer * 2 - 2, 5, 26 + smjer * 11 - 2, 4, 18, 14, O).trapez(26 + smjer * 2 - 1, 3, 26 + smjer * 11 - 1, 2, 18, 12, '#2f4a8a');
    for (let i = 0; i < 6; i++) p.r(25 + smjer * 11 + Math.round(Math.sin(i * 0.9 + kadar * 2) * 1.5) + d, 31 + i, 2, 1, i % 2 ? '#ffd23f' : '#e8302f');
  }
  // Krila: visoko na sredini, a vrhovi povijeni prema dolje
  for (let x = -25; x <= 25; x++) {
    const t = Math.abs(x) / 25;
    const vrh = 5 + Math.round(t ** 1.7 * 9);
    const debljina = Math.max(2, Math.round(9 * (1 - t ** 1.4)));
    p.r(26 + x, vrh - 1, 1, debljina + 2, O).r(26 + x, vrh, 1, debljina, t > 0.72 ? '#e8302f' : t > 0.62 ? BIJELA : '#2f4a8a');
  }
  for (const x of [14, 38]) p.krug(x, 9, 2, '#ffd23f').r(x, 9, 1, 1, '#e8302f');
  // Glava i trbuh
  p.krug(26, 10, 6, O).r(21, 10, 11, 9, O).krug(26, 10, 5, '#2f4a8a').r(22, 10, 9, 8, '#2f4a8a').krug(26, 14, 3, BIJELA).r(25, 13, 3, 3, '#e8302f').r(22, 7, 3, 3, BIJELA).r(28, 7, 3, 3, BIJELA).r(23, 8, 1, 1, O).r(29, 8, 1, 1, O).r(25, 3, 3, 3, '#ffd23f');
}

/** Zmaj riba: ljuske, velika usta i rep koji maše. */
export function nacrtajRibu(p: Platno, kadar: number): void {
  const d = kadar ? 2 : -2;
  p.trapez(8, 24, 4, 32, 4, 8, O).trapez(4, 32, 8, 24, 12, 8, O).trapez(9, 22, 5, 30, 5, 7, '#ff8a3c').trapez(5, 30, 9, 22, 12, 7, '#ff8a3c').r(8, 10, 22, 3, '#ffd23f');
  p.krug(33, 11, 3, O).krug(33, 11, 2, BIJELA).r(33, 11, 1, 1, O).r(37, 13, 3, 3, O);
  for (const [x, y] of [[12, 7], [18, 7], [24, 7], [12, 15], [18, 15], [24, 15]] as const) p.r(x, y, 4, 1, '#d8641f');
  p.trapez(0, 6, 4, 4, 2 + d, 10, O).trapez(4, 4, 0, 6, 12 + d, 10, O).trapez(1, 4, 4, 3, 3 + d, 8, '#e8302f').trapez(4, 3, 1, 4, 13 + d, 8, '#e8302f').trapez(16, 6, 12, 14, 0, 5, '#e8302f').trapez(14, 12, 18, 5, 19, 5, '#e8302f');
}

/** Kula bubnjeva na kraju ulice; kroz luk se vidi izlaz. */
export function nacrtajKulu(platno: Platno): void {
  platno.pomaknuto(0, -22, (p) => {
  p.trapez(16, 124, 8, 140, 70, 78, O).trapez(18, 120, 10, 136, 71, 77, '#a29d92');
  for (let y = 76; y < 148; y += 7) for (let x = 14 + ((y / 7) % 2) * 6; x < 142; x += 14) p.r(x, y, 13, 1, '#7f7b72');
  p.krug(78, 116, 22, O).r(56, 116, 45, 32, O).krug(78, 116, 20, '#3a3040').r(58, 116, 41, 32, '#3a3040').r(62, 126, 33, 22, '#d9c49a').r(62, 126, 33, 1, '#8fc4e4').r(64, 104, 29, 22, '#8fc4e4');
  // Zelena vrata su otvorena samo onome tko ima ključ
  p.r(58, 104, 9, 44, O).r(59, 105, 7, 43, '#3f7a6a').r(90, 104, 9, 44, O).r(91, 105, 7, 43, '#3f7a6a').r(64, 124, 1, 3, ZLATO.svijetli).r(92, 124, 1, 3, ZLATO.svijetli);
  p.r(22, 44, 112, 27, O).r(23, 45, 110, 26, '#c4574a');
  for (let x = 28; x < 132; x += 13) p.r(x, 45, 6, 26, ZID.tamna).r(x, 45, 2, 26, ZID.svijetla);
  p.r(18, 62, 120, 3, O).r(19, 63, 118, 1, BIJELA).krug(78, 57, 10, O).krug(78, 57, 9, ZID.svijetla).krug(78, 57, 7, '#f3e3c0').krug(78, 57, 2, ZID.osnovna);
  krov(p, 10, 26, 136, 19, { osnovni: '#4f7a6a', svijetli: '#7fae98', tamni: '#3a5f52' });
  });
}

export function nacrtajSvjetlaKule(p: Platno): void {
  p.r(29, 24, 98, 14, '#ffb34740').krug(78, 35, 12, '#ffd98c38').r(64, 82, 29, 40, '#ffd98c30');
}

export function nacrtajZvono(p: Platno): void {
  p.r(7, 22, 18, 5, O).r(8, 23, 16, 3, '#8f97a8').krug(16, 15, 11, O).krug(16, 15, 10, ZLATO.osnovni).krug(13, 11, 4, ZLATO.svijetli).r(5, 15, 23, 1, ZLATO.tamni).krug(16, 14, 3, O).krug(16, 14, 2, ZID.osnovna).r(24, 17, 7, 3, O).r(25, 18, 5, 1, '#c9d3dc').r(12, 26, 8, 4, O).r(13, 27, 6, 2, '#6c6e7a');
}

/* ---------- Mini igra: utrka ---------- */

export const BICIKLIST = { sirina: 42, visina: 44 };

function vozac(p: Platno, kadar: number, boja: string, crtajTrup: (q: Platno) => void): void {
  // Trup sjedi na biciklu; noge se vide samo kao koljeno koje vrti pedalu.
  p.isjeceno(0, 0, 42, 24, (q) => q.pomaknuto(8, 5, crtajTrup));
  bicikl(p, 2, 13, boja, kadar);
  p.linija(17, 22, kadar ? 23 : 25, kadar ? 27 : 24, O).linija(17, 23, kadar ? 23 : 25, kadar ? 28 : 25, '#3a4a6a').linija(kadar ? 23 : 25, kadar ? 28 : 25, kadar ? 18 : 22, kadar ? 34 : 37, '#3a4a6a').linija(21, 18, 28, 17, O).linija(21, 19, 28, 18, '#f0c39a');
}

/** Mate vozi, kulen je u košari, a Jozo na volanu gleda cestu. */
export function nacrtajMatuNaBiciklu(p: Platno, kadar: number, kroj: Kroj): void {
  vozac(p, kadar, '#ff7f9e', (q) => nacrtajMatu(q, 0, kroj));
  p.r(30, 15, 11, 8, O).r(31, 16, 9, 6, '#c9a06a').r(31, 18, 9, 1, '#8a6a40').r(30, 11, 12, 5, O).r(31, 12, 10, 3, '#a82a2f').r(33, 12, 1, 3, '#f3dba8').r(38, 12, 1, 3, '#f3dba8');
}

export function nacrtajBaku(p: Platno, kadar: number, tko: Izgled): void {
  vozac(p, kadar, ZID.svijetla, (q) => nacrtajOsobu(q, { ...tko, suknja: false }, 0));
  p.r(30, 15, 11, 8, O).r(31, 16, 9, 6, '#c9a06a').r(31, 18, 9, 1, '#8a6a40').r(33, 9, 4, 8, O).r(34, 10, 2, 6, '#7fd08a').r(34, 7, 1, 2, '#ffffff');
}

export function nacrtajBiciklista(p: Platno, kadar: number, i: number): void {
  vozac(p, kadar, ['#3f7a8a', '#e8b43c', '#6fa84f', '#8a5bb0', '#5fa8c4', '#d98a3c', '#4fd8ff', '#8a5232'][i]!, (q) => nacrtajOsobu(q, { ...PROLAZNICI[i]!, suknja: false }, 0));
}

/** Prepreka koja se ne miče ni na zvono: kupus, jaja ili dinje. */
export function nacrtajSanduk(p: Platno, kadar: number): void {
  p.r(0, 12, 32, 16, O).r(1, 13, 30, 14, '#c99a62').r(1, 17, 30, 1, '#8a6a40').r(1, 22, 30, 1, '#8a6a40').r(6, 13, 2, 14, '#a5743f').r(24, 13, 2, 14, '#a5743f');
  for (const [i, x] of [6, 14, 22, 10, 18].entries()) {
    const y = i < 3 ? 10 : 5;
    p.krug(x + 2, y, 5, O).krug(x + 2, y, 4, ['#8fc46a', '#f3e3c8', '#4f8a4a'][kadar]!);
    if (kadar === 0) p.krug(x + 1, y - 1, 2, '#c4e39a');
    if (kadar === 2) p.r(x, y - 3, 1, 7, '#8fc46a').r(x + 3, y - 3, 1, 7, '#8fc46a');
  }
}

/** Ulica za utrku: sivi zid u pozadini i tri trake. */
export const UTRKA_TRAKE = [120, 143, 168] as const;

export function nacrtajUlicu(p: Platno, krug: number): void {
  const rnd = sijac(1117);
  p.r(0, 100, krug, 80, '#8f8a86').r(0, 98, krug, 3, O).r(0, 99, krug, 2, '#c9c4b8');
  for (let i = 0; i < 260; i++) p.r(rnd() * (krug - 6), 103 + rnd() * 76, 2 + rnd() * 4, 1, rnd() < 0.5 ? '#7d7874' : '#a29d98');
  for (const y of [126, 150]) for (let x = 0; x < krug; x += 32) p.r(x, y, 16, 2, '#d9d4c8');
  p.r(0, 177, krug, 3, '#c9c4b8');
}

/** Zid ulice iz bližega, s vratima, lampionima i rubljem. */
export function nacrtajZidUlice(p: Platno, krug: number): void {
  for (let x = 0, i = 0; x < krug; x += 96, i++) {
    p.r(x, 44, 96, 58, O).r(x, 45, 95, 57, i % 3 === 2 ? ZID.osnovna : SIVA.osnovna);
    for (let y = 50; y < 100; y += 5) p.r(x, y, 95, 1, i % 3 === 2 ? ZID.tamna : SIVA.tamna);
    for (let k = x; k < x + 96; k += 6) p.r(k, 36, 5, 8, i % 3 === 2 ? ZLATO.osnovni : CRIJEP_SIVI.osnovni).r(k, 36, 5, 2, i % 3 === 2 ? ZLATO.svijetli : CRIJEP_SIVI.svijetli);
    p.r(x, 34, 96, 2, O).r(x, 43, 96, 2, O);
    if (i % 3 !== 2) p.r(x + 34, 54, 26, 46, O).r(x + 35, 55, 24, 45, ZID.osnovna).r(x + 47, 55, 1, 45, O).r(x + 44, 76, 2, 2, ZLATO.svijetli).r(x + 49, 76, 2, 2, ZLATO.svijetli);
    if (i % 3 !== 2) for (const k of [24, 70]) visiLampion(p, x + k, 54, DRVO.crveno, 16);
  }
}

/* ---------- Posao: zmaj ---------- */

export function nacrtajNebo(p: Platno): void {
  p.prijelaz(0, 0, 320, 165, ['#5fa4dc', '#8fc4ec', '#c4e2f4', '#eef2e4']);
  for (const [x, y] of [[60, 44], [196, 26], [262, 70]] as const) for (const [dx, dy, r] of [[0, 0, 7], [10, -3, 9], [21, 0, 7]] as const) p.krug(x + dx, y + dy, r, '#ffffffd0');
  // Krovovi, da se vidi koliko je zmaj visoko
  for (let x = -10, i = 0; x < 320; x += 74, i++) {
    const y = 128 + (i % 2) * 5;
    p.r(x + 4, y + 10, 66, 40, O).r(x + 5, y + 11, 64, 40, i % 2 ? ZID.osnovna : SIVA.osnovna);
    krov(p, x, y, 74, 12, i % 2 ? ZLATO : CRIJEP_SIVI);
  }
  p.r(0, 156, 320, 9, SIVA.osnovna).r(0, 156, 320, 1, O);
}

/* ---------- Trokolica i put do zida ---------- */

export const TROKOLICA = { sirina: 136, visina: 70 };

/** Motorna trokolica: vozač sprijeda, klupa za dvoje straga i mačka na pregradi. */
export function nacrtajTrokolicu(p: Platno): void {
  // Sanduk s klupom i platnenim krovom
  p.r(6, 8, 62, 4, O).trapez(10, 54, 6, 62, 4, 6, O).trapez(11, 52, 8, 58, 5, 5, '#4f8a6a').linija(10, 12, 10, 42, O).linija(11, 12, 11, 42, '#8f97a8').linija(64, 12, 64, 42, O).linija(63, 12, 63, 42, '#8f97a8');
  for (let x = 10; x < 64; x += 8) p.r(x, 11, 4, 3, BIJELA);
  p.r(2, 40, 70, 16, O).r(3, 41, 68, 14, '#4f8a6a').r(3, 41, 68, 2, '#7fbf98').r(3, 49, 68, 2, ZLATO.svijetli).r(1, 44, 3, 5, '#ff5a4a');
  napisiZnakove(p, 'vozilo', 32, 43, BIJELA);
  // Prednji dio s motorom, volanom i svjetlom
  p.r(70, 46, 44, 9, O).r(71, 47, 42, 7, '#7fbf98').r(78, 52, 16, 10, O).r(79, 53, 14, 8, '#6c6e7a').r(81, 55, 10, 1, '#c9d3dc').r(81, 58, 10, 1, '#c9d3dc');
  p.linija(120, 56, 110, 24, O).linija(121, 56, 111, 24, '#8f97a8').linija(122, 56, 112, 24, O).r(104, 22, 12, 3, O).r(114, 28, 9, 9, O).r(115, 29, 7, 7, '#fff2c0').r(92, 42, 18, 5, O).r(93, 43, 16, 3, '#3a3448');
  for (const [x, r] of [[24, 10], [52, 10], [121, 11]] as const) p.krug(x, 69 - r, r, O).krug(x, 69 - r, r - 2, '#3a3448').krug(x, 69 - r, r - 5, '#c9d3dc').krug(x, 69 - r, 1, O);
  // Mačka spava ondje gdje je najtoplije
  p.r(72, 40, 14, 7, O).r(73, 41, 12, 5, '#f2a35a').r(82, 37, 7, 6, O).r(83, 38, 5, 4, '#f2a35a').r(83, 36, 2, 2, O).r(87, 36, 2, 2, O).r(84, 40, 3, 1, O).r(75, 41, 1, 5, '#d8803a').r(79, 41, 1, 5, '#d8803a');
}

/** Planine s Kineskim zidom koji se penje i spušta preko grebena. */
export function nacrtajZidDaleko(p: Platno, krug: number): void {
  const val = (x: number, k: number, f = 0) => Math.sin((x / krug) * Math.PI * 2 * k + f);
  for (let x = 0; x < krug; x++) {
    const y = 74 - Math.round(val(x, 2, 1) * 14 + val(x, 5) * 5 + val(x, 9, 2) * 2);
    p.r(x, y, 1, 180 - y, '#a4b8c4');
  }
  const greben = (x: number) => 92 - Math.round(val(x, 3) * 13 + val(x, 7, 0.6) * 4);
  for (let x = 0; x < krug; x++) p.r(x, greben(x), 1, 180 - greben(x), '#7f9f7a').r(x, greben(x), 1, 2, '#94b48a');
  for (let x = 0; x < krug; x++) {
    p.r(x, greben(x) - 6, 1, 7, '#c9b48c').r(x, greben(x) - 6, 1, 1, '#e3d2ac').r(x, greben(x) + 1, 1, 1, '#8a7a5a');
    if (x % 4 < 2) p.r(x, greben(x) - 8, 1, 2, '#c9b48c');
  }
  for (const x of [38, 120, 206, 290, 372, 452]) p.r(x - 6, greben(x) - 17, 13, 18, '#8a7a5a').r(x - 5, greben(x) - 16, 11, 17, '#d9c49a').r(x - 3, greben(x) - 11, 2, 3, '#5a4a3a').r(x + 2, greben(x) - 11, 2, 3, '#5a4a3a').r(x - 6, greben(x) - 19, 3, 3, '#d9c49a').r(x - 1, greben(x) - 19, 3, 3, '#d9c49a').r(x + 4, greben(x) - 19, 3, 3, '#d9c49a');
}

export function nacrtajZidSredinu(p: Platno, krug: number): void {
  const rnd = sijac(1121);
  for (let x = 0; x < krug; x++) {
    const y = 126 - Math.round(Math.sin((x / krug) * Math.PI * 8) * 5);
    p.r(x, y, 1, 180 - y, '#8aa85a').r(x, y, 1, 2, '#aac874');
  }
  for (let i = 0; i < 24; i++) {
    const x = 10 + rnd() * (krug - 20);
    const y = 120 + rnd() * 12;
    p.r(x, y + 6, 3, 10, O).krug(x + 1, y + 2, 7, O).krug(x + 1, y + 2, 6, i % 3 ? '#6f9a4a' : '#c98a4a').krug(x, y, 3, i % 3 ? '#94bc62' : '#e8b06a');
  }
  p.r(0, 142, krug, 5, O).r(0, 143, krug, 3, '#c9c4b8');
  for (let x = 4; x < krug; x += 20) p.r(x, 139, 4, 8, O).r(x + 1, 140, 2, 6, '#e3ded2');
}

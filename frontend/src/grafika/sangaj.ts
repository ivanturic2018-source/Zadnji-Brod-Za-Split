import { KAT, POLA_KABINE } from '../sustavi/dizalo';
import { DRVO, krov } from './japan';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { napisiZnakove } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const RIJEKA = { osnovna: '#7f8fa4', svijetla: '#a4b4c6', tamna: '#66788f' };
const CIGLA = { osnovna: '#7d7f8c', svijetla: '#989aa8', tamna: '#62646f' };
const LIM = { osnovna: '#dfe8ea', svijetla: '#ffffff', tamna: '#a4b4bc' };
const NEON = { roza: '#ff7ab0', plavi: '#6fd8ff', ljubicasta: '#b99aff', zuta: '#ffe08a' };

/* ---------- Kulise ---------- */

const NEBODERI = Array.from({ length: 34 }, (_, i) => ({ x: i * 15 - 4 + ((i * 7) % 5), w: 12 + ((i * 5) % 7), h: 26 + ((i * 41) % 38) }));

/** Druga obala: šuma nebodera i toranj s kuglama. Uz `svjetla` crta samo ono što noću gori. */
export function nacrtajDaleko(p: Platno, sirina: number, svjetla = false): void {
  const rnd = sijac(1001);
  for (const { x, w, h } of NEBODERI) {
    const boja = rnd() < 0.5 ? '#93a6c8' : '#a4b5d2';
    if (!svjetla) p.r(x, 112 - h, w, h, boja).r(x, 112 - h, 1, h, '#bccbe2');
    for (let y = 116 - h; y < 108; y += 5) for (let k = x + 2; k < x + w - 1; k += 3) {
      const gori = rnd() < 0.5;
      if (svjetla ? gori : rnd() < 0.4) p.r(k, y, 1, 2, svjetla ? (gori && k % 4 ? '#ffe9a8' : NEON.plavi) : '#7f93b8');
    }
  }
  const kugla = (x: number, y: number, r: number) => p.krug(x, y, r, svjetla ? NEON.roza : '#d98aa8').krug(x - r / 3, y - r / 3, Math.max(1, r / 3), svjetla ? '#ffd0e4' : '#f0b8cc');
  const t = 176;
  if (svjetla) p.krug(t, 84, 18, '#ff7ab028').krug(t, 48, 11, '#ff7ab028');
  p.r(t, 8, 1, 22, svjetla ? '#ff8a8a' : '#b0708c').r(t - 1, 28, 3, 60, svjetla ? '#c46a94' : '#c0809c').trapez(t - 5, 11, t - 15, 31, 90, 22, svjetla ? '#8a4a6e' : '#c0809c');
  kugla(t, 30, 3);
  kugla(t, 48, 7);
  kugla(t, 84, 12);
  // Zaobljeni toranj i onaj s otvorom na vrhu
  for (let y = 10; y < 112; y++) {
    const pola = 7 + ((y - 10) / 102) * 7 + Math.sin(y * 0.09) * 1.5;
    if (!svjetla) p.r(300 - pola, y, pola * 2, 1, '#7f98c0').r(300 - pola, y, pola * 0.6, 1, '#a9bedc');
    else if (y % 4 === 0) p.r(300 - pola + 2, y, pola * 2 - 4, 1, NEON.plavi);
  }
  if (!svjetla) p.trapez(332, 15, 327, 25, 22, 90, '#6f88b4').trapez(332, 4, 327, 7, 22, 90, '#8fa8d0').r(335, 26, 9, 8, '#c4d6ec');
  else p.r(335, 26, 9, 8, NEON.ljubicasta);
  if (svjetla) for (let y = 40; y < 110; y += 5) p.r(331, y, 14, 1, '#ffe9a8');
  if (!svjetla) {
    p.r(0, 112, sirina, 68, RIJEKA.osnovna).r(0, 111, sirina, 2, '#6f8468');
    for (let i = 0; i < 160; i++) p.r(rnd() * sirina, 115 + rnd() * 40, 4 + rnd() * 9, 1, rnd() < 0.5 ? RIJEKA.svijetla : RIJEKA.tamna);
  } else for (let i = 0; i < 130; i++) p.r(rnd() * sirina, 115 + rnd() * 26, 3 + rnd() * 6, 1, `${[NEON.roza, NEON.plavi, NEON.zuta, NEON.ljubicasta][i % 4]!}90`);
}

/** Rijeka s teglenicama, a dalje krovovi starih uličica. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(1002);
  for (const [x, y, boja] of [[40, 122, '#a5604a'], [250, 126, '#4f7a8a']] as const) {
    p.trapez(x, 78, x + 5, 68, y, 9, O).trapez(x + 1, 76, x + 6, 66, y + 1, 7, boja).r(x + 54, y - 9, 14, 9, O).r(x + 55, y - 8, 12, 8, BIJELA).r(x + 57, y - 6, 3, 3, '#8fd4e8');
    for (let k = 0; k < 4; k++) p.trapez(x + 9 + k * 11, 4, x + 6 + k * 11, 10, y - 4, 4, '#c9a86a');
    p.r(x - 5, y + 9, 86, 1, RIJEKA.svijetla);
  }
  for (let x = 356, i = 0; x < sirina; i++) {
    const w = 50 + Math.floor(rnd() * 16);
    const y = 62 + Math.floor(rnd() * 16);
    p.r(x, y + 10, w, 140 - y, O).r(x + 1, y + 11, w - 2, 138 - y, i % 2 ? CIGLA.osnovna : '#8a7f86');
    p.trapez(x + 4, w - 8, x - 3, w + 6, y, 12, O).trapez(x + 5, w - 10, x - 1, w + 2, y + 1, 10, i % 3 ? '#a5604a' : '#5f6f7a');
    for (let k = x + 4; k < x + w - 4; k += 5) p.r(k, y + 4, 1, 6, '#00000030');
    for (let py = y + 20; py < 128; py += 19) for (let px = x + 7; px < x + w - 12; px += 16) p.okvir(px, py, 10, 12, rnd() < 0.5 ? '#ffe2a0' : '#5a7f9a', O).r(px + 4, py, 2, 12, O);
    x += w + 1;
  }
}

export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1003);
  const obala = 436;
  p.r(0, 143, sirina, 37, '#b9b4bc').r(0, 142, sirina, 1, O).r(0, 143, sirina, 2, '#d9d4da');
  for (let x = 0; x < obala; x += 24) p.r(x, 145, 1, 35, '#a09aa6');
  for (const y of [152, 163, 173]) p.r(0, y, obala, 1, '#a09aa6');
  // Ograda na obali
  p.r(0, 125, obala, 4, O).r(0, 126, obala, 2, '#cfcad4');
  for (let x = 2; x < obala; x += 9) p.r(x, 128, 5, 15, O).r(x + 1, 129, 3, 13, '#b9b4bc').r(x + 1, 129, 1, 13, '#d9d4da');
  // Uličica: siva cigla položena u kost
  p.r(obala, 143, sirina - obala, 37, CIGLA.osnovna).r(obala, 143, sirina - obala, 1, CIGLA.svijetla);
  for (let y = 146; y < 180; y += 6) for (let x = obala + ((y / 6) % 2) * 7; x < sirina; x += 14) p.r(x, y, 13, 5, rnd() < 0.3 ? CIGLA.tamna : rnd() < 0.4 ? CIGLA.svijetla : '#848693');
}

/* ---------- Predmeti ---------- */

export function nacrtajSvjetiljku(p: Platno): void {
  p.r(12, 14, 4, 58, O).r(13, 14, 2, 57, '#4f6a6a').r(9, 66, 10, 6, O).r(10, 67, 8, 4, '#4f6a6a').r(4, 16, 20, 3, O).r(5, 17, 18, 1, '#7f9a9a');
  for (const [x, y] of [[5, 11], [23, 11], [14, 6]] as const) p.krug(x, y, 5, O).krug(x, y, 4, '#f2ecd8').r(x - 2, y - 2, 2, 2, '#ffffff');
}

export function nacrtajSvjetloSvjetiljke(p: Platno): void {
  for (const [x, y] of [[5, 11], [23, 11], [14, 6]] as const) p.krug(x, y, 7, '#ffe08a48').krug(x, y, 4, '#fff2c0');
}

export function nacrtajKlupu(p: Platno): void {
  p.r(2, 0, 38, 6, O).r(3, 1, 36, 4, DRVO.svijetlo).r(0, 8, 42, 5, O).r(1, 9, 40, 3, DRVO.svijetlo);
  for (const x of [4, 34]) p.r(x, 5, 4, 14, O).r(x + 1, 6, 2, 12, '#4f6a6a');
}

const PLESACICE: readonly Izgled[] = ['#e0567a', '#f2a03c', '#e0567a', '#5fa8c4', '#e0567a'].map((gore, i) => ({ koza: '#f0c39a', kosa: ['#2a2036', '#8d8494', '#4a2f2a', '#cfc6d6', '#2a2036'][i]!, frizura: 'pundja', gore, dolje: '#5a3a6a', star: i % 2 === 1, pozadina: '#ffffff' }));

/** Jutarnji ples na obali; lepeze idu u ritmu. */
export function nacrtajPlesacice(p: Platno, kadar: number): void {
  PLESACICE.forEach((tko, i) => {
    const x = 2 + i * 20;
    p.pomaknuto(x, 8 + (i % 2) * 3, (q) => nacrtajOsobu(q, tko, kadar ? 2 + (i % 2) : 0));
    const [lx, ly] = kadar ? [x + 13, 4 + (i % 2) * 3] : [x + 12, 16 + (i % 2) * 3];
    p.trapez(lx - 4, 12, lx + 1, 2, ly, 7, O).trapez(lx - 3, 10, lx + 1, 2, ly + 1, 5, i % 2 ? '#ffd23f' : '#ff5f7e');
  });
}

export function nacrtajZvucnik(p: Platno): void {
  p.r(0, 2, 20, 24, O).r(1, 3, 18, 22, '#3a3448').r(1, 3, 18, 2, '#6b6486').krug(10, 17, 6, O).krug(10, 17, 5, '#8a86b8').krug(10, 17, 2, O).krug(10, 8, 3, O).krug(10, 8, 2, '#8a86b8').r(5, 0, 10, 3, O).r(3, 24, 3, 3, O).r(14, 24, 3, 3, O);
}

/** Kamena vrata stare uličice, s mesinganim alkama. */
export function nacrtajKamenaVrata(p: Platno): void {
  p.r(0, 18, 110, 86, O).r(1, 19, 108, 85, CIGLA.osnovna);
  for (let y = 22; y < 104; y += 5) for (let x = (y % 2) * 5 + 1; x < 106; x += 10) p.r(x, y, 9, 1, CIGLA.tamna);
  p.trapez(20, 70, 10, 90, 4, 16, O).trapez(22, 66, 13, 84, 5, 14, '#cfc6b8').krug(55, 13, 5, O).krug(55, 13, 4, '#a89f90');
  p.r(20, 20, 70, 84, O).r(21, 21, 68, 83, '#cfc6b8').r(21, 21, 68, 3, '#e8e0d2').r(30, 32, 50, 72, O).r(31, 33, 24, 71, '#2f2a3a').r(56, 33, 23, 71, '#2f2a3a').r(31, 33, 48, 2, '#5a5368');
  for (const x of [50, 58]) p.krug(x, 70, 3, O).krug(x, 70, 2, '#e8b43c').r(x, 72, 1, 5, '#e8b43c');
  p.okvir(38, 23, 34, 8, '#8f3f2a', O);
  for (const x of [4, 94]) p.okvir(x, 40, 12, 20, '#ffe2a0', O).r(x + 5, 40, 2, 20, O).r(x, 49, 12, 1, O);
}

/** Okruglice na pari: košare se slažu u tornjeve. */
export function nacrtajStandOkruglice(p: Platno): void {
  p.r(5, 14, 3, 62, O).r(88, 14, 3, 62, O).r(0, 4, 96, 14, O);
  for (let x = 1; x < 95; x += 12) p.r(x, 5, 6, 11, '#d8432f').r(x + 6, 5, Math.min(6, 95 - x - 6), 11, BIJELA);
  p.okvir(32, 19, 32, 15, '#8f2a30', O);
  napisiZnakove(p, 'okruglice', 38, 22, '#ffe08a', true);
  p.r(0, 52, 96, 24, O).r(1, 53, 94, 22, DRVO.osnovno).r(1, 53, 94, 4, DRVO.svijetlo);
  for (const [x, n] of [[8, 3], [34, 2], [60, 4]] as const) {
    for (let i = 0; i < n; i++) p.r(x, 45 - i * 7, 24, 8, O).r(x + 1, 46 - i * 7, 22, 6, '#e0c08a').r(x + 1, 48 - i * 7, 22, 1, '#b08a4a').r(x + 5, 46 - i * 7, 1, 6, '#b08a4a').r(x + 18, 46 - i * 7, 1, 6, '#b08a4a');
    for (const dx of [6, 12, 18]) p.krug(x + dx, 44 - n * 7 + 7, 3, O).krug(x + dx, 44 - n * 7 + 7, 2, BIJELA);
    p.r(x + 8, 30 - n * 6, 1, 6, '#ffffffb0').r(x + 14, 27 - n * 6, 1, 7, '#ffffffb0');
  }
}

export function nacrtajSvjetlaOkruglica(p: Platno): void {
  p.r(6, 34, 84, 18, '#ffd98c50').r(32, 19, 32, 15, '#ff8a4a30');
}

/** Rublje na bambusu, uvijek iznad nečije glave. */
export function nacrtajRublje(p: Platno): void {
  p.r(0, 2, 64, 3, O).r(0, 3, 64, 1, '#d9b45a');
  p.r(6, 4, 14, 15, O).r(7, 5, 12, 13, '#5fa8c4').r(3, 5, 4, 7, O).r(19, 5, 4, 7, O).r(27, 4, 11, 19, O).r(28, 5, 9, 17, '#e8e0d2').r(32, 12, 2, 11, O).r(44, 4, 14, 14, O).r(45, 5, 12, 12, '#e0567a').r(47, 8, 8, 1, BIJELA).r(47, 12, 8, 1, BIJELA);
}

function kutija(p: Platno, x: number, y: number, w: number, h: number, etiketa = true): void {
  p.r(x, y, w, h, O).r(x + 1, y + 1, w - 2, h - 2, '#c99a62').r(x + 1, y + 1, w - 2, 2, '#e3bb86').r(x + w / 2 - 1, y + 1, 3, h - 2, '#e8d8a8');
  if (etiketa) p.r(x + 3, y + h - 8, 7, 5, BIJELA).r(x + 4, y + h - 6, 5, 1, O);
}

/** Dućan u kojem se prodaju kutije. */
export function nacrtajDucan(p: Platno): void {
  p.r(4, 16, 122, 82, O).r(5, 17, 120, 81, '#8a7f86');
  for (let y = 20; y < 98; y += 5) p.r(5, y, 120, 1, '#756a72');
  krov(p, 4, 2, 122, 16, { osnovni: '#a5604a', svijetli: '#cf8560', tamni: '#7f4538' });
  p.okvir(24, 20, 82, 16, '#2f5a6a', O);
  for (const [x, w] of [[34, 10], [52, 8], [68, 6], [82, 4]] as const) p.r(x, 33 - w, w + 2, w, O).r(x + 1, 34 - w, w, w - 2, '#e3bb86').r(x + 1 + (w >> 1), 34 - w, 1, w - 2, '#a5743f');
  p.r(12, 40, 106, 58, O).r(13, 41, 104, 57, '#ffe2a0').r(13, 41, 104, 1, O);
  kutija(p, 16, 74, 30, 24);
  kutija(p, 20, 56, 22, 18);
  kutija(p, 26, 45, 12, 11, false);
  kutija(p, 84, 70, 30, 28);
  kutija(p, 88, 50, 24, 20);
  p.r(50, 78, 30, 20, O).r(51, 79, 28, 19, DRVO.osnovno).r(51, 79, 28, 3, DRVO.svijetlo);
  kutija(p, 56, 68, 13, 11, false);
  kutija(p, 71, 73, 7, 6, false);
}

export function nacrtajSvjetlaDucana(p: Platno): void {
  p.r(13, 41, 104, 34, '#ffe08a48');
}

export function nacrtajHrpuKutija(p: Platno): void {
  kutija(p, 0, 20, 28, 24);
  kutija(p, 26, 24, 26, 20);
  kutija(p, 8, 4, 22, 17, false);
  kutija(p, 32, 12, 15, 13, false);
}

/** Kolica inženjerke: rezervna glava, ruka i jako puno vijaka. */
export function nacrtajKolicaWei(p: Platno): void {
  p.r(0, 18, 50, 5, O).r(1, 19, 48, 3, '#f2c04a').r(3, 23, 44, 12, O).r(4, 24, 42, 10, '#3a4a6a').r(4, 28, 42, 1, O);
  for (const x of [10, 40]) p.krug(x, 38, 4, O).krug(x, 38, 2, '#c4c9d4');
  p.r(5, 6, 15, 12, O).r(6, 7, 13, 10, LIM.osnovna).r(8, 9, 9, 5, O).r(10, 11, 2, 1, NEON.plavi).r(13, 11, 2, 1, NEON.plavi).r(12, 2, 1, 5, O).krug(12, 2, 1, '#ff5a4a');
  p.linija(28, 17, 34, 6, O).linija(29, 17, 35, 6, LIM.tamna).linija(35, 6, 43, 10, O).linija(35, 7, 43, 11, LIM.tamna).r(42, 7, 5, 2, O).r(42, 12, 5, 2, O).r(24, 13, 3, 5, O).r(44, 14, 4, 4, '#e8b43c');
}

/** Podnožje nebodera; vrh se s ulice ne vidi. */
export function nacrtajNeboder(p: Platno): void {
  p.r(6, 0, 164, 148, O).r(7, 0, 162, 148, '#3a5a7a');
  for (let y = 2; y < 92; y += 12) for (let x = 10; x < 166; x += 13) {
    const boja = ['#6fa8cf', '#8fc4e4', '#ffe9a8', '#5a8ab4', '#7fb4d8'][(x * 7 + y * 3) % 5]!;
    p.r(x, y, 11, 10, boja).r(x, y, 11, 2, '#ffffff50').r(x + 1, y + 2, 2, 6, '#ffffff40');
  }
  p.r(0, 92, 176, 8, O).r(1, 93, 174, 6, LIM.osnovna).r(1, 93, 174, 1, '#ffffff').r(1, 98, 174, 1, NEON.plavi);
  p.r(10, 100, 156, 48, '#24344f').r(11, 100, 38, 47, '#ffe9b8').r(127, 100, 38, 47, '#ffe9b8');
  // Okretna vrata i natpis "ulaz"
  p.r(52, 104, 72, 44, O).r(53, 105, 70, 43, '#a9dcec').r(87, 105, 2, 43, O).r(70, 108, 1, 40, '#5a8ab4').r(106, 108, 1, 40, '#5a8ab4').r(53, 105, 70, 2, '#ffffff').linija(58, 142, 82, 110, '#e9fbff').linija(94, 142, 118, 110, '#e9fbff');
  p.okvir(70, 84, 36, 15, '#1b2d4c', O);
  napisiZnakove(p, 'ulaz', 78, 87, NEON.plavi, true);
  for (const x of [20, 136]) p.r(x + 4, 122, 12, 25, O).r(x + 5, 130, 10, 17, '#d8432f').krug(x + 10, 122, 8, O).krug(x + 10, 122, 7, '#5a9a5a').krug(x + 8, 119, 3, '#8fc47a');
}

/** Robot-konobar: ekran umjesto lica, leptir-mašna i kotači. */
export function nacrtajRobota(p: Platno, kadar: number): void {
  const nagib = kadar >= 2 ? 1 : 0;
  p.r(4, 19, 9, 5, O).r(5, 20, 7, 2, LIM.tamna).r(4, 22, 3, 2, kadar === 2 ? '#6b6486' : '#3a3448').r(10, 22, 3, 2, kadar === 3 ? '#6b6486' : '#3a3448');
  p.r(4 + nagib, 10, 9, 10, O).r(5 + nagib, 11, 7, 8, LIM.osnovna).r(5 + nagib, 11, 2, 8, LIM.svijetla).r(7 + nagib, 11, 1, 1, O).r(10 + nagib, 11, 1, 1, O).r(8 + nagib, 11, 2, 1, '#d8432f').r(9 + nagib, 15, 2, 2, NEON.plavi);
  p.r(3 + nagib, 2, 11, 9, O).r(4 + nagib, 3, 9, 7, LIM.osnovna).r(6 + nagib, 4, 7, 5, '#1b2d4c').r(8 + nagib, 0, 1, 2, O).r(8 + nagib, 0, 1, 1, '#ff5a4a');
  if (kadar === 1) p.r(8 + nagib, 6, 2, 1, NEON.plavi).r(11 + nagib, 6, 1, 1, NEON.plavi);
  else p.r(8 + nagib, 5, 1, 2, NEON.plavi).r(11 + nagib, 5, 1, 2, NEON.plavi);
  // Pladanj, a na njemu sin
  p.r(11 + nagib, 13, 5, 1, O).r(9 + nagib, 9, 7, 1, O).r(10 + nagib, 6, 6, 3, '#a82a2f').r(12 + nagib, 6, 1, 3, '#f3dba8');
}

export function nacrtajPortretRobota(p: Platno, kadar: number): void {
  p.r(0, 0, 32, 32, '#a9d8e8').r(0, 24, 32, 8, '#8fc0d4');
  p.trapez(8, 16, 3, 26, 25, 7, O).trapez(9, 14, 4, 24, 26, 6, LIM.osnovna).r(12, 26, 3, 3, '#d8432f').r(17, 26, 3, 3, '#d8432f').r(15, 27, 2, 1, O);
  p.r(13, 22, 6, 4, O).r(14, 22, 4, 4, LIM.tamna).r(15, 1, 2, 4, O).krug(16, 1, 1, '#ff5a4a').r(4, 11, 3, 6, O).r(25, 11, 3, 6, O);
  p.r(6, 4, 20, 19, O).r(7, 5, 18, 17, LIM.osnovna).r(7, 5, 18, 2, LIM.svijetla).r(8, 8, 16, 12, O).r(9, 9, 14, 10, '#1b2d4c');
  p.r(11, 11, 2, 3, NEON.plavi).r(19, 11, 2, 3, NEON.plavi);
  if (kadar === 1) p.r(13, 15, 6, 3, NEON.plavi).r(14, 16, 4, 1, '#1b2d4c');
  else p.r(12, 16, 1, 1, NEON.plavi).r(13, 17, 6, 1, NEON.plavi).r(19, 16, 1, 1, NEON.plavi);
}

export function nacrtajLimenog(p: Platno): void {
  p.r(9, 24, 6, 6, O).r(10, 25, 4, 4, LIM.tamna).r(18, 24, 6, 6, O).r(19, 25, 4, 4, LIM.tamna);
  p.r(7, 13, 18, 13, O).r(8, 14, 16, 11, '#d8432f').r(8, 14, 16, 2, '#ff8a72').krug(16, 20, 3, O).krug(16, 20, 2, '#ffd23f');
  p.r(9, 2, 14, 12, O).r(10, 3, 12, 10, LIM.osnovna).r(12, 6, 3, 3, O).r(18, 6, 3, 3, O).r(13, 7, 1, 1, NEON.plavi).r(19, 7, 1, 1, NEON.plavi).r(13, 11, 7, 1, O);
  p.r(25, 17, 5, 3, O).r(28, 14, 4, 9, O).r(29, 15, 2, 7, '#e8b43c').r(2, 16, 6, 3, O).r(0, 13, 8, 2, O).r(2, 9, 4, 4, O).r(3, 10, 2, 3, BIJELA);
}

/* ---------- Mini igra: dizalo ---------- */

export const VRSTA_KATOVA = 5;

/** Jedan kat u presjeku; svaki peti je isti. */
export function nacrtajKat(p: Platno, vrsta: number): void {
  const zid = ['#4f6a8f', '#6a5a80', '#4f7a78', '#80604f', '#5a6a5a'][vrsta]!;
  p.r(0, 0, 320, KAT, zid).r(0, 0, 320, 2, '#00000040');
  for (let x = 0; x < 320; x += 40) p.r(x, 2, 1, KAT - 6, '#00000020');
  const kod = (x: number, crtaj: (x: number) => void) => crtaj(x);
  // Namještaj stoji između okana, da nikad ne zakloni vrata.
  for (const x of [80, 152, 224]) kod(x, (k) => {
    if (vrsta === 0) p.r(k, 22, 20, 3, O).r(k + 1, 23, 18, 1, DRVO.svijetlo).r(k + 2, 25, 2, 9, O).r(k + 16, 25, 2, 9, O).r(k + 4, 14, 10, 8, O).r(k + 5, 15, 8, 6, NEON.plavi);
    if (vrsta === 1) p.krug(k + 9, 22, 9, O).krug(k + 9, 22, 8, BIJELA).r(k + 8, 26, 3, 8, O).krug(k + 5, 20, 2, '#d8432f').krug(k + 11, 21, 2, '#7fae5a').r(k + 7, 3, 1, 5, O).krug(k + 7, 9, 3, '#ffb347');
    if (vrsta === 2) p.r(k + 3, 24, 13, 10, O).r(k + 4, 25, 11, 9, '#d98a5a').krug(k + 5, 18, 5, '#3f7a4a').krug(k + 13, 17, 6, '#5a9a5a').krug(k + 9, 13, 5, '#7fc46a');
    if (vrsta === 3) p.r(k, 8, 20, 26, O).r(k + 1, 9, 18, 24, DRVO.osnovno).r(k + 1, 16, 18, 1, O).r(k + 1, 24, 18, 1, O);
    if (vrsta === 3) for (let i = 0; i < 9; i++) p.r(k + 2 + i * 2, 10 + (i % 3) * 8 - (i % 3 === 2 ? 1 : 0), 1, 6, ['#d8432f', '#ffd23f', '#5fc4e8'][i % 3]!);
    if (vrsta === 4) p.r(k, 20, 20, 12, O).r(k + 1, 21, 18, 6, '#c4574a').r(k + 1, 27, 18, 4, '#8f3f3a').r(k + 1, 32, 3, 2, O).r(k + 16, 32, 3, 2, O).r(k + 4, 6, 12, 9, O).r(k + 5, 7, 10, 7, '#f2d3a0').trapez(k + 9, 2, k + 6, 8, 9, 4, '#7f93b8');
  });
  // Pod
  p.r(0, KAT - 4, 320, 4, O).r(0, KAT - 3, 320, 2, '#c9ced8').r(0, KAT - 3, 320, 1, '#eef2f6');
}

const VRATA = { sirina: POLA_KABINE * 2 + 6, visina: KAT - 4 };

/** Okvir vrata na jednom katu; okno je stakleno, pa se kabina vidi i dok prolazi. */
export function nacrtajVrataOkna(p: Platno): void {
  const { sirina: w, visina: h } = VRATA;
  p.r(0, 3, w, h - 3, '#1b2d4c70').r(0, 3, w, 3, O).r(1, 4, w - 2, 1, '#a9b4c8').r(0, 3, 3, h - 3, O).r(1, 4, 1, h - 4, '#a9b4c8').r(w - 3, 3, 3, h - 3, O).r(w - 2, 4, 1, h - 4, '#8f97a8');
}

/** Kabina: kadar 0 vozi sa zatvorenim vratima, 1 stoji otvorena. */
export function nacrtajKabinuDizala(p: Platno, kadar: number): void {
  const { sirina: w, visina: h } = VRATA;
  p.r(2, 5, w - 4, h - 5, O).r(3, 6, w - 6, h - 6, '#e8b43c').r(5, 8, w - 10, h - 8, kadar ? '#ffe9b8' : '#c4a05a');
  if (kadar) p.r(5, 8, w - 10, 3, '#ffffff').r(5, h - 12, w - 10, 1, '#c9a05a').r(3, 6, 2, h - 6, '#ffd98c').r(w - 5, 6, 2, h - 6, '#ffd98c');
  else p.r(w / 2 - 1, 8, 2, h - 8, O).r(7, 10, 2, h - 14, '#e3c48a').r(w / 2 + 3, 10, 2, h - 14, '#e3c48a');
}
export const VRATA_DIZALA = VRATA;

/** Vrh nebodera: robot pokazuje pogled, a ispod je cijeli grad. */
export function nacrtajVrh(p: Platno): void {
  const rnd = sijac(1007);
  for (let x = -4; x < 320; x += 13) {
    const h = 14 + rnd() * 34;
    p.r(x, 122 - h, 12, h, rnd() < 0.5 ? '#5a6f9a' : '#6a80aa');
    for (let y = 126 - h; y < 118; y += 5) for (let k = x + 2; k < x + 10; k += 3) if (rnd() < 0.5) p.r(k, y, 1, 2, '#ffe08a');
  }
  p.r(0, 96, 320, 3, O).r(0, 97, 320, 1, LIM.osnovna);
  for (let x = 4; x < 320; x += 16) p.r(x, 98, 2, 24, O).r(x, 98, 1, 24, LIM.osnovna);
  p.r(0, 118, 320, 6, O).r(0, 119, 320, 4, '#c9ced8').r(0, 119, 320, 1, '#ffffff');
  p.r(158, 20, 3, 78, O).r(159, 20, 1, 78, LIM.osnovna).krug(159, 19, 2, '#ff5a4a');
}

export function nacrtajStrelicuDizala(p: Platno, kadar: number): void {
  const boja = kadar ? '#ff8a72' : '#8ff0a0';
  p.r(0, 0, 11, 9, O);
  for (let i = 0; i < 4; i++) p.r(5 - i, kadar ? 6 - i : 2 + i, i * 2 + 1, 1, boja);
}

/* ---------- Posao: etikete ---------- */

export const TRAKE_Y = [62, 100, 138] as const;

export function nacrtajTrake(p: Platno): void {
  p.r(0, 0, 320, 165, '#6a5f6e');
  for (let y = 0; y < 165; y += 9) for (let x = (y / 9) % 2 ? -10 : 0; x < 320; x += 20) p.r(x, y, 19, 8, '#74687a');
  for (const y of TRAKE_Y) {
    p.r(0, y - 1, 320, 12, O).r(0, y, 320, 5, '#4a4458').r(0, y, 320, 1, '#6b6486').r(0, y + 6, 320, 3, '#8f97a8');
    for (let x = 6; x < 320; x += 22) p.krug(x, y + 7, 3, O).krug(x, y + 7, 1, '#c4c9d4');
  }
}

export function nacrtajKutijuNaTraci(p: Platno, kadar: number): void {
  kutija(p, 0, 0, 30, 24, false);
  // S etiketom ili s praznim mjestom koje je čeka
  if (kadar) p.r(8, 6, 14, 11, O).r(9, 7, 12, 9, BIJELA).r(11, 9, 8, 1, '#d8432f').r(11, 11, 6, 1, O).r(11, 13, 7, 1, O);
  else for (const [x, y, w, h] of [[8, 6, 4, 1], [18, 6, 4, 1], [8, 16, 4, 1], [18, 16, 4, 1], [8, 6, 1, 3], [21, 6, 1, 3], [8, 14, 1, 3], [21, 14, 1, 3]] as const) p.r(x, y, w, h, '#7f5638');
}

/** Ručni pečat za etikete, na šini iznad traka. */
export function nacrtajPecat(p: Platno): void {
  p.r(8, 0, 8, 6, O).r(9, 1, 6, 5, '#d8432f').r(3, 5, 18, 8, O).r(4, 6, 16, 6, '#e8402f').r(4, 6, 16, 2, '#ff8a72').r(6, 12, 12, 4, O).r(7, 12, 10, 3, BIJELA);
}

/* ---------- Uz prugu ---------- */

/** Ravnica: polja u šahovnici, kanali i pagoda na humku. */
export function nacrtajRavnicu(p: Platno, krug: number): void {
  const rnd = sijac(1011);
  p.r(0, 122, krug, 58, '#8fae5a').r(0, 122, krug, 1, '#b4cc7a');
  for (let y = 126, h = 6; y < 164; y += h + 2, h += 2) for (let x = 0; x < krug; ) {
    const w = 30 + Math.floor(rnd() * 34);
    p.r(x, y, Math.min(w, krug - x) - 2, h, ['#a9c46a', '#d9c46a', '#7f9f4f', '#c4b058', '#9fc4d4'][Math.floor(rnd() * 5)]!);
    x += w;
  }
  // Pagoda i sela s bijelim zidovima
  const cx = 330;
  p.trapez(cx - 20, 40, cx - 46, 92, 110, 14, '#7f9f4f');
  for (let i = 0; i < 5; i++) p.r(cx - 7 + i, 98 - i * 9, 14 - i * 2, 12, O).r(cx - 6 + i, 98 - i * 9, 12 - i * 2, 11, '#c9a07a').trapez(cx - 9 + i, 18 - i * 2, cx - 12 + i, 24 - i * 2, 96 - i * 9, 4, '#5f4a4a');
  p.r(cx, 46, 1, 12, O);
  for (const [x, w] of [[30, 38], [72, 30], [190, 42], [430, 36]] as const) {
    p.r(x, 108, w, 17, O).r(x + 1, 109, w - 2, 16, BIJELA).trapez(x - 2, w + 4, x - 5, w + 10, 102, 8, O).trapez(x - 1, w + 2, x - 3, w + 6, 103, 6, '#5f6470').okvir(x + 6, 113, 7, 6, '#5a7f9a', O).r(x + w - 12, 113, 7, 12, '#8f3f2a');
  }
  for (const x of [120, 142, 270, 396]) p.r(x, 112, 2, 14, DRVO.tamno).krug(x, 108, 6, O).krug(x, 108, 5, '#6f9a4a').krug(x - 1, 106, 3, '#94bc62');
}

/** Tri vjetrenjače u daljini, svaka u svom ritmu. */
export function nacrtajVjetrenjace(p: Platno, kadar: number): void {
  for (const [x, y, r, pomak] of [[30, 34, 28, 0], [86, 24, 32, 0.7], [146, 38, 26, 1.4]] as const) {
    p.trapez(x - 1, 3, x - 2, 6, y, 84 - y, '#dfe6ee').r(x + 1, y, 1, 84 - y, '#b4c0d0').krug(x, y, 2, '#f4f7fa');
    for (let i = 0; i < 3; i++) {
      const a = pomak + (kadar / 4) * ((Math.PI * 2) / 3) + (i * Math.PI * 2) / 3;
      p.linija(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, '#f4f7fa').linija(x + 1, y, x + 1 + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, '#c4d0de');
    }
  }
}


import { DRVO } from './japan';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { napisiZnakove } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const PIJESAK = { osnovni: '#c4a274', svijetli: '#e4c898', tamni: '#957650' };
const BOR = { osnovni: '#3f744c', svijetli: '#6fa35e', tamni: '#274a38' };
const STAKLO = { osnovno: '#a9dce4', svijetlo: '#e4f8fa', tamno: '#6fb4c4' };

interface BojeStupa { osnovna: string; svijetla: string; tamna: string; sloj?: string; bor: string; borSvijetli: string }
const DALEKI: BojeStupa = { osnovna: '#b9ccc8', svijetla: '#c9d9d4', tamna: '#a9bebc', bor: '#9ab8ac', borSvijetli: '#aac6b8' };
const SREDNJI: BojeStupa = { osnovna: '#b8a68a', svijetla: '#cfbf9e', tamna: '#9a8c78', sloj: '#a5957c', bor: '#6a9478', borSvijetli: '#86ac88' };
const BLIZI: BojeStupa = { osnovna: PIJESAK.osnovni, svijetla: PIJESAK.svijetli, tamna: PIJESAK.tamni, sloj: '#a88a60', bor: BOR.osnovni, borSvijetli: BOR.svijetli };

/** Stup od pješčenjaka: okomit do dna, s borovima na glavi i ponekim na polici. */
function stup(p: Platno, cx: number, tjeme: number, dno: number, w: number, b: BojeStupa, sjeme: number): void {
  const rnd = sijac(sjeme + 7);
  let [l, d] = [cx - w / 2, cx + w / 2];
  for (let y = tjeme; y < dno; y++) {
    if ((y - tjeme) % 9 === 8) {
      l = cx - w / 2 + (rnd() - 0.5) * w * 0.22;
      d = cx + w / 2 + (rnd() - 0.5) * w * 0.22;
    }
    p.r(l, y, d - l, 1, b.osnovna).r(l, y, Math.max(1, w * 0.22), 1, b.svijetla).r(d - w * 0.3, y, w * 0.3, 1, b.tamna);
    if (b.sloj && (y - tjeme) % 9 === 0) p.r(l, y, d - l, 1, b.sloj);
  }
  for (let i = 0; i < w / 3; i++) bor(p, cx - w * 0.5 + (i + 0.5) * 3 + (rnd() - 0.5) * 2, tjeme + 2, 5 + rnd() * w * 0.22, b);
  for (let i = 0; i < w / 9; i++) bor(p, cx + (rnd() - 0.5) * w * 0.9, tjeme + 14 + rnd() * (dno - tjeme) * 0.55, 5 + rnd() * 4, b);
}

function bor(p: Platno, x: number, dno: number, h: number, b: Pick<BojeStupa, 'bor' | 'borSvijetli'>): void {
  for (let i = 0; i < h; i++) {
    const w = 1 + Math.floor(((i % 4) + i * 0.5) * 0.75);
    p.r(x - w / 2, dno - h + i, w, 1, b.bor).r(x - w / 2, dno - h + i, 1, 1, b.borSvijetli);
  }
}

/** Oblaci koji leže među stupovima kao more, s valovitim rubom. */
function moreOblaka(p: Platno, sirina: number, y: number, boja: string, f: number): void {
  for (let x = 0; x < sirina; x++) {
    const v = y - Math.round(Math.abs(Math.sin(x * 0.05 + f)) * 6 + Math.abs(Math.sin(x * 0.13 + f * 2)) * 3);
    p.r(x, v, 1, 190 - v, boja);
    if (x % 2) p.r(x, v - 2, 1, 1, boja);
  }
}

/* ---------- Kulise ---------- */

export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(1701);
  for (let x = -4, i = 0; x < sirina; x += 20 + rnd() * 22, i++) stup(p, x, 34 + rnd() * 34, 150, 11 + rnd() * 11, DALEKI, i);
  moreOblaka(p, sirina, 104, '#dfeae8', 0.4);
  for (let x = 14, i = 0; x < sirina; x += 38 + rnd() * 34, i++) stup(p, x, 46 + rnd() * 34, 160, 17 + rnd() * 12, SREDNJI, i + 50);
  moreOblaka(p, sirina, 122, '#eef4f2', 1.7);
}

export function nacrtajSredinu(p: Platno, sirina: number): void {
  for (const [x, t, w] of [[34, 34, 34], [92, 64, 24], [214, 26, 40], [330, 52, 30], [430, 22, 36], [486, 70, 26], [604, 38, 38], [716, 58, 28]] as const) if (x < sirina + 20) stup(p, x, t, 170, w, BLIZI, x);
  moreOblaka(p, sirina, 134, '#f8fbfa', 2.6);
}

/** Šumska staza; na jednom dijelu nje nema, nego je staklo, a ispod njega ništa. */
export const MOST = { od: 762, do: 1040 };
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1705);
  p.r(0, 143, sirina, 37, '#8f8064').r(0, 142, sirina, 1, O).r(0, 143, sirina, 3, BOR.svijetli).r(0, 146, sirina, 1, BOR.osnovni);
  for (let x = 0; x < sirina; x += 3) if (rnd() < 0.6 && (x < MOST.od || x > MOST.do)) p.r(x, 139 + rnd() * 3, 1, 5, rnd() < 0.5 ? BOR.svijetli : BOR.osnovni);
  for (const y of [150, 160, 170]) for (let x = -Math.floor(rnd() * 20); x < sirina; x += 28 + rnd() * 14) p.r(x, y, 22 + rnd() * 8, 8, '#a89878').r(x, y, 20, 1, '#c4b492').r(x + 2, y + 7, 22, 1, '#74684f');
  for (let i = 0; i < sirina / 16; i++) p.r(rnd() * sirina, 149 + rnd() * 28, 2, 1, i % 3 ? '#6f9a52' : '#c98a4a');
  const { od, do: kraj } = MOST;
  const w = kraj - od;
  // Provalija: oblaci i vrhovi stupova gledani odozgo
  p.r(od, 142, w, 38, '#cfe2e4');
  for (let x = od + 10, i = 0; x < kraj - 6; x += 27, i++) p.krug(x, 168 + (i % 3) * 5, 7 + (i % 2) * 3, SREDNJI.bor).krug(x - 2, 165 + (i % 3) * 5, 4, SREDNJI.borSvijetli);
  for (let x = od; x < kraj; x++) for (let k = 0; k < 14; k++) if ((x + k * 3) % 6 < 3 - k / 5) p.r(x, 160 + k, 1, 1, '#f4f9f8');
  // Staklene ploče i čelični rubovi
  p.r(od, 150, w, 9, STAKLO.osnovno).r(od, 150, w, 2, STAKLO.svijetlo).r(od, 158, w, 1, STAKLO.tamno).r(od, 159, w, 3, O).r(od, 160, w, 1, '#c9d3dc');
  for (let x = od; x < kraj; x += 22) p.r(x, 149, 1, 11, O).linija(x + 6, 157, x + 11, 152, '#ffffff');
  for (const x of [od - 6, kraj - 2]) p.r(x, 143, 8, 37, O).r(x + 1, 144, 6, 36, PIJESAK.osnovni).r(x + 1, 144, 2, 36, PIJESAK.svijetli);
}

/* ---------- Predmeti ---------- */

export function nacrtajUlaz(p: Platno): void {
  for (const x of [8, 88]) p.r(x, 26, 10, 78, O).r(x + 1, 27, 8, 77, PIJESAK.osnovni).r(x + 1, 27, 2, 77, PIJESAK.svijetli);
  p.trapez(20, 66, 0, 106, 4, 12, O).trapez(21, 64, 2, 102, 5, 10, BOR.osnovni).r(3, 14, 100, 1, BOR.svijetli);
  p.r(4, 16, 98, 22, O).r(5, 17, 96, 20, DRVO.osnovno).r(5, 17, 96, 2, DRVO.svijetlo).tekst('PARK STUPOVA', 17, 20, '#ffe9a8');
  p.okvir(24, 46, 58, 34, '#fdf3d0', O).tekst('Ne hraniti', 29, 48, '#a92c33').tekst('ured', 42, 61, '#a92c33');
  for (const x of [30, 72]) p.r(x, 80, 3, 24, O).r(x + 1, 80, 1, 24, DRVO.svijetlo);
}

/** Peć za slatki krumpir: bačva, žar i kesten boje dima. */
export function nacrtajPec(p: Platno): void {
  p.r(8, 24, 32, 34, O).r(9, 25, 30, 32, '#5a5f74').r(9, 25, 5, 32, '#8a90a8').r(6, 20, 36, 6, O).r(7, 21, 34, 4, '#8a90a8').r(15, 40, 18, 10, O).r(16, 41, 16, 8, '#ff8a3a').r(18, 44, 12, 4, '#ffd27a').r(9, 34, 30, 1, O);
  for (const [x, y] of [[12, 15], [21, 14], [30, 15], [17, 10], [26, 10]] as const) p.r(x, y, 9, 6, O).r(x + 1, y + 1, 7, 4, '#b0643f').r(x + 2, y + 1, 4, 1, '#e8a05a');
  p.r(46, 0, 4, 58, O).r(47, 1, 2, 57, DRVO.svijetlo).trapez(40, 16, 30, 36, -2, 10, O).trapez(41, 14, 32, 32, -1, 8, '#e8963c');
  for (const x of [14, 24, 34]) p.r(x, 4, 1, 5, '#ffffffa0').r(x + 2, 0, 1, 5, '#ffffff70');
}

/** Šalter za pristojbe. Radno vrijeme: kad šef hoće. */
export function nacrtajSalter(p: Platno): void {
  p.r(4, 18, 74, 56, O).r(5, 19, 72, 54, DRVO.osnovno).r(5, 19, 72, 2, DRVO.svijetlo);
  for (let x = 14; x < 76; x += 11) p.r(x, 21, 1, 52, DRVO.tamno);
  p.trapez(8, 66, 0, 82, 6, 13, O).trapez(9, 64, 2, 78, 7, 11, BOR.osnovni);
  for (let x = 6; x < 78; x += 6) p.r(x, 14, 3, 4, BOR.svijetli);
  p.okvir(14, 21, 54, 14, '#ffe27a', O).tekst('Pristojbe', 18, 21, '#6a3a20');
  p.r(18, 38, 46, 20, O).r(19, 39, 44, 18, '#3a2f3c');
  // Službenik iza stakla, i red čekanja: jedna banana
  p.krug(41, 48, 7, O).krug(41, 48, 6, '#a5703f').r(37, 47, 9, 6, '#f0c69c').r(39, 48, 1, 2, O).r(43, 48, 1, 2, O).r(40, 52, 3, 1, '#7a3a2a').krug(33, 47, 2, '#a5703f').krug(49, 47, 2, '#a5703f');
  p.r(14, 57, 54, 4, O).r(15, 58, 52, 2, DRVO.svijetlo).okvir(46, 62, 24, 10, '#d8432f', O).r(50, 66, 16, 2, BIJELA).r(20, 53, 8, 4, '#ffd23f').r(19, 52, 2, 2, '#8a6a2a');
}

/** Prijestolje šefa Banane: tri sanduka i kišobran. */
export function nacrtajPrijestolje(p: Platno): void {
  for (const [x, y] of [[4, 40], [30, 40], [17, 24]] as const) {
    p.r(x, y, 25, 17, O).r(x + 1, y + 1, 23, 15, '#d4a45a').r(x + 1, y + 1, 23, 2, '#f0cc84').r(x + 1, y + 8, 23, 1, '#a5783a').r(x + 9, y + 4, 8, 3, '#ffd23f').r(x + 8, y + 3, 2, 2, '#8a6a2a');
  }
  p.r(50, 6, 2, 36, O).trapez(44, 14, 30, 42, 0, 10, O).trapez(45, 12, 32, 38, 1, 8, '#ffd23f').trapez(48, 4, 42, 10, 1, 8, '#e8963c');
}

/** Stakleni most: ograde i dva nosača preko cijele provalije. */
export const MOST_SLIKA = { sirina: 292, visina: 62 };
export function nacrtajOgradu(p: Platno): void {
  for (const x of [2, 280]) p.r(x, 0, 10, 62, O).r(x + 1, 1, 8, 61, '#c9d3dc').r(x + 1, 1, 3, 61, BIJELA);
  for (let x = 12; x < 280; x++) {
    const y = 6 + Math.round(((x - 146) / 134) ** 2 * -4 + 26);
    p.r(x, y, 1, 2, O);
    if ((x - 12) % 22 === 0) p.r(x, y, 1, 58 - y, '#8a9aa8');
  }
  p.r(12, 42, 268, 2, O).r(12, 42, 268, 1, '#e4ebf2').r(12, 44, 268, 14, '#e4f8fa50');
  for (let x = 22; x < 280; x += 22) p.linija(x, 56, x + 8, 46, '#ffffffa0');
}

export function nacrtajKantu(p: Platno): void {
  p.trapez(2, 22, 5, 16, 12, 18, O).trapez(3, 20, 6, 14, 13, 16, '#3f8ad0').r(5, 13, 16, 2, '#a4d8f0').linija(3, 12, 13, 3, O).linija(22, 12, 13, 3, O);
  p.r(27, 0, 3, 30, O).r(28, 0, 1, 29, DRVO.svijetlo).r(21, 0, 15, 5, O).r(22, 1, 13, 3, '#5a5f74').r(22, 3, 13, 1, STAKLO.svijetlo);
}

/** Dizalo uz liticu: vidi se sve, i to je problem. */
export function nacrtajDizalo(p: Platno): void {
  stup(p, 74, 8, 136, 74, BLIZI, 91);
  p.r(12, 4, 36, 132, O).r(14, 6, 32, 130, '#8fb8c4').r(14, 6, 3, 130, STAKLO.svijetlo);
  for (let y = 12; y < 134; y += 12) p.r(12, y, 36, 2, O).r(13, y, 34, 1, '#c9d3dc');
  p.r(10, 94, 40, 42, O).r(12, 96, 36, 38, STAKLO.osnovno).r(12, 96, 36, 3, '#c9d3dc').r(29, 98, 1, 36, O).linija(16, 128, 26, 104, '#ffffff').linija(34, 128, 44, 104, '#ffffff');
  p.okvir(8, 80, 44, 13, OSNOVNE.ploca, O);
  napisiZnakove(p, 'planina', 14, 82, '#ffd66a');
  p.r(33, 84, 3, 5, '#7fe08a').r(41, 84, 3, 5, '#d8432f');
}

/** Suvenir: drveni majmun s pečatom. */
export function nacrtajSuvenir(p: Platno): void {
  p.krug(14, 11, 8, O).krug(14, 11, 7, '#a5703f').krug(5, 10, 3, O).krug(5, 10, 2, '#e4b484').krug(23, 10, 3, O).krug(23, 10, 2, '#e4b484').r(10, 9, 9, 8, '#f0cc9c').r(11, 10, 2, 2, O).r(16, 10, 2, 2, O).r(12, 15, 5, 1, '#7a3a2a');
  p.r(8, 18, 13, 11, O).r(9, 19, 11, 9, '#a5703f').r(11, 20, 6, 7, '#c98f58').r(20, 19, 6, 4, O).r(20, 20, 5, 2, '#a5703f').r(23, 13, 6, 5, O).r(24, 14, 4, 3, DRVO.crveno).r(22, 23, 8, 4, O).r(23, 24, 6, 2, '#d8432f').r(5, 29, 20, 2, O);
}

/* ---------- Majmun: tijelo za mapu i portret ---------- */

const KRZNO = { osnovno: '#a5703f', svijetlo: '#cf9a5c', tamno: '#7a4f2c', lice: '#f0c69c' };

/** Šef Banana, 16x24. Kadrovi kao kod svih: 0 stoji, 1 trepne, 2 i 3 trči. */
export function nacrtajMajmuna(p: Platno, kadar: number): void {
  const k = kadar === 3 ? 1 : 0;
  p.linija(3, 20, 1, 14, O).linija(1, 14, 3, 11, O);
  p.r(4 - k, 20, 4, 4, O).r(9 + k, 20, 4, 4, O).r(5 - k, 20, 2, 3, KRZNO.tamno).r(10 + k, 20, 2, 3, KRZNO.tamno);
  p.r(4, 12, 9, 9, O).r(5, 13, 7, 7, KRZNO.osnovno).r(7, 14, 4, 6, KRZNO.svijetlo).r(12, 13, 3, 6, O).r(12, 14, 2, 4, KRZNO.osnovno);
  p.krug(8, 7, 5, O).krug(8, 7, 4, KRZNO.osnovno).r(1, 6, 3, 4, O).r(2, 7, 1, 2, KRZNO.lice).r(7, 6, 6, 5, KRZNO.lice);
  if (kadar === 1) p.r(8, 7, 1, 1, O).r(11, 7, 1, 1, O);
  else p.r(8, 6, 1, 2, O).r(11, 6, 1, 2, O);
  p.r(9, 9, 3, 1, '#7a3a2a');
  // Službena kapa
  p.r(4, 1, 9, 3, O).r(5, 1, 7, 2, '#ffd23f').r(8, 0, 2, 1, '#8a6a2a');
}

export function nacrtajPortretMajmuna(p: Platno, kadar: number): void {
  p.r(0, 0, 32, 32, '#a9cfae').r(0, 24, 32, 8, '#8fbb96').trapez(9, 14, 3, 26, 25, 7, O).trapez(10, 12, 4, 24, 26, 6, KRZNO.osnovno).r(12, 26, 8, 6, KRZNO.svijetlo);
  for (const x of [4, 27]) p.krug(x, 15, 4, O).krug(x, 15, 3, KRZNO.lice);
  p.krug(16, 14, 11, O).krug(16, 14, 10, KRZNO.osnovno).krug(12, 14, 4, KRZNO.lice).krug(20, 14, 4, KRZNO.lice).r(9, 17, 15, 6, KRZNO.lice);
  for (const x of [11, 19]) p.r(x, 12, 3, 3, BIJELA).r(x + 1, 12, 2, 3, O).r(x, 10, 3, 1, KRZNO.tamno);
  p.r(14, 17, 1, 1, O).r(18, 17, 1, 1, O);
  if (kadar) p.r(12, 19, 9, 3, '#7a2338').r(13, 19, 7, 1, BIJELA);
  else p.r(12, 20, 9, 1, '#7a2338');
  p.r(7, 1, 19, 6, O).r(8, 2, 17, 4, '#ffd23f').r(8, 5, 17, 1, '#c98f2a').r(15, 0, 3, 2, '#8a6a2a').r(4, 6, 24, 2, O);
}

/* ---------- Mini igra: stakleni most ---------- */

export function nacrtajProvaliju(p: Platno, krug: number): void {
  p.prijelaz(0, 0, krug, 120, ['#7cc4ee', '#b4e0f2', '#e4f4f4']);
  for (let i = 0; i < 9; i++) for (const pomak of [0, krug, -krug]) stup(p, i * (krug / 9) + 20 + pomak, 40 + ((i * 31) % 44), 190, 20 + (i % 3) * 5, SREDNJI, i + 120);
  for (let x = 0; x < krug; x++) {
    const v = 138 - Math.round(Math.abs(Math.sin((x / krug) * Math.PI * 6)) * 7);
    p.r(x, v, 1, 50, '#f4f9f8');
  }
}

/** Staklena staza s ogradom; ponavlja se. */
export function nacrtajStakloStaze(p: Platno, krug: number): void {
  p.r(0, 22, krug, 2, O).r(0, 22, krug, 1, '#e4ebf2').r(0, 24, krug, 22, '#e4f8fa40');
  for (let x = 0; x < krug; x += 30) p.r(x, 20, 3, 28, O).r(x + 1, 21, 1, 26, '#c9d3dc');
  p.r(0, 46, krug, 12, O).r(0, 47, krug, 10, '#a9dce4a0').r(0, 47, krug, 2, STAKLO.svijetlo).r(0, 57, krug, 3, '#8a9aa8');
  for (let x = 0; x < krug; x += 30) p.r(x, 47, 1, 10, O).linija(x + 8, 55, x + 14, 49, '#ffffff');
}

/** Majmun s leđa na leđa: 0 i 1 penje se, 2 odlazi. */
export function nacrtajPenjaca(p: Platno, kadar: number): void {
  p.krug(9, 6, 5, O).krug(9, 6, 4, KRZNO.osnovno).r(8, 5, 5, 4, KRZNO.lice).r(9, 5, 1, 2, O).r(12, 5, 1, 2, O).r(5, 10, 9, 8, O).r(6, 11, 7, 6, KRZNO.osnovno).r(8, 12, 3, 5, KRZNO.svijetlo);
  const r = kadar === 1 ? 2 : 0;
  p.r(12, 9 - r, 5, 3, O).r(12, 10 - r, 4, 1, KRZNO.osnovno).r(4, 16 + r / 2, 4, 3, O).r(11, 17 - r / 2, 4, 3, O).linija(5, 14, 1, 10, O).linija(1, 10, 2, 7, O);
  if (kadar === 2) p.r(9, 8, 4, 2, '#7a2338');
}

/* ---------- Posao: čisto staklo ---------- */

export const PLOCE = { x: 20, y: 62, sirina: 40, visina: 74 };
export function nacrtajPloceStakla(p: Platno): void {
  p.r(0, 0, 320, 165, '#cfe2e4');
  for (let i = 0; i < 7; i++) stup(p, 14 + i * 50, 30 + ((i * 23) % 40), 170, 20, SREDNJI, i + 200);
  moreOblaka(p, 320, 96, '#eef6f5', 0.9);
  for (let i = 0; i < 9; i++) p.krug(18 + i * 36, 132 + (i % 3) * 9, 9, SREDNJI.bor).krug(15 + i * 36, 129 + (i % 3) * 9, 5, SREDNJI.borSvijetli);
  const { x, y, sirina, visina } = PLOCE;
  p.r(x - 3, y - 18, sirina * 7 + 6, visina + 6, O).r(x - 2, y - 17, sirina * 7 + 4, visina + 4, '#c9d3dc');
  for (let i = 0; i < 7; i++) p.r(x + i * sirina + 1, y - 15, sirina - 2, visina, O).r(x + i * sirina + 2, y - 14, sirina - 4, visina - 2, '#bfe6ec').linija(x + i * sirina + 8, y + 42, x + i * sirina + 26, y - 6, '#ffffff').linija(x + i * sirina + 12, y + 42, x + i * sirina + 30, y - 6, '#eefafb');
  p.r(0, 146, 320, 19, O).r(0, 147, 320, 18, '#8a9aa8').r(0, 147, 320, 2, '#c9d3dc');
}

/** Otisak šape: uredan, čitak i potpuno nepotreban. */
export function nacrtajSapu(p: Platno): void {
  p.krug(9, 12, 5, '#8a6a4a').r(5, 13, 9, 4, '#8a6a4a');
  for (const [x, y] of [[2, 6], [7, 2], [12, 2], [16, 7]] as const) p.krug(x, y + 1, 2, '#8a6a4a');
}

export function nacrtajBrisac(p: Platno): void {
  p.r(0, 0, 32, 6, O).r(1, 1, 30, 3, '#5a5f74').r(1, 4, 30, 1, BIJELA).r(14, 6, 4, 34, O).r(15, 6, 2, 33, DRVO.svijetlo);
}

/* ---------- Stakleno dizalo i minibus ---------- */

export const KABINA = { sirina: 172, visina: 132 };
/** Kabina stoji, a stijena iza nje klizi prema gore: to znači da se ide dolje. */
export function nacrtajKabinu(p: Platno, kadar: number): void {
  const { sirina: w, visina: h } = KABINA;
  for (let y = -12; y < h; y += 12) p.r(20, y - kadar * 3, w - 40, 3, '#957650').r(20, y + 3 - kadar * 3, w - 40, 9, y % 24 ? '#c4a274' : '#b8966a');
  p.r(20, 0, 4, h, O).r(w - 24, 0, 4, h, O).r(21, 0, 2, h, '#c9d3dc').r(w - 23, 0, 2, h, '#c9d3dc').r(w / 2 - 1, 0, 2, 24, O);
  p.r(24, 20, w - 48, 6, O).r(25, 21, w - 50, 4, '#c9d3dc').r(24, 26, w - 48, 84, '#dff4f8b0').linija(34, 100, 58, 34, '#ffffff').linija(40, 100, 64, 34, '#ffffff').linija(116, 100, 134, 46, '#ffffff');
  p.r(24, 104, w - 48, 8, O).r(25, 105, w - 50, 5, STAKLO.osnovno).r(25, 105, w - 50, 1, STAKLO.svijetlo);
  p.okvir(w / 2 - 24, 28, 48, 13, OSNOVNE.ploca, O).tekst(['330 m', '290 m', '250 m', '210 m'][kadar % 4]!, w / 2 - 15, 28, '#ffd66a');
}

export const MINIBUS = { sirina: 212, visina: 84 };
export function nacrtajMinibus(p: Platno): void {
  // Prtljaga, kavez bez ptice i jedan bicikl
  p.r(30, 6, 40, 12, O).r(31, 7, 38, 10, '#c98a4a').r(74, 2, 26, 16, O).r(75, 3, 24, 14, '#3f8a7a').r(106, 8, 34, 10, O).r(107, 9, 32, 8, '#d8564a').r(20, 17, 156, 3, O);
  p.r(6, 20, 188, 48, O).trapez(170, 26, 170, 40, 20, 24, O).r(4, 36, 206, 32, O).r(7, 21, 164, 46, '#f0e8d0').trapez(170, 22, 170, 37, 22, 22, '#f0e8d0').r(5, 42, 204, 25, '#f0e8d0').r(5, 48, 204, 7, BOR.osnovni).r(5, 55, 204, 1, BOR.svijetli).r(7, 21, 164, 2, BIJELA);
  for (const x of [14, 62, 110]) p.r(x - 2, 25, 46, 22, O).r(x - 1, 26, 44, 20, '#c9cfdc').izbrisi(x, 27, 42, 18);
  p.r(158, 25, 34, 22, O).izbrisi(159, 26, 24, 20).r(183, 28, 8, 18, '#a4d4e0').r(205, 50, 5, 8, O).r(205, 51, 4, 6, '#fff2c0').r(4, 50, 3, 8, '#e0453a');
  for (let i = 0; i < 26; i++) p.r(8 + ((i * 41) % 196), 58 + ((i * 5) % 8), 2 + (i % 3), 1, '#a89878');
  for (const x of [44, 168]) p.krug(x, 70, 12, O).krug(x, 70, 10, '#2b2738').krug(x, 70, 5, '#c4c9d4').krug(x, 70, 1, O);
}

/** Stupovi koji prolaze iza dizala i ceste. */
export function nacrtajStupoveDaleko(p: Platno, krug: number): void {
  for (let i = 0; i < 12; i++) for (const pomak of [0, krug, -krug]) stup(p, i * 40 + 10 + pomak, 30 + ((i * 29) % 40), 170, 15 + (i % 3) * 3, DALEKI, i);
  p.r(0, 128, krug, 52, '#e8f0ee');
}
export function nacrtajStupoveSredinu(p: Platno, krug: number): void {
  for (const [x, t, w] of [[40, 28, 32], [150, 56, 26], [262, 34, 36], [392, 48, 28]] as const) for (const pomak of [0, krug, -krug]) stup(p, x + pomak, t, 180, w, BLIZI, x);
  for (let x = 0; x < krug; x++) {
    const v = 140 - Math.round(Math.abs(Math.sin((x / krug) * Math.PI * 5)) * 7);
    p.r(x, v, 1, 50, '#f8fbfa');
  }
}
export function nacrtajStupoveTlo(p: Platno, krug: number): void {
  for (let x = 0; x < krug; x++) p.r(x, 164 - Math.round(Math.abs(Math.sin((x / krug) * Math.PI * 9)) * 6), 1, 30, '#ffffff');
}

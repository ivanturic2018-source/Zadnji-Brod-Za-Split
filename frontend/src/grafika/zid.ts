import { DRVO, krov } from './japan';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { napisiZnakove } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Opeka Zida: suncem isprana, u sjeni siva. */
const OPEKA = { osnovna: '#b8a688', svijetla: '#d6c6a6', tamna: '#94816a', fuga: '#a08e74' };
const CRIJEP_ZIDA = { osnovni: '#6a6f7c', svijetli: '#949aa8', tamni: '#4c505e' };
const CRVENA = { osnovna: '#c4392f', svijetla: '#e8604a', tamna: '#8f2a2a' };

/** Zidane opeke u vezu, s ponekom svjetlijom i tamnijom. */
function opeke(p: Platno, x: number, y: number, w: number, h: number, sjeme: number, red = 6, duga = 12): void {
  const rnd = sijac(sjeme);
  p.isjeceno(x, y, w, h, (q) => {
    q.r(x, y, w, h, OPEKA.osnovna);
    for (let j = 0; j * red < h; j++) {
      q.r(x, y + j * red + red - 1, w, 1, OPEKA.fuga);
      for (let i = -1; i * duga < w; i++) {
        const kx = x + i * duga + (j % 2 ? duga / 2 : 0);
        const boja = rnd();
        if (boja < 0.16) q.r(kx + 1, y + j * red, duga - 1, red - 1, OPEKA.svijetla);
        else if (boja > 0.86) q.r(kx + 1, y + j * red, duga - 1, red - 1, '#a8967a');
        q.r(kx, y + j * red, 1, red - 1, OPEKA.fuga);
      }
    }
  });
}

/* ---------- Kulise: planine u magli ---------- */

const greben = (x: number, f: number, ...valovi: [number, number][]) => valovi.reduce((y, [duljina, visina], i) => y + Math.sin(x / duljina + f * (i + 1)) * visina, 0);

/** Zid kakav se vidi izdaleka: traka po samom hrptu, s kulama. */
function zidPoHrptu(p: Platno, od: number, kraj: number, y: (x: number) => number, debljina: number, boje: [string, string, string], kule: number[]): void {
  for (let x = od; x < kraj; x++) {
    p.r(x, y(x) - debljina, 1, debljina + 1, boje[0]).r(x, y(x) - debljina, 1, 1, boje[1]);
    if (x % 4 < 2) p.r(x, y(x) - debljina - 2, 1, 2, boje[0]);
  }
  const w = debljina * 2 + 3;
  for (const x of kule) {
    const vrh = y(x) - debljina * 3;
    p.r(x - w / 2, vrh, w, debljina * 3 + 2, boje[0]).r(x - w / 2, vrh, 2, debljina * 3 + 2, boje[1]);
    for (let k = 0; k < w; k += 4) p.r(x - w / 2 + k, vrh - 2, 2, 2, boje[0]);
    p.r(x - 1, vrh + debljina, 2, 3, boje[2]);
  }
}

export function nacrtajDaleko(p: Platno, sirina: number): void {
  const slojevi = [
    { y: 58, boja: '#c3d0dc', f: 0.4, v: [[31, 13], [12, 5], [5, 2]] },
    { y: 76, boja: '#a3b7c6', f: 2.1, v: [[37, 15], [14, 5], [6, 2]] },
    { y: 96, boja: '#86a0ae', f: 4.2, v: [[43, 14], [17, 5], [7, 1.5]] },
  ] as { y: number; boja: string; f: number; v: [number, number][] }[];
  slojevi.forEach(({ y, boja, f, v }, i) => {
    const visina = (x: number) => Math.round(y + greben(x, f, ...v));
    for (let x = 0; x < sirina; x++) {
      const vrh = visina(x);
      p.r(x, vrh, 1, 180 - vrh, boja);
      // Magla leži u dolinama, između jednog i drugog hrpta.
      for (let k = 0; k < 26; k++) if ((x + k * 3) % 5 < k / 5) p.r(x, y + 14 + k, 1, 1, '#e4ebef');
      p.r(x, y + 40, 1, 180, '#e4ebef');
    }
    if (i === 1) zidPoHrptu(p, 0, sirina, visina, 3, ['#b9b5aa', '#d4d0c4', '#8f8c88'], [40, 128, 210, 296, 372, 450]);
    if (i === 2) zidPoHrptu(p, 0, sirina, visina, 4, ['#ab9f8a', '#cdc2ac', '#776a5c'], [78, 176, 262, 340, 428]);
  });
}

export function nacrtajSredinu(p: Platno, sirina: number): void {
  const visina = (x: number) => Math.round(112 + greben(x, 1.3, [52, 15], [21, 5], [8, 1.5]));
  const rnd = sijac(1202);
  for (let x = 0; x < sirina; x++) p.r(x, visina(x), 1, 180 - visina(x), '#6d8a72').r(x, visina(x), 1, 2, '#88a486');
  for (let i = 0; i < sirina / 7; i++) {
    const x = rnd() * sirina;
    const y = visina(Math.round(x)) + 8 + rnd() * 26;
    p.trapez(x, 1, x - 4, 9, y - 9, 9, i % 4 ? '#56735f' : '#8f7a58').r(x, y, 1, 2, '#4a4038');
  }
  zidPoHrptu(p, 0, sirina, visina, 7, [OPEKA.osnovna, OPEKA.svijetla, '#5a4a40'], [120, 290, 455, 630]);
  for (const [x, w] of [[30, 90], [230, 120], [410, 80], [560, 140]] as const) for (let k = 0; k < 16; k++) for (let i = 0; i < w; i++) if (Math.hypot((i / w - 0.5) * 2, (k - 8) / 8) < 0.62 + ((i + k * 3) % 4) * 0.12) p.r(x + i, 132 + k, 1, 1, '#e4ebef90');
}

/** Hodnik na vrhu Zida: prsobran sa zupcima iza Mate i velike istrošene ploče. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1203);
  p.r(0, 126, sirina, 18, O);
  opeke(p, 0, 127, sirina, 16, 1204);
  p.r(0, 127, sirina, 2, OPEKA.svijetla);
  for (let x = 6, i = 0; x < sirina; x += 30, i++) {
    p.r(x, 110, 19, 17, O);
    opeke(p, x + 1, 111, 17, 16, 1300 + i);
    p.r(x + 1, 111, 17, 2, OPEKA.svijetla).r(x + 8, 118, 4, 5, O).r(x + 9, 119, 2, 3, '#dfe7ec');
  }
  p.r(0, 143, sirina, 37, '#a99a80').r(0, 143, sirina, 1, O).r(0, 144, sirina, 2, '#8d7c66');
  for (const [y, h, w] of [[146, 8, 24], [154, 8, 29], [162, 9, 35], [171, 9, 42]] as const) {
    p.r(0, y, sirina, 1, '#8d7c66');
    for (let x = -Math.floor(rnd() * w); x < sirina; x += w) {
      p.r(x, y, 1, h, '#8d7c66');
      const k = rnd();
      if (k < 0.45) p.r(x + 1, y + 1, w - 1, h - 1, k < 0.2 ? '#b8a98e' : '#9c8c74');
      if (k > 0.9) p.r(x + 4, y + 3, 3, 1, '#7f9a5c').r(x + 6, y + 2, 1, 2, '#9ab872');
    }
  }
}

/* ---------- Predmeti ---------- */

/** Stražarska kula: zdepasta, sa zupcima i kućicom na vrhu. `vrata`: otvoren prolaz ili zaključana vrata. */
function kula(p: Platno, vrata: 'otvorena' | 'zakljucana', natpis: string): void {
  krov(p, 38, 4, 74, 14, CRIJEP_ZIDA);
  p.r(48, 17, 54, 18, O).r(49, 18, 52, 17, CRVENA.osnovna).r(49, 18, 52, 2, CRVENA.tamna);
  for (const x of [54, 68, 82, 94]) p.r(x, 20, 3, 15, CRVENA.svijetla).r(x + 4, 22, 6, 9, '#5a3f3a');
  for (let x = 2, i = 0; x < 146; x += 21, i++) {
    p.r(x, 30, 15, 14, O);
    opeke(p, x + 1, 31, 13, 14, 1400 + i);
    p.r(x + 1, 31, 13, 2, OPEKA.svijetla);
  }
  p.trapez(1, 148, 0, 150, 42, 84, O);
  opeke(p, 2, 43, 146, 83, 1410);
  p.r(2, 43, 146, 3, OPEKA.svijetla).r(2, 54, 146, 2, OPEKA.tamna).r(140, 56, 8, 70, '#00000018');
  for (const x of [20, 112]) {
    p.r(x - 1, 66, 18, 24, O).krug(x + 7, 67, 8, O).r(x, 68, 16, 21, '#4a3f4a').krug(x + 7, 67, 7, '#4a3f4a').r(x, 87, 16, 2, OPEKA.svijetla);
  }
  // Luk s vratima
  p.krug(74, 86, 19, OPEKA.tamna).krug(74, 86, 17, O).r(57, 86, 35, 40, O);
  if (vrata === 'otvorena') p.krug(74, 86, 16, '#3a3040').r(58, 86, 33, 40, '#3a3040').r(66, 98, 17, 28, '#7a6c62').krug(74, 98, 8, '#7a6c62');
  else {
    p.krug(74, 86, 16, '#7a4a35').r(58, 86, 33, 40, '#7a4a35');
    for (const x of [62, 68, 80, 86]) p.r(x, 73, 1, 53, '#5a3428');
    p.r(74, 70, 1, 56, O);
    for (const y of [84, 104]) p.r(58, y, 33, 4, O).r(58, y + 1, 33, 2, '#6c6e7a');
    for (let y = 92; y < 122; y += 8) for (const x of [61, 66, 81, 86]) p.r(x, y, 2, 2, '#e8b43c');
    // Lokot je veći od ključanice, ključ je u nečijem džepu.
    p.krug(74, 95, 4, O).krug(74, 95, 2, '#c9d3dc').r(68, 96, 13, 11, O).r(69, 97, 11, 9, '#e8b43c').r(69, 97, 11, 2, '#ffd66a').r(74, 100, 2, 4, O);
  }
  p.r(43, 47, 63, 14, O).r(44, 48, 61, 12, '#27407a').tekst(natpis, 49, 49, '#ffd66a');
}

export const nacrtajKrivuKulu = (p: Platno): void => kula(p, 'otvorena', 'KULA 11');
export const nacrtajIzlaznuKulu = (p: Platno): void => kula(p, 'otvorena', '  IZLAZ');
export const nacrtajZakljucanuKulu = (p: Platno): void => kula(p, 'zakljucana', 'KULA 10');

export function nacrtajSvjetlaKule(p: Platno): void {
  for (const x of [20, 112]) p.r(x, 68, 16, 19, '#ffc26a').krug(x + 7, 67, 7, '#ffc26a').krug(x + 7, 76, 15, '#ffb34730');
  for (const x of [58, 72, 86]) p.r(x, 22, 6, 9, '#ffd98c');
}

/** Zastava na stijegu; kadar je val na vjetru. */
export function nacrtajZastavu(p: Platno, kadar: number): void {
  p.r(3, 2, 3, 74, O).r(4, 3, 1, 72, DRVO.svijetlo).krug(4, 2, 2, '#e8b43c');
  for (let x = 0; x < 30; x++) {
    const v = Math.round(Math.sin(x * 0.32 - kadar * 2.1) * (x / 13));
    const h = 22 - Math.round(x * 0.26);
    p.r(6 + x, 6 + v, 1, h + 2, O).r(6 + x, 7 + v, 1, h, x > 24 ? '#ffd66a' : CRVENA.osnovna).r(6 + x, 7 + v, 1, 2, '#ffd66a').r(6 + x, 5 + v + h, 1, 2, '#ffd66a');
    if (x % 9 < 3) p.r(6 + x, 9 + v, 1, h - 4, CRVENA.svijetla);
  }
}

/** Dvije strelice na istom stupu. Obje su, na svoj način, točne. */
export function nacrtajPutokaz(p: Platno): void {
  p.r(27, 4, 6, 52, O).r(28, 5, 4, 50, DRVO.osnovno).r(28, 5, 1, 50, DRVO.svijetlo);
  p.r(11, 9, 48, 14, O).r(12, 10, 46, 12, '#3f8a5a').tekst('IZLAZ', 21, 11, BIJELA);
  for (let i = 0; i < 7; i++) p.r(10 - i, 9 + i, 1, 14 - i * 2, O).r(11 - i, 10 + i, 1, 12 - i * 2, '#3f8a5a');
  p.r(1, 27, 48, 14, O).r(2, 28, 46, 12, CRVENA.osnovna).tekst('ULAZ', 12, 29, BIJELA);
  for (let i = 0; i < 7; i++) p.r(49 + i, 27 + i, 1, 14 - i * 2, O).r(48 + i, 28 + i, 1, 12 - i * 2, CRVENA.osnovna);
}

/** Jaja kuhana u čaju: lonac, para i mali suncobran. */
export function nacrtajStandJaja(p: Platno): void {
  p.r(45, 10, 3, 56, O).r(46, 10, 1, 55, DRVO.svijetlo);
  for (let i = 0; i < 6; i++) {
    const boja = i % 2 ? BIJELA : '#d8743c';
    p.trapez(46 - 4 + i, 1, 4 + i * 15, 15, 3, 16, O).trapez(43 + i * 1.2, 1.5, 5 + i * 14.4, 14, 4, 14, boja);
  }
  p.r(3, 18, 88, 3, O).krug(46, 3, 2, '#d8743c');
  p.r(6, 48, 82, 6, O).r(7, 49, 80, 4, DRVO.svijetlo).r(9, 54, 76, 16, O).r(10, 55, 74, 14, '#7a4a35');
  for (let x = 14; x < 82; x += 10) p.r(x, 55, 1, 14, '#5a3428');
  p.r(30, 57, 34, 10, O).r(31, 58, 32, 8, '#f3dfae');
  napisiZnakove(p, 'caj', 42, 57, CRVENA.osnovna);
  // Lonac s jajima ispucane ljuske
  p.r(16, 34, 32, 15, O).r(17, 35, 30, 13, '#4a4a58').r(17, 35, 30, 3, '#7a4a2a').r(13, 38, 4, 4, O).r(47, 38, 4, 4, O);
  for (const x of [20, 28, 36]) p.krug(x + 2, 34, 4, O).krug(x + 2, 34, 3, '#c98a5a').linija(x, 33, x + 4, 35, '#7a4a2a').linija(x + 3, 31, x + 1, 36, '#7a4a2a');
  p.r(60, 40, 20, 9, O).r(61, 41, 18, 7, BIJELA);
  for (const x of [65, 73]) p.krug(x, 40, 4, O).krug(x, 40, 3, '#d9a06a').linija(x - 2, 39, x + 2, 41, '#8a5a3a');
}

/** Hrpa novih opeka, kanta žbuke i lopatica. */
export function nacrtajOpeke(p: Platno): void {
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5 - Math.floor(j / 2); i++) p.okvir(2 + i * 13 + (j % 2) * 6 + Math.floor(j / 2) * 4, 34 - j * 8, 14, 9, (i + j) % 3 ? '#c98a68' : '#dfa684', O);
  p.r(70, 24, 19, 19, O).r(71, 25, 17, 17, '#8f97a8').r(71, 25, 17, 4, '#dcd6cc').r(73, 29, 2, 12, '#b9c2cc').linija(71, 24, 79, 15, O).linija(87, 24, 79, 15, O);
  p.linija(83, 25, 91, 8, O).linija(84, 25, 92, 8, DRVO.svijetlo).linija(85, 25, 93, 8, O);
}

/** Dalekozor na novčić; gleda ravno u idući zub. */
export function nacrtajDalekozor(p: Platno): void {
  p.r(12, 18, 6, 22, O).r(13, 19, 4, 20, '#6c7a94').r(6, 38, 18, 5, O).r(7, 39, 16, 3, '#4f5a74').r(4, 6, 22, 13, O).r(5, 7, 20, 11, '#8fa4c4').r(5, 7, 20, 3, '#b9c9e0').r(0, 8, 5, 9, O).r(1, 9, 3, 7, '#8fd4e8').r(25, 9, 4, 6, O).r(26, 10, 2, 4, '#3a3448').r(13, 12, 5, 4, O).r(14, 13, 3, 1, '#ffd66a');
}

/** Suvenir: značka s kulom i strelicom u krivom smjeru. */
export function nacrtajZnacku(p: Platno): void {
  p.krug(16, 16, 14, O).krug(16, 16, 13, '#e8b43c').krug(16, 16, 11, '#27407a').krug(12, 10, 2, '#4f6cb0');
  p.r(11, 10, 11, 11, O).r(12, 12, 9, 8, OPEKA.svijetla).r(12, 10, 2, 2, OPEKA.svijetla).r(15, 10, 3, 2, OPEKA.svijetla).r(19, 10, 2, 2, OPEKA.svijetla).r(15, 15, 3, 5, O);
  p.r(9, 23, 13, 2, '#e8604a').r(9, 22, 2, 4, '#e8604a').r(8, 23, 1, 2, '#e8604a').r(10, 21, 1, 6, '#e8604a').r(16, 1, 3, 2, '#fff2c0');
}

/* ---------- Mini igra: stube ---------- */

export const STUPAC_ZIDA = { sirina: 8, visina: 190 };

/** Jedan uski stupac Zida s gazištem na vrhu; četiri kadra opeka da se uzorak ne ponavlja. */
export function nacrtajStupac(p: Platno, kadar: number): void {
  p.r(0, 0, 8, 190, OPEKA.osnovna).r(0, 0, 8, 1, O).r(0, 1, 8, 2, '#eadbbc').r(0, 3, 8, 2, OPEKA.svijetla).r(0, 5, 8, 1, OPEKA.tamna);
  for (let y = 6, j = 0; y < 190; y += 6, j++) {
    p.r(0, y + 5, 8, 1, OPEKA.fuga);
    if ((j + kadar) % 2) p.r(kadar < 2 ? 0 : 4, y, 1, 5, OPEKA.fuga);
    if ((j * 7 + kadar * 5) % 11 === 0) p.r(0, y, 8, 5, OPEKA.svijetla);
    if ((j * 5 + kadar * 3) % 13 === 0) p.r(0, y, 8, 5, '#a8967a');
  }
  for (let y = 70; y < 190; y++) p.r(0, y, 8, 1, `#2a1a38${Math.min(110, Math.round((y - 70) * 0.9)).toString(16).padStart(2, '0')}`);
}

/** Prsobran iza Mate: kadar 0 je zubac, 1 procjep; crta se za svaki stupac posebno, pa prati stube. */
export function nacrtajPrsobran(p: Platno, kadar: number): void {
  if (kadar === 0) p.r(0, 0, 8, 34, O).r(0, 1, 8, 33, OPEKA.tamna).r(0, 1, 8, 2, OPEKA.osnovna).r(0, 9, 8, 1, '#84735e').r(4, 3, 1, 6, '#84735e');
  else p.r(0, 13, 8, 21, O).r(0, 14, 8, 20, OPEKA.tamna).r(0, 14, 8, 2, OPEKA.osnovna);
  p.r(0, 21, 8, 1, '#84735e').r(0, 28, 8, 1, '#84735e').r(4, 16, 1, 5, '#84735e').r(1, 22, 1, 6, '#84735e');
}

/** Napukli rub rupe. */
export function nacrtajKrhotine(p: Platno): void {
  p.r(0, 0, 5, 4, O).r(0, 0, 4, 3, OPEKA.svijetla).r(0, 5, 7, 5, O).r(0, 6, 6, 3, OPEKA.osnovna).r(0, 11, 3, 4, O).r(0, 12, 2, 2, OPEKA.tamna).r(6, 1, 2, 2, OPEKA.osnovna);
}

/** Hrpica opeka preko koje se skače. */
export function nacrtajHrpicu(p: Platno): void {
  p.okvir(0, 7, 9, 6, '#c98a68', O).okvir(8, 7, 8, 6, '#dfa684', O).okvir(4, 1, 9, 7, '#d4977a', O).r(5, 2, 7, 1, '#eec0a4');
}

/** Pomelo, velik kao glava: četiri kadra kotrljanja. */
export function nacrtajPomelo(p: Platno, kadar: number): void {
  p.krug(7, 7, 6, O).krug(7, 7, 5, '#d9d04a').krug(6, 5, 3, '#f0ea7a');
  const [x, y] = ([[7, 1], [12, 6], [7, 12], [1, 7]] as const)[kadar]!;
  p.r(x, y, 2, 2, '#5f8a3a').r(7 - Math.sign(x - 6), 7 - Math.sign(y - 6), 2, 1, '#b8ab30');
}

/** Prodavač na vrhu stuba i njegova podrapana vreća. */
export function nacrtajVrecu(p: Platno): void {
  for (const x of [10, 17]) p.krug(x, 4, 4, O).krug(x, 4, 3, '#d9d04a').r(x - 1, 2, 2, 1, '#f0ea7a');
  p.trapez(6, 14, 2, 24, 6, 22, O).trapez(7, 12, 3, 22, 7, 20, '#d9b07a').r(6, 5, 15, 4, O).r(7, 6, 13, 2, '#c4965f').r(1, 14, 6, 9, O).r(1, 15, 5, 7, '#8a5a3f');
  for (const [x, y] of [[4, 23]] as const) p.krug(x, y, 4, O).krug(x, y, 3, '#d9d04a').r(x - 1, y - 2, 2, 1, '#f0ea7a');
}

/* ---------- Posao: brojanje opeka ---------- */

export function nacrtajGradiliste(p: Platno): void {
  p.r(0, 0, 320, 165, '#dfe7ec');
  for (let x = 0; x < 320; x++) {
    const y = Math.round(44 + greben(x, 0.8, [31, 9], [12, 4]));
    p.r(x, y, 1, 120, '#b4c6d0').r(x, y + 26, 1, 100, '#c9d6de');
  }
  p.r(0, 60, 320, 105, O);
  opeke(p, 0, 61, 320, 60, 1220, 9, 19);
  p.r(0, 61, 320, 2, OPEKA.svijetla);
  for (let x = 8, i = 0; x < 320; x += 46, i++) {
    p.r(x, 42, 30, 19, O);
    opeke(p, x + 1, 43, 28, 18, 1230 + i, 9, 14);
    p.r(x + 1, 43, 28, 2, OPEKA.svijetla);
  }
  // Skela na kojoj stoji hrpa
  p.r(84, 113, 152, 6, O).r(85, 114, 150, 3, DRVO.svijetlo).r(96, 119, 5, 46, O).r(97, 119, 3, 46, DRVO.osnovno).r(219, 119, 5, 46, O).r(220, 119, 3, 46, DRVO.osnovno);
  p.r(0, 121, 84, 44, '#a99a80').r(236, 121, 84, 44, '#a99a80').r(0, 121, 84, 1, O).r(236, 121, 84, 1, O).r(84, 119, 12, 46, '#8d7c66').r(224, 119, 12, 46, '#8d7c66').r(101, 119, 118, 46, '#7a6a58');
}

export function nacrtajOpeku(p: Platno, kadar: number): void {
  p.okvir(0, 0, 22, 12, ['#c98a68', '#dfa684', '#b8745a'][kadar]!, O).r(1, 1, 20, 2, '#f0c4a8').r(15, 8, 4, 1, '#00000030').r(4, 6, 3, 1, '#00000022');
}

/** Drvena pločica s odgovorom. */
export function nacrtajPlocicu(p: Platno): void {
  p.r(0, 0, 50, 26, O).r(1, 1, 48, 24, DRVO.svijetlo).r(1, 1, 48, 2, '#d9a878').r(1, 23, 48, 2, DRVO.osnovno).r(4, 4, 2, 2, O).r(44, 4, 2, 2, O).r(12, 12, 26, 1, '#a5743f');
}

/* ---------- Sanjkalište ---------- */

export const SANJKE = { sirina: 172, visina: 64 };

/** Dvoje sanjki na metalnom žlijebu: svaka ima ručicu, a sprijeda se ručice nitko ne drži. */
export function nacrtajSanjke(p: Platno): void {
  for (const [x, boja, svijetla, tamna] of [[4, '#3f7ac4', '#7fb0ee', '#2a5490'], [98, CRVENA.osnovna, CRVENA.svijetla, CRVENA.tamna]] as const) {
    p.trapez(x, 60, x + 5, 54, 42, 12, O).trapez(x + 1, 58, x + 6, 52, 43, 10, boja).r(x + 2, 43, 56, 2, svijetla).r(x + 8, 50, 48, 2, tamna);
    p.r(x - 1, 30, 7, 14, O).r(x, 31, 5, 13, tamna).r(x, 31, 5, 2, svijetla);
    p.r(x + 8, 54, 10, 5, O).r(x + 42, 54, 10, 5, O).r(x + 10, 55, 6, 3, '#c9d3dc').r(x + 44, 55, 6, 3, '#c9d3dc');
    // Ručica: naprijed je brzo, natrag je kočnica
    p.linija(x + 40, 44, x + 46, 26, O).linija(x + 41, 44, x + 47, 26, '#8f97a8').linija(x + 42, 44, x + 48, 26, O).krug(x + 47, 25, 3, O).krug(x + 47, 25, 2, '#ffd66a');
  }
  p.r(66, 49, 32, 3, O).r(67, 50, 30, 1, '#8f97a8');
}

/** Borova padina kroz koju ide žlijeb; Zid ostaje gore. */
export function nacrtajPadinu(p: Platno, krug: number): void {
  const val = (x: number, k: number, f = 0) => Math.sin((x / krug) * Math.PI * 2 * k + f);
  const y = (x: number) => 112 - Math.round(val(x, 2) * 9 + val(x, 5, 1) * 3);
  for (let x = 0; x < krug; x++) p.r(x, y(x), 1, 180 - y(x), '#6f8f66').r(x, y(x), 1, 2, '#8fae7c');
  const rnd = sijac(1225);
  for (let i = 0; i < 44; i++) {
    const x = 8 + rnd() * (krug - 20);
    const dno = y(Math.round(x)) + 6 + rnd() * 34;
    const v = 22 + rnd() * 16;
    p.r(x, dno - 5, 3, 7, O);
    for (let k = 0; k < 3; k++) {
      const w = 7 + k * 5;
      p.trapez(x, 3, x + 1 - w / 2, w, dno - v + k * (v / 4), v / 3 + 2, O).trapez(x + 1, 1, x + 2 - w / 2, w - 2, dno - v + k * (v / 4) + 1, v / 3, i % 5 ? '#4a7056' : '#5f8a60');
    }
  }
}

/** Metalni žlijeb na stupićima. */
export function nacrtajZlijeb(p: Platno, krug: number): void {
  const rnd = sijac(1227);
  p.r(0, 150, krug, 30, '#7f9f6a').r(0, 150, krug, 1, '#a4c088');
  for (let i = 0; i < 120; i++) p.r(rnd() * krug, 153 + rnd() * 25, 1, 2, rnd() < 0.5 ? '#5f8055' : '#a4c088');
  for (let x = 14; x < krug; x += 48) p.r(x, 164, 6, 14, O).r(x + 1, 164, 4, 13, '#8f97a8');
  p.r(0, 152, krug, 4, O).r(0, 153, krug, 2, '#e4ebf2').r(0, 156, krug, 7, '#a9b4c4').r(0, 158, krug, 1, '#c9d3dc').r(0, 163, krug, 3, O).r(0, 164, krug, 1, '#6c7488');
  for (let x = 38; x < krug; x += 96) p.r(x, 152, 2, 12, '#6c7488');
}

/** Koze uz stazu: jedna žvače, druga ocjenjuje. */
export function nacrtajKoze(p: Platno): void {
  p.trapez(20, 80, 4, 116, 38, 22, O).trapez(21, 78, 5, 114, 39, 20, '#8f949c').r(30, 41, 24, 2, '#b4b9c2');
  for (const [x, y, zrcali] of [[26, 12, false], [70, 16, true]] as const) {
    const koza = (q: Platno) => {
      for (const n of [4, 9, 19, 24]) q.r(n, 18, 3, 9, O).r(n + 1, 18, 1, 8, '#e4dfd4');
      q.r(2, 8, 27, 12, O).r(3, 9, 25, 10, '#f4efe4').r(3, 16, 25, 3, '#cfc8bc').r(0, 7, 4, 4, O).r(1, 8, 2, 2, '#f4efe4');
      q.r(25, 2, 11, 10, O).r(26, 3, 9, 8, '#f4efe4').r(35, 6, 3, 4, O).r(35, 7, 2, 2, '#e4b8a8').r(31, 5, 1, 2, O).r(32, 12, 2, 4, '#cfc8bc').linija(27, 2, 23, -2, O).linija(28, 2, 25, -3, '#8a7a5a').r(24, 5, 3, 2, '#cfc8bc');
    };
    if (zrcali) p.zrcaljeno(x, y, 38, koza);
    else p.pomaknuto(x, y, koza);
  }
}

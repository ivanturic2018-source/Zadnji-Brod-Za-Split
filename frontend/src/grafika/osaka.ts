import { DRVO, krov, visiLampion } from './japan';
import { nacrtajOsobu } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { PROLAZNICI } from './tokio';
import { napisiZnakove } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Osaka je topla: boje hrane na tamnim zidovima, a sve se udvostruči u kanalu. */
const ZID = ['#5a4a6a', '#6a4a55', '#46566f', '#4f5f5a'];
const ZNAK = { crvena: '#e8402f', narancasta: '#ff8a3c', zuta: '#ffd23f', zelena: '#7fd08a', plava: '#5fc4e8', roza: '#ff7f9e' };
const ZNAKOVI = Object.values(ZNAK);
const VODA = { osnovna: '#3a5f86', svijetla: '#5a86aa', tamna: '#2c4a6e' };
const TIJESTO = { sirovo: '#f7ecc8', pola: '#f3d48a', zlatno: '#e8a03a', sjaj: '#ffd98c', ugljen: '#4a3430' };
const HOBOTNICA = { osnovna: '#e0453a', svijetla: '#ff7a62', tamna: '#a92c33' };

/* ---------- Kulise ---------- */

/** Dvorac na brdu, veliki kotač i neboderi u izmaglici. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(901);
  for (let x = -4; x < sirina; ) {
    const w = 16 + Math.floor(rnd() * 16);
    const y = 86 - Math.floor(rnd() * 34);
    p.r(x, y, w, 180 - y, rnd() < 0.5 ? '#a4b4d4' : '#94a6ca');
    for (let py = y + 5; py < 116; py += 6) for (let px = x + 3; px < x + w - 3; px += 4) if (rnd() < 0.5) p.r(px, py, 2, 3, rnd() < 0.35 ? '#fff0bc' : '#8094bc');
    x += w;
  }
  // Dvorac: bijeli katovi i zelenkasti krovovi
  const cx = 130;
  p.trapez(cx - 34, 68, cx - 48, 96, 92, 30, '#8f97a8');
  for (const [y, w] of [[76, 60], [60, 46], [46, 32]] as const) {
    p.r(cx - w / 2 + 4, y, w - 8, 16, '#eef0ea');
    for (let x = cx - w / 2 + 8; x < cx + w / 2 - 8; x += 7) p.r(x, y + 5, 3, 5, '#7f8ca4');
    for (let k = 0; k < 6; k++) p.r(cx - w / 2 + (5 - k) * 1.5 - 2, y - 5 + k, w - (5 - k) * 3 + 4, 1, k < 1 ? '#a9d0ba' : '#6fa48f');
  }
  p.r(cx - 10, 37, 2, 5, '#e8b43c').r(cx + 8, 37, 2, 5, '#e8b43c');
  // Kotač
  const [kx, ky] = [348, 62];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    p.r(kx + Math.cos(a) * 32, ky + Math.sin(a) * 32, 2, 2, '#e07f74');
    if (i % 4 === 0) p.linija(kx, ky, kx + Math.cos(a) * 31, ky + Math.sin(a) * 31, '#d4a4ac').r(kx + Math.cos(a) * 32 - 2, ky + Math.sin(a) * 32, 5, 4, i % 8 ? '#e8c45a' : '#e07f74');
  }
  p.linija(kx, ky, kx - 18, 112, '#c46a68').linija(kx, ky, kx + 18, 112, '#c46a68');
}

/** Znakovi hrane na pročeljima, u malom. */
function jelo(p: Platno, vrsta: number, x: number, y: number): void {
  if (vrsta === 0) p.krug(x + 9, y + 7, 7, O).krug(x + 9, y + 7, 6, HOBOTNICA.osnovna).r(x + 2, y + 11, 3, 6, HOBOTNICA.osnovna).r(x + 7, y + 12, 3, 6, HOBOTNICA.osnovna).r(x + 13, y + 11, 3, 6, HOBOTNICA.osnovna).r(x + 6, y + 5, 2, 2, BIJELA).r(x + 11, y + 5, 2, 2, BIJELA);
  if (vrsta === 1) p.r(x, y + 7, 20, 10, O).trapez(x + 1, 18, x + 5, 10, y + 8, 8, ZNAK.crvena).r(x + 2, y + 4, 16, 4, '#ffe9a8').r(x + 4, y + 2, 2, 3, ZNAK.zelena).r(x + 11, y + 2, 4, 3, ZNAK.narancasta);
  if (vrsta === 2) for (const dx of [0, 7, 14]) p.krug(x + dx + 3, y + 10, 4, O).krug(x + dx + 3, y + 10, 3, TIJESTO.zlatno).r(x + dx + 1, y + 7, 3, 1, DRVO.tamno);
  if (vrsta === 3) p.trapez(x + 7, 5, x, 19, y + 2, 15, O).trapez(x + 8, 3, x + 2, 15, y + 3, 13, BIJELA).r(x + 6, y + 10, 7, 7, '#23503f');
}

/** Druga strana kanala: zgrade do vode, a voda ih ponovi razlomljeno. Uz `svjetla` crta samo ono što noću gori. */
export function nacrtajSredinu(p: Platno, sirina: number, svjetla = false): void {
  const rnd = sijac(902);
  const zgrada = (x: number, y: number, w: number, i: number, boja: string) => {
    p.okvir(x, y, w, 113 - y, ZID[i % 4]!, O).r(x + 1, y + 1, w - 2, 2, '#ffffff28').okvir(x + 5, y + 5, w - 10, 24, '#241d3a', O);
    for (let k = 0; k < 24; k += 3) p.r(x + 4, 118 + k, w - 8, 1, `${ZID[i % 4]!}70`);
    for (let k = 0; k < 26; k += 2) p.r(x + w / 2 - 9 + Math.sin(k * 1.3 + i) * 3, 117 + k, 18 - (k % 4) * 2, 1, `${boja}60`);
  };
  if (!svjetla) p.r(0, 112, sirina, 68, VODA.osnovna);
  for (let x = -6, i = 0; x < sirina; i++) {
    const w = 44 + Math.floor(rnd() * 22);
    const y = 36 + Math.floor(rnd() * 26);
    const boja = ZNAKOVI[(i * 5 + 2) % 6]!;
    if (!svjetla) zgrada(x, y, w, i, boja);
    for (let py = y + 32; py < 104; py += 9) for (let px = x + 5; px < x + w - 8; px += 9) {
      const gori = rnd() < 0.55;
      if (gori || !svjetla) p.r(px, py, 6, 5, gori ? '#ffe08a' : '#3a3658');
    }
    if (svjetla) {
      p.r(x + 6, y + 6, w - 12, 22, `${boja}38`).r(x + 3, y + 3, w - 6, 28, `${boja}18`);
      for (let k = 0; k < 24; k += 2) p.r(x + w / 2 - 11 + Math.sin(k * 1.3 + i) * 3, 117 + k, 22 - (k % 4) * 3, 1, `${boja}b0`);
    }
    p.r(x + 6, y + 6, w - 12, 1, boja).r(x + 6, y + 27, w - 12, 1, boja);
    jelo(p, i % 4, x + w / 2 - 10, y + 8);
    x += w - 1;
  }
  const sum = Array.from({ length: Math.floor(sirina / 5) }, () => [rnd(), rnd(), rnd(), rnd()] as const);
  if (svjetla) return;
  p.r(0, 112, sirina, 4, '#8f8a9c').r(0, 112, sirina, 1, '#b4aec0').r(0, 116, sirina, 1, O);
  for (const [x, y, w, boja] of sum) p.r(x * sirina, 119 + y * 26, 4 + w * 7, 1, boja < 0.5 ? VODA.svijetla : VODA.tamna);
}

/** Šetnica od dasaka uz kanal. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(903);
  p.r(0, 139, sirina, 5, O).r(0, 140, sirina, 3, '#a9a3b4').r(0, 140, sirina, 1, '#cfc9d8');
  p.r(0, 144, sirina, 36, '#b07a55');
  for (let x = 0; x < sirina; x += 12) {
    p.r(x, 144, 1, 36, '#7f5240');
    if (rnd() < 0.5) p.r(x + 1, 144, 11, 36, rnd() < 0.5 ? '#bc875f' : '#a36e4c');
    p.r(x + 2, 146 + rnd() * 30, 1, 2, '#7f5240');
  }
  p.r(0, 144, sirina, 1, '#d9a878').r(0, 166, sirina, 1, '#8f5f48');
}

/* ---------- Zgrade i štandovi ---------- */

function izlog(p: Platno, x: number, y: number, w: number, h: number): void {
  p.r(x, y, w, h, O).r(x + 1, y + 1, w - 2, h - 1, '#ffe2a0');
}

export function nacrtajMost(p: Platno): void {
  for (let x = 0; x < 72; x++) {
    const y = 30 - Math.round(Math.sqrt(Math.max(0, 1 - ((x + 14) / 88) ** 2)) * 26);
    p.r(x, y + 14, 1, 50 - y, O).r(x, y + 15, 1, 8, DRVO.crveno).r(x, y + 15, 1, 1, DRVO.crvenoSvijetlo);
    p.r(x, y + 2, 1, 3, O).r(x, y + 3, 1, 1, DRVO.crvenoSvijetlo);
    if (x % 12 === 6) p.r(x, y, 4, 16, O).r(x + 1, y + 1, 2, 14, DRVO.crveno).r(x, y - 2, 4, 3, '#e8b43c');
    if (y + 23 < 58) p.r(x, y + 23, 1, 36 - y, VODA.tamna);
  }
}

export function nacrtajBicikl(p: Platno): void {
  for (const x of [9, 37]) p.krug(x, 28, 8, O).krug(x, 28, 6, '#c9d3dc').krug(x, 28, 5, '#8f97a8').r(x, 28, 1, 1, O);
  p.linija(9, 28, 20, 14, O).linija(20, 14, 33, 14, ZNAK.narancasta).linija(9, 27, 22, 27, ZNAK.narancasta).linija(22, 27, 33, 14, ZNAK.narancasta).linija(37, 28, 32, 9, O).r(29, 8, 8, 2, O).r(16, 11, 9, 3, O);
  // Kutija i toranj zdjela koji prkosi fizici
  p.r(0, 6, 16, 12, O).r(1, 7, 14, 10, ZNAK.narancasta).r(1, 7, 14, 2, '#ffb47a').r(4, 11, 8, 3, BIJELA);
  for (let i = 0; i < 3; i++) p.r(3 + (i % 2), 3 - i * 4 + 1, 10, 4, O).r(4 + (i % 2), 4 - i * 4 + 1, 8, 2, i % 2 ? BIJELA : ZNAK.crvena);
}

/** Divovska hobotnica koja maše kuglicama na štapiću. */
export function nacrtajKucuHobotnice(p: Platno, kadar: number): void {
  p.okvir(4, 48, 124, 86, ZID[0]!, O).r(5, 49, 122, 2, '#ffffff30');
  // Krakovi preko pročelja
  for (const [x, y, dx] of [[34, 40, -14], [50, 46, -6], [80, 46, 8], [96, 40, 14]] as const) {
    for (let i = 0; i <= 10; i++) p.krug(x + (dx * i) / 10 + Math.sin(i * 0.7) * 4, y + i * 3, 6 - i * 0.35, O);
    for (let i = 0; i <= 10; i++) p.krug(x + (dx * i) / 10 + Math.sin(i * 0.7) * 4, y + i * 3, 5 - i * 0.35, HOBOTNICA.osnovna);
    for (let i = 1; i < 9; i += 2) p.r(x + (dx * i) / 10 + Math.sin(i * 0.7) * 4, y + i * 3, 2, 2, '#ffc4a8');
  }
  p.krug(66, 27, 27, O).krug(66, 27, 26, HOBOTNICA.osnovna).krug(58, 18, 10, HOBOTNICA.svijetla).r(44, 40, 44, 8, HOBOTNICA.osnovna).krug(56, 16, 4, '#ffb09a');
  for (const x of [56, 78]) p.krug(x, 30, 6, O).krug(x, 30, 5, BIJELA).r(x - 1 + kadar, 29, 3, 4, O);
  p.krug(67, 41, 4, O).krug(67, 41, 2, HOBOTNICA.tamna).r(38, 2, 58, 6, O).r(39, 3, 56, 4, BIJELA).r(94, 4, 9, 3, O).r(94, 5, 7, 1, BIJELA);
  // Ruka sa štapićem
  const dy = kadar ? -7 : 0;
  for (let i = 0; i <= 8; i++) p.krug(92 + i * 3, 34 - i * 1.4 + (dy * i) / 8, 5, O);
  for (let i = 0; i <= 8; i++) p.krug(92 + i * 3, 34 - i * 1.4 + (dy * i) / 8, 4, HOBOTNICA.osnovna);
  p.r(118, 0 + dy + 8, 2, 28, O);
  for (const y of [6, 14, 22]) p.krug(119, y + dy + 4, 5, O).krug(119, y + dy + 4, 4, TIJESTO.zlatno).r(116, y + dy + 1, 4, 1, DRVO.tamno);
  p.okvir(44, 78, 44, 18, ZNAK.zuta, O);
  napisiZnakove(p, 'hobotnica', 55, 82, DRVO.crvenoTamno, true);
  izlog(p, 14, 100, 104, 34);
  p.r(15, 118, 102, 5, O).r(16, 119, 100, 3, DRVO.svijetlo).r(15, 123, 102, 11, DRVO.osnovno);
  for (let x = 16; x < 116; x += 13) p.r(x, 100, 12, 8, O).r(x + 1, 100, 10, 7, x % 2 ? ZNAK.crvena : BIJELA);
  for (const x of [26, 56, 86]) p.r(x, 115, 20, 4, O).r(x + 1, 115, 18, 3, BIJELA).krug(x + 5, 113, 2, TIJESTO.zlatno).krug(x + 10, 113, 2, TIJESTO.zlatno).krug(x + 15, 113, 2, TIJESTO.zlatno);
}

/** Škamp dulji od cijele kuće. */
export function nacrtajKucuSkampa(p: Platno): void {
  p.okvir(4, 22, 112, 104, ZID[1]!, O).r(5, 23, 110, 2, '#ffffff30');
  // Tijelo u luku, kolut po kolut
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const [x, y] = [18 + t * 80, 50 - Math.sin(t * Math.PI) * 30];
    p.krug(x, y, 13 - t * 6, O);
  }
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const [x, y] = [18 + t * 80, 50 - Math.sin(t * Math.PI) * 30];
    p.krug(x, y, 12 - t * 6, i % 5 === 0 ? '#ffd0b0' : ZNAK.narancasta).krug(x - 1, y - 4 + t * 2, 4 - t * 2, '#ffb47a');
  }
  p.trapez(94, 10, 90, 26, 50, 14, O).trapez(95, 8, 92, 9, 51, 12, ZNAK.crvena).trapez(100, 6, 105, 9, 51, 12, ZNAK.crvena);
  p.krug(12, 46, 4, O).krug(12, 46, 3, BIJELA).r(11, 45, 2, 3, O).linija(8, 38, 0, 6, O).linija(9, 38, 2, 6, ZNAK.narancasta).linija(16, 36, 30, 4, O).linija(17, 36, 31, 4, ZNAK.narancasta);
  for (const x of [30, 40, 50, 60, 70]) p.r(x, 44, 2, 9, O).r(x, 52, 4, 2, O);
  p.okvir(38, 66, 44, 18, '#241d3a', O).r(39, 67, 42, 1, ZNAK.plava).r(39, 82, 42, 1, ZNAK.plava);
  napisiZnakove(p, 'skamp', 49, 71, ZNAK.plava, true);
  izlog(p, 14, 90, 92, 36);
  p.r(58, 91, 3, 35, O).r(14, 90, 92, 1, O);
  for (const x of [15, 61]) p.r(x, 91, 43, 9, '#3a5f9a').krug(x + 21, 95, 3, BIJELA);
  for (const x of [20, 34, 68, 82]) p.r(x, 108, 9, 18, O).r(x + 1, 109, 7, 17, ZNAKOVI[(x >> 2) % 6]!);
}

/** Terasa na kojoj svi čekaju narudžbu. */
export function nacrtajTerasu(p: Platno): void {
  for (const [x, boja] of [[6, ZNAK.crvena], [56, ZNAK.plava]] as const) {
    p.r(x + 20, 8, 3, 44, O).trapez(x + 14, 14, x, 43, 4, 12, O).trapez(x + 15, 12, x + 2, 39, 5, 10, boja).trapez(x + 19, 5, x + 15, 13, 5, 10, BIJELA);
    p.r(x + 4, 36, 34, 4, O).r(x + 5, 37, 32, 2, DRVO.svijetlo).r(x + 9, 33, 9, 4, O).r(x + 10, 33, 7, 3, BIJELA).r(x + 25, 33, 9, 4, O).r(x + 26, 33, 7, 3, ZNAK.zuta);
    for (const sx of [x - 2, x + 36]) p.r(sx, 42, 8, 3, O).r(sx + 1, 45, 2, 9, O).r(sx + 5, 45, 2, 9, O);
    p.r(x + 16, 52, 11, 3, O);
  }
  for (let x = 0; x < 104; x++) p.r(x, 1 + Math.round(Math.sin((x / 103) * Math.PI) * 4), 1, 1, O);
}

export function nacrtajSvjetlaTerase(p: Platno): void {
  for (let x = 8; x < 100; x += 14) p.krug(x, 4 + Math.round(Math.sin((x / 103) * Math.PI) * 4), 3, '#ffd98c60').r(x, 4 + Math.round(Math.sin((x / 103) * Math.PI) * 4), 2, 2, '#fff2c0');
}

/** Zdjela veličine balkona; štapići u njoj ne prestaju miješati. */
export function nacrtajKucuZdjele(p: Platno, kadar: number): void {
  p.okvir(4, 58, 118, 76, ZID[2]!, O).r(5, 59, 116, 2, '#ffffff30');
  const dy = [0, -4, -8][kadar]!;
  // Štapići podižu rezance
  p.linija(96, 0, 58, 22 + dy, O).linija(97, 0, 59, 22 + dy, DRVO.svijetlo).linija(98, 1, 60, 23 + dy, O).linija(108, 4, 62, 26 + dy, O).linija(109, 4, 63, 26 + dy, DRVO.svijetlo).linija(110, 5, 64, 27 + dy, O);
  for (let i = 0; i < 8; i++) p.r(46 + i * 3, 22 + dy, 2, 20 - dy, i % 2 ? '#ffe9a8' : '#f2c45a');
  p.r(45, 20 + dy, 26, 5, O).r(46, 21 + dy, 24, 3, '#ffe9a8');
  p.trapez(12, 102, 32, 62, 38, 36, O).trapez(14, 98, 34, 58, 40, 32, ZNAK.crvena).r(10, 35, 106, 7, O).r(11, 36, 104, 5, '#ffcf6a').r(12, 36, 102, 1, '#fff0bc');
  p.krug(30, 36, 5, O).krug(30, 36, 4, BIJELA).krug(30, 36, 2, ZNAK.zuta).r(84, 32, 16, 6, O).r(85, 33, 14, 4, ZNAK.roza).r(86, 34, 12, 1, BIJELA);
  for (let x = 20; x < 108; x += 12) p.okvir(x, 47, 8, 8, ZNAK.crvena, BIJELA).r(x + 3, 50, 2, 2, BIJELA);
  p.r(48, 72, 30, 5, O).r(49, 73, 28, 3, ZNAK.crvena);
  p.okvir(30, 82, 66, 16, ZNAK.zuta, O);
  napisiZnakove(p, 'ramen', 41, 86, DRVO.crvenoTamno, true);
  izlog(p, 14, 102, 98, 32);
  for (let x = 15; x < 110; x += 16) p.r(x, 102, 15, 12, O).r(x + 1, 102, 13, 11, ZNAK.crvena).krug(x + 7, 107, 2, BIJELA);
  for (const x of [22, 48, 74]) p.r(x, 122, 16, 12, O).r(x + 1, 123, 14, 11, DRVO.osnovno);
}

/** Štand kuhara Rena: na ploči s jelovnikom već je nacrtan kulen. */
export function nacrtajStand(p: Platno): void {
  krov(p, 6, 4, 118, 20, { osnovni: DRVO.crveno, svijetli: DRVO.crvenoSvijetlo, tamni: DRVO.crvenoTamno });
  p.r(12, 24, 106, 68, O).r(13, 25, 104, 67, DRVO.osnovno).r(13, 25, 104, 36, '#ffe2a0');
  for (let x = 14; x < 116; x += 17) p.r(x, 24, 16, 13, O).r(x + 1, 24, 14, 12, BIJELA).krug(x + 7, 29, 3, HOBOTNICA.osnovna).r(x + 4, 32, 2, 3, HOBOTNICA.osnovna).r(x + 9, 32, 2, 3, HOBOTNICA.osnovna);
  // Ploča s kuglicama i para
  p.r(18, 54, 60, 8, O).r(19, 55, 58, 6, '#4a4458');
  for (let x = 24; x < 76; x += 9) p.krug(x, 55, 3, O).krug(x, 55, 2, x % 2 ? TIJESTO.zlatno : TIJESTO.pola);
  for (const x of [28, 46, 64]) p.r(x, 45, 1, 5, '#ffffffc0').r(x + 3, 42, 1, 6, '#ffffffc0');
  p.r(8, 61, 114, 6, O).r(9, 62, 112, 4, DRVO.svijetlo).r(12, 67, 106, 25, DRVO.osnovno);
  for (let x = 20; x < 116; x += 10) p.r(x, 68, 1, 24, DRVO.tamno);
  // Jelovnik: hobotnica, kulen, perad
  p.r(84, 38, 30, 46, O).r(85, 39, 28, 44, '#23503f').krug(92, 47, 4, HOBOTNICA.svijetla).r(100, 46, 9, 1, BIJELA).r(88, 56, 11, 6, '#a82a2f').r(91, 56, 1, 6, '#f3dba8').r(95, 56, 1, 6, '#f3dba8').r(102, 58, 8, 1, BIJELA).krug(91, 72, 3, BIJELA).r(93, 68, 3, 4, BIJELA).r(96, 69, 2, 1, ZNAK.zuta).r(93, 67, 2, 1, ZNAK.crvena).r(102, 72, 8, 1, BIJELA);
  visiLampion(p, 8, 32, ZNAK.crvena, 20);
}

export function nacrtajSvjetlaStanda(p: Platno): void {
  p.r(13, 37, 104, 17, '#ffd98c70').krug(8, 42, 13, '#ff6a4a40').krug(8, 42, 5, '#ffd98cc0');
}

/** Ulaz na trajekt: natpis znači "ukrcaj", a iza njega čeka brod. */
export function nacrtajUlaz(p: Platno): void {
  // Pramac i dimnjak iza vrata
  p.trapez(44, 84, 58, 66, 52, 58, O).trapez(46, 82, 60, 64, 53, 57, BIJELA).trapez(53, 73, 58, 66, 84, 14, '#2f7f86').r(64, 34, 60, 20, O).r(65, 35, 59, 18, BIJELA).r(84, 10, 24, 25, O).r(85, 11, 22, 24, '#2f7f86').r(85, 16, 22, 5, ZNAK.zuta);
  for (let x = 70; x < 122; x += 10) p.r(x, 40, 6, 6, '#8fd4e8');
  for (const x of [74, 90, 106]) p.krug(x, 72, 3, O).krug(x, 72, 2, '#8fd4e8');
  p.r(4, 34, 5, 78, O).r(5, 34, 3, 77, ZNAK.zuta).r(56, 34, 5, 78, O).r(57, 34, 3, 77, ZNAK.zuta);
  p.okvir(0, 24, 66, 20, '#27407a', O).r(1, 25, 64, 1, '#6f8fd0');
  napisiZnakove(p, 'ukrcaj', 9, 29, BIJELA, true);
  p.r(46, 30, 12, 6, O).trapez(47, 10, 49, 6, 31, 4, BIJELA).r(51, 26, 2, 5, BIJELA);
  // Mostić s konopom i kućica za karte
  p.trapez(20, 26, 10, 42, 74, 38, O).trapez(22, 22, 12, 38, 75, 36, DRVO.svijetlo);
  for (let y = 80; y < 110; y += 7) p.r(14, y, 34, 1, DRVO.tamno);
  p.r(62, 74, 40, 38, O).r(63, 75, 38, 37, ZNAK.narancasta).r(63, 75, 38, 3, '#ffb47a').okvir(68, 82, 22, 14, '#ffe2a0', O).r(66, 97, 26, 3, O).r(92, 84, 7, 28, O).r(93, 85, 5, 27, DRVO.osnovno);
}

export function nacrtajSvjetlaUlaza(p: Platno): void {
  p.r(0, 24, 66, 20, '#8fb4ff28').r(69, 83, 20, 12, '#ffd98c90').r(65, 40, 58, 6, '#ffe08a50');
}

/** Lampion u obliku hobotnice, po imenu Šime. */
export function nacrtajLampionHobotnicu(p: Platno): void {
  p.r(15, 0, 3, 5, O).krug(16, 13, 10, O).krug(16, 13, 9, HOBOTNICA.osnovna).krug(13, 10, 4, HOBOTNICA.svijetla).r(8, 18, 17, 5, HOBOTNICA.osnovna);
  for (const y of [8, 13, 18]) p.r(8, y, 17, 1, '#a92c3370');
  for (const x of [12, 19]) p.krug(x, 14, 2, O).r(x - 1, 13, 2, 3, BIJELA).r(x, 14, 1, 1, O);
  for (let i = 0; i < 5; i++) p.r(6 + i * 4, 22, 5, 7 + (i % 2) * 2, O).r(7 + i * 4, 22, 3, 6 + (i % 2) * 2, i % 2 ? HOBOTNICA.svijetla : HOBOTNICA.osnovna);
  p.r(14, 19, 5, 1, O).r(12, 3, 9, 2, O);
}

/* ---------- Mini igra: kuglice ---------- */

/** Sredine rupa na ploči. */
export const PLOCA = { x: 72, y: 92, dx: 44, dy: 32 };

export function nacrtajPlocu(p: Platno, stupaca: number, redaka: number): void {
  // Red ispred štanda, pult i zastavice
  p.r(0, 0, 320, 180, '#3a3458');
  const rnd = sijac(907);
  for (let i = 0; i < 26; i++) p.krug(rnd() * 320, 18 + rnd() * 30, 3 + rnd() * 5, `${ZNAKOVI[i % 6]!}40`);
  for (let i = 0; i < 15; i++) p.pomaknuto(6 + i * 21 + (i % 2) * 3, 32 + ((i * 7) % 5), (q) => nacrtajOsobu(q, PROLAZNICI[(i * 3 + 1) % 8]!, 0));
  p.r(0, 58, 320, 122, O).r(0, 59, 320, 121, DRVO.osnovno).r(0, 59, 320, 4, DRVO.svijetlo);
  for (let y = 72; y < 180; y += 18) p.r(0, y, 320, 1, DRVO.tamno);
  // Ploča od lijevanog željeza
  const [w, h] = [stupaca * PLOCA.dx + 14, redaka * PLOCA.dy + 14];
  const [x, y] = [PLOCA.x - PLOCA.dx / 2 - 7, PLOCA.y - PLOCA.dy / 2 - 7];
  p.r(x - 2, y - 1, w + 4, h + 4, O).r(x - 1, y, w + 2, h + 1, '#6a6478').r(x + 1, y + 2, w - 2, h - 3, '#4a4458').r(x + 1, y + 2, w - 2, 1, '#8f88a0');
  p.r(x - 14, y + h / 2 - 5, 13, 10, O).r(x - 13, y + h / 2 - 4, 12, 8, DRVO.crveno);
  for (let r = 0; r < redaka; r++) for (let s = 0; s < stupaca; s++) p.krug(PLOCA.x + s * PLOCA.dx, PLOCA.y + r * PLOCA.dy, 14, '#2f2a3e').krug(PLOCA.x + s * PLOCA.dx, PLOCA.y + r * PLOCA.dy + 1, 13, '#3a3448');
  // Tanjur na koji ide gotovo, i zdjela s tijestom
  p.krug(295, 118, 21, O).krug(295, 118, 20, BIJELA).krug(295, 118, 16, '#e4dccb').krug(295, 118, 15, BIJELA);
  p.krug(20, 150, 16, O).krug(20, 150, 15, '#8fb4d0').krug(20, 150, 12, TIJESTO.sirovo).linija(20, 150, 36, 128, O).linija(21, 150, 37, 128, DRVO.svijetlo);
}

/** Kadrovi 0 do 3 su prva strana, 4 do 7 druga: tekuće, napola, zlatno i ugljen. */
export function nacrtajKuglicu(p: Platno, kadar: number): void {
  const pecenost = kadar % 4;
  const boja = [TIJESTO.sirovo, TIJESTO.pola, TIJESTO.zlatno, TIJESTO.ugljen][pecenost]!;
  const rub = [TIJESTO.pola, '#d9a850', '#b8702a', '#2b1f22'][pecenost]!;
  if (kadar < 4) {
    // Tijesto ispunjava rupu do ruba, a u sredini je nadjev.
    p.krug(14, 14, 13, O).krug(14, 14, 12, rub).krug(14, 14, 10, boja).r(8, 8, 6, 1, pecenost === 3 ? '#6a4f48' : '#ffffffa0');
    p.r(11, 12, 5, 4, pecenost === 3 ? '#5a3a38' : '#e58a7a').r(17, 16, 3, 2, pecenost === 3 ? '#3f4a3a' : '#7fae5a').r(9, 17, 2, 2, pecenost === 3 ? '#3f4a3a' : '#7fae5a').r(16, 9, 2, 2, pecenost === 3 ? '#5a3a38' : '#ff8a72');
  } else {
    // Okrenuta je prava kugla s umakom.
    p.krug(14, 13, 13, O).krug(14, 13, 12, rub).krug(13, 12, 10, boja).krug(10, 8, 3, pecenost === 3 ? '#6a4f48' : '#fff2cc');
    if (pecenost === 2) p.linija(6, 15, 12, 11, '#7a3a24').linija(12, 11, 17, 16, '#7a3a24').linija(17, 16, 22, 11, '#7a3a24').linija(6, 16, 12, 12, '#7a3a24').linija(12, 12, 17, 17, '#7a3a24').linija(17, 17, 22, 12, '#7a3a24');
  }
  if (pecenost === 3) p.r(9, 2, 2, 3, '#8a8494').r(16, 0, 2, 4, '#8a8494').r(13, 4, 2, 2, '#8a8494');
}

/** Oznaka odabrane rupe i štapić kojim se okreće. */
export function nacrtajStapic(p: Platno): void {
  for (const [x, y, w, h] of [[0, 0, 8, 2], [0, 0, 2, 8], [24, 0, 8, 2], [30, 0, 2, 8], [0, 28, 8, 2], [0, 22, 2, 8], [24, 28, 8, 2], [30, 22, 2, 8]] as const) p.r(x, y, w, h, OSNOVNE.zlatna);
}

/* ---------- Posao: narudžbe ---------- */

/** Jela istim redom kao kadrovi: kuglice, juha, škamp i rižin trokut. */
export function nacrtajNarudzbu(p: Platno, kadar: number): void {
  p.r(1, 15, 20, 4, O).r(2, 15, 18, 3, BIJELA);
  if (kadar === 0) for (const x of [5, 11, 17]) p.krug(x, 12, 4, O).krug(x, 12, 3, TIJESTO.zlatno).r(x - 2, 9, 4, 1, '#7a3a24');
  if (kadar === 1) p.r(2, 6, 18, 11, O).trapez(3, 16, 6, 10, 8, 8, ZNAK.crvena).r(3, 6, 16, 3, '#ffcf6a').r(7, 1, 1, 4, '#ffffff').r(12, 0, 1, 5, '#ffffff');
  if (kadar === 2) {
    for (let i = 0; i < 6; i++) p.krug(5 + i * 2.3, 11 - Math.sin((i / 5) * Math.PI) * 5, 4 - i * 0.3, O);
    for (let i = 0; i < 6; i++) p.krug(5 + i * 2.3, 11 - Math.sin((i / 5) * Math.PI) * 5, 3 - i * 0.3, i % 2 ? '#ffd0b0' : ZNAK.narancasta);
    p.r(16, 12, 5, 3, ZNAK.crvena);
  }
  if (kadar === 3) p.trapez(9, 4, 2, 18, 1, 15, O).trapez(10, 2, 4, 14, 2, 13, BIJELA).r(8, 10, 6, 6, '#23503f');
}

/** Dugi stol uz kanal, s mjestima za pet gostiju. */
export function nacrtajTerasuIzbliza(p: Platno): void {
  p.prijelaz(0, 0, 320, 58, ['#3a3468', '#6a4a7a', '#c4707a']);
  const rnd = sijac(909);
  for (let x = 0, i = 0; x < 320; i++) {
    const w = 34 + Math.floor(rnd() * 16);
    const y = 14 + Math.floor(rnd() * 18);
    p.okvir(x, y, w, 60 - y, ZID[i % 4]!, O);
    for (let py = y + 6; py < 54; py += 8) for (let px = x + 4; px < x + w - 7; px += 8) p.r(px, py, 5, 4, rnd() < 0.6 ? '#ffe08a' : '#3a3658');
    x += w;
  }
  p.r(0, 58, 320, 20, VODA.osnovna).r(0, 58, 320, 2, '#8f8a9c');
  for (let i = 0; i < 60; i++) p.r(rnd() * 320, 62 + rnd() * 14, 6 + rnd() * 10, 1, `${ZNAKOVI[i % 6]!}90`);
  p.r(0, 78, 320, 87, '#b07a55').r(0, 78, 320, 1, O);
  for (let x = 0; x < 320; x += 16) p.r(x, 79, 1, 86, '#7f5240');
  for (let x = 0; x < 320; x++) p.r(x, 4 + Math.round(Math.abs(Math.sin((x / 80) * Math.PI)) * 7), 1, 1, O);
  for (let x = 10; x < 320; x += 20) p.krug(x, 7 + Math.round(Math.abs(Math.sin((x / 80) * Math.PI)) * 7), 3, O).krug(x, 7 + Math.round(Math.abs(Math.sin((x / 80) * Math.PI)) * 7), 2, ZNAKOVI[(x / 10) % 6 | 0]!);
}

export function nacrtajDugiStol(p: Platno): void {
  p.r(0, 0, 320, 8, O).r(0, 1, 320, 5, DRVO.svijetlo).r(0, 1, 320, 1, '#e8bf92').r(0, 8, 320, 14, DRVO.osnovno).r(0, 21, 320, 1, O);
  for (let x = 12; x < 320; x += 28) p.r(x, 9, 1, 12, DRVO.tamno);
}

/* ---------- Trajekt ---------- */

export const TRAJEKT = { sirina: 312, visina: 126 };

/** Noćni trajekt: otvorena paluba u sredini, dimnjak i niz osvijetljenih prozora. */
export function nacrtajTrajekt(p: Platno): void {
  // Dimnjak i antena
  p.trapez(74, 26, 70, 32, 2, 32, O).trapez(76, 22, 72, 28, 3, 31, '#2f7f86').r(73, 12, 28, 6, ZNAK.zuta).r(236, 0, 2, 30, O).r(228, 8, 18, 2, O).r(226, 6, 5, 6, O).r(227, 7, 3, 4, BIJELA);
  // Nadgrađe s otvorom za palubu
  p.r(46, 32, 212, 40, O).r(47, 33, 210, 39, BIJELA).r(47, 33, 210, 2, '#ffffff').r(218, 20, 44, 14, O).r(219, 21, 42, 13, BIJELA).r(224, 24, 34, 6, O).r(225, 25, 32, 4, '#8fd4e8');
  p.r(130, 32, 86, 40, O).izbrisi(132, 34, 82, 36);
  for (const x of [54, 68, 82, 96, 110, 224, 238]) p.okvir(x, 42, 9, 9, '#ffe08a', O);
  p.r(47, 58, 83, 2, '#2f7f86').r(217, 58, 40, 2, '#2f7f86');
  // Čamac za spašavanje
  p.r(58, 62, 34, 2, O).trapez(58, 34, 62, 26, 64, 8, O).trapez(59, 32, 63, 24, 65, 6, ZNAK.narancasta);
  // Ograda palube ispred putnika
  p.r(130, 56, 86, 2, O).r(130, 57, 86, 1, '#ffffff');
  for (let x = 134; x < 214; x += 9) p.r(x, 57, 2, 14, O).r(x, 57, 1, 13, '#ffffff');
  p.r(130, 63, 86, 1, O);
  // Trup s pramcem desno
  p.trapez(4, 306, 18, 276, 70, 46, O).trapez(6, 302, 20, 272, 71, 44, '#27405a').r(6, 71, 300, 5, BIJELA).trapez(11, 293, 13, 288, 84, 5, '#e0453a');
  for (let x = 30; x < 286; x += 20) p.krug(x, 97, 3, O).krug(x, 97, 2, x % 3 ? '#ffe08a' : '#8fd4e8');
  p.r(16, 78, 34, 22, O).r(17, 79, 32, 20, '#3a5a7a').r(17, 99, 32, 1, O);
  p.tekst('3', 30, 80, BIJELA);
  // Pjena uz trup
  for (let x = 0; x < 312; x++) {
    const val = Math.round(Math.sin(x * 0.21) * 1.6 + Math.sin(x * 0.07) * 2);
    p.r(x, 112 + val, 1, 14 - val, VODA.osnovna).r(x, 111 + val, 1, 2, '#e4f2fb');
    if ((x * 7) % 11 < 3) p.r(x, 117 + (x % 5), 3, 1, VODA.svijetla);
  }
  for (let i = 0; i < 14; i++) p.r(284 + i * 2, 108 - ((i * 5) % 9), 4, 2, '#ffffff');
}

/** Prozori, žaruljice nad palubom i njihov trag u vodi. */
export function nacrtajSvjetlaTrajekta(p: Platno): void {
  for (const x of [54, 68, 82, 96, 110, 224, 238]) p.r(x + 1, 43, 7, 7, '#ffe08a').r(x - 1, 41, 11, 11, '#ffe08a28');
  p.r(225, 25, 32, 4, '#fff2c0');
  for (let x = 134; x < 214; x += 10) p.krug(x, 36, 3, '#ffd98c48').r(x, 35, 2, 2, '#fff6d8');
  for (let x = 30; x < 286; x += 20) p.krug(x, 97, 2, '#ffe08a').r(x - 2, 113 + ((x * 3) % 5), 5, 1, '#ffd98c90').r(x - 1, 118, 3, 1, '#ffd98c60');
  p.r(235, 0, 4, 3, '#ff5a4a').krug(236, 1, 4, '#ff5a4a40');
}

export const KABINA = { sirina: 332, visina: 184 };

/** Kabina 12: kroz okrugli prozor prolazi more. */
export function nacrtajKabinu(p: Platno): void {
  p.r(0, 0, 332, 184, '#c9b48c');
  for (let x = 0; x < 332; x += 22) p.r(x, 0, 1, 150, '#b39c74').r(x + 1, 0, 1, 150, '#dcc9a2');
  p.r(0, 118, 332, 4, O).r(0, 119, 332, 2, DRVO.svijetlo).r(0, 150, 332, 34, '#4f6f8a').r(0, 150, 332, 1, O);
  for (let y = 154; y < 184; y += 5) p.r(0, y, 332, 1, '#436079');
  p.r(0, 20, 332, 5, O).r(0, 21, 332, 3, '#8f97a8');
  // Prozor je prava rupa
  p.krug(166, 84, 27, O).krug(166, 84, 26, '#e8b43c').krug(166, 84, 22, O);
  for (let y = -21; y <= 21; y++) for (let x = -21; x <= 21; x++) if (Math.hypot(x, y) < 21.4) p.izbrisi(166 + x, 84 + y, 1, 1);
  for (let i = 0; i < 8; i++) p.r(165 + Math.cos((i / 8) * Math.PI * 2) * 24, 83 + Math.sin((i / 8) * Math.PI * 2) * 24, 2, 2, O);
  // Kreveti na kat
  p.r(18, 46, 5, 118, O).r(19, 47, 3, 117, '#8f97a8').r(124, 46, 5, 118, O).r(125, 47, 3, 117, '#8f97a8');
  for (const [y, deka] of [[84, '#e07a3c'], [139, '#3f7a8a']] as const) p.r(18, y, 111, 14, O).r(19, y + 1, 109, 7, BIJELA).r(19, y + 6, 109, 7, deka).r(26, y - 5, 26, 8, O).r(27, y - 4, 24, 6, '#ffffff');
  for (let y = 96; y < 140; y += 11) p.r(110, y, 15, 3, O).r(111, y + 1, 13, 1, '#8f97a8');
  // Stolić, lampa, prsluk za spašavanje i sat
  p.r(222, 136, 48, 5, O).r(223, 137, 46, 3, DRVO.svijetlo).r(243, 141, 6, 20, O).r(236, 160, 20, 3, O).r(260, 124, 6, 12, O).r(261, 125, 4, 11, '#8fd4e8');
  p.r(288, 54, 26, 34, O).r(289, 55, 24, 32, ZNAK.narancasta).r(299, 55, 4, 32, O).r(289, 64, 24, 3, '#fff2c0').r(289, 76, 24, 3, '#fff2c0');
  p.r(214, 40, 30, 16, O).r(215, 41, 28, 14, '#27405a').tekst('12', 223, 41, BIJELA);
  p.krug(60, 32, 6, O).krug(60, 32, 5, '#fff2c0');
}

/** Otvoreno more, u tri sloja koja se ponavljaju. */
export function nacrtajPucinuDaleko(p: Platno, krug: number): void {
  p.r(0, 110, krug, 70, '#5a86aa').r(0, 110, krug, 1, '#a9cce0');
  const rnd = sijac(911);
  for (let i = 0; i < 110; i++) p.r(rnd() * (krug - 12), 112 + rnd() * 22, 5 + rnd() * 7, 1, rnd() < 0.5 ? '#6f9aba' : '#4a769a');
}

export function nacrtajVal(p: Platno, krug: number, y: number, boje: readonly [string, string, string], sjeme: number): void {
  for (let x = 0; x < krug; x++) {
    const a = (x / krug) * Math.PI * 2;
    const v = Math.round(Math.sin(a * 6) * 3 + Math.sin(a * 15 + sjeme) * 1.5);
    p.r(x, y + v, 1, 180 - y - v, boje[0]).r(x, y + v, 1, 1, boje[1]);
  }
  const rnd = sijac(sjeme);
  for (let i = 0; i < 90; i++) p.r(rnd() * (krug - 14), y + 6 + rnd() * (170 - y), 6 + rnd() * 8, 1, rnd() < 0.5 ? boje[1] : boje[2]);
}

const LIGNJARI = [[4, 8], [66, 4], [126, 9]] as const;

/** Brodovi koji love lignje. */
export function nacrtajLignjare(p: Platno): void {
  for (const [x, y] of LIGNJARI) p.trapez(x, 42, x + 5, 32, y + 16, 8, O).trapez(x + 1, 40, x + 6, 30, y + 17, 6, '#5a6f9a').r(x + 26, y + 8, 9, 9, O).r(x + 27, y + 9, 7, 7, BIJELA).r(x + 6, y + 5, 1, 12, O).r(x + 22, y + 5, 1, 12, O).r(x + 5, y + 4, 19, 1, O);
}

/** Goleme žarulje kojima mame lignje: s obale se vide kao grad. */
export function nacrtajSvjetlaLignjara(p: Platno): void {
  for (const [x, y] of LIGNJARI) {
    for (const r of [15, 11, 7]) p.krug(x + 15, y + 8, r, '#fff6c926');
    for (let i = 0; i < 6; i++) p.krug(x + 7 + i * 3, y + 6, 1, '#ffffff').r(x + 7 + i * 3, y + 25, 1, 3 + (i % 2) * 2, '#fff2c0');
    p.r(x + 28, y + 10, 5, 3, '#ffe08a');
  }
}

const TORNJEVI = Array.from({ length: 16 }, (_, i) => ({ x: 4 + i * 13 + ((i * 5) % 4), h: 16 + ((i * 37) % 27) }));

/** Neboderi iz mora: kule koje vire iznad svih ostalih. */
export function nacrtajObrisSangaja(p: Platno): void {
  TORNJEVI.forEach(({ x, h }, i) => p.r(x, 84 - h, 12, h, i % 2 ? '#6f84ac' : '#7f94ba'));
  // Toranj s kuglama, zaobljeni i onaj s otvorom na vrhu
  p.r(61, 8, 2, 14, '#a9527a').r(60, 20, 4, 64, '#a9527a').krug(62, 36, 6, '#d06a94').krug(62, 60, 10, '#d06a94').krug(59, 57, 3, '#f0a0c0').trapez(58, 9, 50, 25, 70, 14, '#a9527a');
  p.trapez(126, 12, 122, 20, 4, 80, '#5f78a8').trapez(127, 4, 124, 6, 4, 80, '#8fa8d0').trapez(150, 14, 146, 22, 14, 70, '#4f6a9a').r(153, 18, 8, 7, '#a9c4e4');
  p.r(0, 83, 220, 1, '#a9cce0');
}

export function nacrtajSvjetlaSangaja(p: Platno): void {
  const rnd = sijac(913);
  for (const { x, h } of TORNJEVI) for (let y = 88 - h; y < 82; y += 5) for (let k = x + 2; k < x + 10; k += 3) if (rnd() < 0.6) p.r(k, y, 1, 2, rnd() < 0.8 ? '#ffe9a8' : '#8fe0ff');
  p.krug(62, 36, 8, '#ff7ab040').krug(62, 60, 12, '#ff7ab040').krug(62, 36, 5, '#ff8fc0').krug(62, 60, 9, '#ff8fc0').krug(59, 57, 3, '#ffd0e4').r(61, 6, 2, 3, '#ff5a4a');
  for (let y = 10; y < 80; y += 5) p.r(130, y, 5, 1, '#8fe0ff');
  for (let y = 30; y < 80; y += 5) p.r(153, y, 7, 1, '#ffe9a8');
  p.r(153, 18, 8, 7, '#5fc4e8');
  for (let i = 0; i < 40; i++) p.r(rnd() * 214, 82, 3, 2, rnd() < 0.5 ? '#ffe9a8' : '#ff8fc0');
}

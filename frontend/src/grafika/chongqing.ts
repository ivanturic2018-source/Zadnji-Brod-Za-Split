import { DRVO, krov, visiLampion } from './japan';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { napisiZnakove } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const ZLATO = '#ffc45a';
const CILI = { osnovna: '#c4352a', svijetla: '#f0644a', tamna: '#7d2028' };
const MAGLA = ['#b8b4c0', '#a29eae', '#8b8799'] as const;
const CRIJEP = { osnovni: '#5a4a52', svijetli: '#84707a', tamni: '#3f343c' };
const BETON = { osnovni: '#8a8694', svijetli: '#aaa6b2', tamni: '#66626f' };

/* ---------- Kulise ---------- */

/** Neboderi i brda, svaki red bljeđi, jer je između njih magla s dviju rijeka. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(1601);
  for (let x = 0; x < sirina; x++) {
    const y = 74 - Math.round(Math.sin(x * 0.017 + 0.6) * 16 + Math.sin(x * 0.05) * 4);
    p.r(x, y, 1, 180 - y, '#c6c2cc');
  }
  for (let sloj = 0; sloj < 2; sloj++) {
    for (let x = -6; x < sirina; x += 13 + rnd() * 15) {
      const [w, h] = [11 + rnd() * 13, 34 + rnd() * 44];
      const y = 112 + sloj * 10 - h;
      p.r(x, y, w, 90, MAGLA[sloj]!).r(x, y, 2, 90, sloj ? '#aeaab8' : '#c4c0ca');
      if (rnd() < 0.4) p.r(x + w / 2, y - 7, 1, 7, MAGLA[sloj]!);
      if (rnd() < 0.3) p.trapez(x + w * 0.25, w * 0.5, x, w, y - 5, 5, MAGLA[sloj]!);
    }
    for (let x = 0; x < sirina; x++) for (let k = 0; k < 18; k++) if ((x * 3 + k * 5 + sloj) % 7 < k / 3) p.r(x, 96 + sloj * 12 + k, 1, 1, '#d8d4da');
  }
  p.r(0, 128, sirina, 52, '#d0ccd2');
}

/** Gdje su kuće u srednjem redu; ista mjesta služe i za svjetla. */
function kuce(sirina: number, crtaj: (x: number, y: number, w: number, i: number) => void): void {
  const rnd = sijac(1603);
  for (let x = -4, i = 0; x < sirina; i++) {
    const w = 26 + Math.floor(rnd() * 22);
    crtaj(x, 46 + Math.floor(rnd() * 46), w, i);
    x += w + (i % 4 === 3 ? 22 : 2);
  }
}

/** Padina puna kuća: krov jedne je dvorište druge. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  for (let x = 0; x < sirina; x++) {
    const y = 104 - Math.round(Math.sin(x * 0.02) * 9);
    p.r(x, y, 1, 80, '#6f7a70').r(x, y, 1, 2, '#8a9684');
  }
  kuce(sirina, (x, y, w, i) => {
    const boja = ['#8a7a80', '#7a7484', '#94807a', '#7f8088'][i % 4]!;
    p.r(x, y, w, 110, O).r(x + 1, y + 1, w - 2, 109, boja).r(x + 1, y + 1, 2, 109, '#a69aa0').r(x - 1, y - 2, w + 2, 3, O).r(x, y - 1, w, 1, '#a69aa0');
    for (let v = y + 7; v < 140; v += 10) for (let u = x + 5; u < x + w - 6; u += 8) p.r(u, v, 5, 6, '#565266').r(u, v, 5, 1, '#6f6a80');
    // Klima, rublje i pokoje drvo
    if (i % 3 === 0) p.r(x + w - 7, y + 26, 5, 4, O).r(x + w - 6, y + 27, 3, 2, '#c9c4cc');
    if (i % 3 === 1) for (let u = x + 4; u < x + w - 6; u += 6) p.r(u, y + 24, 4, 5, [CILI.svijetla, BIJELA, '#6f9cc4'][(u + i) % 3]!);
    if (i % 5 === 2) p.krug(x + w / 2, y - 6, 6, '#5f7f58').krug(x + w / 2 - 2, y - 8, 3, '#86a874');
  });
  for (let x = 0; x < sirina; x++) for (let k = 0; k < 14; k++) if ((x + k * 3) % 6 < k / 3) p.r(x, 128 + k, 1, 1, '#b8b4bc');
}

export function nacrtajSvjetlaSredine(p: Platno, sirina: number): void {
  kuce(sirina, (x, y, w, i) => {
    for (let v = y + 7, r = 0; v < 128; v += 10, r++) for (let u = x + 5, s = 0; u < x + w - 6; u += 8, s++) if ((i * 5 + r * 3 + s * 7) % 5 < 3) p.r(u, v, 5, 6, (r + s) % 4 ? '#ffd98a' : '#ffb45a').r(u, v, 5, 1, '#fff2c4');
  });
}

/** Kamene ploče i rub stuba koje ne vode nikamo posebno. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1605);
  p.r(0, 143, sirina, 37, '#7f7a86').r(0, 142, sirina, 1, O).r(0, 143, sirina, 2, '#a5a0ac');
  for (const [y, h, w] of [[147, 8, 24], [155, 8, 30], [163, 8, 36], [171, 9, 42]] as const) {
    p.r(0, y, sirina, 1, '#615d69');
    for (let x = -Math.floor(rnd() * w); x < sirina; x += w - 4 + Math.floor(rnd() * 9)) {
      p.r(x, y, 1, h, '#615d69');
      if (rnd() < 0.3) p.r(x + 1, y + 1, w - 7, h - 1, '#8a8592');
      if (rnd() < 0.1) p.r(x + 5, y + 4, 4, 1, CILI.svijetla);
    }
  }
}

/* ---------- Predmeti ---------- */

/** Izlaz s kolodvora: s jedne strane piše jedno, s druge drugo, i oboje je točno. */
export function nacrtajPrizemlje(p: Platno): void {
  p.r(0, 14, 104, 94, O).r(1, 15, 102, 93, BETON.osnovni).r(1, 15, 102, 2, BETON.svijetli).r(1, 15, 3, 93, BETON.svijetli);
  p.okvir(8, 20, 88, 16, OSNOVNE.ploca, O).tekst('PRIZEMLJE', 24, 21, BIJELA);
  p.okvir(22, 38, 60, 15, CILI.osnovna, O).tekst('11. kat', 33, 38, '#ffe9a8');
  p.r(24, 56, 56, 52, O).r(25, 57, 54, 51, '#3a3444').r(27, 59, 24, 49, '#a4b4c4').r(53, 59, 24, 49, '#a4b4c4').r(29, 61, 3, 44, '#d4e0e8').r(55, 61, 3, 44, '#d4e0e8');
  // Tipke dizala: puno ih je i sve su upaljene
  p.r(86, 62, 11, 34, O).r(87, 63, 9, 32, '#c9c4cc');
  for (let i = 0; i < 12; i++) p.r(88 + (i % 2) * 4, 65 + Math.floor(i / 2) * 5, 3, 3, i % 3 ? ZLATO : CILI.svijetla);
}

/** Kuće na stupovima: pet katova, a prizemlje je u sredini. */
export const STUPOVI = { sirina: 200, visina: 142 };
const KATOVI = [[16, 30, 92], [8, 52, 128], [20, 74, 150], [4, 96, 188]] as const;
export function nacrtajKuceNaStupovima(p: Platno): void {
  // Stupovi pod svime
  for (let x = 14; x < 192; x += 16) p.r(x, 112, 5, 30, O).r(x + 1, 112, 3, 30, DRVO.osnovno).linija(x + 2, 128, x + 14, 114, DRVO.tamno);
  p.linija(12, 140, 60, 116, O).linija(12, 139, 60, 115, DRVO.svijetlo);
  for (const [x, y, w] of KATOVI) {
    p.r(x + 5, y, w - 10, 22, O).r(x + 6, y, w - 12, 21, '#8a4a38').r(x + 6, y, w - 12, 2, '#5f3028');
    for (let k = x + 12; k < x + w - 14; k += 14) p.okvir(k, y + 5, 9, 11, '#5a4a60', O).r(k + 4, y + 5, 1, 11, O);
    p.r(x + 2, y + 17, w - 4, 4, O).r(x + 3, y + 18, w - 6, 1, DRVO.svijetlo);
    for (let k = x + 6; k < x + w - 6; k += 6) p.r(k, y + 14, 1, 4, DRVO.svijetlo);
    krov(p, x, y - 9, w, 9, CRIJEP);
  }
  krov(p, 34, 4, 56, 16, CRIJEP);
  for (const [x, y] of [[20, 62], [52, 62], [84, 62], [116, 62], [30, 84], [70, 84], [110, 84], [150, 84], [14, 106], [54, 106], [94, 106], [134, 106], [174, 106]] as const) visiLampion(p, x, y, '#f0a83a', 11);
}
export function nacrtajSvjetlaKuca(p: Platno): void {
  for (const [x, y, w] of KATOVI) for (let k = x + 12, i = 0; k < x + w - 14; k += 14, i++) if ((i + y) % 4) p.r(k + 1, y + 6, 7, 9, '#ffd27a').r(k + 4, y + 5, 1, 11, O);
  for (const [x, y] of [[20, 62], [52, 62], [84, 62], [116, 62], [30, 84], [70, 84], [110, 84], [150, 84], [14, 106], [54, 106], [94, 106], [134, 106], [174, 106]] as const) p.krug(x, y + 5, 9, '#ffb34730').krug(x, y + 5, 3, '#fff0b8');
}

export function nacrtajStandRezanci(p: Platno): void {
  p.r(6, 22, 4, 36, O).r(58, 22, 4, 36, O).r(2, 12, 64, 12, O);
  for (let x = 3; x < 65; x += 8) p.r(x, 13, 8, 9, (x - 3) % 16 ? CILI.osnovna : '#ffe0a0').r(x + 2, 22, 4, 2, (x - 3) % 16 ? CILI.osnovna : '#ffe0a0');
  p.r(4, 38, 60, 22, O).r(5, 39, 58, 20, DRVO.osnovno).r(5, 39, 58, 2, DRVO.svijetlo);
  for (const x of [12, 28, 44]) p.r(x, 33, 12, 6, O).r(x + 1, 34, 10, 4, BIJELA).r(x + 1, 33, 10, 2, '#e8c46a').r(x + 3, 33, 3, 1, CILI.svijetla);
  p.okvir(20, 44, 28, 13, '#ffe0a0', O);
  napisiZnakove(p, 'tijesto', 29, 46, CILI.osnovna);
  for (const x of [17, 33, 49]) p.r(x, 26, 1, 5, '#ffffff90').r(x + 2, 24, 1, 5, '#ffffff60');
}

/** Bojev teret: hladnjak, kauč i lampa kojoj je svejedno. */
export function nacrtajTeret(p: Platno): void {
  p.r(2, 6, 20, 34, O).r(3, 7, 18, 32, '#dfe8ea').r(3, 7, 4, 32, BIJELA).r(3, 18, 18, 1, O).r(17, 10, 2, 6, '#8f97a8').r(17, 21, 2, 8, '#8f97a8');
  p.r(24, 18, 36, 14, O).r(25, 19, 34, 12, '#3f8a7a').r(25, 19, 34, 2, '#66b4a2').r(22, 24, 8, 14, O).r(23, 25, 6, 12, '#4f9a8a').r(54, 24, 8, 14, O).r(55, 25, 6, 12, '#4f9a8a').r(29, 30, 26, 8, O).r(30, 31, 24, 6, '#66b4a2').r(25, 38, 3, 2, O).r(56, 38, 3, 2, O);
  p.linija(0, 4, 63, 1, O).linija(0, 3, 63, 0, '#d4b45a');
}

/** Stambena zgrada s rupom na četvrtom katu, kroz koju po voznom redu prođe vlak. */
export const ZGRADA_VLAK = { sirina: 168, visina: 140 };
const RUPA = { y: 58, h: 32 };
export function nacrtajZgraduSVlakom(p: Platno, kadar: number): void {
  p.r(14, 4, 140, 136, O).r(15, 5, 138, 135, '#b8a08a').r(15, 5, 4, 135, '#d4bca4').r(146, 5, 7, 135, '#967f6c').r(10, 2, 148, 5, O).r(11, 3, 146, 2, '#d4bca4');
  for (let y = 12; y < 134; y += 15) {
    if (y > RUPA.y - 14 && y < RUPA.y + RUPA.h) continue;
    for (let x = 24; x < 144; x += 20) p.okvir(x, y, 13, 10, '#565266', O).r(x + 6, y, 1, 10, O).r(x - 1, y + 10, 15, 2, '#d4bca4');
  }
  p.r(20, 121, 30, 19, O).r(21, 122, 28, 18, '#5a4a48');
  // Tračnica i rupa
  p.r(0, RUPA.y + RUPA.h - 4, 168, 6, O).r(0, RUPA.y + RUPA.h - 3, 168, 4, BETON.osnovni).r(0, RUPA.y + RUPA.h - 3, 168, 1, BETON.svijetli);
  for (const x of [4, 160]) p.r(x, RUPA.y + RUPA.h + 2, 5, 60, O).r(x + 1, RUPA.y + RUPA.h + 2, 3, 60, BETON.osnovni);
  p.r(12, RUPA.y - 4, 144, 3, O).r(14, RUPA.y - 1, 140, RUPA.h - 3, '#2c2634');
  for (let x = 20; x < 150; x += 24) p.r(x, RUPA.y, 12, 2, ZLATO);
  if (!kadar) return;
  p.isjeceno(0, RUPA.y, 168, RUPA.h - 4, (q) => {
    // Kadrovi 1 do 6: vlak uđe s lijeve strane i izađe desno
    const x = -176 + kadar * 52;
    q.r(x, RUPA.y + 3, 172, 25, O).r(x + 1, RUPA.y + 4, 170, 23, '#e8e4ea').r(x + 1, RUPA.y + 18, 170, 4, CILI.osnovna).r(x + 1, RUPA.y + 4, 170, 2, BIJELA).r(x + 164, RUPA.y + 6, 7, 10, '#6fc4e0').r(x + 167, RUPA.y + 19, 4, 3, '#fff2c0');
    for (let k = x + 8; k < x + 154; k += 16) q.r(k, RUPA.y + 8, 11, 8, O).r(k + 1, RUPA.y + 9, 9, 6, '#ffe9a8').r(k + 3, RUPA.y + 10, 4, 5, ['#8a4a5a', '#3f6a7a', '#5a4a3a'][(k - x) % 3]!);
  });
}
export function nacrtajSvjetlaZgrade(p: Platno): void {
  for (let y = 12, r = 0; y < 134; y += 15, r++) {
    if (y > RUPA.y - 14 && y < RUPA.y + RUPA.h) continue;
    for (let x = 24, s = 0; x < 144; x += 20, s++) if ((r * 3 + s * 5) % 4) p.r(x + 1, y + 1, 11, 8, '#ffd98a').r(x + 6, y + 1, 1, 8, O);
  }
}

/** Dva stupa i uže; između njih se njiše kabina s jednim jedinim putnikom. */
export const ZICARA_SIRINA = 164;
export function nacrtajUzeZicare(p: Platno): void {
  for (const x of [2, 154]) p.r(x, 2, 8, 98, O).r(x + 1, 3, 6, 96, BETON.osnovni).r(x + 1, 3, 2, 96, BETON.svijetli).r(x - 2, 0, 12, 6, O).r(x - 1, 1, 10, 4, CILI.osnovna);
  for (let x = 8; x < 156; x++) p.r(x, 8 + Math.round(Math.sin(((x - 8) / 148) * Math.PI) * 5), 1, 1, O);
}

/** Duge stube uz restoran. Imaju tri kraja, a ovo je onaj pravi. */
export function nacrtajStube(p: Platno): void {
  for (let i = 0; i < 12; i++) {
    const [x, y] = [i * 5, 60 - i * 5];
    p.r(x, y, 62 - x, 5, O).r(x + 1, y + 1, 61 - x, 4, i % 2 ? BETON.osnovni : '#9a95a2').r(x + 1, y + 1, 4, 1, BETON.svijetli);
  }
  p.linija(0, 46, 56, -10, O).linija(0, 47, 56, -9, '#c9c4cc');
  for (const x of [2, 22, 42]) p.r(x, 46 - x, 2, 14, O);
}

/** Restoran tete Lan: lonac u izlogu i para koja se vidi s drugog brda. */
export function nacrtajRestoran(p: Platno): void {
  p.r(6, 28, 150, 78, O).r(7, 29, 148, 77, CILI.tamna);
  for (let x = 14; x < 152; x += 14) p.r(x, 29, 1, 77, '#5f1822');
  krov(p, 0, 10, 162, 19, CRIJEP);
  p.okvir(50, 6, 62, 17, CILI.osnovna, O).tekst('LONAC', 65, 7, '#ffe9a8');
  p.r(16, 38, 84, 54, O).r(17, 39, 82, 52, '#ffce7a').r(17, 39, 82, 3, '#ffe6b0');
  // Lonac nasred izloga, podijeljen na blago i manje blago
  p.r(34, 66, 48, 22, O).r(35, 67, 46, 20, '#8a8fa0').r(35, 67, 46, 3, '#c9cfdc').r(29, 70, 6, 5, O).r(81, 70, 6, 5, O).r(37, 62, 42, 6, O).r(38, 63, 20, 4, CILI.svijetla).r(58, 63, 20, 4, '#e8542f').r(57, 62, 2, 6, O).r(30, 88, 56, 5, O).r(34, 88, 8, 3, '#ff9a4a').r(54, 88, 8, 3, '#ff9a4a').r(72, 88, 6, 3, '#ff9a4a');
  p.r(108, 42, 38, 64, O).r(109, 43, 36, 63, '#4a2430').r(110, 44, 16, 62, CILI.osnovna).r(128, 44, 16, 62, CILI.osnovna).r(123, 72, 2, 5, ZLATO).r(129, 72, 2, 5, ZLATO);
  for (let i = 0; i < 11; i++) p.r(102, 40 + i * 4, 4, 4, i % 2 ? CILI.osnovna : CILI.svijetla).r(103, 39 + i * 4, 1, 1, '#6fae4a');
  for (const x of [22, 140]) visiLampion(p, x, 30, '#f0a83a', 14);
}
export function nacrtajSvjetlaRestorana(p: Platno): void {
  p.r(17, 39, 82, 24, '#fff0b060').krug(58, 66, 26, '#ffb34730').r(38, 63, 40, 4, '#ff8a5a90');
  for (const x of [22, 140]) p.krug(x, 37, 13, '#ffb34738').krug(x, 37, 4, '#fff0b8');
}

/** Kulen na kuki iznad lonca, dok ga Mate ne izbavi. */
export function nacrtajKulenNadLoncem(p: Platno): void {
  p.r(12, 0, 1, 9, '#f3dba8').r(4, 8, 18, 9, O).r(5, 9, 16, 7, '#a82a2f').r(5, 9, 16, 2, '#dc5642').r(9, 8, 1, 9, '#f3dba8').r(15, 8, 1, 9, '#f3dba8');
}

export function nacrtajStanicu(p: Platno): void {
  p.r(0, 34, 110, 5, O).r(1, 35, 108, 3, BETON.svijetli);
  for (const x of [6, 98]) p.r(x, 39, 6, 61, O).r(x + 1, 39, 4, 61, BETON.osnovni);
  p.r(0, 18, 110, 17, O).r(1, 19, 108, 15, '#2f5f7a').tekst('4. kat', 12, 19, BIJELA);
  napisiZnakove(p, 'vozilo', 88, 22, ZLATO);
  p.r(12, 90, 86, 5, O).r(13, 91, 84, 3, DRVO.svijetlo).r(18, 95, 4, 6, O).r(88, 95, 4, 6, O);
  p.okvir(40, 46, 30, 38, '#fdf3d0', O).r(43, 50, 24, 2, CILI.osnovna);
  for (let i = 0; i < 6; i++) p.r(43, 56 + i * 4, 10 + ((i * 7) % 12), 1, '#8a8090');
}

/** Putokaz koji je potpuno točan. */
export function nacrtajPutokazKatova(p: Platno): void {
  p.r(27, 0, 5, 58, O).r(28, 1, 3, 56, BETON.osnovni);
  for (const [y, tekst, boja, lijevo] of [[4, 'Krov', '#3f8a7a', true], [20, 'Podrum', CILI.osnovna, false], [36, '1. kat', '#3f6cb8', true]] as const) {
    p.r(2, y, 54, 13, O).r(3, y + 1, 52, 11, boja).tekst(tekst, 14, y - 1, BIJELA);
    for (let i = 0; i < 4; i++) p.r(lijevo ? 5 + i : 52 - i, y + 6 - i, 1, i * 2 + 1, BIJELA);
  }
}

/** Suvenir: vlakić viri iz makete. */
export function nacrtajSuvenir(p: Platno): void {
  p.r(7, 2, 18, 27, O).r(8, 3, 16, 25, '#d4bca4').r(5, 28, 22, 3, O).r(6, 29, 20, 1, DRVO.svijetlo);
  for (const y of [5, 21]) for (const x of [10, 15, 20]) p.r(x, y, 3, 4, '#ffd98a');
  p.r(8, 12, 16, 7, '#2c2634').r(1, 13, 20, 6, O).r(2, 14, 18, 4, '#e8e4ea').r(2, 16, 18, 1, CILI.osnovna).r(4, 14, 3, 2, '#6fc4e0').r(9, 14, 3, 2, '#6fc4e0').r(14, 14, 3, 2, '#6fc4e0');
}

/* ---------- Mini igra: ljuti lonac ---------- */

export function nacrtajLonacIzbliza(p: Platno): void {
  p.r(0, 0, 320, 180, '#5f1822');
  for (let x = 0; x < 320; x += 20) p.r(x, 0, 1, 180, '#4a121c');
  for (const x of [28, 292]) visiLampion(p, x, 22, '#f0a83a', 16);
  p.r(0, 20, 320, 3, O).r(0, 21, 320, 1, DRVO.svijetlo);
  for (let i = 0; i < 26; i++) p.r(50 + i * 9, 23, 4, 6 + (i % 3) * 2, i % 2 ? CILI.osnovna : CILI.svijetla).r(51 + i * 9, 22, 2, 1, '#6fae4a');
  // Rub lonca i juha
  p.r(0, 158, 320, 22, O).r(0, 160, 320, 20, '#8a8fa0').r(0, 160, 320, 3, '#d4dae4').r(6, 163, 308, 17, O).r(8, 164, 304, 16, '#d8402a');
  const rnd = sijac(1607);
  for (let i = 0; i < 60; i++) p.r(10 + rnd() * 292, 165 + rnd() * 13, 3 + rnd() * 7, 1, i % 3 ? '#f0744a' : '#a82a20');
}

/** Kadar 0 je okruglica, 1 papričica. */
export function nacrtajPadalicu(p: Platno, kadar: number): void {
  if (!kadar) {
    p.krug(9, 10, 7, O).krug(9, 10, 6, '#fdf0d4').krug(7, 8, 2, BIJELA).r(4, 13, 11, 2, '#e0c89a');
    for (const x of [6, 9, 12]) p.r(x, 4, 1, 3, '#c9ae7c');
    return;
  }
  p.r(8, 0, 2, 4, O).r(8, 0, 1, 4, '#6fae4a').r(5, 3, 8, 6, O).r(6, 4, 6, 5, CILI.osnovna).r(5, 8, 6, 5, O).r(6, 8, 4, 5, CILI.osnovna).r(4, 12, 5, 5, O).r(5, 12, 3, 4, CILI.osnovna).r(3, 16, 3, 2, O).r(7, 4, 1, 6, CILI.svijetla);
}

export function nacrtajZlicu(p: Platno): void {
  p.r(38, 2, 30, 5, O).r(38, 3, 29, 3, '#c9cfdc').r(38, 3, 29, 1, BIJELA).trapez(0, 44, 6, 32, 2, 15, O).trapez(2, 40, 8, 28, 3, 12, '#a9b0c0').r(3, 3, 38, 2, '#e4e9f0');
  for (const x of [13, 19, 25, 31]) for (const y of [8, 12]) p.r(x, y, 2, 2, '#5a5f74');
}

/* ---------- Posao: nosač ---------- */

export const nacrtajHladnjak = (p: Platno): void => void p.r(0, 0, 20, 32, O).r(1, 1, 18, 30, '#dfe8ea').r(1, 1, 4, 30, BIJELA).r(1, 11, 18, 1, O).r(15, 4, 2, 5, '#8f97a8').r(15, 14, 2, 8, '#8f97a8');
export const nacrtajKauc = (p: Platno): void => void p.r(4, 0, 26, 14, O).r(5, 1, 24, 12, '#3f8a7a').r(5, 1, 24, 2, '#66b4a2').r(0, 5, 8, 14, O).r(1, 6, 6, 12, '#4f9a8a').r(26, 5, 8, 14, O).r(27, 6, 6, 12, '#4f9a8a').r(7, 11, 20, 8, O).r(8, 12, 18, 6, '#66b4a2').r(2, 19, 3, 2, O).r(29, 19, 3, 2, O);

/** Pogled uz stube: kuće s obje strane, a kraj se ne vidi jer ga nema. */
export function nacrtajUlicuStuba(p: Platno): void {
  p.r(0, 0, 320, 165, '#8b8799').prijelaz(0, 0, 320, 60, ['#e8a87a', '#c49a9a', '#a29eae']);
  const rnd = sijac(1609);
  for (let x = -6, i = 0; x < 320; i++) {
    const [w, y] = [30 + rnd() * 24, 14 + rnd() * 40];
    p.r(x, y, w, 160, O).r(x + 1, y + 1, w - 2, 160, i % 2 ? '#7a6470' : '#8a7078');
    for (let v = y + 8; v < 150; v += 14) for (let u = x + 6; u < x + w - 8; u += 11) p.r(u, v, 6, 8, rnd() < 0.6 ? '#ffd98a' : '#4a4456');
    x += w + 1;
  }
}

/* ---------- Vlak kroz zgradu ---------- */

export const VLAK_ZGRADA = { sirina: 292, visina: 72 };
export function nacrtajVlak(p: Platno): void {
  const { sirina: w, visina: h } = VLAK_ZGRADA;
  p.r(4, 2, w - 8, h - 14, O).r(1, 8, w - 2, h - 24, O).r(5, 3, w - 10, h - 16, '#e8e4ea').r(2, 9, w - 4, h - 26, '#e8e4ea').r(5, 3, w - 10, 3, BIJELA).r(2, 44, w - 4, 6, CILI.osnovna).r(2, 44, w - 4, 1, CILI.svijetla);
  for (const [x, s] of [[12, 44], [62, 44], [148, 44], [198, 30]] as const) p.r(x - 2, 11, s + 4, 29, O).r(x - 1, 12, s + 2, 27, '#c9cfdc').izbrisi(x, 13, s, 25).r(x, 13, s, 1, '#ffffff80');
  p.r(112, 9, 30, 49, O).r(113, 10, 28, 47, '#d4d0da').okvir(116, 14, 10, 24, '#a4d4e0', O).okvir(128, 14, 10, 24, '#a4d4e0', O);
  p.r(234, 11, 54, 29, O).izbrisi(235, 12, 46, 27).r(281, 12, 6, 27, '#a4d4e0').r(287, 45, 5, 7, O).r(287, 46, 4, 5, '#fff2c0');
  // Obuhvaća jednu jedinu gredu
  p.r(8, h - 14, w - 16, 7, O).r(9, h - 13, w - 18, 5, '#8a8694');
  for (const x of [30, 90, 190, 250]) p.r(x, h - 8, 18, 8, O).r(x + 1, h - 8, 16, 6, '#5a5668');
}

/** Red zgrada tik uz prugu; ponavlja se. */
export function nacrtajMagluDaleko(p: Platno, krug: number): void {
  for (let i = 0; i < 26; i++) for (const pomak of [0, krug, -krug]) {
    const x = i * (krug / 26) + pomak;
    const h = 44 + ((i * 37) % 48);
    p.r(x, 126 - h, 15, 120, i % 2 ? '#aeaaba' : '#bcb8c6').r(x, 126 - h, 2, 120, '#ccc8d2');
  }
  for (let x = 0; x < krug; x++) for (let k = 0; k < 24; k++) if ((x + k * 3) % 6 < k / 4) p.r(x, 100 + k, 1, 1, '#d8d4da');
  p.r(0, 124, krug, 56, '#d0ccd2');
}
export function nacrtajMagluSredinu(p: Platno, krug: number): void {
  for (let i = 0; i < 9; i++) {
    const [x, w] = [Math.round(i * (krug / 9)), i % 3 === 2 ? 26 : 44];
    const y = 28 + ((i * 29) % 40);
    p.r(x, y, w, 160, O).r(x + 1, y + 1, w - 2, 160, ['#a08a7c', '#8a7a80', '#94807a'][i % 3]!).r(x + 1, y + 1, 3, 160, '#c4b0a0');
    for (let v = y + 8; v < 150; v += 13) for (let u = x + 7; u < x + w - 7; u += 10) p.r(u, v, 6, 8, (u * 3 + v) % 5 < 3 ? '#ffd98a' : '#565266');
  }
}
export function nacrtajMagluTlo(p: Platno, krug: number): void {
  p.r(0, 166, krug, 14, O).r(0, 167, krug, 13, BETON.osnovni).r(0, 167, krug, 2, BETON.svijetli);
  for (let x = 0; x < krug; x += 60) p.r(x, 171, 26, 9, BETON.tamni);
}

/** Dnevni boravak kraj pruge: večera je na stolu i nitko se ne okreće. */
export function nacrtajSobu(p: Platno): void {
  p.r(0, 0, 132, 62, O).r(2, 2, 128, 58, '#ffdca0').r(2, 48, 128, 12, '#a5623f').r(2, 2, 128, 2, '#fff0c8');
  p.okvir(10, 8, 22, 16, '#8fc7dc', O).r(12, 18, 18, 4, '#5f9a7a').krug(66, 12, 6, O).krug(66, 12, 5, BIJELA).r(66, 8, 1, 4, O).r(66, 12, 3, 1, O);
  p.r(100, 24, 22, 24, O).r(101, 25, 20, 22, DRVO.osnovno).r(103, 28, 16, 10, '#2c2634').r(104, 29, 14, 8, '#6fc4e0');
  p.r(34, 40, 60, 4, O).r(35, 41, 58, 2, DRVO.svijetlo).r(40, 44, 4, 12, O).r(84, 44, 4, 12, O).r(58, 34, 14, 7, O).r(59, 35, 12, 5, '#8a8fa0').r(60, 34, 10, 2, CILI.svijetla);
  for (const [x, gore, kosa] of [[40, '#3f7ac4', '#2a2036'], [78, '#c2447a', '#d8d4de'], [26, '#5f9a5a', '#2a2036']] as const) p.r(x, 26, 10, 10, O).r(x + 1, 27, 8, 8, '#f0c69c').r(x + 1, 27, 8, 3, kosa).r(x - 1, 35, 12, 9, O).r(x, 36, 10, 8, gore);
}

/** Kabina žičare, prazna: svi su otišli na lonac. */
export const KABINA_ZICARE = { sirina: 52, visina: 72 };
export function nacrtajKabinuZicare(p: Platno): void {
  const O = OSNOVNE.obrub;
  p.r(25, 0, 3, 14, O).r(20, 0, 13, 4, O).r(21, 1, 11, 2, '#c9cfdc');
  p.r(2, 12, 48, 54, O).r(3, 13, 46, 52, '#c4352a').r(3, 13, 46, 2, '#f0644a').r(6, 18, 40, 30, O).r(7, 19, 38, 28, '#ffe2a8').r(3, 58, 46, 7, '#7d2028').r(4, 54, 44, 2, '#ffc45a');
  p.r(7, 40, 38, 2, O).r(7, 42, 38, 5, '#a5703f').r(25, 48, 2, 17, O);
  for (const x of [15, 36]) p.r(x, 19, 1, 8, O).r(x - 1, 27, 3, 4, '#8d83a3');
}

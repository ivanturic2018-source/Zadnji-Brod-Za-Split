import { DRVO, krov, visiLampion } from './japan';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { napisiZnakove } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Krzno: topla bijela i ljubičasto-crna, da se panda ne utopi u obrubu. */
const KRZNO = { bijelo: '#fbf6ea', sjena: '#d9d2c8', crno: '#3a3044', sjaj: '#574a66' };
const BAMBUS = { osnovni: '#6fae4a', svijetli: '#a6d46a', tamni: '#457a3c' };
const CRIJEP = { osnovni: '#55606a', svijetli: '#7f8c94', tamni: '#3d464f' };
const CILI = { osnovna: '#d8322c', svijetla: '#ff6a4a', tamna: '#96222a' };

function stabljika(p: Platno, x: number, vrh: number, dno: number, w = 5): void {
  p.r(x - 1, vrh, w + 2, dno - vrh, O).r(x, vrh, w, dno - vrh, BAMBUS.osnovni).r(x, vrh, 1, dno - vrh, BAMBUS.svijetli).r(x + w - 1, vrh, 1, dno - vrh, BAMBUS.tamni);
  for (let y = vrh + 9 + (x % 7); y < dno; y += 17) p.r(x - 1, y, w + 2, 1, O).r(x, y + 1, w, 1, BAMBUS.svijetli);
}

function lisce(p: Platno, x: number, y: number, smjer: number): void {
  for (const [dx, dy, d] of [[0, 0, 11], [2, 4, 9], [1, -4, 8]] as const) {
    p.linija(x + dx * smjer, y + dy, x + (dx + d) * smjer, y + dy + 4, BAMBUS.tamni).linija(x + dx * smjer, y + dy - 1, x + (dx + d - 1) * smjer, y + dy + 3, BAMBUS.svijetli);
  }
}

/* ---------- Kulise ---------- */

/** Vlažna zelena brda i krovovi čajana u izmaglici. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  for (const [y, boja, f, a] of [[66, '#b4d0bc', 1.1, 15], [84, '#94bd9c', 3.2, 12], [102, '#7aa884', 5.4, 8]] as const) {
    for (let x = 0; x < sirina; x++) {
      const v = Math.round(y - Math.sin(x * 0.021 + f) * a - Math.sin(x * 0.063 + f * 2) * a * 0.3);
      p.r(x, v, 1, 180 - v, boja);
      for (let k = 0; k < 20; k++) if ((x * 3 + k * 5) % 7 < k / 4) p.r(x, y + 12 + k, 1, 1, '#dcebdc');
    }
  }
  const rnd = sijac(1401);
  for (let x = 20; x < sirina; x += 74 + rnd() * 40) {
    const y = 88 + rnd() * 12;
    p.r(x + 5, y + 7, 28, 60, '#c4b8a0').trapez(x + 5, 28, x - 1, 40, y, 7, '#8a9a94').r(x + 10, y + 11, 5, 5, '#94887a').r(x + 23, y + 11, 5, 5, '#94887a');
  }
}

/** Bambusov gaj: gust, da se vidi zašto ovdje pande ne idu na posao. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(1403);
  for (let x = 0; x < sirina; x++) p.r(x, 118 - Math.round(Math.sin(x * 0.03) * 4), 1, 70, '#7fb068');
  for (let i = 0; i < sirina / 9; i++) {
    const x = rnd() * sirina;
    p.r(x, 30 + rnd() * 26, 3, 110, i % 2 ? '#8fbf72' : '#79ab62');
  }
  for (let x = 6; x < sirina; x += 13 + rnd() * 17) {
    const vrh = 26 + rnd() * 26;
    stabljika(p, Math.round(x), Math.round(vrh), 148, rnd() < 0.4 ? 4 : 5);
    for (let k = 0; k < 3; k++) lisce(p, Math.round(x) + (k % 2 ? 5 : 0), Math.round(vrh + 5 + k * 13), k % 2 ? 1 : -1);
  }
  p.r(0, 140, sirina, 8, '#5f8f4e').r(0, 139, sirina, 1, '#8fc46a');
}

export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1405);
  p.r(0, 143, sirina, 37, '#a8a68e').r(0, 142, sirina, 1, O).r(0, 143, sirina, 2, '#c4c2a8');
  for (const [y, h, w] of [[146, 8, 26], [154, 8, 32], [162, 9, 37], [171, 9, 44]] as const) {
    p.r(0, y, sirina, 1, '#84826e');
    for (let x = -Math.floor(rnd() * w); x < sirina; x += w - 5 + Math.floor(rnd() * 11)) {
      p.r(x, y, 1, h, '#84826e');
      // U fugama raste mahovina
      if (rnd() < 0.45) p.r(x + 1, y + h - 2, 5 + rnd() * 9, 2, '#7fa85c').r(x + 2, y + h - 3, 3, 1, '#a4c878');
      if (rnd() < 0.2) p.r(x + 1, y + 1, w - 8, h - 2, '#b4b29a');
    }
  }
}

/* ---------- Pande ---------- */

/** Panda na boku, zagrljena s kulenom. Kadar je udah. */
export function pandaSpava(p: Platno, kadar: number): void {
  const u = kadar ? 1 : 0;
  // Leđa i trbuh
  p.krug(44, 25 - u, 18 + u, O).krug(44, 25 - u, 17 + u, KRZNO.bijelo).r(28, 34, 34, 9, KRZNO.sjena).r(25, 43, 40, 1, O);
  // Stražnje noge
  for (const [x, y] of [[62, 34], [55, 39]] as const) p.krug(x, y, 7, O).krug(x, y, 6, KRZNO.crno).krug(x + 3, y, 2, '#8a7a94');
  // Kulen, pa ruka preko njega
  p.r(12, 32, 34, 8, O).r(13, 33, 32, 6, '#a82a2f').r(13, 33, 32, 1, '#dc5642').r(19, 33, 1, 6, '#f3dba8').r(27, 33, 1, 6, '#f3dba8').r(10, 35, 3, 2, '#f3dba8').linija(4, 40, 10, 36, '#f3dba8');
  p.r(27, 25, 11, 16, O).r(28, 26, 9, 14, KRZNO.crno).r(28, 26, 2, 12, KRZNO.sjaj);
  // Glava na jastuku od lišća
  for (const [x, y] of [[12, 7], [29, 5]] as const) p.krug(x, y, 5, O).krug(x, y, 4, KRZNO.crno);
  p.krug(20, 17, 13, O).krug(20, 17, 12, KRZNO.bijelo).r(11, 25, 18, 3, KRZNO.sjena);
  for (const x of [14, 26]) p.krug(x, 17, 3, KRZNO.crno).r(x - 2, 18, 5, 1, '#c9c0d4');
  p.r(19, 20, 3, 2, O).r(17, 23, 7, 1, '#8a6a6a');
}

export const PANDA_SPAVA = { sirina: 74, visina: 46 };

/** Mlada panda na deblu; stalno je na putu nekamo i nikad ne stigne. */
export function nacrtajMaluPandu(p: Platno, kadar: number): void {
  const d = kadar ? 2 : 0;
  p.r(16, 0, 9, 92, O).r(17, 0, 7, 92, DRVO.osnovno).r(17, 0, 2, 92, DRVO.svijetlo).r(16, 24, 22, 5, O).r(17, 25, 20, 3, DRVO.osnovno);
  lisce(p, 25, 8, 1);
  lisce(p, 16, 16, -1);
  p.krug(20, 52 + d, 11, O).krug(20, 52 + d, 10, KRZNO.bijelo).r(10, 45 + d, 21, 5, KRZNO.crno);
  for (const [x, y] of [[9, 44 + d], [32, 41 + d], [10, 62 + d], [31, 63 + d]] as const) p.krug(x, y, 5, O).krug(x, y, 4, KRZNO.crno);
  for (const x of [13, 28]) p.krug(x, 28 + d, 4, O).krug(x, 28 + d, 3, KRZNO.crno);
  p.krug(20, 36 + d, 9, O).krug(20, 36 + d, 8, KRZNO.bijelo);
  for (const x of [16, 24]) p.krug(x, 36 + d, 2, KRZNO.crno).r(x, 36 + d, 1, 1, '#ffffff');
  p.r(19, 39 + d, 3, 2, O);
}

/* ---------- Predmeti ---------- */

/** Ulaz u park: dva stupa od bambusa i luk s ušima. */
export function nacrtajUlaz(p: Platno): void {
  for (const x of [8, 14, 98, 104]) stabljika(p, x, 26, 106, 5);
  p.r(2, 28, 114, 24, O).r(3, 29, 112, 22, BAMBUS.tamni).r(3, 29, 112, 2, BAMBUS.osnovni);
  for (const x of [40, 76]) p.krug(x, 9, 8, O).krug(x, 9, 7, KRZNO.crno).krug(x, 10, 3, KRZNO.sjaj);
  // Glava viri iza ploče, pa se crta samo do nje.
  p.isjeceno(30, 0, 58, 28, (q) => {
    q.krug(58, 22, 20, O).krug(58, 22, 19, KRZNO.bijelo);
    for (const x of [50, 66]) q.krug(x, 18, 5, KRZNO.crno).r(x - 1, 17, 2, 2, '#ffffff');
    q.r(56, 23, 5, 3, O);
  });
  p.tekst('PARK PANDI', 34, 33, BIJELA);
}

/** Čajana s bambusovim stolcima i čajnikom kojemu je izljev dulji od vodiča. */
export function nacrtajCajanu(p: Platno): void {
  p.r(8, 22, 130, 74, O).r(9, 23, 128, 73, '#e3d2a8');
  krov(p, 2, 4, 142, 18, CRIJEP);
  for (const x of [12, 52, 92, 130]) p.r(x, 22, 5, 74, O).r(x + 1, 22, 3, 74, DRVO.osnovno);
  p.r(17, 26, 35, 40, '#7a5a44').r(97, 26, 33, 40, '#7a5a44');
  // Police sa šalicama
  for (const [x, w] of [[18, 33], [98, 31]] as const) for (const y of [36, 48, 60]) {
    p.r(x, y, w, 2, DRVO.svijetlo);
    for (let k = x + 2; k < x + w - 4; k += 6) p.r(k, y - 4, 4, 4, (k + y) % 3 ? BIJELA : '#5f9ac4');
  }
  p.r(57, 26, 35, 70, O).r(58, 27, 33, 69, '#4f7a5a').r(62, 44, 25, 52, '#3a5a48');
  p.r(60, 29, 29, 13, O).r(61, 30, 27, 11, '#f3dfae');
  napisiZnakove(p, 'caj', 70, 31, CILI.osnovna);
  // Stol, stolci i čajnik
  p.r(16, 76, 34, 4, O).r(17, 77, 32, 2, BAMBUS.osnovni).r(31, 80, 4, 16, O).r(20, 68, 11, 8, O).r(21, 69, 9, 6, '#c98a4a').linija(31, 72, 52, 60, O).linija(31, 73, 52, 61, '#c98a4a').r(38, 72, 5, 4, O).r(39, 73, 3, 3, BIJELA);
  for (const x of [98, 116]) {
    p.r(x, 66, 3, 30, O).r(x + 1, 66, 1, 30, BAMBUS.svijetli).r(x, 80, 15, 4, O).r(x + 1, 81, 13, 2, BAMBUS.osnovni).r(x + 12, 82, 3, 14, O).r(x + 13, 82, 1, 13, BAMBUS.svijetli);
    for (let y = 68; y < 80; y += 4) p.r(x + 3, y, 5, 1, BAMBUS.osnovni);
  }
  for (const x of [40, 106]) visiLampion(p, x, 24, '#e8963c', 13);
}

export function nacrtajSvjetlaCajane(p: Platno): void {
  p.r(17, 26, 35, 40, '#ffc87840').r(97, 26, 33, 40, '#ffc87840').r(62, 44, 25, 52, '#ffc87850');
  for (const x of [40, 106]) p.krug(x, 30, 11, '#ffb34738').krug(x, 30, 4, '#ffe9a8');
}

/** Vrući lonac: crven, dvostruk i vidljiv iz susjednog grada. */
export function nacrtajLonac(p: Platno): void {
  p.r(6, 30, 118, 60, O).r(7, 31, 116, 59, CILI.tamna);
  for (let x = 12; x < 120; x += 12) p.r(x, 31, 1, 59, '#7a1c26');
  krov(p, 2, 14, 126, 17, CRIJEP);
  // Divovski lonac na krovu
  p.r(38, 4, 54, 20, O).r(39, 5, 52, 18, '#8a8fa0').r(39, 5, 52, 3, '#c9cfdc').r(32, 8, 7, 5, O).r(91, 8, 7, 5, O).r(42, 1, 46, 6, O).r(43, 2, 22, 4, CILI.svijetla).r(65, 2, 22, 4, '#f3e3b8').r(64, 1, 2, 6, O);
  for (const x of [48, 55, 60]) p.r(x, 2, 3, 1, '#ffd0a0');
  // Izlog i natpis
  p.r(14, 38, 58, 40, O).r(15, 39, 56, 38, '#ffd98c');
  for (const x of [24, 43, 62]) p.r(x - 7, 62, 15, 9, O).r(x - 6, 63, 13, 7, '#6c6e7a').r(x - 6, 63, 13, 2, CILI.svijetla).r(x - 2, 50, 2, 9, '#ffffffa0').r(x + 2, 46, 2, 10, '#ffffff70');
  p.r(80, 38, 34, 52, O).r(81, 39, 32, 51, '#5a2430').r(82, 40, 14, 50, CILI.osnovna).r(98, 40, 14, 50, CILI.osnovna).r(93, 62, 2, 4, '#ffd66a').r(99, 62, 2, 4, '#ffd66a');
  // Vijenac od čilija
  for (let i = 0; i < 9; i++) p.r(74, 40 + i * 4, 4, 4, i % 2 ? CILI.osnovna : CILI.svijetla).r(75, 39 + i * 4, 1, 1, BAMBUS.osnovni);
  p.r(22, 77, 42, 13, O).r(23, 78, 40, 11, '#f3dfae').tekst('LJUTO', 30, 77, CILI.tamna);
}

export function nacrtajSvjetlaLonca(p: Platno): void {
  p.r(15, 39, 56, 22, '#ffe9a870').krug(43, 52, 26, '#ffb34728').r(43, 2, 22, 4, '#ff8a5a').krug(65, 6, 20, '#ff6a4a24');
}

/** Hrpa svježe narezanog bambusa. */
export function nacrtajHrpu(p: Platno): void {
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) {
    const [x, y] = [7 + i * 9 + j * 4.5, 32 - j * 8];
    p.krug(x, y, 5, O).krug(x, y, 4, BAMBUS.svijetli).krug(x, y, 2, '#e4f0b8').r(x, y, 1, 1, BAMBUS.tamni);
  }
  p.r(2, 36, 56, 3, O).r(3, 37, 54, 1, DRVO.svijetlo);
  lisce(p, 52, 12, 1);
  lisce(p, 55, 20, 1);
}

/** Platforma za spavanje: ograda, trava, natpis za tišinu i Knedla. */
export const PLATFORMA = { sirina: 208, visina: 104 };

export function nacrtajPlatformu(p: Platno): void {
  // Nadstrešnica
  for (const x of [8, 194]) stabljika(p, x, 16, 98, 6);
  krov(p, 0, 2, 206, 16, { osnovni: '#8a9a5a', svijetli: '#b8c878', tamni: '#6a7a48' });
  p.r(14, 18, 180, 60, '#86b46a').r(14, 18, 180, 5, '#5f8a4e');
  for (let x = 22; x < 192; x += 11) p.r(x, 20, 3, 56, x % 3 ? '#74a45c' : '#9ac47a');
  // Daske i trava
  p.r(10, 74, 188, 7, O).r(11, 75, 186, 5, DRVO.svijetlo).r(14, 81, 180, 23, O).r(15, 82, 178, 22, DRVO.osnovno);
  for (let x = 28; x < 190; x += 15) p.r(x, 82, 1, 22, DRVO.tamno);
  for (let x = 46; x < 146; x += 3) p.r(x, 70 + ((x * 7) % 4), 2, 5, x % 2 ? BAMBUS.osnovni : BAMBUS.svijetli);
  // Ploča: spava se
  p.r(158, 48, 30, 26, O).r(159, 49, 28, 24, '#27407a').r(166, 53, 14, 1, BIJELA).krug(173, 60, 6, BIJELA).krug(170, 58, 5, '#27407a').tekst('z', 176, 47, '#ffd66a').r(172, 74, 3, 8, O);
  p.r(16, 58, 17, 16, O).r(17, 59, 15, 14, '#5f9ac4').r(17, 59, 15, 2, '#a4d4e8');
}

/** Stajalište autobusa za brda. */
export function nacrtajStajaliste(p: Platno): void {
  p.r(8, 8, 3, 56, O).r(9, 9, 1, 54, '#c9cfdc').krug(9, 10, 9, O).krug(9, 10, 8, '#3f7ac4').r(5, 6, 9, 7, BIJELA).r(6, 7, 7, 3, '#3f7ac4').r(6, 13, 2, 1, BIJELA).r(11, 13, 2, 1, BIJELA);
  p.r(20, 46, 34, 4, O).r(21, 47, 32, 2, BAMBUS.svijetli).r(23, 50, 3, 14, O).r(48, 50, 3, 14, O).r(20, 34, 34, 3, O).r(21, 35, 32, 1, BAMBUS.osnovni).r(21, 37, 2, 9, O).r(51, 37, 2, 9, O);
}

/** Suvenir: šalica od bambusa, puna do ruba. */
export function nacrtajSalicu(p: Platno): void {
  p.r(7, 9, 17, 20, O).r(8, 10, 15, 18, BAMBUS.osnovni).r(8, 10, 3, 18, BAMBUS.svijetli).r(20, 10, 3, 18, BAMBUS.tamni).r(7, 18, 17, 1, BAMBUS.tamni).r(8, 19, 15, 1, BAMBUS.svijetli).r(8, 9, 15, 3, '#c98a3a').r(9, 9, 6, 1, '#ffd98c');
  p.r(24, 13, 5, 10, O).r(24, 15, 3, 6, '#00000000').r(24, 14, 4, 1, BAMBUS.svijetli).r(27, 14, 1, 8, BAMBUS.osnovni).r(24, 21, 4, 1, BAMBUS.tamni).izbrisi(24, 15, 3, 6);
  for (const x of [11, 16]) p.r(x, 3, 1, 4, '#ffffffb0').r(x + 1, 1, 1, 3, '#ffffff80');
}

/* ---------- Mini igra: tiho ---------- */

export const PANDA = { sirina: 150, visina: 136 };

/** Velika panda naslonjena na deblo; kadrovi: spava, udahne, trzne uhom, gleda. Ruka je zasebna slika. */
export function nacrtajPandu(p: Platno, kadar: number): void {
  const u = kadar === 1 ? 1 : 0;
  // Deblo iza leđa
  p.r(112, 60, 34, 74, O).r(113, 61, 32, 73, DRVO.osnovno).r(113, 61, 5, 73, DRVO.svijetlo).krug(129, 62, 17, O).krug(129, 62, 16, '#c9a06a').krug(129, 62, 11, '#b08a5a').krug(129, 62, 6, '#c9a06a');
  p.krug(84, 98 - u, 38 + u, O).krug(84, 98 - u, 37 + u, KRZNO.bijelo);
  for (let i = 0; i < 9; i++) p.r(62 + i * 5, 128 + (i % 2), 4, 2, KRZNO.sjena);
  // Noge
  for (const [x, y] of [[34, 122], [70, 125]] as const) p.krug(x, y, 14, O).krug(x, y, 13, KRZNO.crno).krug(x - 4, y - 4, 4, KRZNO.sjaj).krug(x - 3, y + 1, 5, '#8a7a94').krug(x - 9, y - 5, 2, '#8a7a94').krug(x - 3, y - 8, 2, '#8a7a94');
  // Ramena
  p.krug(66, 72, 15, O).krug(66, 72, 14, KRZNO.crno).krug(106, 76, 15, O).krug(106, 76, 14, KRZNO.crno).r(66, 62, 40, 20, KRZNO.crno);
  // Uši; lijevo se trzne prije nego što se probudi
  const trza = kadar === 2 ? [-5, 4] : [0, 0];
  p.krug(63 + trza[0]!, 17 + trza[1]!, 10, O).krug(63 + trza[0]!, 17 + trza[1]!, 9, KRZNO.crno).krug(106, 17, 10, O).krug(106, 17, 9, KRZNO.crno).krug(106, 18, 4, KRZNO.sjaj).krug(63 + trza[0]!, 18 + trza[1]!, 4, KRZNO.sjaj);
  p.krug(84, 42, 30, O).krug(84, 42, 29, KRZNO.bijelo).r(64, 62, 40, 5, KRZNO.sjena).krug(76, 26, 8, '#ffffff');
  for (const [x, s] of [[71, -1], [96, 1]] as const) {
    p.krug(x, 42, 8, KRZNO.crno).krug(x + s * 3, 46, 7, KRZNO.crno);
    if (kadar === 3) p.krug(x - 1, 42, 4, '#ffffff').krug(x - 2, 43, 2, O).r(x - 2, 41, 1, 1, '#ffffff');
    else p.r(x - 4, 43, 9, 1, '#c9c0d4').r(x - 3, 44, 7, 1, '#8a7a94');
  }
  p.r(80, 50, 8, 5, O).r(81, 50, 6, 1, '#7a6a7a').r(83, 55, 2, 3, O);
  if (kadar === 3) p.r(79, 59, 10, 2, O);
  else p.r(77, 58, 6, 1, O).r(84, 58, 6, 1, O).r(76, 57, 1, 1, O).r(90, 57, 1, 1, O);
  for (const x of [64, 101]) p.r(x, 52, 5, 2, '#f2b8b0');
}

/** Ruka preko kulena; kad gleda, stegne ga jače. */
export function nacrtajRuku(p: Platno, kadar: number): void {
  const d = kadar ? 3 : 0;
  p.r(16, 2, 26, 24, O).krug(16, 18 + d, 12, O).r(17, 3, 24, 22, KRZNO.crno).krug(16, 18 + d, 11, KRZNO.crno).r(18, 4, 20, 3, KRZNO.sjaj).krug(12, 14 + d, 3, KRZNO.sjaj);
  for (let i = 0; i < 4; i++) p.r(5 + i * 5, 27 + d, 3, 3, O).r(5 + i * 5, 27 + d, 2, 2, '#c9c0d4');
}

/** Kulen u naravnoj veličini, sa špagom koja viri prema Mati. */
export function nacrtajKulenVeliki(p: Platno): void {
  p.r(14, 1, 80, 16, O).r(12, 4, 84, 10, O).r(15, 2, 78, 14, '#a82a2f').r(13, 5, 82, 8, '#a82a2f').r(16, 3, 76, 3, '#dc5642').r(16, 13, 76, 2, '#7a1c26');
  for (const x of [28, 46, 64, 82]) p.r(x, 1, 2, 16, '#f3dba8').r(x + 1, 1, 1, 16, '#c9a874');
  p.r(6, 6, 9, 6, O).r(7, 7, 7, 4, '#f3dba8').r(0, 8, 7, 2, '#f3dba8').krug(54, 9, 4, '#e8b43c').krug(54, 9, 2, '#ffe27a');
}

/** Ograđeni prostor iznutra: gaj, daske i lišće koje šuška. */
export function nacrtajSobuPande(p: Platno): void {
  p.r(0, 0, 320, 180, '#8fc07a');
  const rnd = sijac(1411);
  for (let i = 0; i < 46; i++) p.r(rnd() * 320, 10, 3, 140, i % 2 ? '#7fb068' : '#a0cc88');
  for (const x of [8, 31, 58, 97, 132, 168, 201, 236, 271, 303]) {
    stabljika(p, x, 14, 146, 6);
    lisce(p, x + (x % 2 ? 6 : 0), 40 + (x % 30), x % 2 ? 1 : -1);
  }
  p.r(0, 146, 320, 34, O).r(0, 147, 320, 33, DRVO.svijetlo).r(0, 147, 320, 2, '#d9a878');
  for (const y of [155, 164, 173]) p.r(0, y, 320, 1, DRVO.osnovno);
  for (let x = 20, i = 0; x < 320; x += 47, i++) p.r(x + (i % 3) * 9, 147 + (i % 3) * 9, 1, 8, DRVO.osnovno);
  for (let i = 0; i < 26; i++) p.r(rnd() * 312, 149 + rnd() * 28, 6, 1, rnd() < 0.5 ? BAMBUS.osnovni : BAMBUS.svijetli);
}

/* ---------- Posao: bambus ---------- */

export function nacrtajStazu(p: Platno, krug: number): void {
  const rnd = sijac(1421);
  p.r(0, 0, krug, 165, '#b8dcc0');
  for (let x = 0; x < krug; x++) p.r(x, 62 - Math.round(Math.sin((x / krug) * Math.PI * 6) * 8), 1, 80, '#94c48a');
  for (let i = 0; i < krug / 24; i++) {
    const x = i * 24 + Math.floor(rnd() * 8);
    stabljika(p, x, 8 + Math.floor(rnd() * 20), 126, 5);
    lisce(p, x + 5, 26 + (i % 4) * 14, 1);
    lisce(p, x, 34 + (i % 3) * 16, -1);
  }
  p.r(0, 124, krug, 41, O).r(0, 125, krug, 40, '#c4b48a').r(0, 125, krug, 2, '#dccfa8');
  for (let i = 0; i < 160; i++) p.r(rnd() * (krug - 4), 129 + rnd() * 32, 2 + rnd() * 4, 1, rnd() < 0.5 ? '#a8966c' : '#dccfa8');
}

export function nacrtajStap(p: Platno, kadar: number): void {
  p.r(0, 0, 78, 5, O).r(1, 1, 76, 3, kadar ? '#8fc45a' : BAMBUS.osnovni).r(1, 1, 76, 1, BAMBUS.svijetli);
  for (let x = 14 + kadar * 7; x < 76; x += 18) p.r(x, 0, 1, 5, O).r(x + 1, 1, 1, 3, BAMBUS.svijetli);
  p.r(0, 1, 2, 3, '#e4f0b8').r(76, 1, 2, 3, '#e4f0b8');
}

/* ---------- Autobus kroz brda ---------- */

export const BUS_BRDA = { sirina: 268, visina: 92 };

/** Stari autobus: prtljaga, kokoši i jedan bicikl su na krovu. */
export function nacrtajBus(p: Platno): void {
  const y = 12;
  // Krov s prtljagom
  p.r(20, y - 2, 216, 3, O).r(28, y - 11, 34, 10, O).r(29, y - 10, 32, 8, '#c98a4a').r(38, y - 10, 2, 8, '#8a5a3f').r(66, y - 9, 22, 8, O).r(67, y - 8, 20, 6, '#5f8ac4').r(150, y - 12, 26, 11, O).r(151, y - 11, 24, 9, '#e3bb6a');
  for (let x = 153; x < 174; x += 4) p.r(x, y - 11, 1, 9, '#a8823f');
  p.r(182, y - 10, 34, 8, O).r(183, y - 9, 32, 6, '#d8564a').r(196, y - 9, 3, 6, '#f3dfae');
  p.r(3, y, 260, 64, O).r(1, y + 5, 265, 56, O).r(4, y + 1, 258, 62, '#e8dcb8').r(2, y + 6, 263, 54, '#e8dcb8').r(4, y + 1, 258, 3, BIJELA);
  p.r(2, y + 42, 263, 5, '#3f8a5a').r(2, y + 47, 263, 13, '#4fa06a').r(2, y + 47, 263, 1, '#8fd0a0');
  for (const x of [10, 58, 106, 154]) p.r(x - 2, y + 9, 46, 30, O).r(x - 1, y + 10, 44, 28, '#c9cfdc').izbrisi(x, y + 11, 42, 26).r(x + 20, y + 11, 2, 26, O);
  p.r(202, y + 9, 26, 50, O).r(203, y + 10, 24, 48, '#d4dce4').okvir(206, y + 13, 8, 30, '#8fd4e8', O).okvir(216, y + 13, 8, 30, '#8fd4e8', O);
  p.r(232, y + 9, 33, 30, O).izbrisi(233, y + 10, 26, 28).r(259, y + 10, 5, 28, '#8fd4e8');
  p.r(261, y + 49, 6, 7, O).r(262, y + 50, 4, 5, '#fff2c0').r(0, y + 48, 3, 7, '#e0453a').r(4, y + 60, 258, 4, '#a89c80');
  // Blato do prozora, uredno i ravnomjerno
  for (let i = 0; i < 44; i++) p.r(6 + ((i * 37) % 250), y + 52 + ((i * 5) % 9), 2 + (i % 3), 1, '#8a7a5a');
  for (const x of [48, 214]) p.krug(x, y + 67, 12, O).krug(x, y + 67, 10, '#2b2738').krug(x, y + 67, 5, '#c4c9d4').krug(x, y + 67, 1, O);
}

/** Šumovita brda, jedno iza drugoga, s oblacima među njima. */
export function nacrtajBrdaDaleko(p: Platno, krug: number): void {
  const val = (x: number, k: number, f = 0) => Math.sin((x / krug) * Math.PI * 2 * k + f);
  for (const [y, a, boja, f] of [[58, 18, '#b0cfc4', 0.4], [80, 15, '#8fb9a4', 2.2], [100, 11, '#6f9f88', 4.1]] as const) {
    for (let x = 0; x < krug; x++) {
      const v = Math.round(y - val(x, 3, f) * a - val(x, 7, f * 2) * a * 0.3);
      p.r(x, v, 1, 180 - v, boja);
      for (let k = 0; k < 16; k++) if ((x + k * 3) % 6 < k / 3) p.r(x, y + 14 + k, 1, 1, '#e4efe8');
    }
  }
}

export function nacrtajBrdaSredinu(p: Platno, krug: number): void {
  const val = (x: number, k: number, f = 0) => Math.sin((x / krug) * Math.PI * 2 * k + f);
  const y = (x: number) => 110 - Math.round(val(x, 2) * 14 + val(x, 5, 1) * 4);
  for (let x = 0; x < krug; x++) p.r(x, y(x), 1, 180 - y(x), '#5f9058').r(x, y(x), 1, 2, '#8fc07a');
  const rnd = sijac(1431);
  for (let i = 0; i < 70; i++) {
    const x = 6 + rnd() * (krug - 16);
    const dno = y(Math.round(x)) + 4 + rnd() * 34;
    p.krug(x, dno - 6, 6, '#3f6a48').krug(x, dno - 7, 5, i % 6 ? '#558a50' : '#8fae52').krug(x - 1, dno - 9, 2, '#8fc07a');
  }
  // Čajevi grmovi u redovima
  for (let s = 0; s < 3; s++) for (let x = 60 + s * 8; x < 200; x += 11) p.krug(x, 130 + s * 7, 4, '#3f6a48').krug(x, 129 + s * 7, 3, '#7fb85a');
}

/** Tri majmuna na odbojniku: jedan maše, jedan jede, a treći nosi tuđu kapu. */
export function nacrtajMajmune(p: Platno, kadar: number): void {
  p.r(0, 34, 116, 7, O).r(0, 35, 116, 5, '#c9cfdc').r(0, 37, 116, 1, '#8f97a8');
  for (const x of [8, 56, 102]) p.r(x, 41, 5, 11, O).r(x + 1, 41, 3, 10, '#8f97a8');
  [16, 52, 88].forEach((x, i) => {
    const mase = i === 0 && kadar;
    p.krug(x, 27, 8, O).krug(x, 27, 7, '#a8784a').r(x - 3, 25, 7, 9, '#d9b48a').linija(x + 7, 32, x + 13, 26, O).linija(x + 7, 33, x + 14, 26, '#a8784a');
    p.krug(x - 7, 13, 3, O).krug(x + 7, 13, 3, O).krug(x - 7, 13, 2, '#e0a890').krug(x + 7, 13, 2, '#e0a890').krug(x, 13, 7, O).krug(x, 13, 6, '#a8784a').r(x - 4, 12, 9, 6, '#e8b89a').r(x - 2, 13, 1, 2, O).r(x + 2, 13, 1, 2, O).r(x - 1, 17, 3, 1, '#7a3a3a');
    if (mase) p.r(x - 14, 8, 4, 14, O).r(x - 13, 9, 2, 13, '#a8784a').r(x - 14, 5, 4, 4, O).r(x - 13, 6, 2, 2, '#e8b89a');
    else p.r(x - 11, 24, 6, 4, O).r(x - 10, 25, 5, 2, '#a8784a');
    if (i === 1) p.r(x + 1, 20 - kadar, 9, 4, O).r(x + 2, 21 - kadar, 7, 2, '#ffd23f');
    if (i === 2) p.r(x - 6, 5, 13, 5, O).r(x - 5, 6, 11, 3, '#d8432f').r(x + 5, 8, 6, 3, O).r(x + 5, 9, 5, 1, '#d8432f');
  });
}

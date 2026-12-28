import { NEBA, OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const GRAD = { daleko: '#a596d8', dalekoRub: '#b9abe4', blizu: '#7a6cb4', blizuRub: '#9385cb', blizuSjena: '#6558a0', prozor: '#ffe1a0', tama: '#5c4f96' };
const NEON = ['#ff6f91', '#6fe0ff', '#ffc247', '#8ff0b0'];
const MORE = { gore: '#8c8fdc', sredina: '#7079cc', dolje: '#5a63b6', tamno: '#525aa8', sjaj: '#ffd2b4', ruza: '#e6a8d0' };
const GAT = { osnovni: '#4b4a78', tamni: '#3b3a63', svijetli: '#66659a', rub: '#a9a2d0', rubSjena: '#7f7ab0' };
const BRODA = { krem: '#fff1d0', bijela: '#ffffff', sjena: '#dccbb8', plava: '#2ba7b8', tamna: '#1c7a93', crta: '#7fdbe0', crvena: '#d8432f', staklo: '#bfeaf0', stakloSjena: '#6fb9cf', toplo: '#ffd98c' };

/** Obzor na moru; iznad njega je grad. */
const OBZOR = 108;
/** Rub gata; ispod njega se hoda. */
export const RUB_GATA = 146;

/* ---------- Pozadina: Hong Kong u zoru ---------- */

/** Neboder s prozorima; `vrh` je oblik krova. */
function neboder(p: Platno, x: number, vrhY: number, w: number, blizu: boolean, vrh: 'ravan' | 'kosi' | 'stube' | 'siljak', rnd: () => number): void {
  const boja = blizu ? GRAD.blizu : GRAD.daleko;
  const rub = blizu ? GRAD.blizuRub : GRAD.dalekoRub;
  p.r(x, vrhY, w, OBZOR - vrhY, boja).r(x, vrhY, 1, OBZOR - vrhY, rub);
  if (blizu) p.r(x + w - 2, vrhY, 2, OBZOR - vrhY, GRAD.blizuSjena);
  if (vrh === 'kosi') for (let i = 0; i < w; i++) p.r(x + i, vrhY - Math.round(((w - i) * 10) / w), 1, 11, i ? boja : rub);
  if (vrh === 'stube') p.r(x + 2, vrhY - 5, w - 4, 5, boja).r(x + 2, vrhY - 5, 1, 5, rub).r(x + 5, vrhY - 9, w - 10, 4, boja).r(x + Math.floor(w / 2), vrhY - 18, 1, 9, rub);
  if (vrh === 'siljak') {
    p.trapez(x + Math.floor(w / 2) - 1, 2, x, w, vrhY - 9, 9, boja).r(x + Math.floor(w / 2), vrhY - 16, 1, 8, rub);
  }
  for (let y = vrhY + 4; y < OBZOR - 4; y += 4) {
    for (let px = x + 3; px < x + w - 3; px += 3) if (rnd() < (blizu ? 0.3 : 0.12)) p.r(px, y, 1, 2, rnd() < 0.8 ? GRAD.prozor : GRAD.tama);
  }
}

/** Mala džunka crvenih jedara, daleko na moru. */
function dzunka(p: Platno, x: number, y: number): void {
  p.r(x + 8, y - 26, 1, 26, O).r(x + 21, y - 19, 1, 19, O);
  for (const [jx, jy, w, h] of [[2, 25, 12, 20], [17, 18, 9, 14]] as const) {
    p.trapez(x + jx + 3, w - 4, x + jx, w, y - jy, h, '#c9433a');
    for (let i = 3; i < h; i += 4) p.r(x + jx, y - jy + i, w, 1, '#8f2a35');
  }
  p.trapez(x - 2, 32, x + 3, 22, y - 3, 6, O).trapez(x, 28, x + 4, 20, y - 2, 4, '#8a5232').r(x - 2, y - 5, 5, 3, O).r(x + 26, y - 5, 4, 3, O);
}

/** Nebo, brda, neboderi i more. Sunce izlazi iznad pramca, gdje ga ništa ne zaklanja. */
export function nacrtajDaleko(p: Platno): void {
  const rnd = sijac(301);
  p.prijelaz(0, 0, 320, OBZOR, NEBA.zora);
  p.krug(296, 88, 15, '#ffdca0').krug(296, 88, 12, '#fff6d8');
  for (const [x, y, w] of [[214, 30, 38], [226, 33, 46], [262, 58, 30], [20, 22, 44], [34, 25, 40], [120, 40, 30]] as const) p.r(x, y, w, 1, '#ffe3e6').r(x + 6, y + 1, w - 14, 1, '#e9b8dc');

  for (let x = 0; x < 320; x++) {
    const y = Math.round(80 - 24 * Math.exp(-(((x - 150) / 88) ** 2)) - 8 * Math.sin(x / 23) + 2 * Math.sin(x / 6) + Math.max(0, x - 230) * 0.24);
    p.r(x, y, 1, OBZOR - y, '#b7a5e0').r(x, y, 1, 1, '#cdbdec');
  }
  const daleki = [[4, 74, 12], [22, 66, 10], [40, 78, 14], [61, 62, 11], [84, 72, 13], [104, 58, 12], [124, 68, 15], [150, 60, 11], [168, 70, 14], [192, 56, 12], [210, 68, 13], [236, 40, 12], [258, 58, 12], [312, 52, 11]] as const;
  daleki.forEach(([x, y, w], i) => neboder(p, x, y, w, false, i % 4 === 1 ? 'siljak' : 'ravan', rnd));
  const bliski = [
    [0, 84, 15, 'ravan'], [17, 70, 13, 'stube'], [33, 88, 17, 'ravan'], [52, 76, 13, 'kosi'], [68, 90, 14, 'ravan'], [86, 66, 17, 'stube'], [106, 84, 14, 'ravan'], [123, 74, 12, 'siljak'], [138, 88, 17, 'ravan'],
    [158, 72, 13, 'kosi'], [174, 86, 14, 'ravan'], [190, 66, 14, 'stube'], [207, 82, 13, 'ravan'], [222, 70, 13, 'kosi'], [242, 62, 13, 'stube'], [258, 74, 12, 'siljak'], [271, 84, 9, 'ravan'], [307, 78, 13, 'kosi'],
  ] as const;
  bliski.forEach(([x, y, w, vrh], i) => {
    neboder(p, x, y, w, true, vrh, rnd);
    // Neonski natpisi još gore, iako je već svanulo.
    if (i % 3 === 0) p.r(x + w - 5, y + 5, 2, 10, NEON[(i / 3) % NEON.length]!);
  });

  p.r(0, OBZOR, 320, 180 - OBZOR, MORE.gore).r(0, OBZOR, 320, 1, '#cbb4e6').r(0, 118, 320, 62, MORE.sredina).r(0, 132, 320, 48, MORE.dolje);
  for (let i = 0; i < 190; i++) {
    const y = OBZOR + 2 + Math.floor(rnd() * 38);
    p.r(rnd() * 310, y, 3 + (rnd() * (y - OBZOR)) / 4, 1, rnd() < 0.55 ? MORE.tamno : rnd() < 0.6 ? MORE.ruza : MORE.gore);
  }
  // Put sunca po vodi
  for (let y = OBZOR + 1; y < RUB_GATA; y += 2) {
    const pola = 5 + (y - OBZOR) * 0.35 + rnd() * 5;
    p.r(296 - pola, y, pola * 2, 1, y % 4 ? MORE.sjaj : '#fff1c8');
  }
  dzunka(p, 60, 124);
}

/** Odsjaji koji se izmjenjuju; tri kadra, da voda ne miruje. */
export const ODSJAJ = { sirina: 320, visina: 36 };
export function nacrtajOdsjaj(p: Platno, kadar: number): void {
  const rnd = sijac(310 + kadar);
  for (let i = 0; i < 34; i++) {
    const y = Math.floor(rnd() * ODSJAJ.visina);
    p.r(rnd() * 312, y, 2 + (rnd() * y) / 4, 1, rnd() < 0.5 ? MORE.sjaj : '#c9c4f4');
  }
}

/** Gat pred brodom: svijetao rub i tamne ploče na kojima se čita opis kartice. */
export function nacrtajGat(p: Platno): void {
  const rnd = sijac(302);
  const y = RUB_GATA;
  p.r(0, y, 320, 180 - y, GAT.osnovni).r(0, y - 1, 320, 1, O).r(0, y, 320, 3, GAT.rub).r(0, y + 3, 320, 1, GAT.rubSjena).r(0, y + 4, 320, 1, O);
  for (let x = 0; x < 320; x += 40) p.r(x, y, 1, 4, GAT.rubSjena);
  for (const [red, pomak] of [[y + 13, 0], [y + 23, 26]] as const) {
    p.r(0, red, 320, 1, GAT.tamni);
    for (let x = pomak; x < 320; x += 52) p.r(x, red - 9, 1, 9, GAT.tamni);
  }
  for (let i = 0; i < 60; i++) p.r(rnd() * 318, y + 6 + rnd() * 26, 1 + rnd() * 2, 1, rnd() < 0.6 ? GAT.tamni : GAT.svijetli);
}

/** Dvije bitve na gatu, za koje je vezan brod. */
export function nacrtajBitve(p: Platno): void {
  for (const [x, konop] of [[98, 33], [304, -16]] as const) bitva(p, x, RUB_GATA + 5, konop);
}

/** Stup za konop; `konop` kaže koliko daleko i na koju stranu je brod. */
function bitva(p: Platno, x: number, dno: number, konop: number): void {
  const duljina = Math.abs(konop);
  for (let i = 0; i <= duljina; i++) {
    const t = i / duljina;
    p.r(x + 4 + Math.sign(konop) * i, dno - 9 - Math.round(12 * t - 4 * Math.sin(t * Math.PI)), 2, 1, i % 3 ? '#e3cfa0' : '#a98f63');
  }
  p.r(x, dno - 11, 10, 4, O).r(x + 1, dno - 10, 8, 2, '#8a86b8').r(x + 2, dno - 8, 6, 9, O).r(x + 3, dno - 8, 4, 8, '#5d5a8c').r(x + 3, dno - 8, 1, 8, '#8a86b8');
  p.r(x + 2, dno - 6, 6, 2, '#e3cfa0').r(x, dno, 10, 2, O);
}

/* ---------- Brod ---------- */

/** Zadnji brod za Split. Namjerno je obojen kao zadnji bus i zadnji avion. */
export const BROD = { sirina: 192, visina: 114 };
/** Koliko broda gat sakrije odozdo. */
export const GAZ = 5;

/** Kapetan na krilu mosta. Kadar 0 stoji, 1 i 2 maše. */
function kapetan(p: Platno, x: number, y: number, kadar: number): void {
  p.r(x, y + 7, 8, 9, O).r(x + 1, y + 8, 6, 8, '#33456e').r(x + 3, y + 9, 1, 1, '#ffc247').r(x + 3, y + 12, 1, 1, '#ffc247');
  p.r(x, y + 2, 8, 6, O).r(x + 1, y + 3, 6, 4, '#f0b080').r(x + 5, y + 4, 1, 1, O).r(x + 1, y + 6, 5, 1, '#e8e2ee');
  p.r(x - 1, y, 10, 3, O).r(x, y, 7, 2, '#ffffff').r(x, y + 2, 9, 1, '#27407a');
  if (!kadar) return;
  const dx = kadar === 1 ? 0 : 2;
  p.r(x + 7, y + 6, 3, 4, O).r(x + 7 + dx, y + 1, 4, 7, O).r(x + 8 + dx, y + 4, 2, 4, '#33456e').r(x + 8 + dx, y + 2, 2, 2, '#f0b080');
}

function kontejner(p: Platno, x: number, y: number, boja: string, tamna: string): void {
  p.okvir(x, y, 22, 11, boja, O);
  for (let i = 3; i < 20; i += 3) p.r(x + i, y + 2, 1, 7, tamna);
}

/** Na mjestu kapetana stoji galeb. Tko vozi, ne piše nigdje. */
function galebNaMostu(p: Platno, x: number, y: number, gleda: boolean): void {
  p.r(x, y + 7, 11, 6, O).r(x - 2, y + 9, 4, 3, O).r(x + 1, y + 8, 9, 4, '#ffffff').r(x, y + 9, 6, 2, '#b9c4d4').r(x + 3, y + 13, 1, 3, '#e8963c').r(x + 6, y + 13, 1, 3, '#e8963c');
  const g = gleda ? -1 : 0;
  p.r(x + 6 + g, y + 2, 6, 7, O).r(x + 7 + g, y + 3, 4, 6, '#ffffff').r(x + 8 + g, y + 4, 1, 1, O);
  if (gleda) p.r(x + 2, y + 4, 4, 3, O).r(x + 2, y + 5, 3, 1, '#ffb63d');
  else p.r(x + 12, y + 4, 4, 3, O).r(x + 12, y + 5, 3, 1, '#ffb63d');
}

/** Kapetan u svom malom čamcu, za sliku na kojoj se napokon vidi tko je mahao. */
export function nacrtajMalogKapetana(p: Platno): void {
  p.pomaknuto(10, 0, (q) => kapetan(q, 0, 0, 1));
  p.trapez(0, 34, 4, 26, 15, 8, O).trapez(1, 32, 5, 24, 16, 6, '#e0453a').r(2, 16, 30, 2, '#fffaf0');
}

/** Pramac gleda udesno. Kadrovi 1 i 2: kapetan maše; 3 i 4: na njegovu je mjestu galeb. */
export function nacrtajBrod(p: Platno, kadar: number): void {
  const b = BRODA;
  // Dizalica i teret na pramčanoj palubi
  p.r(151, 20, 3, 48, O).r(152, 21, 1, 46, b.krem).linija(153, 24, 128, 44, O).linija(153, 25, 128, 45, '#ffc247').r(128, 45, 1, 6, O).r(126, 50, 5, 2, O);
  kontejner(p, 121, 57, '#e8643c', '#b8472f');
  kontejner(p, 144, 57, '#ffc247', '#cf8a2a');
  kontejner(p, 132, 46, '#5fae8a', '#3f7f68');

  // Dimnjak s malim suncem, kao na repu aviona
  p.trapez(49, 17, 46, 21, 6, 28, O).trapez(50, 15, 47, 19, 7, 26, b.plava).r(49, 6, 17, 6, O).r(50, 7, 15, 4, '#4a4660').krug(57, 20, 5, O).krug(57, 20, 4, '#ffc247').r(56, 18, 2, 1, '#fff6c9');

  // Kabine u dva kata
  p.r(18, 44, 98, 24, O).r(19, 45, 96, 22, b.krem).r(19, 45, 96, 2, b.bijela).r(19, 64, 96, 3, b.sjena);
  p.r(30, 30, 80, 15, O).r(31, 31, 78, 13, b.krem).r(31, 31, 78, 2, b.bijela).r(31, 42, 78, 2, b.sjena);
  for (let x = 24; x < 108; x += 11) p.okvir(x, 50, 7, 8, x % 3 ? b.toplo : b.staklo, O).r(x + 1, 55, 5, 2, x % 3 ? '#f0a95c' : b.stakloSjena);
  for (let x = 36; x < 72; x += 10) p.okvir(x, 34, 6, 6, x % 4 ? b.staklo : b.toplo, O);

  // Most: široko staklo i krilo na kojem stoji kapetan
  p.r(72, 12, 34, 19, O).r(73, 13, 32, 17, b.krem).r(70, 10, 39, 4, O).r(71, 11, 37, 2, b.bijela);
  p.okvir(77, 16, 28, 9, b.staklo, O).r(78, 21, 26, 3, b.stakloSjena).r(86, 16, 1, 9, O).r(95, 16, 1, 9, O).r(79, 17, 5, 1, b.bijela);
  p.r(104, 30, 17, 3, O).r(105, 31, 15, 1, b.krem);
  if (kadar > 2) galebNaMostu(p, 108, 15, kadar === 4);
  else kapetan(p, 109, 14, kadar);
  p.r(118, 22, 1, 9, O).r(106, 24, 15, 1, O).r(120, 22, 1, 9, O);
  // Jarbol sa zastavom na krmi mosta
  p.r(83, 0, 1, 11, O).r(80, 3, 7, 1, O);

  // Trup: krem, plavo pa crvena vodena crta
  const trup = [[2, 66], [128, 66], [158, 63], [189, 54], [171, 113], [10, 113], [3, 92]] as const;
  p.poligon(trup, () => O);
  p.poligon([[4, 68], [128, 68], [158, 65], [186, 56], [170, 113], [11, 113], [5, 92]], (_x, y) => {
    if (y >= 105) return b.crvena;
    if (y >= 103) return b.bijela;
    if (y >= 97) return b.tamna;
    if (y >= 79) return b.plava;
    if (y === 78) return b.crta;
    return y < 70 ? b.bijela : b.krem;
  });
  for (let x = 14; x < 118; x += 12) p.krug(x, 89, 3, O).krug(x, 89, 2, x % 5 ? b.staklo : b.toplo).r(x - 1, 88, 1, 1, b.bijela);
  p.tekst('MAESTRAL', 124, 81, b.krem);
  // Sidro u svom oku
  p.krug(169, 74, 3, O).krug(169, 74, 1, '#8a86b8').r(169, 76, 1, 8, O).r(166, 82, 7, 1, O).r(165, 80, 1, 2, O).r(173, 80, 1, 2, O);

  // Ograda na palubi
  p.r(4, 60, 14, 1, b.bijela).r(168, 53, 16, 1, b.bijela);
  for (const x of [4, 10, 16]) p.r(x, 60, 1, 6, b.bijela);
  for (const [x, h] of [[169, 8], [176, 5], [183, 3]] as const) p.r(x, 53, 1, h, b.bijela);

  // Signalne zastavice od jarbola preko dizalice do pramca, dovoljno visoko da kapetan vidi kamo maše
  const boje = ['#e8392f', '#ffffff', '#27407a', '#ffc247', '#5fae8a'];
  let redna = 0;
  for (const [x1, y1, x2, y2, objesen] of [[84, 1, 152, 20, 2], [153, 20, 186, 53, -3]] as const) {
    for (let x = x1; x <= x2; x++) {
      const t = (x - x1) / (x2 - x1);
      const y = Math.round(y1 + (y2 - y1) * t + objesen * Math.sin(t * Math.PI));
      p.r(x, y, 1, 1, O);
      if ((x - x1) % 9 === 4) p.trapez(x - 1, 5, x + 1, 1, y + 1, 5, boje[redna++ % boje.length]!);
    }
  }
}

/* ---------- Kulen, prijevozno sredstvo ---------- */

/** Prvak svijeta u brzini. Komisija ga vodi kao vozilo, pa ima kotače, tablicu i dvije medalje. */
export function nacrtajKulenNaKotacima(p: Platno): void {
  const medalja = (x: number, traka: string, sjaj: string) => {
    p.linija(x - 3, 3, x, 13, O).linija(x + 4, 3, x + 1, 13, O).linija(x - 2, 3, x, 12, traka).linija(x + 3, 3, x + 1, 12, sjaj).r(x - 1, 3, 4, 1, traka);
    p.krug(x, 16, 4, O).krug(x, 16, 3, '#ffc93f').r(x - 1, 14, 2, 1, '#fff6c9').r(x, 15, 1, 3, '#b87a1f');
  };
  // Špaga za vuču
  for (let i = 0; i < 9; i++) p.r(50 + i, 24 - Math.round(3 * Math.sin((i / 8) * Math.PI) * -1) - i, 1, 2, i % 3 ? '#f3dba8' : '#b09058');
  // Daska i kotači
  p.r(4, 21, 47, 5, O).r(5, 22, 45, 3, '#a5623f').r(5, 22, 45, 1, '#d98a5b');
  for (const x of [12, 42]) p.krug(x, 28, 5, O).krug(x, 28, 3, '#e8643c').krug(x, 28, 1, '#fff1d0');
  // Kulen leži i gleda naprijed
  p.r(6, 1, 39, 20, O).r(3, 3, 45, 16, O).r(1, 6, 49, 10, O);
  p.r(7, 2, 37, 18, '#a82a2f').r(4, 4, 43, 14, '#a82a2f').r(2, 7, 47, 8, '#a82a2f');
  p.r(8, 3, 34, 2, '#dc5642').r(5, 5, 6, 2, '#dc5642').r(7, 17, 37, 3, '#7f1f2c');
  for (const x of [11, 26, 40]) p.r(x, 1, 1, 19, '#f3dba8').r(x + 1, 1, 1, 19, '#c9a86a');
  p.r(50, 8, 4, 5, O).r(50, 9, 3, 3, '#f3dba8');
  medalja(20, '#2f63c4', '#5a8fe0');
  medalja(34, '#d8432f', '#ff8a72');
  // Tablica iz zapisnika
  p.okvir(13, 21, 28, 11, '#fffaf0', O).tekst('ST 1', 19, 20, '#27407a');
}

/* ---------- Put do tajnog levela ---------- */

/** Crveni lampion. Kadar 1 gori jače. */
export function nacrtajLampion(p: Platno, kadar: number): void {
  p.r(11, 0, 2, 7, O).r(7, 6, 10, 3, O).r(8, 7, 8, 1, '#ffc247');
  p.r(5, 9, 14, 17, O).r(3, 11, 18, 13, O).r(1, 14, 22, 7, O);
  p.r(6, 10, 12, 15, '#c4302f').r(4, 12, 16, 11, '#c4302f').r(2, 15, 20, 5, '#c4302f');
  p.r(8, 10, 8, 15, kadar ? '#ff8a4a' : '#e8543a').r(10, 11, 4, 13, kadar ? '#ffd98c' : '#ff9a5a');
  for (const x of [7, 16]) p.r(x, 10, 1, 15, '#8f2530');
  p.r(7, 26, 10, 3, O).r(8, 27, 8, 1, '#ffc247').r(11, 29, 2, 10, '#e8543a').r(10, 31, 1, 7, '#c4302f').r(13, 31, 1, 7, '#c4302f');
}

import { DRVO, krov, visiLampion } from './japan';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { napisiZnakove } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Opeka gradskih zidina: siva s ljubičastom sjenom, da se crveni lampioni istaknu. */
const ZIDINA = { osnovna: '#7c7888', svijetla: '#9a96a4', tamna: '#5f5b6c' };
const CRIJEP = { osnovni: '#4a5a5c', svijetli: '#75898a', tamni: '#354244' };
const CRVENA = { osnovna: '#b8352f', svijetla: '#d9564a', tamna: '#8a2a2c' };
const ZEMLJA = { osnovna: '#b58a5c', svijetla: '#cfa878', tamna: '#936c46', najtamnija: '#6e5038' };
/** Pečena glina ratnika. */
const GLINA = { osnovna: '#b08462', svijetla: '#cda27c', tamna: '#8a6248', najtamnija: '#6a4a3a' };

/* ---------- Kulise ---------- */

/** Zvonik s trostrukim krovom i četvrtasta pagoda sa sedam katova. */
export function nacrtajDaleko(p: Platno, sirina: number, svjetla = false): void {
  const zvonik = (x: number) => {
    if (svjetla) {
      for (const [y, w] of [[72, 40], [55, 30]] as const) p.r(x - w / 2, y, w, 7, '#ffb347').r(x - w / 2, y, w, 2, '#ffe08a');
      p.krug(x, 66, 26, '#ffb34726');
      return;
    }
    p.r(x - 32, 86, 64, 60, '#a08a94').r(x - 32, 86, 64, 2, '#bcaab0').krug(x, 112, 9, '#7c6876').r(x - 9, 112, 19, 30, '#7c6876');
    for (const [y, w] of [[72, 52], [55, 42]] as const) {
      p.r(x - w / 2 + 6, y, w - 12, 15, '#b86a62');
      for (let k = x - w / 2 + 8; k < x + w / 2 - 8; k += 6) p.r(k, y, 2, 15, '#9a504e');
      for (let k = 0; k < 7; k++) p.r(x - w / 2 - 3 + (6 - k) * 1.6, y - 7 + k, w + 6 - (6 - k) * 3.2, 1, k < 2 ? '#8fa8a0' : '#6d8a86');
    }
    for (let k = 0; k < 11; k++) p.r(x - k * 1.7, 38 + k, k * 3.4 + 1, 1, '#6d8a86');
    p.r(x - 1, 32, 2, 7, '#d9b04a');
  };
  const pagoda = (x: number) => {
    for (let k = 0; k < 7; k++) {
      const [y, w] = [98 - k * 11, 38 - k * 4];
      if (svjetla) {
        p.r(x - 2, y + 4, 5, 5, '#ffd98c');
        continue;
      }
      p.r(x - w / 2, y, w, 12, '#b39a82').r(x - w / 2, y, 3, 12, '#c9b298').r(x - w / 2 - 2, y - 1, w + 4, 2, '#8f7a68').r(x - 2, y + 4, 5, 6, '#7a6658');
    }
    if (!svjetla) p.r(x - 3, 26, 7, 6, '#8f7a68').r(x, 20, 1, 7, '#8f7a68');
  };
  if (!svjetla) {
    for (let x = 0; x < sirina; x++) {
      const y = 86 - Math.round(Math.sin(x * 0.013 + 2) * 9 + Math.sin(x * 0.041) * 3);
      p.r(x, y, 1, 180 - y, '#cdb5a8').r(x, y + 16, 1, 164 - y, '#bfa39a');
    }
    const rnd = sijac(1301);
    for (let x = 0; x < sirina; x += 18 + rnd() * 16) {
      const [w, y] = [20 + rnd() * 16, 98 + rnd() * 9];
      p.r(x + 2, y + 5, w - 4, 80, '#a8918f').trapez(x + 4, w - 8, x - 1, w + 2, y, 6, '#84808c');
    }
  }
  zvonik(118);
  pagoda(292);
  zvonik(430);
}

const NISKE = [40, 150, 262, 371, 486, 590, 700] as const;

/** Gradske zidine u cijeloj duljini, a uz njih niske lampiona. */
export function nacrtajSredinu(p: Platno, sirina: number, svjetla = false): void {
  if (!svjetla) {
    const rnd = sijac(1303);
    p.r(0, 88, sirina, 92, O).r(0, 89, sirina, 91, ZIDINA.osnovna).r(0, 89, sirina, 2, ZIDINA.svijetla).r(0, 97, sirina, 2, ZIDINA.tamna);
    for (let x = 2; x < sirina; x += 15) p.r(x, 79, 10, 10, O).r(x + 1, 80, 8, 10, ZIDINA.osnovna).r(x + 1, 80, 8, 1, ZIDINA.svijetla).r(x + 4, 84, 2, 3, O);
    for (let y = 103; y < 146; y += 6) {
      p.r(0, y, sirina, 1, ZIDINA.tamna);
      for (let x = (y % 4) * 5; x < sirina; x += 17) p.r(x, y, 1, 6, ZIDINA.tamna);
    }
    for (let i = 0; i < sirina / 6; i++) p.r(rnd() * sirina, 101 + rnd() * 42, 8, 4, rnd() < 0.5 ? '#86829270' : '#6f6b7c70');
  }
  for (const x of NISKE) {
    if (!svjetla) p.r(x, 94, 1, 1, O);
    for (let i = 0; i < 5; i++) {
      const lx = x + i * 13;
      const ly = 98 + Math.round(Math.sin((i / 4) * Math.PI) * 7);
      if (svjetla) p.krug(lx, ly + 6, 9, '#ff7a4a2c').krug(lx, ly + 6, 4, '#ffcf7a');
      else {
        if (i < 4) p.linija(lx, ly - 3, lx + 13, 95 + Math.round(Math.sin(((i + 1) / 4) * Math.PI) * 7), O);
        visiLampion(p, lx, ly, DRVO.crveno, 12);
      }
    }
  }
}

/** Ulica od sivih ploča, a od nalazišta nadalje nabijena zemlja. */
export const OD_NALAZISTA = 752;

export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1305);
  p.r(0, 142, sirina, 38, O).r(0, 143, sirina, 37, '#8d8896').r(0, 143, sirina, 2, '#aaa6b2');
  for (const [y, h, w] of [[147, 7, 22], [154, 8, 28], [162, 9, 34], [171, 9, 40]] as const) {
    p.r(0, y, sirina, 1, '#726d7c');
    for (let x = -Math.floor(rnd() * w); x < sirina; x += w) p.r(x, y, 1, h, '#726d7c').r(x + 1, y + 1, w - 1, h - 1, rnd() < 0.3 ? '#99949f' : '#00000000');
  }
  const od = OD_NALAZISTA;
  p.r(od, 143, sirina - od, 37, ZEMLJA.osnovna).r(od, 143, sirina - od, 2, ZEMLJA.svijetla).r(od - 4, 143, 4, 37, O).r(od - 3, 143, 2, 37, '#c9c4b8');
  for (let i = 0; i < 220; i++) p.r(od + rnd() * (sirina - od - 6), 147 + rnd() * 31, 2 + rnd() * 5, 1, rnd() < 0.5 ? ZEMLJA.svijetla : ZEMLJA.tamna);
}

/* ---------- Ratnici ---------- */

export const RATNIK = { sirina: 26, visina: 44 };
/** Što ratnik ima na ramenima i što mu viri iza njih. Samo je jedna kombinacija Matina. */
export const TRAKE = ['nema', 'zelene', 'smede'] as const;
export const IZA = ['nista', 'kulen', 'svitak', 'strijele'] as const;
export const KADAR_TAMA = TRAKE.length * IZA.length;
export const kadarRatnika = (trake: (typeof TRAKE)[number], iza: (typeof IZA)[number]) => TRAKE.indexOf(trake) * IZA.length + IZA.indexOf(iza);

/** Ratnik od terakote sprijeda, na postolju. */
export function ratnik(p: Platno, trake: (typeof TRAKE)[number], iza: (typeof IZA)[number], zmiri = false): void {
  const g = GLINA;
  // Ono što viri iza desnog ramena
  if (iza === 'kulen') p.r(18, 4, 6, 13, O).r(19, 5, 4, 12, '#a82a2f').r(19, 7, 4, 1, '#f3dba8').r(19, 11, 4, 1, '#f3dba8').r(20, 3, 2, 2, '#f3dba8').r(19, 5, 1, 9, '#dc5642');
  if (iza === 'svitak') p.r(18, 4, 6, 13, O).r(19, 5, 4, 12, '#d9c48a').r(19, 8, 4, 1, '#a8823f').r(19, 12, 4, 1, '#a8823f').r(19, 5, 1, 9, '#f3e3b8');
  if (iza === 'strijele') for (const [x, y] of [[18, 5], [21, 3]] as const) p.r(x, y, 3, 14, O).r(x + 1, y + 1, 1, 13, '#c9a06a').r(x, y, 3, 3, '#a82a2f');
  // Postolje, noge i skut
  p.r(3, 39, 20, 5, O).r(4, 40, 18, 3, ZEMLJA.tamna).r(4, 40, 18, 1, ZEMLJA.osnovna);
  p.r(7, 33, 5, 7, O).r(14, 33, 5, 7, O).r(8, 33, 3, 6, g.tamna).r(15, 33, 3, 6, g.tamna).r(7, 37, 5, 2, g.najtamnija).r(14, 37, 5, 2, g.najtamnija);
  p.trapez(6, 14, 4, 18, 26, 9, O).trapez(7, 12, 5, 16, 26, 8, g.tamna);
  for (let x = 7; x < 20; x += 4) p.r(x, 28, 1, 5, g.najtamnija);
  // Oklop od pločica
  p.r(5, 14, 16, 14, O).r(6, 15, 14, 12, g.osnovna);
  for (let y = 16; y < 27; y += 3) for (let x = 6 + (y % 2); x < 20; x += 3) p.r(x, y, 2, 2, g.svijetla).r(x + 1, y + 1, 1, 1, g.tamna);
  // Ruke
  for (const x of [2, 20]) p.r(x, 15, 4, 14, O).r(x + 1, 16, 2, 9, g.osnovna).r(x + 1, 16, 2, 2, g.svijetla).r(x + 1, 25, 2, 3, g.svijetla);
  // Glava s pundom ustranu, kakva pristaje vojniku
  p.r(8, 3, 10, 12, O).r(9, 4, 8, 10, g.svijetla).r(9, 4, 8, 3, g.tamna).r(10, 0, 5, 5, O).r(11, 1, 3, 3, g.tamna).r(9, 14, 8, 2, g.najtamnija).r(16, 7, 1, 6, g.osnovna);
  p.r(10, 8, 2, zmiri ? 1 : 2, zmiri ? g.tamna : O).r(14, 8, 2, zmiri ? 1 : 2, zmiri ? g.tamna : O).r(10, 7, 2, 1, g.tamna).r(14, 7, 2, 1, g.tamna).r(12, 9, 1, 2, g.osnovna).r(11, 11, 4, 1, g.najtamnija).r(12, 13, 2, 1, g.najtamnija);
  if (trake !== 'nema') {
    const [boja, svijetla] = trake === 'zelene' ? ['#3fa87c', '#8fe8bc'] : ['#7a4a2a', '#a8703f'];
    for (const x of [7, 16]) p.r(x, 15, 3, 11, O).r(x, 15, 2, 11, boja!).r(x, 15, 1, 11, svijetla!);
  }
}

/** Svaki kadar je jedna kombinacija; zadnji je samo obris u mraku. */
export function nacrtajRatnika(p: Platno, kadar: number): void {
  if (kadar < KADAR_TAMA) {
    ratnik(p, TRAKE[Math.floor(kadar / IZA.length)]!, IZA[kadar % IZA.length]!);
    return;
  }
  p.r(3, 39, 20, 5, '#3a3044').r(6, 26, 14, 14, '#3a3044').r(2, 14, 22, 14, '#3a3044').r(8, 3, 10, 12, '#3a3044').r(10, 0, 5, 5, '#3a3044').r(9, 4, 1, 9, '#4e4258').r(3, 15, 1, 10, '#4e4258').r(4, 40, 18, 1, '#4e4258');
}

/** Pravi ratnik izgleda kao i svi. Samo što trepne. */
export function nacrtajPravog(p: Platno, kadar: number): void {
  ratnik(p, 'nema', 'nista', kadar === 1);
  p.r(1, 38, 24, 1, '#ffd66a60');
}

/* ---------- Predmeti ---------- */

/** Gradska vrata: luk u zidini i dvokatna kula iznad njega. */
export function nacrtajVrata(p: Platno): void {
  p.r(0, 62, 156, 64, O).r(1, 63, 154, 63, ZIDINA.osnovna).r(1, 63, 154, 2, ZIDINA.svijetla);
  for (let y = 71; y < 126; y += 6) {
    p.r(1, y, 154, 1, ZIDINA.tamna);
    for (let x = 1 + (y % 4) * 4; x < 155; x += 15) p.r(x, y, 1, 6, ZIDINA.tamna);
  }
  for (let x = 1; x < 150; x += 15) p.r(x, 54, 10, 10, O).r(x + 1, 55, 8, 9, ZIDINA.osnovna).r(x + 1, 55, 8, 1, ZIDINA.svijetla);
  p.krug(78, 92, 22, ZIDINA.svijetla).krug(78, 92, 20, O).r(58, 92, 41, 34, O).krug(78, 92, 19, '#3a3040').r(59, 92, 39, 34, '#3a3040').r(68, 100, 21, 26, '#8d7c7c').krug(78, 100, 10, '#8d7c7c');
  for (const [y, w] of [[38, 104], [16, 82]] as const) {
    p.r(78 - w / 2 + 6, y, w - 12, 18, O).r(78 - w / 2 + 7, y, w - 14, 17, CRVENA.osnovna);
    for (let x = 78 - w / 2 + 11; x < 78 + w / 2 - 12; x += 12) p.r(x, y + 1, 3, 16, CRVENA.svijetla).r(x + 5, y + 4, 5, 9, '#5a2f34').r(x + 7, y + 4, 1, 9, '#a8752a');
    krov(p, 78 - w / 2 - 4, y - 12, w + 8, 14, CRIJEP);
  }
  p.r(62, 64, 33, 14, O).r(63, 65, 31, 12, '#27407a');
  napisiZnakove(p, 'xian', 68, 66, '#ffd66a', true);
  for (const x of [22, 44, 112, 134]) visiLampion(p, x, 76, DRVO.crveno, 18);
}

export function nacrtajSvjetlaVrata(p: Platno): void {
  for (const x of [22, 44, 112, 134]) p.krug(x, 85, 13, '#ff6a4a38').krug(x, 85, 5, '#ffd98c');
  for (const [y, w] of [[38, 104], [16, 82]] as const) for (let x = 78 - w / 2 + 11; x < 78 + w / 2 - 12; x += 12) p.r(x + 5, y + 4, 5, 9, '#ffc26a');
}

/** Niska lampiona između dvaju stupova. */
export function nacrtajNisku(p: Platno): void {
  for (const x of [1, 116]) p.r(x, 4, 4, 86, O).r(x + 1, 5, 2, 85, DRVO.osnovno).r(x - 1, 2, 6, 4, O).r(x, 3, 4, 2, '#e8b43c');
  for (let i = 0; i <= 111; i++) p.r(5 + i, 9 + Math.round(Math.sin((i / 111) * Math.PI) * 9), 1, 1, O);
  for (const [i, x] of [18, 39, 60, 81, 102].entries()) visiLampion(p, x, 13 + Math.round(Math.sin(((x - 5) / 111) * Math.PI) * 9), i % 2 ? '#e8963c' : DRVO.crveno, 17);
}

export function nacrtajSvjetlaNiske(p: Platno): void {
  for (const x of [18, 39, 60, 81, 102]) {
    const y = 21 + Math.round(Math.sin(((x - 5) / 111) * Math.PI) * 9);
    p.krug(x, y, 13, '#ff8a4a30').krug(x, y, 5, '#ffdf9a');
  }
}

/** Peć s lepinjama punjenim mesom. Mate zna kako se to zove kod kuće. */
export function nacrtajStandLepinje(p: Platno): void {
  p.r(6, 16, 4, 60, O).r(80, 16, 4, 60, O).r(7, 16, 2, 59, DRVO.osnovno).r(81, 16, 2, 59, DRVO.osnovno);
  for (let i = 0; i < 9; i++) p.r(1 + i * 10, 4, 10, 14, O).r(1 + i * 10, 5, 9, 12, i % 2 ? '#f3dfae' : '#d98a3c');
  p.r(0, 3, 91, 2, O).r(4, 46, 82, 6, O).r(5, 47, 80, 4, DRVO.svijetlo).r(7, 52, 76, 24, O).r(8, 53, 74, 22, '#8a5a3f');
  for (let x = 13; x < 80; x += 11) p.r(x, 53, 1, 22, '#6b4432');
  // Okrugla peć
  p.r(12, 28, 30, 19, O).r(13, 29, 28, 17, '#6c6a78').r(13, 29, 28, 2, '#8d8b9a').krug(27, 39, 6, O).krug(27, 39, 5, '#ff8a3c').krug(27, 41, 3, '#ffd66a').r(24, 18, 6, 11, O).r(25, 19, 4, 10, '#6c6a78');
  for (const [x, y] of [[50, 42], [62, 42], [74, 42], [56, 36], [68, 36], [62, 30]] as const) p.r(x - 6, y - 2, 13, 7, O).r(x - 5, y - 1, 11, 2, '#eec48a').r(x - 5, y + 1, 11, 1, '#8a4a2f').r(x - 5, y + 2, 11, 2, '#dba668');
}

/** Rezanci Majstorice Jin: tijesto visi, lonac se puši. */
export function nacrtajStandTijesta(p: Platno): void {
  p.r(8, 20, 100, 70, O).r(9, 21, 98, 69, '#f0dcae').r(9, 21, 98, 26, '#5a3f3a');
  krov(p, 2, 4, 112, 17, CRIJEP);
  p.r(38, 24, 40, 15, O).r(39, 25, 38, 13, CRVENA.osnovna).r(39, 25, 38, 1, '#ffd66a').r(39, 37, 38, 1, '#ffd66a');
  napisiZnakove(p, 'tijesto', 53, 27, '#ffd66a');
  // Tijesto na prečki
  p.r(14, 42, 24, 2, O);
  for (let x = 15; x < 37; x += 2) p.r(x, 43, 1, 17 + ((x * 5) % 6), '#fff2d0');
  p.r(4, 62, 108, 6, O).r(5, 63, 106, 4, DRVO.svijetlo).r(7, 68, 102, 22, O).r(8, 69, 100, 20, CRVENA.tamna);
  for (let x = 13; x < 98; x += 13) p.r(x, 71, 9, 16, CRVENA.osnovna).r(x, 71, 9, 1, CRVENA.svijetla);
  p.r(78, 48, 26, 15, O).r(79, 49, 24, 13, '#4a4a58').r(79, 49, 24, 3, '#f3e3b8').r(75, 52, 4, 4, O).r(103, 52, 4, 4, O);
  for (const [x, y] of [[84, 38], [90, 33], [97, 39]] as const) p.r(x, y, 2, 7, '#ffffff90').r(x + 1, y - 5, 2, 5, '#ffffff60');
  p.krug(54, 59, 5, O).krug(54, 59, 4, '#fff2d0').r(46, 60, 17, 3, O).r(47, 60, 15, 2, BIJELA);
}

export function nacrtajSvjetlaTijesta(p: Platno): void {
  p.r(9, 21, 98, 41, '#ffc87840').r(39, 25, 38, 13, '#c4392f').r(39, 25, 38, 1, '#ffd66a').r(39, 37, 38, 1, '#ffd66a');
  napisiZnakove(p, 'tijesto', 53, 27, '#ffe9a8');
}

/** Stol za slaganje: ratnik koji je zasad uglavnom popis dijelova. */
export function nacrtajStol(p: Platno): void {
  p.r(2, 32, 88, 5, O).r(3, 33, 86, 3, '#c9d3dc').r(8, 37, 4, 20, O).r(80, 37, 4, 20, O).r(9, 37, 2, 19, '#8f97a8').r(81, 37, 2, 19, '#8f97a8');
  // Trup, glava bez nosa, ruka i hrpica krhotina s brojevima
  p.r(10, 14, 18, 19, O).r(11, 15, 16, 17, GLINA.osnovna);
  for (let y = 16; y < 31; y += 3) for (let x = 12; x < 26; x += 3) p.r(x, y, 2, 2, GLINA.svijetla);
  p.linija(20, 15, 15, 31, O);
  p.r(33, 20, 11, 13, O).r(34, 21, 9, 11, GLINA.svijetla).r(34, 21, 9, 3, GLINA.tamna).r(36, 26, 2, 1, O).r(40, 26, 2, 1, O).r(36, 30, 5, 1, GLINA.najtamnija).r(37, 17, 5, 4, O).r(38, 18, 3, 3, GLINA.tamna);
  p.r(49, 27, 16, 6, O).r(50, 28, 14, 4, GLINA.osnovna).r(61, 28, 3, 4, GLINA.svijetla);
  for (const [x, y] of [[69, 29], [74, 28], [80, 29], [72, 24], [78, 24]] as const) p.r(x, y, 6, 5, O).r(x + 1, y + 1, 4, 3, (x + y) % 2 ? GLINA.osnovna : GLINA.svijetla).r(x + 2, y + 1, 1, 1, BIJELA);
  // Svjetiljka na ruci i ljepilo
  p.linija(86, 32, 86, 10, O).linija(86, 10, 70, 6, O).linija(87, 32, 87, 9, O).trapez(66, 6, 62, 14, 5, 6, O).trapez(67, 4, 63, 12, 6, 4, '#3f7a8a').r(65, 10, 8, 1, '#fff6c9');
}

/** Hala nad jamom: rovovi, i u njima ratnici u redovima do zadnjeg. */
export const HALA = { sirina: 300, visina: 116 };

export function nacrtajHalu(p: Platno): void {
  // Lučni krov s rešetkom
  for (let x = 0; x < 300; x++) {
    const y = 34 - Math.round(Math.sin((x / 299) * Math.PI) * 32);
    p.r(x, y, 1, 116 - y, '#e2d6c2').r(x, y, 1, 4, O).r(x, y + 1, 1, 2, '#7a8c9a').r(x, y + 9, 1, 1, '#9aa8b4');
    if (x % 14 < 1) p.r(x, y + 3, 1, 7, '#9aa8b4');
  }
  p.r(0, 34, 4, 82, O).r(296, 34, 4, 82, O).r(1, 35, 2, 81, '#7a8c9a').r(297, 35, 2, 81, '#7a8c9a');
  for (let x = 64; x < 230; x += 44) p.r(x, 26, 20, 13, '#c4d8e4').r(x + 9, 26, 2, 13, '#9aa8b4');
  // Zemlja i rovovi
  p.r(4, 50, 292, 66, ZEMLJA.osnovna).r(4, 50, 292, 2, ZEMLJA.svijetla);
  const red = (y: number, h: number, mali: boolean) => {
    p.r(4, y, 292, h, ZEMLJA.najtamnija).r(4, y, 292, 2, O);
    const korak = mali ? 13 : 27;
    for (let x = 9; x < 296 - korak + 4; x += korak) {
      if (mali) p.r(x, y - 3, 9, 14, O).r(x + 1, y + 3, 7, 8, GLINA.tamna).r(x + 2, y - 2, 5, 6, GLINA.osnovna).r(x + 3, y - 5, 3, 3, GLINA.najtamnija);
    }
  };
  red(58, 12, true);
  p.r(4, 70, 292, 5, ZEMLJA.osnovna).r(4, 70, 292, 1, ZEMLJA.svijetla);
  red(80, 12, true);
  p.r(4, 91, 292, 25, ZEMLJA.osnovna).r(4, 91, 292, 1, ZEMLJA.svijetla).r(4, 95, 292, 21, ZEMLJA.najtamnija).r(4, 95, 292, 1, O);
  for (const [i, x] of [10, 40, 70, 100, 176, 206, 236, 266].entries()) p.pomaknuto(x, 72, (q) => ratnik(q, 'nema', i === 2 ? 'strijele' : 'nista'));
  // Prazno mjesto na kojem je dotad stajao ruksak
  p.r(130, 111, 40, 5, O).r(131, 112, 38, 3, ZEMLJA.svijetla).r(148, 88, 3, 24, O).r(136, 78, 28, 13, O).r(137, 79, 26, 11, BIJELA).tekst('8001', 140, 79, CRVENA.osnovna);
  // Konop i stupići
  for (const x of [4, 72, 224, 292]) p.r(x, 100, 4, 16, O).r(x + 1, 101, 2, 14, '#e8b43c');
  for (const [x, w] of [[8, 64], [76, 148], [228, 64]] as const) for (let i = 0; i <= w; i++) p.r(x + i, 103 + Math.round(Math.sin((i / w) * Math.PI) * (w > 100 ? 8 : 5)), 1, 2, CRVENA.osnovna);
}

export function nacrtajSvjetlaHale(p: Platno): void {
  for (let x = 34; x < 290; x += 58) p.trapez(x - 4, 8, x - 24, 48, 24, 70, '#ffe9a824').r(x - 5, 20, 10, 4, '#fff6c9');
}

/** Suvenir: mali ratnik od gline, s nečim na leđima. */
export function nacrtajMalogRatnika(p: Platno): void {
  p.pomaknuto(3, -4, (q) => q.isjeceno(0, 4, 26, 32, (z) => ratnik(z, 'smede', 'kulen')));
  p.r(4, 28, 24, 4, O).r(5, 29, 22, 2, '#e8b43c');
}

/* ---------- Mini igra: jama ---------- */

/** Rovovi u kojima stoje kipovi; visine su mjesta za stopala. */
export function nacrtajJamu(p: Platno, redovi: readonly number[]): void {
  const rnd = sijac(1311);
  p.r(0, 0, 320, 180, '#4a3630');
  for (let i = 0; i < 420; i++) p.r(rnd() * 318, rnd() * 180, 1 + rnd() * 5, 1, rnd() < 0.5 ? '#5a4438' : '#3e2c2a');
  for (const y of redovi) {
    p.r(0, y - 9, 320, 13, '#2f2230').r(0, y - 9, 320, 1, O).r(0, y + 4, 320, 2, '#6e5240');
    for (let x = 4; x < 320; x += 23) p.r(x, y + 6, 12, 1, '#5a4438');
  }
}

/* ---------- Posao: rezanci ---------- */

export function nacrtajKuhinju(p: Platno): void {
  p.r(0, 0, 320, 165, '#e3bf8a');
  for (let x = 0; x < 320; x += 26) p.r(x, 0, 1, 104, '#cfa870').r(x + 1, 0, 1, 104, '#f0d2a0');
  p.r(0, 8, 320, 6, O).r(0, 9, 320, 4, DRVO.osnovno);
  // Zdjele na polici i natpis
  p.r(16, 58, 74, 5, O).r(17, 59, 72, 3, DRVO.svijetlo).r(236, 58, 68, 5, O).r(237, 59, 66, 3, DRVO.svijetlo);
  for (let i = 0; i < 4; i++) p.trapez(20 + i * 17, 14, 23 + i * 17, 8, 49, 9, O).trapez(21 + i * 17, 12, 24 + i * 17, 6, 50, 7, i % 2 ? '#4f7ab8' : BIJELA);
  for (let i = 0; i < 3; i++) p.r(242 + i * 21, 42, 14, 16, O).r(243 + i * 21, 43, 12, 14, ['#d8432f', '#e8b43c', '#6fa84f'][i]!).r(243 + i * 21, 43, 12, 3, '#f3e3c0');
  // Sredina zida je prazna, jer se ondje ispiše kako je prošlo.
  p.r(190, 18, 36, 25, O).r(191, 19, 34, 23, CRVENA.osnovna).r(192, 20, 32, 1, '#ffd66a').r(192, 40, 32, 1, '#ffd66a');
  p.uvecano(199, 21, 2, (q) => napisiZnakove(q, 'tijesto', 0, 0, '#ffd66a'));
  for (const x of [100, 118]) visiLampion(p, x, 18, DRVO.crveno, 20);
  // Pobrašnjena daska
  p.r(0, 128, 320, 37, O).r(0, 129, 320, 36, DRVO.svijetlo).r(0, 129, 320, 3, '#d9a878');
  const rnd = sijac(1321);
  for (let i = 0; i < 170; i++) p.r(40 + rnd() * 240, 133 + rnd() * 26, 2 + rnd() * 6, 1, '#fff6e4');
}

/* ---------- Spavaći vlak ---------- */

export const SPAVACI = { sirina: 340, visina: 112 };

/** Vagon u presjeku: kupe s krevetima na kat, hodnik sa stolićem i prozori kroz koje prolazi noć. */
export function nacrtajSpavaci(p: Platno): void {
  p.r(0, 6, 340, 88, O).r(1, 7, 338, 86, '#2f6a4a').r(1, 7, 338, 3, '#4f9a6a').r(1, 84, 338, 9, '#e8b43c').r(1, 88, 338, 5, '#2f6a4a');
  p.r(8, 14, 324, 70, O).r(9, 15, 322, 68, '#f0dfb8').r(9, 74, 322, 9, '#b56a4a').r(9, 74, 322, 1, O);
  for (let x = 14; x < 330; x += 12) p.r(x, 76, 8, 6, '#c47a58');
  // Prozori su prave rupe
  for (const [x, w] of [[52, 54], [160, 62], [246, 62]] as const) {
    p.r(x - 2, 24, w + 4, 32, O).r(x - 1, 25, w + 2, 30, '#c9d3dc').izbrisi(x + 1, 27, w - 2, 26);
    p.r(x - 4, 22, 8, 36, O).r(x - 3, 23, 6, 34, CRVENA.osnovna).r(x + w - 4, 22, 8, 36, O).r(x + w - 3, 23, 6, 34, CRVENA.osnovna);
    for (const zx of [x - 2, x + w - 2]) p.r(zx, 23, 1, 34, CRVENA.svijetla).r(zx + 2, 23, 1, 34, CRVENA.tamna);
  }
  // Kupe: dva kreveta i ljestve
  p.r(14, 15, 4, 68, O).r(15, 15, 2, 68, '#8f97a8').r(130, 15, 5, 68, O).r(131, 15, 3, 68, '#c9a06a');
  for (const [y, deka] of [[40, '#3f7a8a'], [70, '#d8743c']] as const) p.r(14, y, 117, 7, O).r(15, y + 1, 115, 2, BIJELA).r(15, y + 3, 115, 3, deka).r(20, y - 4, 22, 6, O).r(21, y - 3, 20, 4, '#ffffff');
  for (let y = 46; y < 72; y += 8) p.r(118, y, 11, 2, O);
  p.r(118, 40, 1, 34, O).r(128, 40, 1, 34, O);
  // Hodnik: stolić s termosicom i svjetiljka
  p.r(196, 60, 30, 4, O).r(197, 61, 28, 2, DRVO.svijetlo).r(209, 64, 4, 11, O).r(203, 48, 6, 13, O).r(204, 49, 4, 11, '#d8432f').r(214, 55, 7, 6, O).r(215, 56, 5, 4, BIJELA);
  for (const x of [74, 190, 276]) p.r(x, 15, 14, 4, O).r(x + 1, 15, 12, 3, '#fff2c0');
  // Podvozje
  for (const x of [32, 62, 262, 292]) p.krug(x, 99, 10, O).krug(x, 99, 8, '#4a4a58').krug(x, 99, 4, '#8f97a8');
  p.r(16, 94, 62, 4, O).r(246, 94, 62, 4, O).r(110, 94, 110, 8, O).r(111, 95, 108, 6, '#4a4a58');
}

/** Terasasta polja uz prugu. */
export function nacrtajTerase(p: Platno, krug: number): void {
  const val = (x: number, k: number, f = 0) => Math.sin((x / krug) * Math.PI * 2 * k + f);
  for (let s = 0; s < 7; s++) {
    for (let x = 0; x < krug; x++) {
      const y = 86 + s * 9 - Math.round(val(x, 2, s * 0.5) * (13 - s * 1.4) + val(x, 5, s) * 2);
      p.r(x, y, 1, 180 - y, ['#7f9f6f', '#8fae74', '#a4bc78'][s % 3]!).r(x, y, 1, 1, '#c9d890').r(x, y + 1, 1, 1, '#6a8458');
    }
  }
}

/** Selo koje vježba za blagdan. */
export function nacrtajSelo(p: Platno): void {
  for (const [x, y, w] of [[4, 34, 44], [46, 26, 54], [98, 36, 40], [136, 28, 50]] as const) {
    p.r(x + 4, y + 9, w - 8, 60 - y, O).r(x + 5, y + 10, w - 10, 60 - y, '#e2d2b4').r(x + w / 2 - 4, y + 18, 8, 60, '#7a4a35').r(x + 9, y + 14, 6, 6, '#6a7a8a');
    krov(p, x, y, w, 11, CRIJEP);
  }
  for (let i = 0; i < 12; i++) visiLampion(p, 14 + i * 15, 16 + Math.round(Math.sin(i * 1.2) * 5), DRVO.crveno, 12);
}

export function nacrtajSvjetlaSela(p: Platno): void {
  for (let i = 0; i < 12; i++) p.krug(14 + i * 15, 22 + Math.round(Math.sin(i * 1.2) * 5), 8, '#ff7a4a38').krug(14 + i * 15, 22 + Math.round(Math.sin(i * 1.2) * 5), 4, '#ffdf9a');
  for (const [x, y] of [[13, 48], [55, 40], [107, 50], [145, 42]] as const) p.r(x, y, 6, 6, '#ffd98c');
}

/** Zidine izbliza, s konopom za lampione, i ulica ispred njih. */
export function nacrtajZidinu(p: Platno): void {
  const rnd = sijac(1331);
  p.r(0, 60, 320, 92, O).r(0, 61, 320, 91, ZIDINA.osnovna).r(0, 61, 320, 2, ZIDINA.svijetla);
  for (let x = 3; x < 320; x += 20) p.r(x, 48, 13, 13, O).r(x + 1, 49, 11, 13, ZIDINA.osnovna).r(x + 1, 49, 11, 1, ZIDINA.svijetla).r(x + 5, 54, 3, 4, O);
  for (let y = 69; y < 148; y += 8) {
    p.r(0, y, 320, 1, ZIDINA.tamna);
    for (let x = (y % 16) + 3; x < 320; x += 21) p.r(x, y, 1, 8, ZIDINA.tamna);
  }
  for (let i = 0; i < 46; i++) p.r(rnd() * 310, 70 + Math.floor(rnd() * 9) * 8, 10, 6, rnd() < 0.5 ? '#86829270' : '#6f6b7c70');
  for (let x = 0; x < 166; x++) p.r(x, 78 + Math.round(Math.abs(Math.sin(((x - 4) / 36) * Math.PI)) * 4), 1, 1, O);
  p.isjeceno(0, 142, 320, 38, (q) => nacrtajTlo(q, 320));
}

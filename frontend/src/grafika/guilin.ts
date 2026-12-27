import { DRVO, krov } from './japan';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const RIJEKA = { osnovna: '#6fb4ae', svijetla: '#a4d8cc', tamna: '#4f9492', pjena: '#e4f6ee' };
const BAMBUS = { osnovni: '#d4b45a', svijetli: '#f0d88a', tamni: '#a08038' };
const CRIJEP = { osnovni: '#6a5a58', svijetli: '#94807a', tamni: '#4a3e40' };

/** Krševita planina: strma sa svih strana i okrugla na vrhu, kao prst. */
function vrh(p: Platno, cx: number, tjeme: number, dno: number, w: number, boje: { osnovna: string; svijetla: string; tamna: string; stijena?: string }, sjeme: number): void {
  const rnd = sijac(sjeme);
  const h = dno - tjeme;
  for (let i = 0; i < h; i++) {
    const t = i / h;
    const pola = (w / 2) * Math.min(1, t ** 0.42 * 0.86 + t * t * 0.3) + Math.sin(i * 0.31 + sjeme) * 1.3;
    p.r(cx - pola, tjeme + i, pola * 2, 1, boje.osnovna).r(cx - pola, tjeme + i, Math.max(2, pola * 0.34), 1, boje.svijetla).r(cx + pola * 0.52, tjeme + i, pola * 0.48, 1, boje.tamna);
  }
  if (!boje.stijena) return;
  for (let i = 0; i < w / 7; i++) {
    const y = tjeme + h * (0.3 + rnd() * 0.55);
    p.r(cx - w * 0.32 + rnd() * w * 0.6, y, 2 + rnd() * 3, 6 + rnd() * 9, boje.stijena);
  }
  for (let i = 0; i < w / 2; i++) {
    const t = rnd();
    p.krug(cx + (rnd() - 0.5) * w * 0.7 * t ** 0.5, tjeme + h * t, 2, rnd() < 0.5 ? boje.svijetla : boje.tamna);
  }
}

const DALEKI = { osnovna: '#a9c9d0', svijetla: '#bcd8dc', tamna: '#98bac4' };
const SREDNJI = { osnovna: '#7fae9c', svijetla: '#9cc6ae', tamna: '#6a9888' };
const BLIZI = { osnovna: '#55905a', svijetla: '#7fb86a', tamna: '#3f7450', stijena: '#c4c9b4' };

/* ---------- Kulise ---------- */

/** Vrhovi u dva reda i rijeka u kojoj se zrcale. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(1501);
  const vrhovi = (y: number, od: number, raspon: number, boje: typeof DALEKI, razmak: number, sjeme: number) => {
    for (let x = -8; x < sirina + 20; x += razmak * (0.7 + rnd() * 0.6)) vrh(p, Math.round(x), Math.round(od + rnd() * raspon), y, razmak * (1 + rnd() * 0.5), boje, sjeme + Math.round(x));
  };
  vrhovi(112, 32, 34, DALEKI, 34, 3);
  for (let x = 0; x < sirina; x++) for (let k = 0; k < 16; k++) if ((x + k * 3) % 6 < k / 3) p.r(x, 97 + k, 1, 1, '#e8f2f0');
  vrhovi(116, 44, 40, SREDNJI, 46, 5);
  for (let x = 0; x < sirina; x++) for (let k = 0; k < 10; k++) if ((x * 3 + k * 5) % 7 < k / 2.6) p.r(x, 107 + k, 1, 1, '#e8f2f0');
  p.r(0, 116, sirina, 64, RIJEKA.osnovna).r(0, 116, sirina, 1, RIJEKA.svijetla);
  // Odraz: isti oblici naopako, izlomljeni valićima
  for (let x = 14; x < sirina; x += 38) for (let i = 0; i < 20; i++) if (i % 3 < 2) p.r(x - (13 - i * 0.5) + (i % 2) * 2, 118 + i, 26 - i, 1, '#5fa49c');
  for (let i = 0; i < 90; i++) p.r(rnd() * sirina, 118 + rnd() * 28, 5 + rnd() * 10, 1, rnd() < 0.5 ? RIJEKA.svijetla : RIJEKA.tamna);
}

export function nacrtajSredinu(p: Platno, sirina: number): void {
  // Samo nekoliko velikih vrhova, da između njih ostane rijeka
  for (const [x, t, w] of [[46, 30, 84], [120, 62, 58], [318, 44, 76], [382, 22, 92], [560, 52, 66], [640, 28, 96], [738, 58, 70]] as const) vrh(p, x, t, 134, w, BLIZI, x);
  for (const [od, w] of [[0, 168], [268, 176], [512, 280]] as const) {
    for (let x = od; x < Math.min(sirina, od + w); x++) {
      const y = 131 + Math.round(Math.sin(x * 0.12) * 1.5);
      p.r(x, y, 1, 7, '#6fa04e').r(x, y, 1, 1, '#a4cc6a').r(x, 138, 1, 2, '#c9bc8a');
    }
    for (let x = od + 6; x < od + w - 6; x += 13) p.r(x, 122, 2, 10, '#4a7a44').krug(x + 1, 120, 5, '#4a8a4a').krug(x, 118, 2, '#8fc46a');
  }
}

/** Obala: utabana zemlja, trava i rub vode iza nje. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1505);
  p.r(0, 143, sirina, 37, '#c4a878').r(0, 142, sirina, 1, O).r(0, 143, sirina, 3, '#8fb85a').r(0, 146, sirina, 1, '#6a9444');
  for (let x = 0; x < sirina; x += 3) if (rnd() < 0.55) p.r(x, 140 + rnd() * 2, 1, 4, rnd() < 0.5 ? '#8fb85a' : '#6a9444');
  for (let i = 0; i < sirina / 3; i++) p.r(rnd() * (sirina - 6), 149 + rnd() * 29, 2 + rnd() * 5, 1, rnd() < 0.5 ? '#dcc49a' : '#a88c60');
  for (let i = 0; i < sirina / 26; i++) p.krug(rnd() * sirina, 152 + rnd() * 26, 1 + Math.floor(rnd() * 2), rnd() < 0.5 ? '#b0a08a' : '#dcd0b8');
}

/* ---------- Predmeti ---------- */

/** Autobusni kolodvor: mali, drven i s previše cvijeća. Onaj za vlak je niz rijeku. */
export function nacrtajStanicu(p: Platno): void {
  p.r(8, 26, 116, 76, O).r(9, 27, 114, 75, '#e8d8b0').r(9, 78, 114, 24, '#a87a54');
  for (let x = 18; x < 120; x += 10) p.r(x, 78, 1, 24, '#8a5f40');
  krov(p, 2, 6, 128, 20, CRIJEP);
  p.r(46, 48, 38, 54, O).r(47, 49, 36, 53, '#5a7a6a').r(64, 49, 2, 53, O).okvir(50, 54, 12, 20, '#a4d4e0', O).okvir(68, 54, 12, 20, '#a4d4e0', O);
  for (const x of [16, 94]) {
    p.okvir(x, 46, 22, 22, '#a4d4e0', O).r(x + 10, 47, 1, 20, O).r(x - 2, 68, 26, 6, O).r(x - 1, 69, 24, 4, '#c9703c');
    for (let k = 0; k < 5; k++) p.krug(x + 1 + k * 5, 67, 2, ['#e8407a', '#ffd23f', '#ff8a5a'][k % 3]!).r(x + 1 + k * 5, 68, 1, 1, '#5f9a44');
  }
  p.r(34, 31, 62, 13, O).r(35, 32, 60, 11, '#27407a').tekst('AUTOBUSI', 45, 32, BIJELA);
}

export function nacrtajSvjetlaStanice(p: Platno): void {
  for (const x of [17, 95]) p.r(x, 47, 9, 20, '#ffd98c').r(x + 11, 47, 9, 20, '#ffd98c');
  p.r(51, 55, 10, 18, '#ffd98c').r(69, 55, 10, 18, '#ffd98c').krug(65, 60, 24, '#ffb34724');
}

/** Slikar Luo ima štafelaj, a brdo stoji mirno. */
export function nacrtajStafelaj(p: Platno): void {
  p.linija(10, 60, 22, 4, O).linija(11, 60, 23, 4, DRVO.svijetlo).linija(42, 60, 30, 4, O).linija(41, 60, 29, 4, DRVO.svijetlo).r(25, 40, 3, 20, O);
  p.r(4, 8, 44, 34, O).r(5, 9, 42, 32, BIJELA).r(5, 30, 42, 11, '#c4e0dc');
  for (const [x, t, w] of [[14, 15, 13], [27, 12, 15], [39, 19, 11]] as const) for (let i = 0; i < 31 - t; i++) p.r(x - (w / 2) * Math.min(1, (i / 14) ** 0.5), t + i, w * Math.min(1, (i / 14) ** 0.5), 1, x === 27 ? '#6a9888' : '#94bcac');
  p.r(2, 41, 48, 4, O).r(3, 42, 46, 2, DRVO.svijetlo).r(8, 38, 4, 4, '#e8407a').r(15, 38, 4, 4, '#3f8a5a').r(22, 38, 4, 4, '#3f7ac4');
}

/** Mreže na motkama; na suncu se suše i spetljaju još jednom. */
export function nacrtajMreze(p: Platno): void {
  for (const x of [4, 52, 100]) p.r(x, 6, 5, 58, O).r(x + 1, 7, 3, 56, DRVO.svijetlo);
  p.r(0, 8, 109, 4, O).r(1, 9, 107, 2, DRVO.osnovno);
  for (const x0 of [9, 57]) {
    for (let x = x0; x < x0 + 43; x++) {
      const dno = 40 + Math.round(Math.sin(((x - x0) / 42) * Math.PI) * 13);
      for (let y = 12; y < dno; y++) if ((x + y) % 7 === 0 || (x - y + 700) % 7 === 0) p.r(x, y, 1, 1, '#5a7a8a');
      if (x % 7 === 0) p.krug(x, dno, 1, '#e8963c');
    }
  }
}

/** Žar i ribe na štapićima. */
export function nacrtajRostilj(p: Platno): void {
  p.r(6, 38, 50, 8, O).r(7, 39, 48, 6, '#5a5460').r(9, 38, 44, 3, '#ff7a3c').r(16, 38, 9, 2, '#ffd66a').r(35, 38, 11, 2, '#ffd66a');
  p.linija(12, 46, 6, 62, O).linija(50, 46, 56, 62, O).linija(13, 46, 7, 62, '#8f97a8').linija(49, 46, 55, 62, '#8f97a8');
  for (const x of [12, 26, 40]) {
    p.r(x + 4, 8, 2, 31, BAMBUS.osnovni).trapez(x + 3, 4, x, 10, 12, 5, O).r(x, 16, 10, 11, O).r(x + 1, 16, 8, 10, '#c98a4a').r(x + 2, 17, 2, 8, '#eec48a').trapez(x + 3, 4, x, 10, 26, 6, O).trapez(x + 4, 2, x + 1, 8, 27, 4, '#a8703a').r(x + 6, 18, 1, 1, O).r(x + 3, 20, 5, 1, '#8a5a30').r(x + 3, 23, 5, 1, '#8a5a30');
  }
  for (const x of [17, 34, 46]) p.r(x, 2, 2, 5, '#ffffff80').r(x + 1, -2, 2, 4, '#ffffff50');
}

/** Bivol koji stoji u plićaku i razmišlja o ničemu. */
export function nacrtajBivola(p: Platno, kadar: number): void {
  const d = kadar ? 1 : 0;
  for (const x of [13, 21, 40, 47]) p.r(x, 26, 6, 13, O).r(x + 1, 26, 4, 12, '#5f5868');
  p.r(8, 10, 46, 20, O).r(9, 11, 44, 18, '#746c7e').r(9, 11, 44, 3, '#94889c').r(10, 25, 42, 4, '#5f5868').r(5, 12, 5, 14, O).r(6, 13, 2, 14, '#5f5868');
  p.r(48, 8 + d, 17, 16, O).r(49, 9 + d, 15, 14, '#746c7e').r(60, 17 + d, 7, 8, O).r(61, 18 + d, 5, 6, '#a89cac').r(57, 13 + d, 2, 2, O).r(64, 20 + d, 1, 2, O).r(46, 12 + d, 5, 4, O);
  p.linija(52, 8 + d, 44, 3 + d, O).linija(52, 7 + d, 44, 2 + d, '#e4d8c0').linija(58, 8 + d, 66, 3 + d, O).linija(58, 7 + d, 66, 2 + d, '#e4d8c0');
  // Bijela čaplja na leđima
  p.r(24, 2, 9, 7, O).r(25, 3, 7, 5, '#ffffff').r(31, -3, 3, 7, O).r(32, -2, 1, 6, '#ffffff').r(34, 0, 4, 1, '#e8963c').r(27, 8, 1, 4, '#e8963c').r(30, 8, 1, 4, '#e8963c');
}

export const SPLAV = { sirina: 92, visina: 52 };

/** Splav od bambusa sa strane: lampa, košara i kormoran koji gleda svisoka. */
export function nacrtajSplav(p: Platno, kadar: number): void {
  for (let i = 0; i < 4; i++) p.r(2 + i * 2, 38 + i * 3, 82, 4, O).r(3 + i * 2, 39 + i * 3, 80, 2, i % 2 ? BAMBUS.osnovni : BAMBUS.svijetli);
  for (const x of [20, 46, 72]) p.r(x, 37, 3, 14, O).r(x + 1, 38, 1, 12, BAMBUS.tamni);
  for (let i = 0; i < 8; i++) p.r(80 + i, 38 - i, 4, 4, O).r(81 + i, 39 - i, 2, 2, BAMBUS.osnovni);
  p.r(64, 4, 2, 34, O).r(56, 4, 10, 2, O).r(53, 6, 9, 13, O).r(54, 7, 7, 11, '#ffd98c').r(54, 7, 7, 2, '#8a5a3f').r(54, 16, 7, 2, '#8a5a3f');
  p.r(28, 26, 16, 12, O).r(29, 27, 14, 10, '#c98a4a').r(29, 30, 14, 1, '#8a5a30').r(29, 34, 14, 1, '#8a5a30');
  p.pomaknuto(6, 12, (q) => nacrtajKormorana(q, kadar));
}

/** Kormoran: 0 gleda, 1 raširi krila da se osuši. */
export function nacrtajKormorana(p: Platno, kadar: number): void {
  p.r(6, 9, 9, 14, O).r(7, 10, 7, 12, '#33384a').r(7, 10, 2, 10, '#5a6a84').r(8, 23, 2, 3, '#e8963c').r(12, 23, 2, 3, '#e8963c').r(4, 18, 4, 6, O);
  p.r(9, 2, 5, 9, O).r(10, 3, 3, 8, '#33384a').r(9, 0, 7, 6, O).r(10, 1, 5, 4, '#33384a').r(13, 2, 1, 1, '#8fe0a8').r(15, 2, 6, 2, O).r(15, 2, 5, 1, '#ffc247').r(20, 3, 2, 2, O).r(12, 5, 3, 2, '#ffc247');
  if (kadar) p.trapez(0, 4, 5, 3, 8, 11, O).trapez(1, 2, 5, 2, 9, 9, '#33384a').trapez(17, 4, 13, 3, 8, 11, O).trapez(18, 2, 14, 2, 9, 9, '#33384a');
}

/** Suvenir: svitak s planinama; u kutu netko maše iz čamca. */
export function nacrtajSvitak(p: Platno): void {
  p.r(3, 2, 26, 4, O).r(4, 3, 24, 2, '#a8432f').r(3, 27, 26, 4, O).r(4, 28, 24, 2, '#a8432f').r(5, 6, 22, 21, O).r(6, 6, 20, 21, '#f6ecd0');
  for (const [x, t, w, boja] of [[12, 10, 7, '#6a9888'], [19, 8, 8, '#55806a'], [23, 13, 5, '#94bcac']] as const) for (let i = 0; i < 20 - t; i++) p.r(x - (w / 2) * Math.min(1, (i / 7) ** 0.5), t + i, w * Math.min(1, (i / 7) ** 0.5), 1, boja);
  p.r(6, 20, 20, 1, '#8fb8b0').r(9, 23, 7, 2, '#e0453a').r(12, 21, 2, 2, O).r(14, 20, 1, 2, O).r(18, 24, 6, 1, '#8fb8b0').r(23, 22, 2, 2, '#c4302a');
}

/* ---------- Mini igra: splav ---------- */

export const SPLAV_ODOZGO = { sirina: 26, visina: 46 };

/** Splav odozgo: Mate naprijed, ribar straga, a iza svih kulen kao kormilo (zasebna slika). */
export function nacrtajSplavOdozgo(p: Platno): void {
  for (let i = 0; i < 6; i++) p.r(1 + i * 4, i === 0 || i === 5 ? 5 : 1, 5, i === 0 || i === 5 ? 38 : 44, O).r(2 + i * 4, i === 0 || i === 5 ? 6 : 2, 3, i === 0 || i === 5 ? 36 : 42, i % 2 ? BAMBUS.osnovni : BAMBUS.svijetli);
  for (const y of [9, 22, 36]) p.r(1, y, 25, 3, O).r(2, y + 1, 23, 1, BAMBUS.tamni);
  // Mate s ruksakom
  p.krug(13, 13, 6, O).krug(13, 13, 5, '#fffaf0').krug(13, 12, 4, '#5e3423').krug(12, 11, 1, '#8a5232').r(8, 16, 10, 5, O).r(9, 17, 8, 3, '#3f9a72');
  // Između njih Jozo pod šljemom i kormoran; ne gledaju se
  p.krug(22, 21, 3, O).krug(22, 21, 2, '#c9d1e4').r(22, 18, 2, 2, '#e8392f').krug(4, 22, 3, O).krug(4, 22, 2, '#33384a').r(4, 18, 1, 2, '#ffc247');
  // Ribar pod slamnatim šeširom
  p.krug(13, 32, 8, O).krug(13, 32, 7, '#e3bb6a').krug(13, 32, 4, '#f3d898').krug(13, 32, 1, '#a8823f').r(6, 32, 15, 1, '#c99a4a').r(13, 25, 1, 15, '#c99a4a');
}

/** Kulen kao kormilo; okreće se oko gornjeg kraja. */
export function nacrtajKormilo(p: Platno): void {
  p.r(1, 0, 8, 22, O).r(2, 1, 6, 20, '#a82a2f').r(2, 1, 2, 20, '#dc5642').r(2, 6, 6, 1, '#f3dba8').r(2, 12, 6, 1, '#f3dba8').r(2, 17, 6, 1, '#f3dba8').r(3, 21, 4, 3, O).r(4, 21, 2, 2, '#f3dba8');
}

/** Stijena odozgo, s pjenom ispred; četiri kadra su različiti oblici. */
export function nacrtajStijenu(p: Platno, kadar: number): void {
  const oblik = ([[[16, 17, 11]], [[13, 18, 9], [21, 15, 8]], [[16, 14, 9], [14, 21, 8]], [[12, 14, 7], [21, 19, 9]]] as const)[kadar]!;
  for (const [x, y, r] of oblik) p.krug(x, y - 1, r + 3, RIJEKA.pjena);
  for (const [x, y, r] of oblik) p.krug(x, y, r + 1, O);
  for (const [x, y, r] of oblik) p.krug(x, y, r, '#8a8f88').krug(x - 1, y - 2, r - 3, '#a9aea4').krug(x - 2, y - 3, Math.max(1, r - 6), '#c9cdc0').r(x + r - 5, y + 2, 4, 2, '#6a7068');
  p.r(oblik[0][0] - 4, oblik[0][1] + 3, 5, 3, '#7fa85c');
}

export function nacrtajBivolaOdozgo(p: Platno, kadar: number): void {
  const d = kadar ? 1 : 0;
  p.krug(16, 18, 10, RIJEKA.svijetla).r(8, 9, 16, 19, O).r(9, 10, 14, 17, '#746c7e').r(12, 11, 5, 15, '#94889c');
  p.r(11, 1 + d, 10, 10, O).r(12, 2 + d, 8, 8, '#8a7e92').linija(11, 3 + d, 4, 6 + d, O).linija(11, 2 + d, 4, 5 + d, '#e4d8c0').linija(20, 3 + d, 27, 6 + d, O).linija(20, 2 + d, 27, 5 + d, '#e4d8c0').r(13, 1 + d, 2, 1, '#e8b8a8').r(17, 1 + d, 2, 1, '#e8b8a8');
}

/** Voda odozgo koja teče; slaže se u krug po visini. */
export function nacrtajVodu(p: Platno): void {
  const rnd = sijac(1511);
  p.r(0, 0, 160, 160, RIJEKA.osnovna);
  for (let i = 0; i < 70; i++) {
    const [x, y, h] = [rnd() * 158, rnd() * 160, 5 + rnd() * 11];
    const boja = rnd() < 0.5 ? RIJEKA.svijetla : RIJEKA.tamna;
    for (const pomak of [0, -160]) p.r(x, y + pomak, 1, h, boja);
  }
}

/** Grm ili bambus na obali, odozgo. */
export function nacrtajGrm(p: Platno, kadar: number): void {
  const [a, b, c] = kadar === 0 ? ['#3f7450', '#5f9a58', '#94c870'] : kadar === 1 ? ['#4a6a3a', '#7fa84a', '#c4d87a'] : ['#7a6a4a', '#a8a08a', '#d4cdb8'];
  for (const [x, y, r] of [[11, 14, 9], [20, 11, 8], [18, 20, 8]] as const) p.krug(x, y, r, O);
  for (const [x, y, r] of [[11, 14, 8], [20, 11, 7], [18, 20, 7]] as const) p.krug(x, y, r, a!).krug(x - 1, y - 1, r - 2, b!).krug(x - 2, y - 2, r - 5, c!);
}

/** Pristanište na kraju: mostić, zastavica i kolodvor iza njega. */
export function nacrtajPristan(p: Platno): void {
  p.r(0, 14, 130, 20, O).r(0, 15, 129, 18, DRVO.svijetlo);
  for (let x = 7; x < 128; x += 8) p.r(x, 15, 1, 18, DRVO.osnovno);
  for (const x of [30, 70, 110]) p.krug(x, 14, 4, O).krug(x, 14, 3, '#e8b43c').krug(x, 34, 4, O).krug(x, 34, 3, '#e8b43c');
  p.r(40, 0, 62, 13, O).r(41, 1, 60, 11, '#27407a').tekst('PRISTAN', 51, 1, BIJELA);
}

/* ---------- Posao: mreže ---------- */

export function nacrtajSusionicu(p: Platno): void {
  p.prijelaz(0, 0, 320, 91, ['#8fc4e4', '#bcdce8', '#e4f0ec']);
  for (const [x, t, w] of [[30, 26, 70], [104, 44, 50], [224, 34, 62], [292, 20, 80]] as const) vrh(p, x, t, 92, w, SREDNJI, x);
  p.r(0, 90, 320, 34, RIJEKA.osnovna).r(0, 90, 320, 1, RIJEKA.svijetla);
  for (let i = 0; i < 36; i++) p.r((i * 53) % 310, 94 + ((i * 7) % 26), 9, 1, i % 2 ? RIJEKA.svijetla : RIJEKA.tamna);
  p.r(0, 122, 320, 43, '#c4a878').r(0, 121, 320, 1, O).r(0, 122, 320, 3, '#8fb85a');
  for (const x of [66, 248]) p.r(x, 18, 7, 126, O).r(x + 1, 19, 5, 124, DRVO.svijetlo).r(x + 1, 19, 1, 124, '#d9a878');
  p.r(58, 24, 206, 6, O).r(59, 25, 204, 4, DRVO.osnovno).r(59, 25, 204, 1, DRVO.svijetlo);
}

/** Razapeta mreža, a u njoj čvorovi. */
export function nacrtajMrezu(p: Platno): void {
  for (let x = 0; x < 168; x++) {
    const dno = 66 + Math.round(Math.sin((x / 167) * Math.PI) * 16);
    for (let y = 0; y < dno; y++) if ((x + y) % 12 === 0 || (x - y + 1200) % 12 === 0) p.r(x, y, 1, 1, '#4a6a7c');
    if (x % 12 === 6) p.krug(x, dno, 2, O).krug(x, dno, 1, '#e8963c');
  }
}

/** Čvor sa strelicom u koju ga stranu treba povući; peti kadar je raspetljan. */
export function nacrtajCvor(p: Platno, kadar: number): void {
  if (kadar === 4) {
    p.krug(11, 11, 6, '#8fd04f70').linija(6, 11, 9, 15, '#eaffd0').linija(9, 15, 16, 6, '#eaffd0');
    return;
  }
  p.krug(11, 11, 10, O).krug(11, 11, 9, '#e8d8a8').krug(9, 9, 5, '#fff2cc');
  for (let i = 0; i < 5; i++) {
    // Lijevo, desno, gore, dolje
    if (kadar === 0) p.r(4 + i, 11 - i, 1, i * 2 + 1, '#a82a2f').r(9, 10, 8, 3, '#a82a2f');
    if (kadar === 1) p.r(18 - i, 11 - i, 1, i * 2 + 1, '#a82a2f').r(6, 10, 8, 3, '#a82a2f');
    if (kadar === 2) p.r(11 - i, 4 + i, i * 2 + 1, 1, '#a82a2f').r(10, 9, 3, 8, '#a82a2f');
    if (kadar === 3) p.r(11 - i, 18 - i, i * 2 + 1, 1, '#a82a2f').r(10, 6, 3, 8, '#a82a2f');
  }
}

/* ---------- Vlak za Hong Kong ---------- */

export const VLAK_JUG = { sirina: 300, visina: 74 };

/** Zeleni vlak kroz krš: niske klupe, veliki prozori i pruga žute boje. */
export function nacrtajVlak(p: Platno): void {
  const { sirina: w, visina: h } = VLAK_JUG;
  p.r(3, 3, w - 6, h - 13, O).r(1, 8, w - 2, h - 22, O).r(4, 4, w - 8, h - 15, '#3f7a5a').r(2, 9, w - 4, h - 24, '#3f7a5a').r(4, 4, w - 8, 3, '#7fb894').r(2, 45, w - 4, 3, '#ffd23f').r(2, 52, w - 4, 1, '#ffd23f').r(2, 57, w - 4, 3, '#2f5f48');
  for (const x of [30, 120, 210]) p.r(x, 0, 38, 4, O).r(x + 1, 1, 36, 2, '#c4c9d4');
  for (const [x, s] of [[12, 40], [58, 40], [140, 40], [186, 40]] as const) p.r(x - 2, 13, s + 4, 29, O).r(x - 1, 14, s + 2, 27, '#c9d3dc').izbrisi(x, 15, s, 25).r(x, 15, s, 1, '#ffffff80');
  p.r(104, 10, 30, 51, O).r(105, 11, 28, 49, '#4f8f6c').okvir(109, 15, 9, 22, '#a4d4e0', O).okvir(121, 15, 9, 22, '#a4d4e0', O);
  p.r(236, 13, 60, 29, O).r(237, 14, 58, 27, '#a4d4e0').linija(246, 38, 262, 15, '#e9fbff').linija(270, 38, 286, 15, '#e9fbff').r(262, 13, 3, 29, O).r(293, 47, 6, 7, O).r(294, 48, 4, 5, '#fff2c0');
  p.r(10, h - 11, w - 20, 5, O);
  for (const x of [34, 60, 236, 262]) p.krug(x, h - 7, 6, O).krug(x, h - 7, 4, '#8a9aa8').krug(x, h - 7, 1, O);
}

/** Vrhovi uz prugu, u dva sloja koja se ponavljaju. */
export function nacrtajKrsDaleko(p: Platno, krug: number): void {
  for (let i = 0; i < 12; i++) for (const pomak of [0, krug, -krug]) vrh(p, i * 40 + 12 + pomak, 34 + ((i * 17) % 30), 150, 48, DALEKI, i);
  p.r(0, 118, krug, 62, '#cfe4dc');
  for (let i = 0; i < 9; i++) for (const pomak of [0, krug, -krug]) vrh(p, i * 53 + 30 + pomak, 52 + ((i * 23) % 34), 150, 62, SREDNJI, i + 20);
}

export function nacrtajKrsSredinu(p: Platno, krug: number): void {
  for (const [x, t, w] of [[54, 48, 86], [150, 78, 54], [282, 56, 78], [420, 40, 92]] as const) for (const pomak of [0, krug, -krug]) vrh(p, x + pomak, t, 134, w, BLIZI, x);
  // Rižina polja puna vode
  p.r(0, 130, krug, 50, '#8fb85a').r(0, 130, krug, 1, '#c4dc84');
  for (let j = 0; j < 3; j++) for (let x = 0; x < krug; x += 60) p.r(x + 3 + j * 9, 134 + j * 7, 50, 5, '#8fccc4').r(x + 3 + j * 9, 134 + j * 7, 50, 1, '#d4f0e4');
}

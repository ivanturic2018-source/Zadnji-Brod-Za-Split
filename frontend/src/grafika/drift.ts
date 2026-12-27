import { CILJ, POLA_CESTE, START, STAZA, SVIJET } from '../sustavi/drift';
import { nacrtajOsobu } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { PROLAZNICI } from './tokio';
import { napisiZnakove } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Podzemlje je petrolejsko, a svjetlo dolazi od narančastih lampi i crvenih stopova. */
const G = {
  tama: '#16232f', daleko: '#1e3340', dalekoSvijetlo: '#294655', zid: '#35545f', zidSvijetli: '#4a707a', zidTamni: '#263f4b',
  beton: '#7f98a0', betonTamni: '#5d757f', betonSvijetli: '#a9bfc3', pod: '#36424f', podTamni: '#2a3440', podSvijetli: '#4a5a69',
  lampa: '#ffb347', lampaSvijetla: '#ffe3a3', stop: '#ff4a4a', far: '#fff2c0', oznaka: '#e8b43c', mint: '#8ff0d0',
};
const AUTO = { osnovna: '#ffc93f', svijetla: '#ffe48f', tamna: '#c98a24', pruga: '#2f63c4' };
const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', spaga: '#f3dba8' };
const GUMA = { osnovna: '#2b2738', svijetla: '#4a4460', felga: '#c9d3dc' };

/* ---------- Kulise ---------- */

/** Dvorana toliko duboka da se drugi kraj samo naslućuje: katovi, spirala i svjetla auta na njoj. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(501);
  p.r(0, 0, sirina, 180, G.tama);
  for (const [i, y] of [20, 50, 80, 110].entries()) {
    p.r(0, y, sirina, 8, G.dalekoSvijetlo).r(0, y, sirina, 1, G.zidSvijetli).r(0, y + 8, sirina, 2, G.daleko);
    for (let x = (i * 17) % 46; x < sirina; x += 46) p.r(x, y + 10, 5, 20, G.daleko);
    // Parkirani auti na svakom katu: samo farovi i stopovi
    for (let x = 6; x < sirina; x += 13) {
      if (rnd() < 0.42) p.r(x, y - 5, 10, 5, G.daleko).r(x + 2, y - 7, 6, 2, G.daleko).r(x + 1, y - 3, 1, 1, rnd() < 0.5 ? G.stop : G.far).r(x + 8, y - 3, 1, 1, rnd() < 0.5 ? G.stop : G.far);
    }
    for (let x = 24; x < sirina; x += 58) p.r(x, y + 9, 12, 1, G.lampa).r(x - 2, y + 10, 16, 1, '#ffb34740');
  }
  for (const sx of [178, 432]) spirala(p, sx);
}

/** Spiralna rampa: kolona auta spušta se kat po kat. */
function spirala(p: Platno, sx: number): void {
  p.r(sx - 40, 0, 80, 180, G.daleko);
  for (let y = -10; y < 150; y += 22) {
    for (let x = -40; x <= 40; x++) {
      const luk = Math.round(Math.sqrt(1 - (x / 41) ** 2) * 7 + (x / 40) * 5);
      p.r(sx + x, y + luk, 1, 9, G.zid).r(sx + x, y + luk, 1, 2, G.zidSvijetli).r(sx + x, y + luk + 8, 1, 1, G.tama);
      if ((x + 40) % 9 < 2) p.r(sx + x, y + luk - 2, 1, 2, x < 0 ? G.far : G.stop);
    }
  }
}

/** Niz stupova, cijevi i natpisa bliže publici. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  p.r(0, 0, sirina, 22, G.zidTamni).r(0, 22, sirina, 1, O);
  for (const [y, boja] of [[16, '#b8574a'], [19, G.betonTamni]] as const) p.r(0, y, sirina, 2, boja).r(0, y + 2, sirina, 1, O);
  p.r(0, 118, sirina, 30, G.zidTamni).r(0, 117, sirina, 1, O).r(0, 118, sirina, 2, G.zid);
  for (let x = 0; x < sirina; x += 16) p.r(x, 126, 8, 4, G.oznaka).r(x + 8, 126, 8, 4, O);
  const katovi = ['-12', 'P', '-12', 'P'];
  for (let x = 30, i = 0; x < sirina; x += 118, i++) {
    p.r(x, 0, 30, 148, O).r(x + 1, 0, 28, 148, G.zid).r(x + 1, 0, 4, 148, G.zidSvijetli).r(x + 24, 0, 5, 148, G.zidTamni);
    p.r(x + 1, 52, 28, 26, i % 2 ? '#2f63c4' : G.oznaka).r(x + 1, 51, 28, 1, O).r(x + 1, 78, 28, 1, O);
    p.uvecano(x + (i % 2 ? 9 : 4), i % 2 ? 50 : 56, i % 2 ? 2 : 1, (q) => q.tekst(katovi[i % 4]!, i % 2 ? 0 : 3, 0, i % 2 ? BIJELA : O));
    for (let y = 118; y < 148; y += 8) p.r(x + 1, y, 28, 4, G.oznaka);
    // Svjetiljka između stupova
    p.r(x + 62, 23, 1, 5, O).r(x + 74, 23, 1, 5, O).okvir(x + 52, 28, 34, 5, G.lampaSvijetla, O).r(x + 48, 33, 42, 1, '#ffb34750').r(x + 44, 34, 50, 1, '#ffb34728');
  }
}

/** Mokar pod: crte parkirnih mjesta, lokve i dugi odsjaji svjetla. */
export function nacrtajTlo(p: Platno, sirina: number, lokve: readonly (readonly [number, number])[]): void {
  const rnd = sijac(503);
  p.r(0, 142, sirina, 1, O).r(0, 143, sirina, 37, G.pod).r(0, 143, sirina, 2, G.podSvijetli);
  for (let i = 0; i < sirina / 2; i++) p.r(rnd() * sirina, 146 + rnd() * 33, 2 + rnd() * 5, 1, rnd() < 0.55 ? G.podTamni : G.podSvijetli);
  for (let x = 214; x < sirina - 160; x += 104) p.trapez(x + 5, 3, x - 5, 4, 145, 13, '#c9d3dc');
  p.r(0, 172, sirina, 2, G.oznaka);
  for (let x = 6; x < sirina; x += 30) p.r(x, 172, 8, 2, G.pod);
  for (const [x, w] of lokve) lokva(p, x, w);
  // "Stani" ispred startnih vrata, kako piše na svakom ovdašnjem raskrižju
  napisiZnakove(p, 'stani', 1000, 161, '#dfe8ea', true);
}

function lokva(p: Platno, x: number, w: number): void {
  for (let i = 0; i < 11; i++) {
    const uvuci = Math.round((1 - Math.sqrt(1 - ((i - 5) / 6) ** 2)) * w * 0.35);
    p.r(x + uvuci, 157 + i, w - uvuci * 2, 1, i < 2 ? '#6f8ca3' : '#4f6b84');
  }
  p.r(x + w * 0.3, 160, w * 0.3, 1, '#a9c6d6').r(x + w * 0.5, 164, w * 0.25, 1, '#ffb34790');
}

/* ---------- Predmeti ---------- */

export function nacrtajDizalo(p: Platno): void {
  p.r(0, 0, 66, 104, O).r(1, 1, 64, 103, G.zidSvijetli).r(1, 1, 64, 3, G.beton);
  p.okvir(8, 8, 50, 16, '#241d3a', O);
  napisiZnakove(p, 'ulaz', 13, 12, G.mint, true);
  p.tekst('-12', 38, 9, G.lampa);
  p.r(8, 30, 50, 74, O).r(9, 31, 23, 73, '#b9c8cf').r(34, 31, 23, 73, '#b9c8cf').r(9, 31, 2, 73, BIJELA).r(34, 31, 2, 73, BIJELA).r(30, 31, 2, 73, G.beton).r(55, 31, 2, 73, G.beton);
  p.okvir(60, 58, 5, 12, G.zidTamni, O).r(62, 60, 1, 2, G.lampa).r(62, 65, 1, 2, G.beton);
}

export function nacrtajSvjetlaDizala(p: Platno): void {
  p.r(8, 8, 50, 16, '#8ff0d028').r(8, 25, 50, 4, '#8ff0d030').r(62, 60, 1, 2, G.lampaSvijetla);
}

/** Zapisnik, žig i pehar koji čeka pobjednika. */
export function nacrtajStol(p: Platno): void {
  p.r(0, 16, 48, 5, O).r(1, 17, 46, 3, '#d98a5b').r(3, 21, 42, 16, O).r(4, 21, 40, 15, '#d8432f').r(4, 21, 40, 2, '#ff8a72');
  p.r(5, 12, 13, 4, O).r(6, 12, 11, 3, BIJELA).r(8, 13, 7, 1, '#a9a5c0').r(21, 11, 6, 5, O).r(22, 12, 4, 4, '#5a3f7a').r(23, 9, 2, 3, O);
  p.r(32, 1, 12, 9, O).r(33, 2, 10, 7, AUTO.osnovna).r(34, 2, 2, 6, AUTO.svijetla).r(30, 3, 2, 4, O).r(44, 3, 2, 4, O).r(36, 10, 4, 3, O).r(37, 10, 2, 3, AUTO.osnovna).r(33, 13, 10, 3, O).r(34, 13, 8, 2, AUTO.tamna);
}

/** Auto parkiran bočno, 78x32. */
export function nacrtajParkirani(p: Platno, boja: string, svijetla: string): void {
  p.trapez(22, 34, 14, 52, 0, 13, O).trapez(23, 32, 16, 48, 1, 12, G.dalekoSvijetlo).r(38, 1, 2, 12, O).linija(24, 3, 19, 10, G.mint);
  p.r(2, 12, 75, 14, O).r(3, 13, 73, 12, boja).r(3, 13, 73, 2, svijetla).r(3, 21, 73, 1, O);
  p.r(2, 16, 4, 4, G.stop).r(73, 16, 4, 4, G.far).r(40, 16, 6, 1, O);
  for (const x of [17, 61]) p.krug(x, 25, 6, O).krug(x, 25, 5, GUMA.osnovna).krug(x, 25, 2, GUMA.felga);
}

/** Kombi s otvorenim prtljažnikom u kojem se kuha. Natpis je "curry". */
export function nacrtajKombi(p: Platno): void {
  p.r(0, 4, 88, 54, O).r(1, 5, 86, 52, '#e07a3c').r(1, 5, 86, 3, '#ffb27a').r(1, 38, 86, 4, BIJELA);
  p.trapez(6, 14, 1, 20, 12, 18, O).trapez(8, 11, 4, 16, 14, 14, '#7fb7c4');
  p.okvir(28, 13, 48, 19, '#7a2338', O);
  napisiZnakove(p, 'curry', 37, 18, AUTO.svijetla, true);
  p.r(1, 46, 5, 5, G.far).r(1, 56, 86, 2, O);
  for (const x of [17, 68]) p.krug(x, 59, 8, O).krug(x, 59, 7, GUMA.osnovna).krug(x, 59, 3, GUMA.felga);
  // Otvorena vrata prtljažnika kao nadstrešnica, a ispod njih pult
  p.trapez(86, 4, 86, 42, 0, 5, O).r(88, 5, 38, 2, '#ffb27a');
  p.r(88, 8, 5, 50, O).r(89, 8, 3, 49, '#8f3f2a').r(88, 36, 38, 5, O).r(89, 37, 36, 3, '#d98a5b').r(92, 41, 30, 22, O).r(93, 41, 28, 21, '#a5623f').r(93, 49, 28, 1, '#7d432f');
  p.r(94, 24, 16, 12, O).r(95, 25, 14, 11, '#c9d3dc').r(95, 25, 14, 3, '#c4791f').r(112, 31, 11, 5, O).r(113, 31, 9, 4, BIJELA).r(114, 30, 7, 2, '#c4791f');
  p.r(98, 14, 1, 7, '#ffffff90').r(102, 11, 1, 8, '#ffffff90').r(106, 15, 1, 6, '#ffffff90');
}

export function nacrtajSvjetlaKombija(p: Platno): void {
  p.r(93, 7, 32, 29, '#ffe3a340').r(28, 13, 48, 19, '#ffb34730').r(1, 46, 5, 5, '#ffffff80');
}

/** Navijači iza ograde, svatko sa svojim svjetlećim štapićem. */
export function nacrtajNavijace(p: Platno, kadar: number): void {
  const boje = ['#ff5f9e', G.mint, AUTO.osnovna, '#6fc4ff'];
  [2, 5, 0, 6, 3, 1, 4, 7].forEach((i, k) => {
    const skok = (k + kadar) % 2 ? 0 : 2;
    p.pomaknuto(4 + k * 13, 14 + (k % 3) * 2 - skok, (q) => nacrtajOsobu(q, PROLAZNICI[i]!, 0));
    const x = 17 + k * 13;
    if ((k + kadar) % 2) p.linija(x, 24, x + 3, 10, O).linija(x + 1, 23, x + 4, 9, boje[k % 4]!);
    else p.linija(x, 22, x - 3, 8, O).linija(x + 1, 22, x - 2, 8, boje[k % 4]!);
  });
  p.r(0, 34, 120, 14, O).r(1, 35, 118, 12, BIJELA);
  for (let x = 1; x < 118; x += 24) p.r(x, 35, 12, 12, '#d8432f');
  p.r(1, 35, 118, 2, '#ffffff80');
}

/** Kranjska se hladi iza stakla, s ručnikom i medaljom oko vrata koji nema. */
export function nacrtajHladnjak(p: Platno): void {
  p.r(0, 0, 38, 64, O).r(1, 1, 36, 62, '#dfe8ea').r(1, 1, 36, 8, '#2f8f5a').r(4, 3, 10, 3, BIJELA).r(17, 3, 4, 3, BIJELA).r(24, 3, 9, 3, BIJELA);
  p.r(4, 11, 30, 48, O).r(5, 12, 28, 46, '#9fd6e8').r(5, 12, 28, 3, '#e9fbff');
  // Savijena po prirodi
  for (let k = 0; k <= 20; k++) {
    const kut = Math.PI * (0.12 + (k / 20) * 0.76);
    p.krug(19 - Math.cos(kut) * 10, 26 + Math.sin(kut) * 13, 4, O);
  }
  for (let k = 0; k <= 20; k++) {
    const kut = Math.PI * (0.12 + (k / 20) * 0.76);
    p.krug(19 - Math.cos(kut) * 10, 26 + Math.sin(kut) * 13, 3, k % 5 === 2 ? '#e08a4a' : '#b8522f');
  }
  p.r(12, 33, 15, 4, O).r(13, 34, 13, 2, BIJELA).krug(19, 46, 3, O).krug(19, 46, 2, '#c9d3dc').linija(8, 50, 14, 16, '#e9fbff');
  p.r(34, 28, 2, 12, G.betonTamni).r(3, 62, 6, 2, O).r(29, 62, 6, 2, O);
}

export function nacrtajSvjetlaHladnjaka(p: Platno): void {
  p.r(5, 12, 28, 46, '#e9fbff38');
}

function gumaSprijeda(p: Platno, x: number, y: number, r: number): void {
  p.krug(x, y, r, O).krug(x, y, r - 1, GUMA.osnovna).krug(x, y, r - 3, GUMA.svijetla).krug(x, y, r - 4, GUMA.osnovna).krug(x, y, Math.max(2, r - 6), GUMA.felga).r(x, y, 1, 1, O);
}

export function nacrtajHrpuGuma(p: Platno): void {
  for (let i = 0; i < 4; i++) {
    const [x, y] = [2 + (i % 2) * 2, 37 - i * 10];
    p.r(x + 1, y, 26, 10, O).r(x, y + 2, 28, 6, O).r(x + 2, y + 1, 24, 8, '#4a4460').r(x + 1, y + 3, 26, 4, '#4a4460').r(x + 2, y + 1, 24, 2, '#7a7494');
    for (let k = 0; k < 5; k++) p.r(x + 4 + k * 5, y + 4, 2, 4, O);
    p.r(x + 5 + i * 5, y + 3, 5, 3, '#a9825a');
  }
  gumaSprijeda(p, 40, 36, 11);
  p.r(34, 32, 5, 3, '#8a6a4a').r(43, 39, 4, 3, '#8a6a4a');
}

/** Boks s dizalicom i alatom; iznad vrata piše "guma". */
export function nacrtajRadionicu(p: Platno): void {
  p.r(0, 0, 178, 108, O).r(1, 1, 176, 107, G.zid).r(1, 1, 176, 3, G.zidSvijetli);
  p.okvir(8, 6, 74, 20, '#d8432f', O).r(9, 7, 72, 2, '#ff8a72');
  napisiZnakove(p, 'guma', 14, 12, BIJELA, true);
  gumaSprijeda(p, 66, 16, 8);
  p.r(90, 6, 80, 20, O).r(91, 7, 78, 18, '#241d3a').tekst('Boks 1', 112, 7, G.lampa);
  p.r(6, 32, 166, 76, O).r(7, 33, 164, 75, G.tama).r(7, 33, 164, 4, G.zidTamni);
  // Alat visi na ploči, svatko ima svoj obris
  p.okvir(12, 40, 52, 34, '#5a7f86', O);
  for (const [x, y, w, h] of [[17, 45, 3, 20], [15, 44, 7, 4], [28, 46, 3, 22], [27, 45, 5, 3], [38, 45, 10, 3], [42, 48, 3, 18], [54, 46, 4, 4], [55, 50, 2, 16]] as const) p.r(x, y, w, h, O).r(x, y, w - 1, h - 1, G.betonSvijetli);
  p.okvir(12, 80, 52, 27, '#d8432f', O);
  for (let y = 86; y < 104; y += 7) p.r(13, y, 50, 1, O).r(34, y - 3, 8, 1, G.lampaSvijetla);
  // Auto na dizalici: vidi se samo ono što se inače ne vidi
  p.r(82, 40, 5, 68, O).r(83, 40, 3, 68, G.oznaka).r(158, 40, 5, 68, O).r(159, 40, 3, 68, G.oznaka).r(84, 66, 76, 4, O).r(85, 67, 74, 2, G.beton);
  p.trapez(104, 34, 96, 52, 38, 10, O).trapez(105, 32, 98, 48, 39, 9, G.dalekoSvijetlo).r(90, 47, 66, 13, O).r(91, 48, 64, 11, '#3f9a8a').r(91, 48, 64, 2, G.mint);
  for (const x of [103, 143]) p.krug(x, 61, 5, O).krug(x, 61, 2, GUMA.felga);
  p.r(116, 88, 14, 20, O).r(117, 89, 12, 18, '#3f6cb8').r(117, 89, 12, 2, '#8fb4ee').r(119, 95, 8, 1, O);
}

export function nacrtajSvjetlaRadionice(p: Platno): void {
  p.trapez(92, 60, 72, 96, 37, 71, '#ffb34722').r(98, 33, 46, 3, G.lampaSvijetla).r(8, 6, 74, 20, '#ff8a7230').r(91, 7, 78, 18, '#ffb34718');
}

/** Autić za utrku, 62x34: kulen je sprijeda, privezan, s brojem 1 na vratima. */
export function nacrtajAutic(p: Platno): void {
  p.r(2, 14, 58, 14, O).r(3, 15, 56, 12, AUTO.osnovna).r(3, 15, 56, 2, AUTO.svijetla).r(3, 24, 56, 3, AUTO.tamna).trapez(44, 8, 44, 17, 9, 6, O).trapez(45, 6, 45, 14, 10, 6, AUTO.osnovna);
  p.r(0, 9, 5, 9, O).r(1, 10, 3, 7, AUTO.pruga).r(57, 17, 5, 5, O).r(58, 18, 3, 3, G.far).r(1, 19, 3, 3, G.stop);
  p.r(9, 9, 30, 6, O).r(10, 10, 28, 5, G.tama).r(12, 4, 7, 9, O).r(13, 5, 5, 8, '#8a5b8a').linija(38, 14, 42, 4, O).linija(39, 14, 43, 4, G.mint);
  p.r(24, 5, 15, 8, O).r(25, 6, 13, 6, KULEN.osnovna).r(26, 6, 10, 1, KULEN.svijetla).r(28, 5, 1, 8, KULEN.spaga).r(34, 5, 1, 8, KULEN.spaga);
  p.krug(27, 21, 5, BIJELA).r(27, 18, 2, 7, O).r(26, 19, 1, 1, O);
  for (const x of [14, 48]) gumaSprijeda(p, x, 27, 7);
}

/** Vrata u stazu: iza njih cesta odmah zavija nizbrdo. */
export function nacrtajStart(p: Platno): void {
  p.r(0, 0, 138, 24, O).r(1, 1, 136, 22, '#241d3a').r(1, 1, 136, 2, G.zidSvijetli);
  p.uvecano(41, -1, 2, (q) => q.tekst('START', 0, 0, BIJELA));
  for (let x = 4; x < 34; x += 5) for (let y = 4; y < 20; y += 5) p.r(x, y, 5, 5, (x + y) % 2 ? BIJELA : O).r(x + 98, y, 5, 5, (x + y) % 2 ? O : BIJELA);
  p.r(4, 24, 130, 88, O).r(12, 24, 114, 88, G.tama);
  // Rampa se gubi u zavoju
  p.trapez(56, 34, 20, 100, 62, 50, '#4a5a69').trapez(72, 2, 66, 6, 62, 50, BIJELA).r(12, 58, 114, 4, G.daleko);
  for (let i = 0; i < 6; i++) p.trapez(92 + i * 3, 5, 94 + i * 5, 7, 56 + i * 9, 6, i % 2 ? BIJELA : '#d8432f').trapez(48 - i * 5, 5, 44 - i * 7, 7, 56 + i * 9, 6, i % 2 ? '#d8432f' : BIJELA);
  for (const x of [4, 126]) {
    p.r(x, 24, 8, 88, O).r(x + 1, 24, 6, 88, G.oznaka);
    for (let y = 30; y < 110; y += 14) p.r(x + 1, y, 6, 7, O);
  }
  p.okvir(48, 27, 42, 14, '#1b1626', O);
  for (const [i, boja] of [G.stop, G.stop, '#3f9a5a'].entries()) p.krug(56 + i * 13, 34, 4, boja === G.stop ? '#7d2a35' : boja);
}

export function nacrtajSvjetlaStarta(p: Platno): void {
  p.r(1, 1, 136, 22, '#8ff0d018').krug(82, 34, 6, '#6ff0a050').krug(82, 34, 3, '#c9ffe8').trapez(56, 34, 20, 100, 62, 50, '#ffb34716');
}

/** Lampa pod stropom i njezin trag po mokrom podu; slika je visoka koliko i ekran. */
export function nacrtajLampu(p: Platno): void {
  p.r(20, 16, 1, 8, O).r(56, 16, 1, 8, O).okvir(8, 24, 60, 6, G.betonSvijetli, O).r(9, 28, 58, 1, G.lampaSvijetla);
}

export function nacrtajSvjetlaLampe(p: Platno): void {
  p.r(9, 27, 58, 2, '#ffffff').trapez(10, 56, 0, 76, 30, 113, '#ffb3470e').trapez(22, 32, 14, 48, 30, 113, '#ffb3470e');
  for (let y = 145; y < 180; y++) {
    const pola = 16 + ((y * 7) % 5) * 2 - (y - 145) * 0.3;
    p.r(38 - pola, y, pola * 2, 1, y % 3 ? '#ffb34730' : '#ffe3a350');
  }
}

/** Kaciga za kulen, s medaljom kao dokazom. */
export function nacrtajKacigu(p: Platno): void {
  p.krug(15, 14, 11, O).krug(15, 14, 10, '#d8432f').r(4, 15, 24, 10, O).r(5, 15, 21, 9, '#d8432f').r(12, 4, 6, 20, BIJELA).r(8, 7, 3, 3, '#ff8a72');
  p.r(15, 11, 15, 8, O).r(16, 12, 13, 6, '#27405a').r(17, 13, 5, 2, '#8fd4e8').r(5, 24, 22, 3, O).r(6, 24, 20, 2, '#a92c33');
  p.r(10, 26, 1, 4, KULEN.spaga).r(21, 26, 1, 4, KULEN.spaga).r(11, 29, 10, 1, KULEN.spaga);
}

/* ---------- Posao: gume ---------- */

export function nacrtajBoks(p: Platno): void {
  p.r(0, 0, 320, 165, G.zidTamni);
  for (let y = 0; y < 110; y += 12) for (let x = (y / 12) % 2 ? -12 : 0; x < 320; x += 24) p.okvir(x, y, 25, 13, G.zid, '#2c4854');
  p.r(0, 110, 320, 2, O).r(0, 112, 320, 53, G.pod).r(0, 112, 320, 2, G.podSvijetli);
  p.r(0, 34, 320, 3, '#b8574a').r(0, 37, 320, 1, O);
  for (let i = 0; i < 3; i++) for (let k = 0; k <= i; k++) gumaSprijeda(p, 282 - i * 11 + k * 22, 66 + i * 19, 11);
  p.r(118, 112, 84, 6, O).r(119, 113, 82, 4, G.oznaka);
  for (let x = 122; x < 198; x += 12) p.r(x, 113, 6, 4, O);
}

/** Guma izbliza, 70x70: kadar 0 mat, kadar 1 sjaji. */
export function nacrtajGumu(p: Platno, kadar: number): void {
  p.krug(35, 35, 34, O).krug(35, 35, 33, kadar ? '#3a3550' : GUMA.osnovna);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    p.linija(35 + Math.cos(a) * 27, 35 + Math.sin(a) * 27, 35 + Math.cos(a + 0.12) * 33, 35 + Math.sin(a + 0.12) * 33, O);
  }
  p.krug(35, 35, 22, O).krug(35, 35, 21, GUMA.svijetla).krug(35, 35, 19, GUMA.osnovna).krug(35, 35, 16, O).krug(35, 35, 15, kadar ? '#e9f2f4' : G.beton);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    p.krug(35 + Math.cos(a) * 9, 35 + Math.sin(a) * 9, 3, O);
  }
  p.krug(35, 35, 3, O).krug(35, 35, 2, G.lampa);
  if (kadar) for (const [x, y, r] of [[14, 16, 3], [52, 12, 2], [57, 50, 3]] as const) p.r(x - r, y, r * 2 + 1, 1, '#ffffff').r(x, y - r, 1, r * 2 + 1, '#ffffff');
}

export function nacrtajBlato(p: Platno, kadar: number): void {
  const tocke = [[[7, 7, 5], [13, 5, 3], [5, 12, 3]], [[8, 8, 4], [13, 11, 4], [4, 5, 2]]][kadar]!;
  for (const [x, y, r] of tocke) p.krug(x!, y!, r!, '#5a3f2a');
  for (const [x, y, r] of tocke) p.krug(x!, y! - 1, r! - 1, '#8a6a4a');
}

export function nacrtajKrpu(p: Platno): void {
  p.r(1, 3, 24, 13, O).r(3, 1, 20, 17, O).r(2, 4, 22, 11, '#ffe3a3').r(4, 2, 18, 15, '#ffe3a3').linija(6, 5, 12, 13, '#d9a85a').linija(14, 3, 19, 12, '#d9a85a').r(8, 14, 8, 2, '#8a6a4a');
}

/* ---------- Mini igra: staza odozgo ---------- */

/** Mjesto pokraj osi staze: pozitivan odmak je desno od smjera vožnje. */
const uz = (i: number, odmak: number): [number, number] => {
  const { x, y, kut } = STAZA[i]!;
  return [x - Math.sin(kut) * odmak, y + Math.cos(kut) * odmak];
};
const doStaze = (x: number, y: number) => Math.min(...STAZA.map((t) => Math.hypot(t.x - x, t.y - y)));

function autoOdozgo(p: Platno, x: number, y: number, boja: string): void {
  p.r(x, y + 1, 14, 26, O).r(x + 1, y, 12, 28, O).r(x + 1, y + 1, 12, 26, boja).r(x + 2, y + 7, 10, 5, G.tama).r(x + 2, y + 20, 10, 3, G.tama).r(x + 3, y + 12, 8, 8, boja).r(x + 3, y + 12, 8, 1, '#ffffff50');
  p.r(x + 2, y + 1, 2, 1, G.far).r(x + 10, y + 1, 2, 1, G.far).r(x + 2, y + 26, 2, 1, G.stop).r(x + 10, y + 26, 2, 1, G.stop);
}

function kockasto(p: Platno, tocka: number): void {
  for (let odmak = -POLA_CESTE + 1; odmak < POLA_CESTE; odmak += 4) {
    for (const red of [0, 1]) {
      const [x, y] = uz(tocka + red, odmak);
      p.r(x - 2, y - 2, 4, 4, (Math.floor((odmak + POLA_CESTE) / 4) + red) % 2 ? BIJELA : O);
    }
  }
}

/** Cijela garaža s cestom koja kroz nju vijuga. */
export function nacrtajStazu(p: Platno): void {
  const rnd = sijac(507);
  const { sirina, visina } = SVIJET;
  p.r(0, 0, sirina, visina, G.podTamni);
  for (let i = 0; i < 1500; i++) p.r(rnd() * sirina, rnd() * visina, 2 + rnd() * 5, 1, rnd() < 0.5 ? '#25303b' : '#33404d');

  // Parkirna mjesta svugdje gdje ih cesta nije pojela
  const boje = ['#d8432f', '#3f6cb8', '#dfe8ea', '#3f9a8a', '#8a5bb0', '#e07a3c'];
  for (let y = 6; y < visina - 30; y += 36) {
    for (let x = 8; x < sirina - 16; x += 20) {
      if (doStaze(x + 9, y + 15) < 57) continue;
      p.r(x, y, 1, 30, '#5d757f').r(x + 19, y, 1, 30, '#5d757f').r(x, y, 20, 1, '#5d757f');
      if (rnd() < 0.62) autoOdozgo(p, x + 3, y + 2, boje[Math.floor(rnd() * 6)]!);
    }
  }

  const sloj = (r: number, boja: string) => {
    for (let i = 0; i < STAZA.length; i += 2) p.krug(STAZA[i]!.x, STAZA[i]!.y, r, boja);
  };
  sloj(37, O);
  sloj(36, G.beton);
  sloj(33, O);
  sloj(32, '#434f63');

  // Mokar asfalt: sitna zrnca i odsjaji u smjeru vožnje
  for (let i = 0; i < 3200; i++) {
    const t = Math.floor(rnd() * STAZA.length);
    const [x, y] = uz(t, (rnd() * 2 - 1) * 28);
    p.r(x, y, 1 + rnd() * 2, 1, ['#39445a', '#4e5c74', '#56677f'][Math.floor(rnd() * 3)]!);
  }
  for (let i = 0; i < 46; i++) {
    const t = Math.floor(rnd() * (STAZA.length - 12));
    const odmak = (rnd() * 2 - 1) * 22;
    for (let k = 0; k < 10; k++) {
      const [x, y] = uz(t + k, odmak);
      p.r(x - 1, y, 4, 1 + (k % 3 === 1 ? 1 : 0), k > 2 && k < 7 ? '#7f9ab4' : '#5f7690');
    }
  }

  STAZA.forEach(({ zavoj }, i) => {
    const okuka = Math.abs(zavoj) > 1 / 60;
    if (zavoj) {
      for (const strana of [-1, 1]) {
        const [x, y] = uz(i, strana * 30);
        p.r(x - 1, y - 1, 3, 3, Math.floor(i / 3) % 2 ? BIJELA : '#d8432f');
      }
    }
    // Žute strelice na ogradi s vanjske strane okuke
    if (okuka && i % 8 < 3) {
      const [x, y] = uz(i, -Math.sign(zavoj) * 34);
      p.r(x - 2, y - 2, 4, 4, G.lampa);
    }
    // Tragovi onih koji su klizili prije
    if (zavoj) for (const odmak of [-7, 1]) {
      const [x, y] = uz(i, odmak - Math.sign(zavoj) * 5);
      p.r(x - 1, y - 1, 3, 2, '#333c4f');
    }
    if (i % 9 < 4) {
      const [x, y] = uz(i, 0);
      p.r(x - 1, y - 1, 3, 2, '#a9b8c4');
    }
  });

  kockasto(p, START + 5);
  kockasto(p, CILJ);
  // Kat na početku svakog pravca
  for (const [tocka, kat] of [[34, '-12'], [272, '-13'], [446, '-14'], [612, '-15'], [752, '-16']] as const) {
    const t = STAZA[Math.min(tocka, STAZA.length - 1)]!;
    p.uvecano(Math.round(t.x), Math.round(t.y) - 13, 2, (q) => q.tekst(kat, 0, 0, '#c9a23ab0'));
  }
  // Navijači uz start i cilj
  for (let k = 0; k < 90; k++) {
    const [x, y] = k < 54 ? [116 + k * 5, 40 - (k % 3) * 5] : [300 + (k - 54) * 6, 541 + (k % 3) * 5];
    if (doStaze(x, y) > 40) p.r(x - 1, y - 1, 5, 5, O).r(x, y, 3, 3, ['#5e3423', '#f0c39a', '#2a2036', '#ff5f9e', '#8a5bb0'][k % 5]!).r(x, y + 3, 3, 1, boje[k % 6]!);
  }
  for (let i = 20; i < STAZA.length; i += 74) for (const r of [44, 28]) p.krug(STAZA[i]!.x, STAZA[i]!.y, r, '#ffb3470c');
}

/** Koliko smjerova ima autić odozgo. */
export const SMJEROVA = 32;
export const AUTIC_ODOZGO = 30;

/** Boja autića na mjestu `u` naprijed i `v` udesno od sredine. */
function bojaAutica(u: number, v: number): string | undefined {
  const [au, av] = [Math.abs(u), Math.abs(v)];
  if (Math.hypot((u - 4) / 1.9, v / 4.4) < 1) return av < 0.7 || (av > 2.4 && av < 3.2) ? KULEN.spaga : KULEN.osnovna;
  if (Math.hypot(u + 2.6, v + 2.7) < 2.5) return u > -1.6 ? '#f6bf8f' : '#5e3423';
  if (Math.hypot(u + 2.6, v - 2.7) < 2.1) return u > -1.8 ? AUTO.osnovna : '#d8432f';
  if (au > 4.5 && au < 9 && av > 6 && av < 8.2) return '#1b1626';
  if (au > 11.4 || av > 6.4 || (au > 9.8 && av > 5)) return undefined;
  if (u > -6.2 && u < 6.4 && av < 5) return '#3a2b4a';
  if (u > 9.6 && av > 2.6) return '#fffbe0';
  if (u < -9.8 && av > 2.4) return G.stop;
  if (av < 1.6) return AUTO.pruga;
  return v < -4.6 ? AUTO.svijetla : AUTO.osnovna;
}

/** Svaki je smjer nacrtan zasebno, pa se autić okreće bez mutnih piksela. */
export function nacrtajAuticOdozgo(p: Platno, kadar: number): void {
  const kut = (kadar / SMJEROVA) * Math.PI * 2;
  const [cos, sin] = [Math.cos(kut), Math.sin(kut)];
  const s = (AUTIC_ODOZGO - 1) / 2;
  const boja = (x: number, y: number) => bojaAutica((x - s) * cos + (y - s) * sin, -(x - s) * sin + (y - s) * cos);
  for (let y = 0; y < AUTIC_ODOZGO; y++) {
    for (let x = 0; x < AUTIC_ODOZGO; x++) {
      const b = boja(x, y);
      if (b) p.r(x, y, 1, 1, b);
      else if (boja(x + 1, y) || boja(x - 1, y) || boja(x, y + 1) || boja(x, y - 1)) p.r(x, y, 1, 1, O);
    }
  }
}

export function nacrtajDim(p: Platno, kadar: number): void {
  p.krug(5, 5, 2 + kadar, ['#ffffffb0', '#dfe8ea80', '#c9d3dc50'][kadar]!);
}

/** Jozina strelica: kadar 0 pravac, 1 blagi zavoj udesno, 2 okuka udesno. */
export function nacrtajStrelicu(p: Platno, kadar: number): void {
  p.okvir(0, 0, 17, 17, AUTO.osnovna, O);
  if (kadar === 0) p.r(7, 6, 3, 9, O).trapez(8, 1, 3, 11, 2, 5, O);
  if (kadar === 1) p.r(4, 9, 3, 6, O).r(4, 7, 6, 3, O).r(9, 3, 1, 11, O).trapez(10, 1, 10, 5, 4, 5, O).trapez(10, 5, 10, 1, 8, 5, O);
  if (kadar === 2) p.r(3, 5, 3, 10, O).r(4, 3, 8, 3, O).r(10, 4, 3, 6, O).trapez(6, 11, 11, 1, 9, 5, O);
}

/* ---------- Brzi vlak ---------- */

export const VLAK = { sirina: 308, visina: 66 };
const OKNA = [[32, 50], [92, 50], [152, 50]] as const;

/** Vagon s dugim nosom; prozori su prozirni, a u njima se vide nasloni i jedna važna putnica. */
export function nacrtajVlak(p: Platno, boje = { pruga: '#2f7f86', crta: G.lampa, kranjska: true }): void {
  const { sirina: w, visina: h } = VLAK;
  for (let x = 0; x < w; x++) {
    // Nos se spušta u luku i završi tek malo iznad pruge.
    const n = Math.max(0, (x - 206) / 101);
    const vrh = Math.round(3 + n ** 2 * 43);
    p.r(x, vrh, 1, h - 10 - vrh, O).r(x, vrh + 1, 1, h - 12 - vrh, '#f4f7fa').r(x, vrh + 1, 1, 1, '#ffffff');
    if (vrh < 41) p.r(x, 42, 1, 4, boje.pruga).r(x, 46, 1, 2, boje.crta);
    p.r(x, 50, 1, 4, '#c4d0da');
  }
  for (const [x, sirina] of OKNA) {
    p.r(x - 2, 11, sirina + 4, 28, O).r(x - 1, 12, sirina + 2, 26, '#c4d0da').izbrisi(x, 13, sirina, 24);
    for (let i = 0; i < 2; i++) p.r(x + 4 + i * 34, 25, 9, 12, O).r(x + 5 + i * 34, 26, 7, 11, boje.pruga).r(x + 5 + i * 34, 26, 7, 3, BIJELA);
  }
  // Kranjska ima svoje mjesto do prozora
  if (boje.kranjska) {
    for (const [boja, r] of [[O, 3], ['#b8522f', 2]] as const) for (let k = 0; k <= 12; k++) p.krug(72 + Math.cos(2.1 + k * 0.17) * 5, 24 + Math.sin(2.1 + k * 0.17) * 8, r, boja);
    p.krug(69, 28, 1, '#c9d3dc');
  }
  p.r(4, 9, 21, 45, O).r(5, 10, 19, 43, '#e4eaf0').okvir(9, 14, 11, 16, '#8fd4e8', O).r(21, 32, 1, 6, O);
  p.trapez(222, 15, 222, 32, 9, 11, O).trapez(224, 12, 224, 26, 11, 7, '#5a9fc0').linija(226, 17, 231, 12, '#e9fbff').r(294, 46, 8, 4, O).r(295, 47, 6, 2, G.far);
  p.r(8, h - 11, 284, 5, O);
  for (const x of [38, 58, 178, 198, 262]) p.krug(x, h - 6, 5, O).krug(x, h - 6, 3, '#8a9aa8');
}

/* ---------- Krajolik uz prugu ---------- */

/** Plava brda u izmaglici, širine jednog kruga. */
export function nacrtajPoljaDaleko(p: Platno, krug: number): void {
  for (let x = 0; x < krug; x++) {
    const a = (x / krug) * Math.PI * 2;
    const y = 96 - Math.round(Math.sin(a * 2 + 1) * 9 + Math.sin(a * 5) * 5 + Math.sin(a * 11 + 2) * 2);
    p.r(x, y, 1, 180 - y, '#a9c0de').r(x, y, 1, 1, '#c4d6ea');
    const y2 = 110 - Math.round(Math.sin(a * 3 + 4) * 6 + Math.sin(a * 7 + 1) * 3);
    p.r(x, y2, 1, 180 - y2, '#8aa9c4');
  }
}

/** Rižina polja zimi, kuće s tamnim krovovima i poneki bor. */
export function nacrtajPoljaSredinu(p: Platno, krug: number): void {
  const rnd = sijac(511);
  p.r(0, 124, krug, 56, '#c9b878').r(0, 124, krug, 1, '#7f9a5a');
  for (let y = 128, h = 7; y < 162; y += h + 2, h += 2) {
    p.r(0, y, krug, h, '#9fc4d4').r(0, y, krug, 1, '#e4f2f6').r(0, y + h, krug, 2, '#8fa85a');
    for (let x = Math.floor(rnd() * 30); x < krug - 3; x += 52 + Math.floor(rnd() * 18)) p.r(x, y, 3, h, '#8fa85a');
    for (let i = 0; i < 40; i++) p.r(rnd() * krug, y + 1 + rnd() * (h - 2), 1, 2, '#c9b878');
  }
  for (const [x, w] of [[24, 44], [150, 34], [206, 52], [338, 40], [420, 34]] as const) {
    p.r(x + 4, 110, w - 8, 16, O).r(x + 5, 110, w - 10, 15, BIJELA).r(x + 5, 118, w - 10, 7, '#a5623f').okvir(x + w / 2 - 5, 112, 10, 7, '#ffe3a3', O);
    p.trapez(x + 8, w - 16, x, w, 100, 11, O).trapez(x + 9, w - 18, x + 2, w - 4, 101, 9, '#3f4f72').r(x + 9, 101, w - 18, 1, '#7f8fb4');
  }
  for (const x of [84, 128, 284, 304, 396, 466]) p.r(x, 116, 3, 10, '#5a3f3a').krug(x + 1, 112, 6, O).krug(x + 1, 111, 5, '#3f7a5a').krug(x - 3, 116, 4, '#3f7a5a').krug(x + 5, 115, 4, '#4f8f62');
}

export function nacrtajPrugu(p: Platno, krug: number): void {
  p.r(0, 163, krug, 17, '#b9c4cc').r(0, 162, krug, 1, O).r(0, 163, krug, 2, '#e4eaf0').r(0, 172, krug, 8, '#8a9aa8').r(0, 172, krug, 1, O);
  for (let x = 0; x < krug; x += 24) p.r(x, 165, 1, 7, '#8a9aa8');
  // Stupovi s vodovima, koji pri ovoj brzini samo trepnu
  for (let x = 60; x < krug; x += 240) p.r(x, 18, 4, 145, O).r(x + 1, 18, 2, 145, '#8a9aa8').r(x - 22, 24, 26, 3, O).r(x - 21, 25, 24, 1, '#8a9aa8');
  p.r(0, 30, krug, 1, '#5a6a8a');
}

/** Planina Fuji preko pola prozora; donji rub nestane iza polja. */
export function nacrtajFuji(p: Platno): void {
  const [w, h] = [230, 96];
  for (let y = 0; y < h; y++) {
    const t = y / h;
    const pola = 9 + t ** 1.5 * 104;
    p.r(w / 2 - pola, y, pola * 2, 1, y % 9 === 4 ? '#6f8fc4' : '#7a9acc');
    p.r(w / 2 + pola * 0.35, y, pola * 0.65, 1, '#6484b8');
    // Snijeg se spušta u jezicima
    const snijeg = 30 + Math.sin(y * 1.7) * 2;
    for (let x = -pola; x < pola; x += 2) {
      const jezik = snijeg + Math.sin(x * 0.42) * 7 + Math.sin(x * 0.17 + 1) * 6;
      if (y < jezik) p.r(w / 2 + x, y, 2, 1, x > pola * 0.35 ? '#d4e0f2' : '#fdfdff');
    }
  }
  p.r(w / 2 - 6, 0, 12, 1, '#c4d6ea');
}

import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';
import { napisiZnakove, type RIJECI } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Kulise su tamne, da neon svijetli i po danu. */
const T = { zid: '#46407c', zidSvijetli: '#5d569a', zidTamni: '#332e62', plavi: '#3a5a94', zeleni: '#2f6f7a', staklo: '#8fd4e8', stakloTamno: '#5a9fc0', toplo: '#ffe08a', beton: '#c9c4d8', betonTamni: '#a29bbd', asfalt: '#4d4a6c', asfaltTamni: '#3d3a5a', asfaltSvijetli: '#625e84' };
const NEON = { roza: '#ff5f9e', plavi: '#4fd8ff', zuta: '#ffd23f', zelena: '#6ff0a0', crvena: '#ff5a4a', ljubicasta: '#b98aff' };
const NEONI = Object.values(NEON);
const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', tamna: '#7d1f2b', spaga: '#f3dba8' };

/* ---------- Kulise ---------- */

/** Neboderi u izmaglici i crveno-bijeli toranj. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(401);
  for (let x = -4; x < sirina; ) {
    const w = 14 + Math.floor(rnd() * 16);
    const y = 82 - Math.floor(rnd() * 40);
    const boja = rnd() < 0.5 ? '#a9bfe4' : '#97aedb';
    p.r(x, y, w, 180 - y, boja).r(x, y, 1, 180 - y, '#bccfee');
    if (rnd() < 0.4) p.r(x + (w >> 1), y - 7, 1, 7, '#97aedb');
    for (let py = y + 5; py < 112; py += 6) for (let px = x + 3; px < x + w - 3; px += 4) if (rnd() < 0.5) p.r(px, py, 2, 3, rnd() < 0.3 ? '#fff2c0' : '#8299cc');
    x += w;
  }
  const t = 236;
  for (let y = 22; y < 112; y++) {
    const pola = 2 + ((y - 22) / 90) ** 1.9 * 17;
    const boja = Math.floor((y - 22) / 13) % 2 ? '#f4eef6' : '#e8705f';
    p.r(t - pola, y, 2, 1, boja).r(t + pola - 1, y, 2, 1, boja);
    if (y % 5 === 0) p.r(t - pola, y, pola * 2, 1, boja);
  }
  p.r(t, 6, 1, 17, '#e8705f').r(t - 7, 62, 15, 5, '#f4eef6').r(t - 4, 40, 9, 3, '#f4eef6');
}

type Rijec = keyof typeof RIJECI;

/** Okomiti neonski natpis na rubu zgrade. */
function neon(p: Platno, x: number, y: number, rijec: Rijec, znakova: number, boja: string): void {
  p.okvir(x, y, 15, znakova * 11 + 4, '#241d44', O).r(x + 1, y + 1, 13, 1, boja).r(x + 1, y + znakova * 11 + 2, 13, 1, boja);
  napisiZnakove(p, rijec, x + 3, y + 3, boja);
}

/** Drugi red: ulica puna natpisa, jedan iznad drugoga. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(402);
  const zidovi = [T.zid, T.plavi, T.zidSvijetli, T.zeleni, T.zidTamni];
  const rijeci: [Rijec, number][] = [['ramen', 4], ['knjiga', 1], ['kamera', 3], ['caj', 1], ['izlaz', 2]];
  for (let x = -6, i = 0; x < sirina; i++) {
    const w = 38 + Math.floor(rnd() * 24);
    const y = 34 + Math.floor(rnd() * 34);
    p.okvir(x, y, w, 146 - y, zidovi[i % 5]!, O).r(x + 1, y + 1, w - 2, 2, T.zidSvijetli).r(x + 4, y - 5, 12, 5, O).r(x + 5, y - 4, 10, 4, T.betonTamni);
    for (let py = y + 7; py < 132; py += 9) {
      for (let px = x + 5; px < x + w - 18; px += 8) p.r(px, py, 6, 5, rnd() < 0.45 ? T.toplo : rnd() < 0.5 ? T.staklo : T.zidTamni);
      if (rnd() < 0.3) p.r(x + 3, py + 6, w - 20, 2, NEONI[Math.floor(rnd() * 6)]!);
    }
    const [rijec, znakova] = rijeci[i % 5]!;
    neon(p, x + w - 16, y + 6, rijec, znakova, NEONI[(i * 5 + 1) % 6]!);
    x += w - 1;
  }
}

/** Pločnik, pa cesta. Desno je velik prijelaz sa zebrama u svim smjerovima. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(403);
  p.r(0, 143, sirina, 13, T.beton).r(0, 142, sirina, 1, O).r(0, 143, sirina, 1, '#e4e0ee');
  for (let x = 0; x < sirina; x += 16) p.r(x, 144, 1, 11, T.betonTamni);
  // Žuta staza za slijepe, kao na svakom ovdašnjem pločniku
  p.r(0, 148, sirina, 3, '#e8b43c');
  for (let x = 1; x < sirina; x += 3) p.r(x, 149, 1, 1, '#b8812a');
  p.r(0, 155, sirina, 2, '#e4e0ee').r(0, 157, sirina, 1, O).r(0, 158, sirina, 22, T.asfalt);
  for (let i = 0; i < sirina / 4; i++) p.r(rnd() * sirina, 159 + rnd() * 20, 1 + rnd() * 3, 1, rnd() < 0.6 ? T.asfaltTamni : T.asfaltSvijetli);
  for (let x = 1016; x < 1136; x += 13) p.trapez(x + 4, 7, x, 8, 160, 18, BIJELA);
  for (let x = 20; x < 960; x += 46) p.r(x, 176, 22, 2, '#e4e0ee');
}

/* ---------- Zgrade ---------- */

/** Kulen izbliza, u profilu; pomak je korak u trku. */
function velikiKulen(p: Platno, x: number, y: number, korak: number): void {
  p.r(x + 3, y, 34, 18, O).r(x + 1, y + 2, 38, 14, O).r(x, y + 5, 40, 8, O);
  p.r(x + 4, y + 1, 32, 16, KULEN.osnovna).r(x + 2, y + 3, 36, 12, KULEN.osnovna).r(x + 5, y + 2, 26, 2, KULEN.svijetla).r(x + 4, y + 14, 32, 3, KULEN.tamna);
  for (const dx of [9, 20, 31]) p.r(x + dx, y, 1, 18, KULEN.spaga);
  p.r(x + 40, y + 7, 4, 4, KULEN.spaga).krug(x + 26, y + 10, 4, O).krug(x + 26, y + 10, 3, '#ffc93f');
  // Crtice brzine; kulen je i dalje samo kulen
  for (let i = 0; i < 4; i++) p.r(x - 14 - ((korak * 5 + i * 7) % 13), y + 2 + i * 4, 9, 1, BIJELA);
}

/** Zgrada s golemim ekranom na kojem kulen trči uživo. */
export function nacrtajZgraduEkran(p: Platno, kadar: number): void {
  p.okvir(0, 0, 132, 134, T.zidTamni, O).r(1, 1, 130, 3, T.zidSvijetli);
  p.okvir(10, 10, 112, 62, '#241d44', O).r(13, 13, 106, 56, '#ffd7a0').r(13, 47, 106, 22, '#7f86a8').r(13, 47, 106, 1, O);
  for (let i = 0; i < 5; i++) {
    const x = 13 + ((i * 27 + 106 - kadar * 6) % 106);
    p.r(x, 24 + (i % 3) * 5, Math.min(14, 119 - x), 23 - (i % 3) * 5, i % 2 ? '#e08aa0' : '#8a7ac0');
    p.r(x, 63, Math.min(12, 119 - x), 2, BIJELA);
  }
  velikiKulen(p, 48, 38 - (kadar % 2) * 2, kadar);
  // Uživo
  p.okvir(16, 15, 33, 14, NEON.crvena, O).tekst('UŽIVO', 20, 15, BIJELA);
  if (kadar % 2) p.r(112, 17, 4, 4, NEON.crvena);
  p.r(13, 72, 106, 1, NEON.plavi);
  for (let x = 12; x < 120; x += 18) p.okvir(x, 80, 13, 14, x % 4 ? T.toplo : T.staklo, O);
  p.r(6, 100, 120, 34, O).r(8, 102, 116, 31, '#ffe9a8').r(8, 102, 116, 5, NEON.roza);
  for (const x of [36, 65, 94]) p.r(x, 107, 2, 27, O);
  for (const [x, boja] of [[16, NEON.plavi], [46, NEON.zelena], [76, NEON.ljubicasta], [104, NEON.crvena]] as const) p.r(x, 118, 9, 15, O).r(x + 1, 119, 7, 14, boja).krug(x + 4, 114, 3, O).krug(x + 4, 114, 2, BIJELA);
}

/** Dvorana prvenstva, s kobasicom koja juri preko zabata. */
export function nacrtajDvoranu(p: Platno): void {
  p.trapez(14, 158, 0, 186, 14, 18, O).trapez(15, 156, 2, 182, 15, 16, '#d8432f').r(2, 30, 182, 2, '#a92c33');
  p.r(4, 32, 178, 74, O).r(5, 33, 176, 73, '#f0e4ee').r(5, 33, 176, 3, '#c9b8d4');
  p.okvir(18, 38, 150, 15, OSNOVNE.ploca, O).tekst('Najbrža kobasica svijeta', 34, 38, OSNOVNE.zlatna);
  for (let x = 12; x < 176; x += 28) p.okvir(x, 60, 20, 45, T.staklo, O).r(x + 1, 61, 18, 3, BIJELA).r(x + 9, 60, 2, 45, O).r(x + 12, 68, 3, 30, T.stakloTamno);
  // Zastavice iznad krova
  p.r(20, 0, 1, 15, O).r(166, 0, 1, 15, O);
  for (let x = 21; x < 166; x++) p.r(x, 2 + 7 * Math.sin(((x - 20) / 146) * Math.PI), 1, 1, O);
  for (let x = 26, i = 0; x < 162; x += 11, i++) p.trapez(x, 7, x + 3, 1, 3 + 7 * Math.sin(((x - 17) / 146) * Math.PI), 6, NEONI[i % 6]!);
}

export function nacrtajNeonVisoki(p: Platno): void {
  p.okvir(0, 0, 84, 132, T.plavi, O).r(1, 1, 82, 3, T.zidSvijetli);
  for (let y = 12; y < 92; y += 13) for (let x = 6; x < 58; x += 13) p.okvir(x, y, 10, 9, (x + y) % 3 ? T.staklo : T.toplo, O);
  neon(p, 64, 8, 'kamera', 3, NEON.zuta);
  neon(p, 64, 52, 'knjiga', 1, NEON.roza);
  neon(p, 64, 74, 'caj', 1, NEON.zelena);
  p.r(4, 98, 76, 34, O).r(5, 104, 74, 27, '#ffe9a8').r(5, 99, 74, 6, NEON.ljubicasta);
  // Izlog pun knjiga
  for (let x = 9, i = 0; x < 50; x += 4, i++) p.r(x, 112 + (i % 3), 3, 12 - (i % 3), NEONI[i % 6]!);
  p.r(8, 124, 44, 2, '#a5623f').okvir(57, 108, 17, 24, T.staklo, O);
}

export function nacrtajSvjetlaVisokog(p: Platno): void {
  for (const [y, h, boja] of [[8, 37, NEON.zuta], [52, 15, NEON.roza], [74, 15, NEON.zelena]] as const) p.r(62, y - 2, 19, h + 4, `${boja}30`);
  p.r(5, 104, 74, 27, '#ffe08a60');
}

export function nacrtajNeonSiroki(p: Platno): void {
  p.okvir(0, 0, 128, 116, T.zid, O).r(1, 1, 126, 3, T.zidSvijetli);
  // Mačka koja maše, na krovu i u izlogu
  p.r(46, 18, 40, 38, O).krug(66, 36, 21, O).krug(66, 36, 19, BIJELA).trapez(48, 3, 48, 11, 12, 12, O).trapez(81, 3, 73, 11, 12, 12, O).trapez(50, 1, 50, 7, 15, 9, NEON.roza).trapez(81, 1, 75, 7, 15, 9, NEON.roza);
  p.r(56, 32, 7, 2, O).r(70, 32, 7, 2, O).r(64, 38, 5, 3, NEON.roza).r(60, 42, 13, 1, O).r(44, 38, 8, 1, O).r(80, 38, 8, 1, O).r(50, 54, 33, 5, NEON.crvena).krug(66, 58, 4, O).krug(66, 58, 3, NEON.zuta);
  p.r(92, 18, 11, 30, O).r(94, 20, 7, 28, BIJELA).r(95, 22, 5, 5, NEON.roza);
  neon(p, 6, 12, 'ramen', 4, NEON.crvena);
  neon(p, 108, 12, 'izlaz', 2, NEON.plavi);
  p.r(4, 72, 120, 9, O).r(5, 73, 118, 7, NEON.zuta);
  for (let x = 8; x < 120; x += 8) p.r(x, 75, 4, 3, NEON.crvena);
  p.r(4, 81, 120, 35, O).r(5, 82, 118, 33, '#ffe9a8');
  for (const [x, boja] of [[12, NEON.plavi], [32, NEON.roza], [52, NEON.zelena], [84, NEON.ljubicasta]] as const) p.krug(x + 6, 101, 6, O).krug(x + 6, 101, 5, boja).r(x + 4, 99, 1, 2, O).r(x + 8, 99, 1, 2, O);
  p.r(8, 108, 64, 2, '#a5623f').okvir(104, 88, 16, 28, T.staklo, O);
}

export function nacrtajSvjetlaSirokog(p: Platno): void {
  p.r(4, 10, 19, 52, '#ff5a4a30').r(106, 10, 19, 30, '#4fd8ff30').r(5, 73, 118, 7, '#ffd23f70').r(5, 82, 118, 33, '#ffe08a50');
}

/** Mala zalogajnica s crvenim lampionima i zavjesicama. */
export function nacrtajRamen(p: Platno): void {
  p.trapez(8, 96, 0, 112, 0, 16, O).trapez(9, 94, 2, 108, 1, 14, '#4a5a8a');
  for (let x = 6; x < 108; x += 7) p.r(x, 8, 1, 7, '#34406a');
  p.r(4, 16, 104, 72, O).r(5, 17, 102, 71, '#a5623f').r(5, 17, 102, 2, '#d98a5b').r(5, 40, 102, 1, '#7d432f');
  p.okvir(28, 20, 56, 16, NEON.crvena, O);
  napisiZnakove(p, 'ramen', 35, 24, BIJELA, true);
  p.r(12, 44, 88, 44, O).r(13, 45, 86, 42, '#ffe2a0');
  for (let x = 14; x < 97; x += 17) p.r(x, 44, 15, 17, O).r(x + 1, 44, 13, 16, '#2f63c4').krug(x + 7, 52, 3, BIJELA);
  // Pult, zdjele i para
  p.r(13, 72, 86, 3, O).r(13, 75, 86, 13, '#7d432f');
  for (const x of [24, 52, 80]) p.r(x, 67, 13, 5, O).r(x + 1, 67, 11, 4, BIJELA).r(x + 1, 67, 11, 1, NEON.crvena).r(x + 3, 62, 1, 3, '#ffffff').r(x + 7, 63, 1, 3, '#ffffff');
  for (const x of [8, 104]) lampion(p, x, 42);
}

function lampion(p: Platno, x: number, y: number): void {
  p.r(x, y - 4, 1, 4, O).krug(x, y + 6, 6, O).krug(x, y + 6, 5, '#e8392f').r(x - 1, y + 1, 2, 11, '#ff8a4a').r(x - 3, y, 7, 2, O).r(x - 3, y + 11, 7, 2, O);
}

export function nacrtajSvjetlaRamena(p: Platno): void {
  p.r(13, 61, 86, 11, '#ffe08a80');
  for (const x of [8, 104]) p.krug(x, 48, 10, '#ff8a4a40').krug(x, 48, 5, '#ffd98c80');
}

/** Štand s rižinim trokutima. */
export function nacrtajOnigiri(p: Platno): void {
  p.r(3, 8, 2, 46, O).r(59, 8, 2, 46, O);
  p.r(0, 2, 64, 12, O);
  for (let x = 1; x < 63; x += 8) p.r(x, 3, 4, 9, NEON.zelena).r(x + 4, 3, Math.min(4, 63 - x - 4), 9, BIJELA);
  p.okvir(4, 32, 56, 22, '#d98a5b', O).r(5, 33, 54, 3, '#ffcf9a').okvir(18, 40, 28, 12, BIJELA, O);
  for (const x of [10, 26, 42]) trokut(p, x, 20);
  trokut(p, 27, 40, 9);
}

function trokut(p: Platno, x: number, y: number, h = 12): void {
  p.trapez(x + 4, 4, x - 1, 14, y - 1, h + 2, O).trapez(x + 5, 2, x, 12, y, h, BIJELA).r(x + 3, y + h - 5, 6, 5, '#23503f');
}

const LIMENKE = ['#e8392f', '#3f9a5a', '#2f7fd8'];

function automat(p: Platno, x: number, boja: string): void {
  p.okvir(x, 0, 27, 46, boja, O).r(x + 1, 1, 25, 2, BIJELA).okvir(x + 3, 5, 21, 24, '#e9fbff', O);
  for (let red = 0; red < 3; red++) for (let i = 0; i < 4; i++) p.r(x + 5 + i * 5, 7 + red * 7, 3, 5, LIMENKE[(i + red) % 3]!).r(x + 5 + i * 5, 7 + red * 7, 3, 1, '#ffffff');
  p.r(x + 4, 32, 9, 3, NEON.zuta).r(x + 17, 31, 5, 6, O).r(x + 18, 32, 3, 1, NEON.zelena).okvir(x + 4, 38, 19, 5, '#2a2447', O);
}

export function nacrtajAutomate(p: Platno): void {
  for (const [x, boja] of [[0, '#d8432f'], [28, '#f4eef6'], [56, '#3f6cb8']] as const) automat(p, x, boja);
}

/** Automat koji prodaje samo jedan proizvod: lijevi rukav. Desna strana je rasprodana. */
export function nacrtajAutomatRukav(p: Platno): void {
  p.r(0, 0, 46, 52, O).r(1, 1, 44, 50, '#8a5bb0').r(1, 1, 44, 1, '#c49ae0').r(1, 1, 2, 50, '#a878cc').r(3, 52, 6, 2, O).r(37, 52, 6, 2, O);
  p.okvir(3, 3, 40, 13, '#fff1d0', O).tekst('Rukavi', 7, 3, '#8a3a6a');
  // Lijevo visi jedini primjerak, desno samo prazna kuka
  p.okvir(3, 18, 19, 24, '#e9fbff', O).okvir(24, 18, 19, 24, '#6b6486', O).r(12, 19, 1, 3, O).r(33, 19, 1, 3, '#2a2447').r(33, 22, 2, 1, '#2a2447');
  p.poligon([[8, 22], [17, 22], [16, 39], [9, 39]], () => '#d8432f').r(8, 22, 9, 1, '#ff8a72').r(8, 36, 9, 3, '#fff1d0').r(8, 28, 9, 1, '#a92c33').linija(26, 21, 40, 39, '#d8432f').linija(27, 21, 41, 39, '#d8432f').linija(40, 21, 26, 39, '#d8432f').linija(41, 21, 27, 39, '#d8432f');
  p.r(5, 45, 14, 4, O).r(6, 46, 12, 2, '#3a3048').r(30, 44, 3, 5, O).r(36, 45, 4, 3, '#ffc247');
}

export function nacrtajSvjetlaAutomata(p: Platno): void {
  for (const x of [0, 28, 56]) p.r(x + 4, 6, 19, 22, '#e9fbff90');
}

export function nacrtajKameru(p: Platno): void {
  p.linija(12, 18, 3, 37, O).linija(13, 18, 13, 37, O).linija(14, 18, 23, 37, O);
  p.r(2, 4, 21, 14, O).r(3, 5, 19, 12, '#4a4660').r(3, 5, 19, 2, '#6b6486').r(21, 7, 6, 8, O).r(22, 8, 4, 6, T.staklo).r(6, 0, 11, 5, O).r(7, 1, 9, 3, '#33335c').r(5, 9, 3, 3, NEON.crvena);
}

/** Ulaz u metro: natpis za izlaz i stube u podzemlje. */
export function nacrtajMetroUlaz(p: Platno): void {
  p.r(0, 14, 76, 5, O).r(1, 15, 74, 3, T.beton).r(3, 19, 3, 45, O).r(70, 19, 3, 45, O);
  p.okvir(14, 0, 48, 15, '#1f9a6a', O);
  napisiZnakove(p, 'izlaz', 19, 3, BIJELA, true);
  p.tekst('M', 47, 1, BIJELA);
  p.r(6, 24, 64, 40, O).r(7, 25, 62, 39, '#ffe9a8');
  for (let i = 0; i < 8; i++) p.r(7 + i * 5, 32 + i * 4, 62 - i * 5, 4, i % 2 ? '#8a86b8' : '#a9a5d0').r(7 + i * 5, 32 + i * 4, 62 - i * 5, 1, O);
  p.r(0, 44, 7, 20, O).r(1, 45, 5, 19, T.betonTamni).linija(8, 26, 48, 58, O).linija(8, 27, 48, 59, NEON.zuta);
}

export function nacrtajSvjetlaMetroa(p: Platno): void {
  p.r(14, 0, 48, 15, '#6ff0a040').r(7, 25, 62, 8, '#ffe08a80');
}

export function nacrtajSemafor(p: Platno): void {
  p.r(8, 20, 3, 44, O).r(9, 20, 1, 44, '#8a86b8').okvir(3, 0, 13, 22, '#3a3658', O);
  p.r(6, 3, 7, 7, '#7d2a35').r(6, 12, 7, 7, NEON.zelena).r(9, 13, 1, 2, O).r(8, 15, 3, 2, O).r(8, 17, 1, 2, O).r(10, 17, 1, 2, O);
}

/* ---------- Ljudi ---------- */

const izgled = (kosa: string, gore: string, dolje: string, frizura: Izgled['frizura'], ost: Partial<Izgled> = {}): Izgled => ({ koza: '#f0c39a', kosa, frizura, gore, dolje, pozadina: '#8fd4e8', ...ost });
/** Oni koji prelaze cestu. */
export const PROLAZNICI: readonly Izgled[] = [
  izgled('#2a2036', '#3d4a78', '#2c3355', 'kratka', { naocale: true }),
  izgled('#4a2f2a', '#ffd23f', '#3f6cb8', 'duga'),
  izgled('#2a2036', '#6fc4a0', '#4a4660', 'pundja', { suknja: true }),
  izgled('#8a5232', '#e8705f', '#33335c', 'kratka', { pokrivalo: 'silterica', bojaPokrivala: '#ff8a3c' }),
  izgled('#cfc6d6', '#8a5bb0', '#4a3d9e', 'pundja', { star: true, suknja: true }),
  izgled('#2a2036', '#f4eef6', '#3f9a72', 'kratka'),
  izgled('#ff6f91', '#4fd8ff', '#2a2447', 'duga'),
  izgled('#8d83a3', '#a5623f', '#5c5578', 'celav', { brkovi: true, star: true }),
];

/** Rub gužve koja čeka zeleno. */
export function nacrtajGuzvu(p: Platno): void {
  [3, 5, 1, 6, 0, 4, 7, 2, 5, 3, 1].forEach((i, k) => {
    const red = k % 2;
    p.pomaknuto(k * 6 - 1, 5 + red * 5, (q) => nacrtajOsobu(q, PROLAZNICI[i]!, 0));
  });
  // Netko uvijek nosi kišobran, za svaki slučaj
  p.trapez(29, 4, 17, 28, 0, 7, O).trapez(29, 4, 19, 24, 1, 5, NEON.roza).r(31, 7, 1, 9, O);
}

/* ---------- Kulen i suvenir ---------- */

/** Kulen koji se kotrlja, 18x15; medalja se vrti s njim. */
export function nacrtajKulenKotrlja(p: Platno, kadar: number): void {
  p.r(2, 3, 13, 11, O).r(1, 5, 15, 7, O).r(3, 4, 11, 9, KULEN.osnovna).r(2, 6, 13, 5, KULEN.osnovna).r(3, 11, 11, 2, KULEN.tamna).r(4, 4, 7, 1, KULEN.svijetla).r(16, 7, 2, 3, KULEN.spaga);
  p.r(3, 5 + kadar * 2, 11, 1, KULEN.spaga);
  const [mx, my] = [[8, 5], [10, 8], [8, 11], [5, 8]][kadar]! as [number, number];
  p.krug(mx, my, 2, O).krug(mx, my, 1, '#ffc93f');
}

export function nacrtajMacku(p: Platno): void {
  p.r(6, 26, 21, 4, O).r(7, 27, 19, 2, '#d8432f');
  p.krug(16, 20, 9, O).krug(16, 20, 8, BIJELA).krug(16, 11, 8, O).krug(16, 11, 7, BIJELA);
  p.trapez(9, 2, 8, 6, 1, 6, O).trapez(22, 2, 18, 6, 1, 6, O).r(10, 4, 2, 2, NEON.roza).r(21, 4, 2, 2, NEON.roza);
  p.r(12, 10, 3, 1, O).r(18, 10, 3, 1, O).r(16, 12, 1, 1, NEON.roza).r(14, 14, 5, 1, O);
  p.r(10, 17, 13, 2, '#d8432f').krug(16, 19, 2, O).krug(16, 19, 1, NEON.zuta);
  p.r(23, 4, 6, 15, O).r(24, 5, 4, 13, BIJELA).r(25, 6, 2, 2, NEON.roza).okvir(11, 22, 10, 6, NEON.zuta, O);
}

/* ---------- Mini igra: prijelaz odozgo ---------- */

/** Prijelaz ispunjava ekran: pločnik gore i dolje, između zebre. */
export function nacrtajPrijelaz(p: Platno): void {
  const rnd = sijac(405);
  p.r(0, 0, 320, 180, T.asfalt);
  for (let i = 0; i < 260; i++) p.r(rnd() * 318, 48 + rnd() * 108, 1 + rnd() * 3, 1, rnd() < 0.6 ? T.asfaltTamni : T.asfaltSvijetli);
  for (let x = 4; x < 320; x += 20) p.r(x, 50, 11, 104, '#e9e4f0').r(x, 50, 1, 104, BIJELA).r(x + 10, 50, 1, 104, '#c4bdd6');
  for (let i = 0; i < 160; i++) p.r(rnd() * 318, 50 + rnd() * 104, 2, 1, '#8f89ae');
  for (const [y, h, rub] of [[0, 46, 44], [156, 24, 156]] as const) {
    p.r(0, y, 320, h, T.beton);
    for (let x = 0; x < 320; x += 20) p.r(x, y, 1, h, T.betonTamni);
    p.r(0, rub, 320, 2, '#e8b43c').r(0, y ? y - 1 : h, 320, 1, O);
  }
  p.r(0, 168, 320, 1, T.betonTamni).r(0, 31, 320, 1, T.betonTamni);
  // Otok na pola puta: jedino mjesto na kojem nitko nikamo ne žuri
  p.r(0, 98, 320, 13, O).r(0, 99, 320, 11, T.beton).r(0, 99, 320, 1, '#e4e0ee');
  for (let x = 0; x < 320; x += 6) p.r(x, 104, 3, 2, '#e8b43c');
}

/* ---------- Posao: automat ---------- */

/** Otvoren automat s tri stupca; boja na vrhu kaže što kamo ide. */
export function nacrtajOtvoreniAutomat(p: Platno): void {
  p.r(0, 0, 320, 165, '#33305c');
  for (let y = 0; y < 165; y += 14) p.r(0, y, 320, 1, '#292650');
  p.okvir(78, 18, 164, 147, '#d8432f', O).r(79, 19, 162, 3, '#ff8a72').okvir(88, 60, 144, 100, '#2a2447', O);
  for (const [i, x] of [94, 142, 190].entries()) p.okvir(x, 64, 36, 92, '#c9d6ee', O).r(x + 1, 65, 34, 9, LIMENKE[i]!).r(x + 1, 65, 34, 1, BIJELA).r(x + 32, 75, 3, 80, '#93a5c4');
  p.r(246, 40, 70, 125, O).r(247, 41, 68, 124, '#a92c33').r(252, 48, 58, 60, '#e9fbff').r(252, 112, 58, 1, O);
  for (let red = 0; red < 4; red++) for (let i = 0; i < 6; i++) p.r(256 + i * 9, 51 + red * 14, 6, 10, O).r(257 + i * 9, 52 + red * 14, 4, 8, LIMENKE[(i + red) % 3]!).r(257 + i * 9, 52 + red * 14, 4, 2, BIJELA);
}

/** Limenka: juha, čaj ili voda. */
export function nacrtajLimenku(p: Platno, kadar: number): void {
  const boja = LIMENKE[kadar]!;
  p.r(1, 0, 18, 13, O).r(0, 1, 20, 11, O).r(1, 1, 18, 11, boja).r(1, 2, 18, 2, '#ffffff').r(1, 1, 3, 11, '#c9d6ee').r(16, 1, 3, 11, '#c9d6ee').r(8, 5, 5, 5, BIJELA);
  if (kadar === 0) p.r(9, 6, 3, 3, '#ffb63d');
  if (kadar === 1) p.r(9, 6, 3, 3, '#3f9a5a');
  if (kadar === 2) p.r(9, 6, 3, 3, '#4fd8ff');
}

/* ---------- Metro ---------- */

export const METRO = { sirina: 296, visina: 92 };

/** Vagon izvana. Iza stakla su i oni koje nitko nije pitao žele li biti na slici. */
export function nacrtajMetro(p: Platno): void {
  const { sirina: w, visina: h } = METRO;
  p.r(4, 0, w - 8, h - 8, O).r(0, 6, w, h - 16, O).r(5, 1, w - 10, h - 10, '#dfe3f0').r(1, 7, w - 2, h - 18, '#dfe3f0').r(5, 1, w - 10, 3, BIJELA);
  p.r(1, 60, w - 2, 7, '#1f9a6a').r(1, 67, w - 2, 2, '#ffd23f').r(1, 74, w - 2, 7, '#b7bdd4');
  // Prozori su prozirni, a rubovi puni lica i dlanova
  for (const [x, sir] of [[10, 78], [124, 48], [172, 48], [246, 40]] as const) p.r(x - 2, 14, sir + 4, 40, O).izbrisi(x, 16, sir, 36);
  const guzva = [[10, 78, [0, 2, 5, 7, 3, 1, 6, 4]], [172, 48, [6, 3]], [246, 40, [4, 1, 0, 5]]] as const;
  for (const [x, sir, tko] of guzva) {
    p.isjeceno(x, 16, sir, 36, (q) => tko.forEach((i, k) => q.pomaknuto(x + (x === 172 ? 30 : -4) + k * 10, 29 + ((k * 5) % 7), (o) => nacrtajOsobu(o, PROLAZNICI[i]!, 0))));
  }
  for (const x of [88, 222]) {
    p.r(x, 10, 30 - (x > 100 ? 8 : 0), 68, O).r(x + 1, 11, 28 - (x > 100 ? 8 : 0), 66, '#cdd3e6').okvir(x + 4, 16, 9, 30, T.staklo, O).r(x + 14, 11, 1, 66, O);
    if (x < 100) p.okvir(x + 17, 16, 9, 30, T.staklo, O);
  }
  for (const x of [40, 62, 226, 248]) p.krug(x, h - 6, 6, O).krug(x, h - 6, 3, '#8a86b8');
}

/** Tunel: tamni luk, svjetiljke i kabeli. Ponavlja se svakih KRUG piksela. */
export function nacrtajTunelDaleko(p: Platno): void {
  p.r(0, 0, KRUG, 180, '#211b3e');
  for (let x = 0; x < KRUG; x += 60) p.r(x, 0, 14, 180, '#2a2350');
}

export function nacrtajTunelSredina(p: Platno): void {
  for (const y of [30, 36, 120]) p.r(0, y, KRUG, 2, '#3d3568');
  for (let x = 20; x < KRUG; x += 96) p.r(x - 1, 46, 32, 7, O).r(x, 47, 30, 5, '#ffe9a8').r(x - 6, 53, 42, 3, '#ffe08a30');
}

export function nacrtajTunelTlo(p: Platno): void {
  p.r(0, 162, KRUG, 18, '#352e58').r(0, 162, KRUG, 1, O).r(0, 172, KRUG, 2, '#a9a5d0');
  for (let x = 0; x < KRUG; x += 16) p.r(x, 174, 9, 5, '#5a4a4a');
}

/** Zeleni natpis "izlaz" koji samo prođe. */
export function nacrtajStanicuIzlaz(p: Platno): void {
  p.r(10, 0, 2, 12, O).r(64, 0, 2, 12, O).okvir(0, 11, 76, 21, '#1f9a6a', O).r(1, 12, 74, 1, '#6ff0a0');
  napisiZnakove(p, 'izlaz', 8, 17, BIJELA, true);
  p.r(44, 21, 18, 3, BIJELA);
  for (let i = 0; i < 5; i++) p.r(62 + i, 18 + i, 1, 9 - i * 2, BIJELA);
}

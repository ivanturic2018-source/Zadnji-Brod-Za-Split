import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', tamna: '#7d1f2b', spaga: '#f3dba8' };

export const UVOD_SLIKA = { sirina: 320, visina: 128 };
export const UVOD_KARTA = { sirina: 132, visina: 62 };

/** Kulen kakav jest: leži, vezan je i ima medalju. */
function kulen(p: Platno, x: number, y: number): void {
  p.r(x + 3, y, 36, 16, O).r(x + 1, y + 2, 40, 12, O).r(x, y + 5, 42, 6, O);
  p.r(x + 4, y + 1, 34, 14, KULEN.osnovna).r(x + 2, y + 3, 38, 10, KULEN.osnovna).r(x + 5, y + 2, 28, 2, KULEN.svijetla).r(x + 4, y + 12, 34, 3, KULEN.tamna);
  for (const dx of [10, 21, 32]) p.r(x + dx, y, 1, 16, KULEN.spaga);
  p.r(x + 42, y + 6, 3, 4, KULEN.spaga).linija(x + 13, y + 1, x + 16, y + 8, '#2f63c4').linija(x + 19, y + 1, x + 17, y + 8, '#2f63c4').krug(x + 16, y + 10, 4, O).krug(x + 16, y + 10, 3, '#ffc247');
}

/** Kuhinja tete Kate: čavao na zidu je prvi put prazan. `prazna` je bez stola i kulena, za kraj priče. */
export function nacrtajKuhinju(p: Platno, _kadar = 0, prazna = false): void {
  p.r(0, 0, 320, 98, '#f5dfae');
  for (let y = 58; y < 98; y += 10) for (let x = 0; x < 320; x += 10) p.r(x, y, 9, 9, (x + y) % 20 ? '#8fc7dc' : BIJELA);
  p.r(0, 57, 320, 1, O).r(0, 98, 320, 1, O).r(0, 99, 320, 29, '#c9805a');
  for (let x = 0; x < 320; x += 32) p.r(x, 99, 1, 29, '#a5623f');
  // Prozor s morem
  p.okvir(150, 8, 62, 44, BIJELA, O).r(153, 11, 56, 38, '#83ccf8').r(153, 34, 56, 15, '#2f8fd0').r(180, 11, 2, 38, BIJELA).trapez(192, 1, 188, 8, 24, 10, BIJELA);
  for (const x of [146, 206]) p.trapez(x + 1, 9, x - 2, 14, 5, 48, O).trapez(x + 2, 7, x - 1, 12, 6, 46, '#e8705f');
  // Čavao i svjetlija mrlja gdje je kulen visio pola godine
  p.r(258, 14, 20, 38, '#fdeec8').r(266, 9, 4, 4, O).r(267, 13, 2, 3, '#8d83a3');
  // Štednjak
  p.okvir(284, 60, 40, 40, BIJELA, O).r(288, 74, 30, 20, '#4a4660').r(286, 64, 3, 3, '#d8432f').r(292, 64, 3, 3, '#d8432f').r(290, 50, 24, 10, O).r(291, 51, 22, 8, '#d8432f');
  if (prazna) return;
  // Stol sa stolnjakom i kulenom, koji se ne miče
  p.r(118, 84, 72, 5, O).r(119, 85, 70, 3, BIJELA).r(122, 89, 64, 12, O).r(123, 89, 62, 11, '#e8392f').r(128, 101, 4, 20, O).r(176, 101, 4, 20, O);
  for (let x = 126; x < 184; x += 8) p.r(x, 89, 4, 11, BIJELA);
  kulen(p, 132, 69);
}

/** Karta izbliza. Sjedalo do prozora ima onaj koji nema oči. */
export function nacrtajKartuZaLet(p: Platno): void {
  const { sirina: w, visina: h } = UVOD_KARTA;
  p.r(2, 2, w - 2, h - 2, '#2a1a3866').okvir(0, 0, w - 2, h - 2, BIJELA, O).r(1, 1, w - 4, 13, '#d8432f').tekst('Split - Tokio', 6, 0, BIJELA);
  p.tekst('Putnik: Kulen, g.', 6, 15, '#a92c33').tekst('Sjedalo: do prozora', 6, 28, '#6b7a9e').tekst('Pratnja: isti kao i prije', 6, 42, '#6b7a9e');
  const rnd = sijac(77);
  for (let x = 104; x < 124; x += 2) p.r(x, 19, rnd() < 0.4 ? 1 : 2, 18, O);
}

/** Kabina noću; kulen uživa u pogledu. */
export function nacrtajAvion(p: Platno): void {
  p.r(0, 0, 320, 128, '#d9dcec').r(0, 0, 320, 14, '#b9bfda').r(0, 13, 320, 1, O).r(0, 104, 320, 24, '#5a6aa0').r(0, 104, 320, 1, O);
  for (let x = 0; x < 320; x += 64) p.r(x, 0, 1, 13, '#93a0c8');
  for (const x of [22, 88, 154, 220, 286]) {
    p.r(x + 2, 24, 26, 38, O).r(x, 28, 30, 30, O).r(x + 3, 26, 24, 34, '#25246a').r(x + 2, 29, 26, 28, '#25246a').r(x + 6, 33, 1, 1, BIJELA).r(x + 18, 40, 1, 1, BIJELA).r(x + 13, 29, 1, 1, '#fff6c9');
    p.r(x + 2, 51, 26, 6, '#6a51b0');
  }
}

/** Nasloni ispred putnika i kulen na sjedalu do prozora, s pojasom. */
export function nacrtajSjedala(p: Platno): void {
  for (const [i, x] of [84, 130, 176].entries()) {
    p.r(x, 80, 40, 42, O).r(x + 1, 81, 38, 40, '#3f6cb8').r(x + 4, 81, 32, 9, '#6f9cec').r(x + 6, 83, 28, 5, BIJELA).r(x - 3, 96, 5, 20, O).r(x - 2, 97, 3, 18, '#2f4d8c');
    if (!i) kulen(p, x - 2, 65);
  }
  p.r(105, 65, 4, 16, O).r(106, 66, 2, 14, '#c9d1e4').r(103, 70, 8, 6, O).r(104, 71, 6, 4, '#ffc93f');
  // Upute, dovoljno visoko za pijetla
  p.r(224, 76, 50, 46, O).r(225, 77, 48, 44, '#3f6cb8').okvir(228, 60, 16, 17, BIJELA, O).r(231, 64, 8, 1, '#d8432f').r(231, 67, 10, 1, '#6b7a9e').r(231, 70, 7, 1, '#6b7a9e');
}

/** Tri suparnika na postolju. */
export function nacrtajDvoranu(p: Platno): void {
  p.r(0, 0, 320, 96, '#4a3d8a');
  for (let x = 0; x < 320; x += 40) p.trapez(x + 16, 6, x - 6, 52, 0, 96, '#5a4c9e');
  const rnd = sijac(78);
  for (let i = 0; i < 120; i++) p.krug(rnd() * 320, 74 + rnd() * 18, 3, ['#6b5fb0', '#362c6c', '#7d70c4'][i % 3]!);
  p.r(0, 96, 320, 32, '#d98a5b').r(0, 96, 320, 1, O).r(0, 97, 320, 2, '#ffcf9a').okvir(46, 8, 164, 16, OSNOVNE.ploca, O).tekst('Najbrža kobasica svijeta', 74, 8, OSNOVNE.zlatna);
  for (const [i, x] of [18, 92, 168].entries()) p.okvir(x, 88, 62, 28, BIJELA, O).r(x + 1, 89, 60, 3, '#ffc247').tekst(String(i + 1), x + 29, 96, '#d8432f');
  // Hrenovka u aerodinamičnom odijelu
  p.r(26, 66, 46, 14, O).r(28, 64, 42, 18, O).r(28, 66, 42, 14, '#4fd8ff').r(27, 68, 44, 10, '#4fd8ff').trapez(70, 4, 70, 12, 66, 14, '#f08a5a').r(32, 68, 30, 2, BIJELA).r(46, 66, 4, 14, '#2a2447').r(30, 82, 4, 6, O).r(62, 82, 4, 6, O);
  // Salama s mlaznim motorom
  p.krug(124, 72, 15, O).krug(124, 72, 14, '#c4505a').krug(124, 72, 12, '#e08a80');
  for (const [x, y] of [[118, 66], [128, 70], [121, 77], [130, 79]] as const) p.r(x, y, 3, 2, BIJELA);
  p.r(95, 64, 17, 14, O).r(96, 65, 15, 12, '#a9b3cc').r(96, 65, 4, 12, '#5a6680').r(89, 68, 6, 6, '#ffc247').r(86, 70, 4, 2, '#ff8a3c');
  // Kranjska s trenerom, koji je štoperica
  p.r(176, 70, 36, 12, O).r(174, 73, 40, 6, O).r(177, 71, 34, 10, '#b8604a').r(178, 72, 28, 2, '#e08a6a').r(171, 74, 4, 3, '#e3cfa0').r(213, 74, 4, 3, '#e3cfa0').r(184, 82, 4, 6, O).r(202, 82, 4, 6, O).r(180, 69, 28, 3, '#d8432f');
  p.krug(222, 72, 7, O).krug(222, 72, 6, BIJELA).r(222, 68, 1, 5, O).r(220, 62, 5, 4, O).r(222, 79, 1, 9, O);
}

/** Vrh strmine na kojoj su kvalifikacije. */
export function nacrtajStazu(p: Platno): void {
  p.prijelaz(0, 0, 320, 100, ['#5db4f3', '#83ccf8', '#d8f2fb']);
  for (const [x, y, w] of [[176, 44, 30], [204, 26, 26], [228, 52, 34], [260, 36, 27], [286, 48, 34]] as const) p.r(x, y, w, 90, '#a9bfe4').r(x, y, 1, 90, '#bccfee');
  for (let x = 0; x < 320; x++) {
    const y = Math.round(x < 104 ? 58 : 58 + (x - 104) * 0.29);
    p.r(x, y, 1, 128 - y, '#575472').r(x, y, 1, 1, O).r(x, y + 1, 1, 3, x % 16 < 8 ? '#d8432f' : BIJELA).r(x, Math.min(127, y + 16), 1, 2, x % 30 < 16 ? '#e4e0ee' : '#575472');
  }
  // Startna vrata i ograda od bala
  p.r(8, 16, 4, 44, O).r(112, 18, 4, 44, O).okvir(4, 8, 116, 15, '#d8432f', O).tekst('Start', 52, 7, BIJELA);
  for (let x = 8; x < 116; x += 12) p.r(x, 23, 6, 3, x % 24 === 8 ? O : BIJELA);
  // Pravilnik
  p.okvir(78, 44, 9, 11, BIJELA, O).r(80, 47, 5, 1, '#6b7a9e').r(80, 49, 5, 1, '#6b7a9e').r(80, 51, 4, 1, '#d8432f');
}

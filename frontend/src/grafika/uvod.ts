import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { nacrtajMalogKapetana } from './luka';
import { nacrtajOsobu, type Izgled } from './osobe';
import { nacrtajJastucic } from './spavac';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const DRVO = '#c9925a';
const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', tamna: '#7d1f2b', spaga: '#f3dba8' };

export const UVOD_SLIKA = { sirina: 320, visina: 128 };

/** Kulen kakav jest: leži, vezan je i ima medalju. */
function kulen(p: Platno, x: number, y: number): void {
  p.r(x + 3, y, 36, 16, O).r(x + 1, y + 2, 40, 12, O).r(x, y + 5, 42, 6, O);
  p.r(x + 4, y + 1, 34, 14, KULEN.osnovna).r(x + 2, y + 3, 38, 10, KULEN.osnovna).r(x + 5, y + 2, 28, 2, KULEN.svijetla).r(x + 4, y + 12, 34, 3, KULEN.tamna);
  for (const dx of [10, 21, 32]) p.r(x + dx, y, 1, 16, KULEN.spaga);
  p.r(x + 42, y + 6, 3, 4, KULEN.spaga).linija(x + 13, y + 1, x + 16, y + 8, '#2f63c4').linija(x + 19, y + 1, x + 17, y + 8, '#2f63c4').krug(x + 16, y + 10, 4, O).krug(x + 16, y + 10, 3, '#ffc247');
}

/** Kuhinja tete Kate bez stola; na njezin se zid na kraju priče opet ima što objesiti. */
export function nacrtajKuhinju(p: Platno): void {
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
  dvorana(p, 5);
  const rnd = sijac(77);
  for (let i = 0; i < 110; i++) {
    const x = 118 + rnd() * 200;
    p.krug(x, 58 + (x - 104) * 0.29 - 3 - rnd() * 16, 3, ['#6b5fb0', '#362c6c', '#7d70c4'][i % 3]!);
  }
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

/** Pet ujutro. Vani je noć, a ručak je već spakiran. */
export function nacrtajMaminuKuhinju(p: Platno): void {
  nacrtajKuhinju(p);
  p.r(153, 11, 27, 38, '#25246a').r(182, 11, 27, 38, '#25246a').r(153, 36, 27, 13, '#3a3a8a').r(182, 36, 27, 13, '#3a3a8a');
  for (const [x, y] of [[160, 16], [171, 24], [190, 15], [202, 28], [165, 32]] as const) p.r(x, y, 1, 1, '#fff6c9');
  p.krug(197, 22, 4, '#fff1c0').krug(195, 21, 4, '#25246a');
  for (const x of [146, 206]) p.trapez(x + 1, 9, x - 2, 14, 5, 48, O).trapez(x + 2, 7, x - 1, 12, 6, 46, '#e8b43c');
  // Umjesto čavla: sat. Pet je, ujutro.
  p.r(252, 8, 28, 46, '#f5dfae').krug(266, 28, 14, O).krug(266, 28, 13, BIJELA).r(266, 17, 1, 3, O).r(266, 37, 1, 2, O).r(256, 28, 2, 1, O).r(275, 28, 2, 1, O).r(266, 19, 1, 10, O).linija(266, 28, 270, 34, '#d8432f');
  // Lampa nad stolom
  p.r(150, 0, 1, 4, O).trapez(146, 10, 138, 26, 4, 8, O).trapez(147, 8, 140, 22, 5, 6, '#e8392f');
  // Stol i dvadeset sendviča, složenih kao da ide vojska
  p.r(112, 84, 82, 5, O).r(113, 85, 80, 3, BIJELA).r(116, 89, 74, 12, O).r(117, 89, 72, 11, '#3f8fd0').r(122, 101, 4, 20, O).r(180, 101, 4, 20, O);
  for (let x = 120; x < 188; x += 8) p.r(x, 89, 4, 11, BIJELA);
  for (const [red, koliko] of [7, 6, 5, 2].entries()) for (let i = 0; i < koliko; i++) sendvic(p, 153 - Math.round((koliko * 11.5) / 2) + Math.round(i * 11.5), 77 - red * 7);
}

function sendvic(p: Platno, x: number, y: number): void {
  p.r(x, y, 11, 8, O).r(x + 1, y + 1, 9, 2, '#e3a85a').r(x + 1, y + 3, 9, 1, '#74b345').r(x + 1, y + 4, 9, 1, '#fff1d0').r(x + 1, y + 5, 9, 2, '#d18f45');
}

/** Dvorana u kojoj se utrkuje: zastori, publika i strop od greda. */
function dvorana(p: Platno, strop: number): void {
  p.r(0, 0, 320, 128, '#4a3d8a');
  for (let x = 0; x < 320; x += 40) p.trapez(x + 16, 6, x - 6, 52, 0, 96, '#5a4c9e');
  p.r(0, 0, 320, strop, '#2f2560').r(0, strop, 320, 1, O);
  for (let x = 6; x < 320; x += 44) p.r(x, 0, 5, strop, '#41347a');
}

/** Koliko se staza spusti po pikselu. */
const NAGIB = 0.139;
const tloNizbrdo = (x: number): number => Math.round(56 + x * NAGIB);

/** Cijela utrka na jednoj slici: tko je u stropu, tko je skrenuo i gdje je cilj. */
export function nacrtajNizbrdo(p: Platno): void {
  dvorana(p, 9);
  const rnd = sijac(79);
  for (let i = 0; i < 150; i++) {
    const x = rnd() * 320;
    p.krug(x, tloNizbrdo(x) - 6 - rnd() * 16, 3, ['#6b5fb0', '#362c6c', '#7d70c4', '#e8705f', '#ffc247'][i % 5]!);
  }
  for (let x = 0; x < 320; x++) {
    const y = tloNizbrdo(x);
    p.r(x, y - 5, 1, 6, O).r(x, y - 4, 1, 4, x % 24 < 12 ? '#d8432f' : BIJELA).r(x, y, 1, 128 - y, '#575472').r(x, y, 1, 1, O).r(x, y + 19, 1, 1, x % 26 < 14 ? '#e4e0ee' : '#575472');
  }
  // Hrenovka: glava joj je prošla kroz strop, a odijelo nije
  p.r(108, 2, 38, 8, O).linija(108, 9, 100, 14, O).linija(145, 9, 152, 15, O).linija(116, 9, 113, 16, O);
  p.r(118, 6, 18, 31, O).r(120, 36, 14, 3, O).r(119, 6, 16, 30, '#4fd8ff').r(121, 36, 12, 2, '#4fd8ff').r(121, 8, 2, 26, BIJELA).r(119, 22, 16, 4, '#2a2447').r(119, 6, 16, 4, '#f08a5a');
  for (const [x, y] of [[104, 24], [112, 33], [143, 28], [150, 38]] as const) p.r(x, y, 3, 3, O).r(x, y, 2, 2, '#41347a');
  // Kranjska: trag gume vodi ravno u bale
  for (let i = 0; i < 34; i++) p.r(122 + i, 86 + Math.round((i * i) / 58), 3, 1, '#35314f').r(122 + i, 92 + Math.round((i * i) / 58), 3, 1, '#35314f');
  for (const [x, y] of [[160, 110], [184, 112], [170, 101], [194, 103]] as const) p.r(x, y, 25, 12, O).r(x + 1, y + 1, 23, 10, '#e8c25a').r(x + 1, y + 1, 23, 2, '#f8e08a').r(x + 8, y + 1, 1, 10, '#b88a34').r(x + 16, y + 1, 1, 10, '#b88a34');
  p.r(146, 97, 32, 11, O).r(144, 100, 36, 5, O).r(147, 98, 30, 9, '#b8604a').r(148, 99, 24, 2, '#e08a6a').r(141, 101, 4, 3, '#e3cfa0');
  p.r(174, 99, 3, 6, '#e8c25a').r(180, 97, 2, 5, '#f8e08a');
  // Cilj
  const y = tloNizbrdo(270);
  for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) p.r(268 + k * 4, y + 1 + i * 4, 4, 4, (i + k) % 2 ? O : BIJELA);
  p.r(256, 40, 4, y - 38, O).r(308, 40, 4, y - 32, O).r(257, 40, 2, y - 39, '#c9d1e4').r(309, 40, 2, y - 33, '#c9d1e4').okvir(250, 30, 68, 15, '#d8432f', O).tekst('Cilj', 276, 29, BIJELA);
}

/** Susjed iz sredine: spava otvorenih usta, bez imena, a iza glave mu je jastučić. */
export const UVOD_PUTNIK = { sirina: 22, visina: 24 };
export const nacrtajPutnika =
  (izgled: Izgled) =>
  (p: Platno): void => {
    nacrtajJastucic(p, 0, 2);
    p.pomaknuto(6, 0, (q) => nacrtajOsobu(q, izgled, 1));
  };

/** Kućna vrata na lijevom rubu, odškrinuta. */
function kucnaVrata(p: Platno, svijetlo: boolean): void {
  const [zid, rub, kamen] = svijetlo ? ['#c9a98a', '#a5836a', '#e0c4a4'] : ['#2b2f63', '#23264f', '#343972'];
  p.r(0, 30, 46, 72, O).r(0, 31, 45, 71, zid).r(45, 30, 1, 72, rub);
  for (const [x, y] of [[4, 38], [22, 44], [8, 56], [36, 36], [38, 62], [3, 74], [37, 82]] as const) p.r(x, y, 6, 3, kamen);
  p.trapez(0, 50, 0, 44, 24, 7, O).trapez(0, 48, 0, 43, 25, 5, svijetlo ? '#c4574a' : '#3a2f5c');
  // Otvor, pa krilo vrata koje ga zaklanja
  p.r(13, 62, 23, 40, O).r(14, 63, 21, 39, svijetlo ? '#ffd98a' : '#1d1f45');
  if (!svijetlo) p.r(27, 91, 6, 9, '#272a56').r(27, 91, 6, 1, '#31356a').r(29, 90, 2, 1, '#31356a');
  p.r(13, 62, 14, 40, O).r(14, 63, 12, 38, svijetlo ? '#3f8a8a' : '#262a5a').r(23, 81, 2, 2, svijetlo ? '#ffc247' : '#3d4280');
}

/** Čovjek u čamcu, crn pred mjesečinom. Kadar 0 stoji mirno, 1 i 2 mašu. */
export const UVOD_SILUETA = { sirina: 24, visina: 20 };
export function nacrtajSiluetu(p: Platno, kadar: number): void {
  const T = '#0b0e2a';
  // Bljesak na vodi oko čamca, da se oblik odvoji od mora
  p.r(0, 17, 24, 1, '#5a68a8').r(3, 19, 17, 1, '#46539a');
  p.r(1, 13, 22, 2, T).r(2, 15, 20, 1, T).r(4, 16, 16, 2, T).r(9, 6, 5, 8, T).r(10, 2, 3, 4, T).r(9, 1, 5, 1, T);
  if (kadar === 0) p.r(14, 7, 1, 5, T);
  else if (kadar === 1) p.r(14, 5, 2, 2, T).r(15, 1, 2, 5, T);
  else p.r(14, 5, 2, 2, T).r(16, 3, 2, 3, T).r(18, 1, 2, 3, T);
  if (kadar !== 1) p.r(8, 7, 1, 5, T);
}

/** Ulica uz more prije zore. `svijetlo` je ista slika s kraja priče: sad se vidi sve što je bilo tu od početka. */
export const nacrtajPolazak =
  (svijetlo: boolean) =>
  (p: Platno): void => {
    if (svijetlo) p.prijelaz(0, 0, 320, 74, ['#5d86d8', '#9fc4ee', '#f6dcb8']);
    else p.prijelaz(0, 0, 320, 74, ['#171c4c', '#232a66', '#34407f']);
    const rnd = sijac(81);
    if (!svijetlo) for (let i = 0; i < 34; i++) p.r(rnd() * 320, rnd() * 52, 1, 1, i % 4 ? '#6f7ab8' : '#fff6c9');
    p.krug(186, 20, 8, svijetlo ? '#fff6dc' : '#fff1c0').krug(183, 18, 2, svijetlo ? '#f3e6c4' : '#eadba6');
    // Otok na obzoru, more i mjesečina na njemu
    p.poligon([[120, 74], [150, 66], [176, 68], [198, 63], [236, 70], [262, 74]], () => (svijetlo ? '#7f9cc8' : '#1c2254'));
    p.r(0, 74, 320, 28, svijetlo ? '#4f93cc' : '#202a66');
    for (let i = 0; i < 40; i++) p.r(rnd() * 312, 76 + rnd() * 24, 5 + rnd() * 9, 1, svijetlo ? '#7fb8e4' : '#2b3778');
    for (let y = 76; y < 101; y += 3) p.r(182 + rnd() * 6 - (y - 70) * 0.2, y, 4 + rnd() * (y - 68) * 0.4, 1, svijetlo ? '#e8f4fa' : '#c9cbb4');
    // Riva
    p.r(0, 102, 320, 26, svijetlo ? '#cfc4b4' : '#3a3d70').r(0, 102, 320, 1, O).r(0, 103, 320, 2, svijetlo ? '#ece2d2' : '#4c508a');
    for (let x = 12; x < 320; x += 34) p.r(x, 105, 1, 23, svijetlo ? '#b3a694' : '#30335f');
    for (const x of [76, 196]) p.r(x, 96, 7, 7, O).r(x + 1, 97, 5, 6, svijetlo ? '#8a86b8' : '#2f3263');
    kucnaVrata(p, svijetlo);
    if (svijetlo) {
      // Mama ne maše. Mama provjerava jesu li otišli.
      p.r(27, 63, 8, 38, '#ffd98a').pomaknuto(24, 78, (q) => nacrtajOsobu(q, MAMA, 0));
      p.r(36, 88, 14, 14, O).r(37, 89, 12, 12, '#c4643a').r(37, 89, 12, 2, '#e8905f').r(41, 86, 4, 3, O).r(42, 87, 2, 1, svijetlo ? '#ece2d2' : O).r(39, 89, 1, 12, '#ffc247').r(46, 89, 1, 12, '#ffc247');
      p.pomaknuto(118, 62, (q) => nacrtajMalogKapetana(q));
    }
    autobus(p, svijetlo);
  };

const MAMA: Izgled = { koza: '#efb184', kosa: '#4a2b33', frizura: 'pundja', gore: '#8a5bb0', dolje: '#4a3d9e', naocale: true, star: true, pozadina: '#f5b3b0' };

/** Autobus za aerodrom: jedino što u ovo doba svijetli. */
function autobus(p: Platno, svijetlo: boolean): void {
  const [x, y] = [232, 70];
  // Farovi po pločniku, sve slabije prema onima koji dolaze
  if (!svijetlo) for (const [i, boja] of ['#444776', '#50507c', '#605c82', '#746c88'].entries()) p.trapez(x - 46 + i * 12, 46 - i * 12, x - 62 + i * 16, 62 - i * 16, y + 38, 9 - i, boja);
  p.r(x, y, 96, 40, O).r(x + 1, y + 1, 95, 38, svijetlo ? '#f2ead6' : '#6f79b4').r(x + 1, y + 24, 95, 6, svijetlo ? '#e0453a' : '#8a3f66').r(x + 1, y + 1, 95, 2, svijetlo ? '#ffffff' : '#8f99cc');
  for (const k of [20, 40, 60, 80]) p.okvir(x + k, y + 6, 17, 14, '#ffdf8a', O).r(x + k + 2, y + 7, 4, 1, '#fff6d0');
  p.r(x + 4, y + 6, 12, 33, O).r(x + 5, y + 7, 10, 31, '#ffd06a').r(x + 10, y + 7, 1, 31, O);
  p.okvir(x + 20, y - 9, 68, 12, '#27407a', O).tekst('Aerodrom', x + 27, y - 10, '#ffd66a');
  p.r(x - 1, y + 27, 4, 5, O).r(x - 1, y + 28, 3, 3, '#fff3b0');
  for (const k of [30, 76]) p.krug(x + k, y + 40, 7, O).krug(x + k, y + 40, 5, '#4a4660').krug(x + k, y + 40, 2, '#c9d1e4');
}

/** Pločica s nacrtanim kotačem: glas za vozilo. */
function plocica(p: Platno, x: number, y: number): void {
  p.r(x + 7, y + 16, 3, 12, O).r(x + 8, y + 16, 1, 11, DRVO).okvir(x, y, 17, 17, BIJELA, O).krug(x + 8, y + 8, 6, O).krug(x + 8, y + 8, 4, BIJELA).r(x + 8, y + 3, 1, 11, O).r(x + 3, y + 8, 11, 1, O).krug(x + 8, y + 8, 1, O);
}

const CLANICA: Izgled = { koza: '#f0c69c', kosa: '#3a2a3a', frizura: 'pundja', gore: '#8a4a5a', dolje: '#4a3440', naocale: true, pozadina: '#d9c3e8' };

/** Komisija: tri stolca, dvije pločice. */
export const nacrtajKomisiju =
  (sato: Izgled) =>
  (p: Platno): void => {
    p.r(0, 0, 320, 96, '#4a3d8a');
    for (let x = 0; x < 320; x += 40) p.trapez(x + 16, 6, x - 6, 52, 0, 96, '#5a4c9e');
    p.r(0, 96, 320, 32, '#d98a5b').r(0, 96, 320, 1, O).r(0, 97, 320, 2, '#ffcf9a').okvir(100, 8, 86, 16, OSNOVNE.ploca, O).tekst('Komisija', 121, 8, OSNOVNE.zlatna);
    for (const x of [60, 122, 184]) p.r(x, 52, 30, 46, O).r(x + 1, 53, 28, 44, '#8a3f4c').r(x + 4, 56, 22, 26, '#a9525c').r(x + 1, 53, 28, 1, '#c97a7c');
    // Treći stolac: samo jastučić
    p.r(185, 78, 28, 4, '#c97a7c').pomaknuto(193, 72, (q) => nacrtajJastucic(q, 0, 0));
    p.pomaknuto(67, 62, (q) => nacrtajOsobu(q, sato, 0));
    p.pomaknuto(129, 62, (q) => nacrtajOsobu(q, CLANICA, 0));
    plocica(p, 84, 46);
    plocica(p, 146, 46);
    p.r(48, 84, 180, 5, O).r(49, 85, 178, 3, '#e8c48a').r(52, 89, 172, 22, O).r(53, 89, 170, 21, DRVO).r(53, 89, 170, 2, '#a5703f');
    for (const x of [109, 166]) p.r(x, 90, 1, 20, '#a5703f');
    for (const [x, y] of [[104, 80], [164, 80]] as const) p.r(x, y, 14, 4, O).r(x + 1, y, 12, 3, BIJELA).r(x + 3, y + 1, 7, 1, '#6b7a9e');
  };

/** Isti stol izbliza, na kraju priče: gleda se samo ono što se prvi put nije gledalo. */
export function nacrtajPrazanStolac(p: Platno): void {
  p.r(0, 0, 320, 180, '#4a3d8a');
  for (let x = 0; x < 320; x += 80) p.trapez(x + 32, 12, x - 12, 104, 0, 130, '#5a4c9e');
  p.r(112, 34, 96, 104, O).r(114, 36, 92, 102, '#8a3f4c').r(122, 44, 76, 66, '#a9525c').r(114, 36, 92, 2, '#c97a7c').r(114, 108, 92, 10, '#c97a7c');
  p.uvecano(124, 84, 6, (q) => nacrtajJastucic(q, 0, -2));
  p.r(0, 132, 320, 6, O).r(0, 134, 320, 3, '#e8c48a').r(0, 138, 320, 42, DRVO).r(0, 138, 320, 4, '#a5703f');
}

/* ---------- Pečat ---------- */

/** Kulen izbliza na dasci: 0 gotovo cijeli, 1 upola; na njega dolazi pečat. */
export function nacrtajKulenIzbliza(p: Platno, kadar: number): void {
  p.r(0, 0, 320, 180, '#3a2f5c');
  for (let x = 0; x < 320; x += 40) p.r(x, 0, 1, 180, '#463a6c');
  p.r(0, 128, 320, 52, O).r(0, 130, 320, 50, '#b07a4a');
  for (let y = 142; y < 180; y += 12) p.r(0, y, 320, 1, '#8a5a34');
  const d = kadar ? 150 : 222;
  p.r(56, 54, d, 78, O).r(48, 66, d + 16, 54, O).r(60, 56, d - 8, 74, KULEN.osnovna).r(52, 68, d + 8, 50, KULEN.osnovna).r(70, 60, d - 28, 8, KULEN.svijetla).r(60, 118, d - 8, 12, KULEN.tamna).r(28, 88, 22, 8, O).r(30, 90, 20, 4, KULEN.spaga);
  for (let x = 88; x < 50 + d; x += 54) p.r(x, 55, 5, 76, KULEN.spaga);
  if (kadar) p.krug(56 + d, 93, 38, O).krug(56 + d, 93, 36, '#e08a80').krug(48 + d, 84, 4, BIJELA).krug(68 + d, 100, 5, BIJELA).krug(56 + d, 112, 3, BIJELA);
}

/** Od kulena je ostalo toliko malo da pečat dobije ruksak. */
export function nacrtajRuksakIzbliza(p: Platno): void {
  p.r(0, 0, 320, 180, '#3a2f5c');
  for (let x = 0; x < 320; x += 40) p.r(x, 0, 1, 180, '#463a6c');
  p.r(0, 146, 320, 34, O).r(0, 148, 320, 32, '#b07a4a').r(0, 162, 320, 1, '#8a5a34');
  p.r(84, 34, 152, 118, O).r(76, 50, 168, 96, O).r(88, 38, 144, 110, '#3f9a72').r(80, 54, 160, 88, '#3f9a72').r(88, 38, 144, 22, '#56b888').r(88, 60, 144, 4, O).r(100, 40, 8, 106, '#2b6f5b').r(212, 40, 8, 106, '#2b6f5b').r(140, 20, 40, 18, O).r(146, 26, 28, 12, '#3a2f5c');
  // Viri samo špaga
  for (let i = 0; i < 40; i++) p.r(172 + i, 30 + Math.sin(i * 0.4) * 5, 2, 3, KULEN.spaga);
}

export const PECAT_VELIKI = { sirina: 96, visina: 92 };
export function nacrtajPecatVeliki(p: Platno): void {
  p.krug(48, 20, 19, O).krug(48, 20, 17, '#c4643a').krug(42, 14, 5, '#e8905f').r(36, 36, 24, 26, O).r(39, 36, 18, 26, '#a5502c').r(4, 60, 88, 24, O).r(7, 63, 82, 18, '#c4643a').r(7, 63, 82, 4, '#e8905f').r(8, 84, 80, 6, '#a92c33');
}

/** Ono što ostane nakon udarca. */
export const OTISAK = { sirina: 124, visina: 46 };
export function nacrtajOtisak(p: Platno): void {
  p.r(0, 0, 124, 46, O).r(2, 2, 120, 42, '#fff1d0').r(5, 5, 114, 36, '#a92c33').r(8, 8, 108, 30, '#fff1d0');
  p.uvecano(20, 2, 3, (q) => q.tekst('HRANA', 0, 0, '#a92c33'));
  // Pečat nikad ne uhvati baš sve
  for (const [x, y] of [[20, 14], [44, 30], [71, 18], [96, 33], [110, 12]] as const) p.r(x, y, 2, 1, '#fff1d0');
}

/** Pečat u ruci onoga koji spava. */
export function nacrtajPecatURuci(p: Platno): void {
  p.r(2, 0, 6, 6, O).r(3, 1, 4, 4, '#e8905f').r(3, 5, 4, 3, O).r(4, 5, 2, 3, '#a5502c').r(0, 8, 10, 5, O).r(1, 9, 8, 3, '#c4643a').r(4, 13, 3, 5, '#eeb489');
}

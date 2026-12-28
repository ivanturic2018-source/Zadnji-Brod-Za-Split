import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { nacrtajUspavanog } from './spavac';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const DRVO = '#c9925a';
const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', tamna: '#7d1f2b', spaga: '#f3dba8' };

export const UVOD_SLIKA = { sirina: 320, visina: 128 };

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
  // Cilj, i onaj tko bi ga trebao gledati
  p.okvir(266, 26, 46, 15, '#d8432f', O).tekst('Cilj', 279, 26, BIJELA);
  stolica(p, 280, 118);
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

/** Visoka sudačka stolica; sudac na njoj čita novine licem. (x) je sredina sjedala. */
function stolica(p: Platno, x: number, tlo: number): void {
  const y = tlo - 36;
  for (const d of [-14, 14]) p.linija(x + d * 0.7, y, x + d, tlo, O).linija(x + d * 0.7 + 1, y, x + d + 1, tlo, DRVO).linija(x + d * 0.7 + 2, y, x + d + 2, tlo, O);
  for (const v of [y + 14, y + 24]) p.r(x - 12, v, 26, 3, O).r(x - 11, v + 1, 24, 1, DRVO);
  p.r(x - 12, y - 22, 4, 24, O).r(x - 11, y - 21, 2, 22, DRVO).r(x - 12, y, 28, 4, O).r(x - 11, y + 1, 26, 2, DRVO);
  nacrtajUspavanog(p, x - 4, y, 0, { omotnica: false });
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
  // Stol, šest sendviča i kutija koja se vraća
  p.r(112, 84, 82, 5, O).r(113, 85, 80, 3, BIJELA).r(116, 89, 74, 12, O).r(117, 89, 72, 11, '#3f8fd0').r(122, 101, 4, 20, O).r(180, 101, 4, 20, O);
  for (let x = 120; x < 188; x += 8) p.r(x, 89, 4, 11, BIJELA);
  for (let i = 0; i < 6; i++) sendvic(p, 116 + (i % 3) * 12 + (i > 2 ? 6 : 0) - (i > 2 ? 0 : 0), i > 2 ? 70 : 77);
  p.r(162, 72, 26, 13, O).r(163, 73, 24, 11, '#e8f2f6').r(163, 78, 24, 5, '#e3a85a').r(161, 70, 28, 4, O).r(162, 71, 26, 2, '#ff8a62');
}

function sendvic(p: Platno, x: number, y: number): void {
  p.r(x, y, 11, 8, O).r(x + 1, y + 1, 9, 2, '#e3a85a').r(x + 1, y + 3, 9, 1, '#74b345').r(x + 1, y + 4, 9, 1, '#fff1d0').r(x + 1, y + 5, 9, 2, '#d18f45');
}

/** Splitski aerodrom prije zore: Kata ostaje s ove strane kontrole. */
export function nacrtajAerodrom(p: Platno): void {
  p.r(0, 0, 320, 98, '#cfdcea').r(0, 98, 320, 30, '#8f9ab4').r(0, 98, 320, 1, O);
  for (let x = 0; x < 320; x += 32) p.r(x, 99, 1, 29, '#7a86a4');
  for (let x = 0; x < 200; x += 40) p.r(x, 0, 1, 98, '#b9c8da');
  // Staklo i avion koji ih čeka
  p.r(222, 10, 98, 66, O).prijelaz(223, 11, 97, 64, ['#3a3f8a', '#8a5a9e', '#f29a6a']).r(223, 62, 97, 13, '#5a6680');
  p.r(238, 42, 82, 17, O).r(240, 43, 80, 15, BIJELA).r(240, 51, 80, 3, '#d8432f').trapez(236, 6, 244, 22, 24, 20, O).trapez(237, 4, 245, 19, 26, 18, '#d8432f').r(262, 58, 3, 6, O).r(304, 58, 3, 6, O);
  for (let x = 266; x < 320; x += 8) p.r(x, 46, 4, 3, '#4f86c4');
  p.r(270, 11, 2, 64, O);
  // Ploča s letovima
  p.okvir(52, 10, 124, 34, OSNOVNE.ploca, O).tekst('Tokio     07:10', 62, 12, OSNOVNE.zlatna).tekst('Povratak  za tri dana', 62, 26, BIJELA);
  // Kontrola
  p.okvir(168, 50, 48, 11, '#3f6cb8', O).r(171, 53, 4, 4, '#7fe08a');
  for (const x of [168, 208]) p.r(x, 60, 8, 58, O).r(x + 1, 60, 6, 57, '#6f9cec').r(x + 1, 60, 2, 57, BIJELA);
  // Konop za red
  for (const x of [70, 146]) p.r(x, 88, 4, 30, O).r(x + 1, 89, 2, 28, '#e8b43c').r(x - 2, 116, 8, 3, O);
  for (let x = 74; x < 146; x++) p.r(x, 92 + Math.round(Math.sin(((x - 74) / 72) * Math.PI) * 6), 1, 2, '#d8432f');
}

/** Kobasica u trku; desni rub je točno u stupcu `vrh`. */
function trkac(p: Platno, vrh: number, y: number, d: number, h: number, [osnovna, svijetla, tamna]: readonly [string, string, string]): void {
  const x = vrh - d + 1;
  p.r(x, y + 5, d, h - 10, O).r(x + 2, y + 2, d - 4, h - 4, O).r(x + 5, y, d - 10, h, O);
  p.r(x + 1, y + 6, d - 2, h - 12, osnovna).r(x + 3, y + 3, d - 6, h - 6, osnovna).r(x + 6, y + 1, d - 12, h - 2, osnovna).r(x + 8, y + 3, d - 18, 2, svijetla).r(x + 6, y + h - 4, d - 12, 3, tamna);
}
const KULEN_BOJE = [KULEN.osnovna, KULEN.svijetla, KULEN.tamna] as const;
const HRENOVKA_BOJE = ['#f08a5a', '#ffc09a', '#c8643c'] as const;

function kulenUTrku(p: Platno, vrh: number, y: number, d: number, h: number): void {
  trkac(p, vrh, y, d, h, KULEN_BOJE);
  for (let k = 1; k < 4; k++) p.r(vrh - d + (k * d) / 4, y + 1, 1, h - 2, KULEN.spaga);
  p.r(vrh - d - 5, y + h / 2 - 1, 6, 2, KULEN.spaga);
}
/** Odijelo joj pokriva sve osim vrha. */
function hrenovkaUTrku(p: Platno, vrh: number, y: number, d: number, h: number): void {
  trkac(p, vrh, y, d, h, HRENOVKA_BOJE);
  p.r(vrh - d + 6, y + 1, d - 24, h - 2, '#4fd8ff').r(vrh - d + 2, y + 5, 6, h - 10, '#4fd8ff').r(vrh - d + 8, y + 4, d - 30, 2, BIJELA).r(vrh - d + 6 + d * 0.4, y + 1, 5, h - 2, '#2a2447').r(vrh - 19, y + 1, 1, h - 2, O);
}

/** Staza niz koju se juri; slika se ponavlja. */
export function nacrtajNizbrdo(p: Platno): void {
  p.r(0, 0, 320, 128, '#4a3d8a');
  const rnd = sijac(79);
  for (let i = 0; i < 190; i++) p.krug(4 + rnd() * 312, 18 + rnd() * 38, 3, ['#6b5fb0', '#362c6c', '#7d70c4', '#e8705f', '#ffc247'][i % 5]!);
  p.r(0, 60, 320, 8, O).r(0, 61, 320, 6, '#d8432f');
  for (let x = 0; x < 320; x += 32) p.r(x, 61, 16, 6, BIJELA);
  p.r(0, 68, 320, 60, '#575472').r(0, 97, 320, 1, '#e4e0ee');
  for (let i = 0; i < 22; i++) p.r(rnd() * 270, 70 + rnd() * 54, 20 + rnd() * 26, 1, '#8a86b0');
}

/** Dvoje koji su ostali. */
export const UVOD_PAR = { sirina: 150, visina: 58 };
export function nacrtajPar(p: Platno): void {
  for (const y of [6, 14, 38, 46]) p.r(0, y, 26, 1, BIJELA).r(8, y + 3, 14, 1, BIJELA);
  kulenUTrku(p, 146, 0, 104, 24);
  hrenovkaUTrku(p, 140, 32, 102, 22);
}

/** Zadnji stupac piksela obiju kobasica na slici cilja. Tko gleda jako pažljivo, sve zna već ovdje. */
export const VRHOVI = { kulen: 214, hrenovka: 215 };

/** Fotografija cilja, pola koraka prije crte. */
export function nacrtajCiljUtrke(p: Platno): void {
  nacrtajNizbrdo(p);
  for (let y = 0; y < 60; y += 6) for (const d of [0, 6]) p.r(218 + d, 68 + y, 6, 6, (y + d) % 12 ? O : BIJELA);
  p.r(216, 10, 3, 108, O).r(229, 10, 3, 108, O).r(217, 11, 1, 106, '#c9d3dc').r(230, 11, 1, 106, '#c9d3dc').okvir(196, 6, 58, 16, '#d8432f', O).tekst('Cilj', 216, 6, BIJELA);
  stolica(p, 284, 118);
  kulenUTrku(p, VRHOVI.kulen, 70, 122, 25);
  hrenovkaUTrku(p, VRHOVI.hrenovka, 101, 122, 22);
}

/** Uz stolicu: stube za službenika i postolje za pobjednika. */
export function nacrtajUzStolicu(p: Platno): void {
  p.r(0, 0, 320, 96, '#4a3d8a');
  for (let x = 0; x < 320; x += 40) p.trapez(x + 16, 6, x - 6, 52, 0, 96, '#5a4c9e');
  const rnd = sijac(80);
  for (let i = 0; i < 120; i++) p.krug(rnd() * 320, 74 + rnd() * 18, 3, ['#6b5fb0', '#362c6c', '#7d70c4'][i % 3]!);
  p.r(0, 96, 320, 32, '#d98a5b').r(0, 96, 320, 1, O).r(0, 97, 320, 2, '#ffcf9a');
  stolica(p, 104, 118);
  p.okvir(122, 100, 22, 18, DRVO, O).r(123, 101, 20, 2, '#e8c48a').okvir(138, 109, 18, 9, DRVO, O);
  p.okvir(204, 92, 64, 26, BIJELA, O).r(205, 93, 62, 3, '#ffc247').tekst('1', 233, 98, '#d8432f');
  kulenUTrku(p, 262, 74, 52, 18);
  p.linija(226, 75, 230, 84, '#2f63c4').linija(236, 75, 232, 84, '#2f63c4').krug(231, 86, 4, O).krug(231, 86, 3, '#ffc247');
}

/** Dva kraja jednog poziva: tokijska ulica i zapovjedni most u Hong Kongu. */
export function nacrtajPoziv(p: Platno): void {
  p.prijelaz(0, 0, 176, 98, ['#5db4f3', '#83ccf8', '#d8f2fb']);
  for (const [x, y, w, boja] of [[4, 34, 30, '#a9bfe4'], [38, 16, 26, '#93a8d4'], [68, 42, 34, '#a9bfe4'], [108, 24, 28, '#93a8d4'], [140, 40, 30, '#a9bfe4']] as const) {
    p.r(x, y, w, 64, O).r(x + 1, y + 1, w - 2, 63, boja);
    for (let k = y + 6; k < 92; k += 9) for (let q = x + 5; q < x + w - 5; q += 7) p.r(q, k, 4, 5, '#fff2c0');
  }
  p.r(0, 98, 176, 30, '#8a86a8').r(0, 98, 176, 1, O).r(0, 99, 176, 3, '#c4c0d8');
  // Desna strana: most s velikim prozorom i kormilom
  for (let y = 0; y < 128; y++) p.r(168 - y * 0.16, y, 320, 1, '#27407a');
  p.r(176, 14, 144, 56, O).prijelaz(178, 16, 142, 34, ['#8fc7dc', '#d8f2fb']).r(178, 50, 142, 18, '#3f8fd0');
  for (const [x, y, w] of [[184, 32, 14], [202, 22, 12], [218, 36, 18], [262, 26, 13], [280, 34, 20], [304, 24, 14]] as const) p.r(x, y, w, 50 - y, '#7d9ac0').r(x, y, 2, 50 - y, '#a4bcdc');
  for (const x of [222, 270]) p.r(x, 14, 4, 56, O).r(x + 1, 15, 2, 54, '#3f5f9e');
  p.r(150, 104, 170, 24, '#8a4a3f').r(152, 104, 168, 1, O).r(262, 84, 58, 34, O).r(263, 85, 57, 32, '#e4ebf2').r(263, 85, 57, 4, BIJELA);
  for (const [x, boja] of [[270, '#d8432f'], [280, '#7fe08a'], [290, '#ffc247']] as const) p.krug(x, 96, 2, boja);
  p.krug(222, 100, 13, O).krug(222, 100, 11, DRVO).krug(222, 100, 8, O).krug(222, 100, 7, '#27407a').r(210, 99, 25, 2, DRVO).r(221, 88, 2, 25, DRVO).krug(222, 100, 2, '#ffc247').r(220, 113, 5, 12, O);
  // Autobusni retrovizor. Navika.
  p.r(290, 16, 2, 8, O).okvir(278, 23, 28, 10, '#c9e8f4', O);
  for (let y = 0; y < 128; y++) p.r(166 - y * 0.16 + (Math.floor(y / 8) % 2) * 4, y, 3, 1, BIJELA);
}

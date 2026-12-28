import { naStazi, visinaUspona, VRSTE, type Strana, type VrstaStaze } from '../sustavi/uspon';
import { DRVO, krov, papir, SNIJEG, visiLampion, vrata } from './japan';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { napisiZnakove } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const PLANINA = { osnovna: '#7a93c4', svijetla: '#94abd6', tamna: '#5f78ac' };
const BOR = { osnovni: '#2f6458', svijetli: '#4a8570', tamni: '#214a45' };

/* ---------- Kulise ---------- */

/** Obris planine: strmo pri vrhu, a dolje se razlije. Vraća pola širine na dubini `t`. */
const polaFujija = (t: number) => 11 + t ** 1.45 * 158;

/** Jedan redak planine, sa snijegom koji se spušta u jezicima. */
function redakFujija(p: Platno, cx: number, y: number, t: number, w = 1): void {
  const pola = polaFujija(t);
  p.r(cx - pola, y, pola * 2, w, PLANINA.osnovna).r(cx - pola, y, pola * 0.3, w, PLANINA.svijetla).r(cx + pola * 0.35, y, pola * 0.65, w, PLANINA.tamna);
  for (let x = -Math.floor(pola); x < pola; x += 2) {
    const jezik = 0.44 + Math.sin(x * 0.31) * 0.07 + Math.sin(x * 0.12 + 1) * 0.08 + Math.sin(x * 0.9) * 0.03;
    if (t < jezik) p.r(cx + x, y, 2, w, x > pola * 0.32 ? SNIJEG.sjena : SNIJEG.osnovni);
  }
}

const OBALA = 98;
const DNO_JEZERA = 140;

/** Fuji i njegov odraz: ista planina, naglavce i malo namreškana. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const cx = 246;
  for (let y = 24; y < OBALA; y++) redakFujija(p, cx, y, (y - 24) / (OBALA - 24));
  p.r(cx - 7, 23, 14, 1, SNIJEG.tamni);
  // Jezero s odrazom
  p.prijelaz(0, OBALA, sirina, DNO_JEZERA - OBALA + 6, ['#a9c4e4', '#7fa4d0', '#5f86ba']);
  for (let y = OBALA + 2; y < DNO_JEZERA + 6; y++) {
    const t = 1 - (y - OBALA) / 40;
    const val = Math.round(Math.sin(y * 1.9) * 2 + Math.sin(y * 0.7) * 2);
    redakFujija(p, cx + val, y, Math.max(0, t));
    if (y % 3 === 0) p.r(0, y, sirina, 1, '#9fbfe038');
  }
  p.r(0, OBALA, sirina, DNO_JEZERA - OBALA + 6, '#5f86ba24');
  // Druga obala: šuma i pokoja kuća
  const rnd = sijac(601);
  p.r(0, OBALA - 2, sirina, 4, '#4f7a86').r(0, OBALA + 2, sirina, 1, '#dfeaf4');
  for (let x = 0; x < sirina; x += 3) {
    const h = 4 + rnd() * 6;
    p.trapez(x + 2, 1, x, 5, OBALA - h, h, rnd() < 0.5 ? '#3f6a78' : '#57808a');
    if (rnd() < 0.3) p.r(x + 1, OBALA - h, 2, 2, '#e4eef6');
  }
  for (const x of [66, 74, 392, 402]) p.r(x, OBALA - 4, 6, 4, '#8a6a5a').r(x - 1, OBALA - 6, 8, 2, '#f4f8fc');
}

/** Zasniježena bliža obala s trskom. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(602);
  for (let x = 0; x < sirina; x++) {
    const y = 135 - Math.round(Math.sin(x * 0.021) * 3 + Math.sin(x * 0.067 + 2) * 2);
    p.r(x, y, 1, 180 - y, SNIJEG.sjena).r(x, y, 1, 1, '#5f86ba').r(x, y + 1, 1, 2, SNIJEG.osnovni);
  }
  for (let i = 0; i < 70; i++) {
    const x = rnd() * sirina;
    const h = 6 + rnd() * 9;
    p.r(x, 138 - h, 1, h, '#b09a5a').r(x, 136 - h, 1, 3, '#7a5f3a');
  }
}

/** Utabana staza kroz snijeg. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(603);
  for (let x = 0; x < sirina; x++) {
    const y = 143 + Math.round(Math.sin(x * 0.05) + Math.sin(x * 0.13));
    p.r(x, y, 1, 180 - y, SNIJEG.osnovni).r(x, y, 1, 1, '#ffffff');
  }
  p.r(0, 150, sirina, 11, SNIJEG.sjena).r(0, 150, sirina, 1, SNIJEG.tamni).r(0, 161, sirina, 1, '#ffffff');
  for (let i = 0; i < sirina / 5; i++) p.r(rnd() * sirina, 151 + rnd() * 9, 2 + rnd() * 3, 1, rnd() < 0.5 ? '#b4c9e0' : '#dfe9f4');
  for (let i = 0; i < sirina / 7; i++) p.r(rnd() * sirina, 164 + rnd() * 15, 3 + rnd() * 6, 1, SNIJEG.sjena);
}

/* ---------- Predmeti ---------- */

export function nacrtajVrataUJezeru(p: Platno): void {
  vrata(p, 2, 4, 58, 50);
  // Odraz do kojeg voda ne dopire bez drhtaja
  for (const x of [8, 45]) for (let y = 54; y < 62; y += 2) p.r(x + (y % 4 ? 1 : 0), y, 8, 1, '#c4574a');
}

export function nacrtajStalak(p: Platno): void {
  p.linija(11, 16, 2, 34, O).linija(12, 16, 12, 34, O).linija(13, 16, 22, 34, O).r(4, 4, 16, 12, O).r(5, 5, 14, 10, '#4a4660').r(5, 5, 14, 2, '#7a7494').r(8, 1, 7, 4, O).krug(3, 10, 4, O).krug(3, 10, 3, '#8fd4e8').r(2, 8, 1, 1, '#ffffff');
}

export function nacrtajBor(p: Platno): void {
  p.r(20, 70, 7, 16, O).r(21, 70, 5, 15, DRVO.tamno);
  for (const [y, w] of [[0, 18], [14, 28], [30, 38], [48, 46]] as const) {
    p.trapez(23 - 2, 4, 23 - w / 2, w, y, 24, O).trapez(23 - 1, 2, 23 - w / 2 + 2, w - 4, y + 2, 20, BOR.osnovni);
    p.trapez(23, 2, 24, w / 2 - 4, y + 4, 17, BOR.tamni);
    // Snijeg na svakoj grani
    p.trapez(23 - 1, 2, 23 - w / 2 + 3, w * 0.7, y + 1, 8, SNIJEG.osnovni);
    for (let x = 23 - w / 2 + 4; x < 23 + w / 2 - 4; x += 7) p.r(x, y + 17, 5, 3, SNIJEG.osnovni).r(x, y + 20, 5, 1, SNIJEG.sjena);
  }
  p.trapez(14, 20, 8, 32, 83, 4, SNIJEG.osnovni);
}

export function nacrtajKlupu(p: Platno): void {
  p.r(3, 9, 3, 10, O).r(28, 9, 3, 10, O).r(0, 6, 34, 5, O).r(1, 7, 32, 3, DRVO.svijetlo).r(1, 2, 32, 5, SNIJEG.osnovni).r(0, 4, 34, 2, SNIJEG.osnovni).r(1, 6, 32, 1, SNIJEG.sjena);
}

/** Čajana uz jezero: natpis znači "čaj". */
export function nacrtajCajanu(p: Platno): void {
  krov(p, 6, 4, 126, 28, undefined, true);
  p.r(12, 32, 114, 62, O).r(13, 33, 112, 61, DRVO.osnovno).r(13, 33, 112, 2, DRVO.svijetlo);
  for (let x = 20; x < 124; x += 9) p.r(x, 36, 1, 58, DRVO.tamno);
  p.r(20, 44, 62, 50, O).r(21, 45, 60, 49, '#ffe2a0').r(21, 72, 60, 5, O).r(22, 73, 58, 3, DRVO.svijetlo).r(21, 77, 60, 17, DRVO.tamno);
  // Zavjesa, pult i kotlić
  for (let x = 22; x < 80; x += 15) p.r(x, 44, 14, 14, O).r(x + 1, 44, 12, 13, '#3f7a8a').krug(x + 6, 50, 2, BIJELA);
  p.r(30, 63, 14, 10, O).r(31, 64, 12, 8, '#3a3448').r(35, 61, 4, 3, O).r(26, 66, 5, 2, O).r(37, 55, 1, 4, '#ffffffa0').r(40, 53, 1, 5, '#ffffffa0');
  for (const x of [54, 63, 72]) p.r(x, 68, 6, 5, O).r(x + 1, 68, 4, 4, '#7fae8a');
  papir(p, 90, 46, 30, 48, 3, 5);
  p.okvir(84, 10, 21, 17, DRVO.tamno, O);
  napisiZnakove(p, 'caj', 90, 14, SNIJEG.osnovni);
  visiLampion(p, 15, 40);
  visiLampion(p, 124, 40);
}

export function nacrtajSvjetlaCajane(p: Platno): void {
  p.r(21, 58, 60, 14, '#ffd98c90').r(91, 47, 28, 46, '#ffe08a80');
  for (const x of [15, 124]) p.krug(x, 47, 10, '#ff8a4a40').krug(x, 47, 4, '#ffd98cb0');
}

export function nacrtajHrpu(p: Platno): void {
  p.trapez(18, 18, 0, 54, 4, 26, O).trapez(19, 15, 2, 50, 5, 24, SNIJEG.osnovni).trapez(32, 6, 34, 17, 9, 20, SNIJEG.sjena).r(12, 14, 6, 2, '#ffffff');
  p.linija(44, 0, 36, 22, O).linija(45, 0, 37, 22, DRVO.svijetlo).r(28, 20, 14, 9, O).r(29, 21, 12, 7, '#e07a3c');
}

/** Snjegović s Jozinom krijestom; netko je ovuda prošao prije njih. */
export function nacrtajSnjegovica(p: Platno): void {
  p.krug(14, 25, 11, O).krug(14, 25, 10, SNIJEG.osnovni).krug(14, 9, 8, O).krug(14, 9, 7, SNIJEG.osnovni).r(17, 22, 6, 9, SNIJEG.sjena).r(18, 7, 3, 7, SNIJEG.sjena);
  p.r(11, 7, 2, 2, O).r(17, 7, 2, 2, O).r(14, 10, 7, 2, O).r(14, 10, 6, 1, '#ff8a3c').r(6, 15, 17, 3, O).r(7, 16, 15, 1, DRVO.crveno).r(19, 17, 4, 7, O).r(20, 17, 2, 6, DRVO.crveno).r(13, 22, 2, 2, O).r(13, 28, 2, 2, O).linija(3, 22, -1, 16, O).linija(24, 22, 28, 15, O);
}

/** Dom planinara: užad, štapovi i znak za planinu. */
export function nacrtajKucu(p: Platno): void {
  krov(p, 5, 6, 118, 32, { osnovni: '#7a4a3a', svijetli: '#a5684a', tamni: '#5a352e' }, true);
  p.r(11, 38, 106, 58, O).r(12, 39, 104, 57, '#6f4a3a');
  for (let y = 44; y < 96; y += 7) p.r(12, y, 104, 1, '#4f3430').r(12, y + 1, 104, 1, '#8a6048');
  p.okvir(22, 48, 26, 20, '#ffe2a0', O).r(34, 48, 2, 20, O).r(22, 57, 26, 1, O).r(20, 67, 30, 4, O).r(21, 66, 28, 3, SNIJEG.osnovni);
  p.r(60, 50, 24, 46, O).r(61, 51, 22, 45, DRVO.svijetlo).r(61, 51, 22, 2, '#d9a878').r(79, 72, 2, 4, O).r(68, 56, 8, 8, O).r(69, 57, 6, 6, '#ffe2a0');
  p.okvir(56, 14, 32, 16, BIJELA, O);
  napisiZnakove(p, 'planina', 67, 18, DRVO.crveno);
  // Uže, cepin i skije uza zid
  p.krug(100, 58, 8, O).krug(100, 58, 7, '#e8b43c').krug(100, 58, 4, O).krug(100, 58, 3, '#6f4a3a');
  p.linija(92, 94, 98, 70, O).linija(93, 94, 99, 70, '#4fa0d8').linija(98, 94, 104, 70, O).linija(99, 94, 105, 70, '#4fa0d8');
  for (let x = 14; x < 114; x += 9) p.r(x, 38, 2, 3 + ((x * 7) % 5), '#e4f2fb');
  p.trapez(8, 112, 2, 124, 94, 4, SNIJEG.osnovni);
}

export function nacrtajSvjetlaKuce(p: Platno): void {
  p.r(23, 49, 24, 18, '#ffd98c90').r(69, 57, 6, 6, '#ffd98cc0').r(18, 72, 34, 20, '#ffd98c20');
}

/** Početak staze: vrata, stube koje nestaju u šumi i ploča s udaljenostima. */
export function nacrtajUlaz(p: Platno): void {
  for (let i = 0; i < 9; i++) {
    const w = 62 - i * 4;
    p.r(68 - w / 2, 98 - i * 7, w, 8, O).r(69 - w / 2, 99 - i * 7, w - 2, 6, i % 2 ? '#8f9bb4' : '#a4b0c6').r(69 - w / 2, 99 - i * 7, w - 2, 2, SNIJEG.osnovni);
  }
  p.trapez(48, 40, 30, 76, 18, 24, '#3f5f6a').trapez(40, 56, 34, 68, 30, 14, '#2f4a55');
  for (let i = 0; i < 8; i++) p.trapez(38 + i * 8, 1, 34 + i * 8, 9, 14 + (i % 3) * 5, 26, i % 2 ? BOR.tamni : BOR.osnovni);
  vrata(p, 18, 8, 100, 98);
  // Debelo uže s papirnatim cik-cak trakama
  for (let x = 30; x < 108; x++) p.r(x, 44 + Math.round(Math.sin(((x - 30) / 78) * Math.PI) * 5), 1, 4, x % 5 ? '#e8d08a' : '#b0904a');
  for (const x of [46, 68, 90]) p.r(x, 50, 4, 4, BIJELA).r(x + 2, 54, 4, 4, BIJELA).r(x, 58, 4, 4, BIJELA);
  p.r(6, 62, 4, 42, O).r(7, 62, 2, 41, DRVO.svijetlo);
  for (const [y, w] of [[58, 26], [72, 22]] as const) p.r(-1, y, w, 11, O).r(0, y + 1, w - 2, 9, DRVO.svijetlo).trapez(w - 1, 1, w - 1, 5, y + 1, 5, DRVO.svijetlo).r(3, y + 4, w - 8, 1, DRVO.tamno).r(3, y + 7, w - 12, 1, DRVO.tamno);
  visiLampion(p, 30, 32);
  visiLampion(p, 106, 32);
}

export function nacrtajSvjetlaUlaza(p: Platno): void {
  for (const x of [30, 106]) p.krug(x, 39, 11, '#ff8a4a40').krug(x, 39, 4, '#ffd98cc0');
}

/** Stari pečat: na dnu je ratnik s punđom. */
export function nacrtajPecat(p: Platno): void {
  p.r(10, 2, 13, 4, O).r(11, 3, 11, 3, '#c4c9d4').r(8, 5, 17, 13, O).r(9, 6, 15, 11, '#8f95a4').r(9, 6, 4, 11, '#c4c9d4').r(12, 8, 8, 6, O).r(13, 9, 6, 4, '#7fae5a');
  p.r(5, 17, 23, 13, O).r(6, 18, 21, 11, DRVO.crveno).r(6, 18, 21, 2, DRVO.crvenoSvijetlo);
  p.r(14, 18, 4, 2, BIJELA).r(13, 20, 6, 4, BIJELA).r(14, 21, 1, 1, O).r(17, 21, 1, 1, O).r(11, 24, 10, 5, BIJELA).r(13, 25, 1, 4, DRVO.crveno).r(16, 25, 1, 4, DRVO.crveno).r(18, 25, 1, 4, DRVO.crveno);
}

function kapetanUCamcu(p: Platno, kadar: number): void {
  p.r(14, 1, 9, 2, O).r(13, 2, 11, 2, O).r(14, 4, 12, 1, O).r(15, 5, 7, 5, O).r(16, 10, 5, 1, O).r(13, 11, 11, 3, O).r(12, 12, 10, 9, O);
  const [x, y] = kadar ? [34, 4] : [30, 2];
  for (const d of [0, 1, 2]) p.linija(22, 11 + d, x, y + 3 + d, O);
  p.r(x - 1, y, 4, 5, O);
}

/** Mali čamac kojim kapetan dolazi po zakašnjele. Kadar 2 je prazan čamac. */
export function nacrtajCamac(p: Platno, kadar: number): void {
  // Obris: kapa s obodom, glava, ramena i ruka podignuta dalje od glave
  if (kadar < 2) kapetanUCamcu(p, kadar);
  p.trapez(0, 42, 5, 32, 20, 9, O).trapez(1, 40, 6, 30, 21, 7, '#e0453a').r(2, 21, 38, 2, BIJELA).r(2, 13, 6, 9, O).r(3, 14, 4, 7, '#6b6486').r(3, 14, 4, 2, '#8f95a4').r(0, 28, 42, 1, '#e4f2fb');
}

/* ---------- Mini igra: uspon ---------- */

const BOJE_STAZA: Record<VrstaStaze, { put: string; rub: string }> = {
  strmo: { put: '#a4a9b8', rub: '#6a7084' },
  blago: { put: '#d9b888', rub: '#a5805a' },
  led: { put: '#8fdcf4', rub: '#4fa0c8' },
  snijeg: { put: '#ffffff', rub: '#8fa8c8' },
};

/** Padina s cijelim putem; crta se za svaku igru, jer su raskrižja svaki put druga. */
export function nacrtajPadinu(p: Platno, dionice: readonly Record<Strana, VrstaStaze>[]): void {
  const n = dionice.length;
  const h = visinaUspona(n);
  const rnd = sijac(607);
  p.r(0, 0, 320, h, '#c4d6ec');
  // Naslage snijega i stijene
  for (let i = 0; i < h / 5; i++) {
    const [x, y, w] = [rnd() * 320, rnd() * h, 18 + rnd() * 46];
    p.r(x, y, w, 2, i % 3 ? '#d4e2f2' : '#b4cae4').r(x + 6, y + 2, w * 0.6, 1, '#b4cae4');
  }
  for (let i = 0; i < h / 26; i++) {
    const strana = i % 2;
    const [x, y] = [strana ? 258 + rnd() * 50 : 2 + rnd() * 48, rnd() * (h - 40)];
    if (rnd() < 0.5) p.trapez(x + 6, 8, x, 24, y, 13, O).trapez(x + 7, 6, x + 2, 20, y + 1, 11, '#7a84a0').trapez(x + 7, 6, x + 4, 12, y + 1, 4, SNIJEG.osnovni);
    else for (const [dy, w] of [[0, 10], [7, 16], [15, 22]] as const) p.trapez(x + 11, 2, x + 12 - w / 2, w, y + dy, 11, O).trapez(x + 11, 1, x + 13 - w / 2, w - 2, y + dy + 1, 9, BOR.osnovni).trapez(x + 11, 1, x + 13 - w / 2, w * 0.6, y + dy + 1, 4, SNIJEG.osnovni);
  }

  const tocke = (i: number, strana: Strana, crtaj: (x: number, y: number, k: number) => void) => {
    const vrsta = dionice[i]![strana];
    for (let k = 0; k <= 90; k++) {
      const { x, y } = naStazi(i, n, strana, vrsta, k / 90);
      crtaj(Math.round(x), Math.round(y), k);
    }
  };
  const sve = (crtaj: (x: number, y: number, k: number, boje: (typeof BOJE_STAZA)[VrstaStaze], vrsta: VrstaStaze) => void) => {
    dionice.forEach((d, i) => (['lijevo', 'desno'] as const).forEach((s) => (i || s === 'lijevo') && tocke(i, s, (x, y, k) => crtaj(x, y, k, BOJE_STAZA[d[s]], d[s]))));
  };
  sve((x, y) => p.krug(x, y, 8, '#8fa8c8'));
  sve((x, y, _k, boje) => p.krug(x, y, 7, boje.rub));
  sve((x, y, _k, boje) => p.krug(x, y, 5, boje.put));
  sve((x, y, k, _boje, vrsta) => {
    if (vrsta === 'strmo' && k % 5 === 0) p.r(x - 5, y, 11, 1, '#6a7084').r(x - 5, y + 1, 11, 1, '#d4d8e2');
    if (vrsta === 'led' && k % 9 === 4) p.r(x - 3, y - 1, 5, 1, '#ffffff').r(x, y + 1, 3, 1, '#e4fbff');
    if (vrsta === 'snijeg' && k % 7 === 3) p.r(x - 3 + (k % 2) * 4, y, 3, 2, '#a9bfd8');
    if (vrsta === 'blago' && k % 11 === 5) p.r(x - 2, y, 2, 1, '#a5805a');
  });
  // Raskrižja s fenjerom, a na vrhu ured za pečate
  for (let i = 1; i < n; i++) {
    const { x, y } = naStazi(i, n, 'lijevo', 'blago', 0);
    p.krug(x, y, 11, O).krug(x, y, 10, '#c9a878').krug(x, y, 7, '#e3c79a');
  }
  const vrh = naStazi(n - 1, n, 'lijevo', 'blago', 1);
  p.trapez(vrh.x - 70, 140, vrh.x - 110, 220, vrh.y - 6, 22, SNIJEG.osnovni).krug(vrh.x, vrh.y, 11, '#e3c79a');
  krov(p, vrh.x + 22, vrh.y - 50, 56, 16, undefined, true);
  p.r(vrh.x + 27, vrh.y - 34, 46, 32, O).r(vrh.x + 28, vrh.y - 33, 44, 30, DRVO.osnovno).okvir(vrh.x + 34, vrh.y - 27, 20, 14, '#ffe2a0', O).r(vrh.x + 32, vrh.y - 14, 24, 3, DRVO.svijetlo).r(vrh.x + 60, vrh.y - 26, 9, 23, O).okvir(vrh.x + 40, vrh.y - 46, 20, 10, DRVO.crveno, O).r(vrh.x + 45, vrh.y - 43, 10, 4, BIJELA);
  vrata(p, vrh.x - 74, vrh.y - 44, 44, 46);
}

/** Sličice staza za izbor na raskrižju, 24x14, istim redom kao VRSTE. */
export function nacrtajZnakStaze(p: Platno, kadar: number): void {
  const vrsta = VRSTE[kadar]!;
  const { put, rub } = BOJE_STAZA[vrsta];
  p.okvir(0, 0, 24, 14, '#c4d6ec', O);
  if (vrsta === 'strmo') for (let i = 0; i < 5; i++) p.r(4 + i * 3, 10 - i * 2, 17 - i * 3, 2, i % 2 ? put : rub);
  if (vrsta === 'blago') for (let x = 2; x < 22; x++) p.r(x, 6 + Math.round(Math.sin(x * 0.62) * 3), 1, 3, put).r(x, 9 + Math.round(Math.sin(x * 0.62) * 3), 1, 1, rub);
  if (vrsta === 'led') p.trapez(8, 9, 2, 20, 3, 9, rub).trapez(9, 7, 4, 16, 4, 7, put).r(9, 5, 4, 1, '#ffffff').r(6, 9, 6, 1, '#ffffff');
  if (vrsta === 'snijeg') {
    p.r(1, 6, 22, 7, put).r(1, 6, 22, 1, rub);
    for (const [x, y] of [[4, 2], [10, 3], [17, 2], [13, 1], [7, 4], [20, 4]] as const) p.r(x, y, 2, 2, '#ffffff');
    for (const x of [5, 11, 17]) p.r(x, 9, 3, 2, rub);
  }
}

/* ---------- Posao: snijeg ---------- */

/** Pozadina se ponavlja svakih 320 piksela dok Mate gura. */
export function nacrtajDvoriste(p: Platno): void {
  p.prijelaz(0, 0, 320, 70, ['#8fb8e4', '#b4d2f0', '#dcebf8']);
  for (let y = 18; y < 78; y++) {
    const pola = 7 + ((y - 18) / 60) ** 1.45 * 118;
    p.r(208 - pola, y, pola * 2, 1, PLANINA.osnovna).r(208 + pola * 0.35, y, pola * 0.65, 1, PLANINA.tamna);
    if (y < 44) p.r(208 - pola + 2, y, pola * (1.3 - (y - 18) / 50), 1, SNIJEG.osnovni);
  }
  const rnd = sijac(609);
  for (let x = 0; x < 320; x += 8) p.trapez(x + 4, 2, x, 10, 66 - rnd() * 10, 24, rnd() < 0.5 ? '#3f6a78' : '#57808a');
  p.r(0, 80, 320, 85, SNIJEG.osnovni);
  // Ograda od bambusa uz put
  p.r(0, 92, 320, 3, O).r(0, 93, 320, 1, '#c9b060').r(0, 104, 320, 3, O).r(0, 105, 320, 1, '#c9b060');
  for (let x = 4; x < 320; x += 16) p.r(x, 84, 5, 30, O).r(x + 1, 85, 3, 28, '#b09a4a').r(x + 1, 85, 1, 28, '#d9c878').r(x, 83, 5, 3, SNIJEG.osnovni);
  p.r(0, 114, 320, 6, SNIJEG.sjena).r(0, 142, 320, 23, SNIJEG.osnovni).r(0, 142, 320, 1, SNIJEG.tamni);
}

export function nacrtajLopatu(p: Platno): void {
  p.linija(0, 2, 17, 15, O).linija(0, 3, 17, 16, DRVO.svijetlo).linija(0, 4, 17, 17, O).r(15, 8, 4, 15, O).r(16, 9, 2, 13, '#e07a3c').r(15, 20, 9, 4, O).r(16, 21, 7, 2, '#ff9a5c');
}

/* ---------- Žičara i bus ---------- */

export const ZICARA = { sirina: 320, visina: 136 };

export function nacrtajZicaru(p: Platno): void {
  // Uže preko cijelog ekrana, malo ukoso
  for (let x = 0; x < 320; x++) p.r(x, 8 + Math.round(x * 0.028), 1, 3, O).r(x, 9 + Math.round(x * 0.028), 1, 1, '#a9afbd');
  p.r(140, 6, 40, 10, O).r(141, 7, 38, 8, '#8f95a4').krug(148, 12, 4, O).krug(148, 12, 2, '#c4c9d4').krug(172, 12, 4, O).krug(172, 12, 2, '#c4c9d4');
  p.r(156, 15, 8, 42, O).r(157, 15, 6, 42, '#c4c9d4').r(157, 15, 2, 42, '#e4e8ee');
  p.r(100, 56, 120, 78, O).r(102, 54, 116, 82, O).r(101, 58, 118, 74, '#e0453a').r(103, 55, 114, 80, '#e0453a').r(103, 55, 114, 3, '#ff8a72').r(101, 112, 118, 5, BIJELA).r(103, 128, 114, 6, '#a92c33');
  for (const [x, w] of [[106, 30], [140, 40], [184, 30]] as const) p.r(x - 1, 72, w + 2, 36, O).izbrisi(x, 73, w, 34).r(x, 73, w, 2, '#ffffff80');
  p.r(94, 60, 6, 3, O).r(220, 60, 6, 3, O).r(124, 53, 72, 4, O).r(126, 51, 68, 4, SNIJEG.osnovni);
}

export const BUS = { sirina: 260, visina: 82 };

export function nacrtajBus(p: Platno): void {
  p.r(2, 4, 254, 68, O).r(0, 8, 259, 62, O).r(3, 5, 252, 66, BIJELA).r(1, 9, 257, 60, BIJELA).r(3, 5, 252, 3, '#ffffff');
  p.r(1, 50, 257, 9, '#3f9a7a').r(1, 59, 257, 3, '#f2b632').r(1, 66, 257, 4, '#d4d8e2');
  for (const [x, w] of [[14, 44], [64, 44], [114, 44], [212, 28]] as const) p.r(x - 2, 14, w + 4, 34, O).r(x - 1, 15, w + 2, 32, '#c4d0da').izbrisi(x, 16, w, 30);
  // Vrata, prednje staklo i retrovizor na špagi
  p.r(166, 12, 38, 58, O).r(167, 13, 17, 56, '#d4dce4').r(186, 13, 17, 56, '#d4dce4').okvir(170, 18, 11, 36, '#8fd4e8', O).okvir(189, 18, 11, 36, '#8fd4e8', O);
  p.r(244, 14, 14, 34, O).r(245, 15, 13, 32, '#8fd4e8').linija(247, 40, 255, 20, '#e9fbff').r(254, 6, 6, 3, O).r(256, 8, 4, 12, O).r(257, 9, 2, 9, '#4a4660').r(254, 9, 3, 1, '#f3dba8');
  for (const x of [66, 116]) p.r(x, 36, 9, 11, O).r(x + 1, 37, 7, 10, '#3f7a8a').r(x + 1, 37, 7, 3, BIJELA);
  p.r(254, 58, 5, 6, O).r(255, 59, 3, 4, '#fff2c0').r(1, 58, 3, 6, '#e0453a');
  for (const x of [46, 218]) p.krug(x, 71, 11, O).krug(x, 71, 9, '#2b2738').krug(x, 71, 4, '#c4c9d4').krug(x, 71, 1, O);
}

/* ---------- Krajolici ---------- */

/** Pogled sa žičare: vrhovi u oblacima i jezero duboko dolje. */
export function nacrtajVisinu(p: Platno, krug: number): void {
  for (let x = 0; x < krug; x++) {
    const a = (x / krug) * Math.PI * 2;
    const y = 74 - Math.round(Math.abs(Math.sin(a * 2.5)) * 34 + Math.sin(a * 13) * 2);
    p.r(x, y, 1, 180 - y, PLANINA.svijetla).r(x, y, 1, 13 + ((x * 7) % 5), SNIJEG.osnovni);
    const y2 = 112 - Math.round(Math.sin(a * 3 + 1) * 7 + Math.sin(a * 8) * 3);
    p.r(x, y2, 1, 180 - y2, '#a9c0de').r(x, y2, 1, 3, SNIJEG.osnovni);
  }
  p.trapez(120, 150, 90, 220, 138, 8, '#7fa4d0').r(100, 146, 200, 34, '#7fa4d0').r(130, 142, 90, 1, '#dfeaf4').r(150, 150, 60, 1, '#a9c4e4');
}

export function nacrtajKrosnje(p: Platno, krug: number, sjeme: number, dno: number, puta: number): void {
  const rnd = sijac(sjeme);
  for (let x = 10; x < krug - 14; x += 14 * puta + rnd() * 16) {
    const y = dno - rnd() * 26;
    for (const [dy, w] of [[0, 14], [10, 22], [22, 32], [36, 42]] as const) {
      p.trapez(x, 2, x - (w * puta) / 2, w * puta, y + dy * puta, 16 * puta, O).trapez(x, 1, x - (w * puta) / 2 + 1, w * puta - 2, y + dy * puta + 1, 15 * puta - 1, puta > 1 ? BOR.tamni : BOR.osnovni);
      p.trapez(x, 1, x - (w * puta) / 2 + 2, w * puta * 0.6, y + dy * puta + 1, 6 * puta, SNIJEG.osnovni);
    }
  }
}

/** Brda uz cestu: borovi, čajne terase i zaštitna ograda. */
export function nacrtajBrda(p: Platno, krug: number): void {
  const rnd = sijac(613);
  for (let x = 0; x < krug; x++) {
    const a = (x / krug) * Math.PI * 2;
    const y = 104 - Math.round(Math.sin(a * 2) * 12 + Math.sin(a * 5 + 1) * 4);
    p.r(x, y, 1, 180 - y, '#6fa05a').r(x, y, 1, 2, '#9cc46f');
    for (let k = y + 9; k < 146; k += 8) p.r(x, k, 1, 3, '#4f8048');
  }
  for (let i = 0; i < 26; i++) {
    const x = 8 + rnd() * (krug - 16);
    const y = 98 + rnd() * 22;
    p.r(x, y + 8, 2, 7, DRVO.tamno).krug(x, y + 4, 6, O).krug(x, y + 4, 5, rnd() < 0.5 ? BOR.svijetli : BOR.osnovni);
  }
  p.r(0, 141, krug, 1, O).r(0, 136, krug, 3, '#dfe4ec').r(0, 139, krug, 1, '#8f95a4');
  for (let x = 6; x < krug; x += 30) p.r(x, 135, 3, 12, '#8f95a4');
}

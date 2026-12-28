import { DRVO, visiLampion } from './japan';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { napisiZnakove } from './znakovi';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const NEON = ['#ff4f8a', '#4fe0ff', '#ffd23f', '#7dff9a', '#c98aff', '#ff8a3c'];
const VODA = { osnovna: '#4f86a8', svijetla: '#8fc0d4', tamna: '#3a6a8c' };
const BETON = { osnovni: '#8f93a4', svijetli: '#b4b8c6', tamni: '#6c7084' };
const TRAMVAJ = { osnovna: '#2f8a5f', svijetla: '#5fbf8a', tamna: '#1f5f48' };

/* ---------- Kulise ---------- */

const NEBODERI = Array.from({ length: 40 }, (_, i) => ({ x: i * 13 - 4, w: 10 + ((i * 7) % 6), h: 40 + ((i * 37) % 48), vrh: i % 5 }));

/** Brda, neboderi do neba i zaljev ispred njih. `svjetla` je ista slika po noći, samo s prozorima. */
export function nacrtajDaleko(p: Platno, sirina: number, svjetla = false): void {
  const rnd = sijac(1601);
  if (!svjetla) for (let x = 0; x < sirina; x++) p.r(x, 62 - Math.round(Math.sin(x * 0.016) * 16 + Math.sin(x * 0.05) * 4), 1, 60, '#8fb0b4');
  for (const [i, { x, w, h, vrh }] of NEBODERI.entries()) {
    if (x > sirina) break;
    const y = 114 - h;
    if (!svjetla) {
      const [boja, rub] = i % 3 ? ['#7488ac', '#93a6c4'] : ['#8a9cbc', '#a9b9d0'];
      p.r(x, y, w, h, boja!).r(x, y, 2, h, rub!);
      if (vrh === 1) p.trapez(x + w / 2 - 1, 2, x, w, y - 9, 9, boja!).r(x + w / 2, y - 15, 1, 6, rub!);
      if (vrh === 3) p.r(x + 2, y - 6, w - 4, 6, boja!).r(x + w / 2, y - 12, 1, 6, rub!);
      if (vrh === 4) for (let k = 0; k < w; k++) p.r(x + k, y - Math.round((k * 8) / w), 1, 9, boja!);
    }
    for (let py = y + 4; py < 110; py += 5) for (let k = x + 3; k < x + w - 2; k += 3) if (rnd() < (svjetla ? 0.62 : 0.3)) p.r(k, py, 1, 2, svjetla ? (rnd() < 0.8 ? '#ffe9a8' : '#a4e4ff') : '#5f7298');
    // Svjetlosne pruge kojima se neboderi navečer nadmeću
    if (svjetla && i % 4 === 0) p.r(x, y, 1, h, NEON[i % NEON.length]!).r(x + w - 1, y, 1, h, NEON[i % NEON.length]!).r(x, y, w, 1, NEON[i % NEON.length]!);
  }
  if (svjetla) {
    for (let i = 0; i < 70; i++) p.r(rnd() * sirina, 116 + rnd() * 26, 3 + rnd() * 7, 1, NEON[i % NEON.length]! + '90');
    return;
  }
  p.r(0, 114, sirina, 66, VODA.osnovna).r(0, 114, sirina, 1, VODA.svijetla);
  for (let i = 0; i < 110; i++) p.r(rnd() * sirina, 116 + rnd() * 30, 4 + rnd() * 9, 1, rnd() < 0.5 ? VODA.svijetla : VODA.tamna);
}

/** Stare stambene kule s balkonima, a na njima sve što ne stane unutra. */
export function nacrtajSredinu(p: Platno, sirina: number, svjetla = false): void {
  const rnd = sijac(1603);
  const boje = ['#c98a7a', '#b4a48a', '#7fa49a', '#a48ab0', '#c9a86a'];
  for (let x = -6, i = 0; x < sirina; i++) {
    const w = 44 + Math.floor(rnd() * 22);
    const y = 34 + Math.floor(rnd() * 34);
    // Između zgrada ostane prolaz kroz koji se vidi luka
    const prolaz = i % 3 === 2 ? 26 : 2;
    if (!svjetla) p.r(x, y, w, 148 - y, O).r(x + 1, y + 1, w - 2, 146 - y, boje[i % boje.length]!).r(x + 1, y + 1, 3, 146 - y, '#ffffff30').r(x + 6, y - 7, 12, 8, O).r(x + 7, y - 6, 10, 7, BETON.osnovni);
    for (let py = y + 7; py < 128; py += 13) {
      for (let k = x + 6; k < x + w - 9; k += 12) {
        const gori = rnd() < 0.55;
        if (svjetla) {
          if (gori) p.r(k + 1, py + 1, 6, 6, rnd() < 0.7 ? '#ffd98c' : '#a4e4ff');
          continue;
        }
        p.r(k, py, 8, 8, O).r(k + 1, py + 1, 6, 6, '#7f93ac').r(k - 1, py + 8, 10, 2, BETON.tamni);
        const sto = rnd();
        if (sto < 0.25) p.r(k, py + 5, 3, 4, ['#d8432f', '#ffd23f', '#5f9ac4'][Math.floor(rnd() * 3)]!).r(k + 4, py + 5, 3, 3, BIJELA);
        else if (sto < 0.45) p.r(k + 5, py + 4, 4, 4, BETON.svijetli).r(k + 6, py + 5, 2, 2, BETON.tamni);
      }
    }
    x += w + prolaz;
  }
}

/** Pločnik uz luku i tračnice po kojima vozi tramvaj. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1605);
  p.r(0, 142, sirina, 38, O).r(0, 143, sirina, 37, '#7a7788').r(0, 143, sirina, 3, '#a9a6b4').r(0, 146, sirina, 1, '#5f5c70');
  for (let x = 0; x < sirina; x += 24) p.r(x, 143, 1, 3, '#8a8798');
  for (let i = 0; i < sirina / 2; i++) p.r(rnd() * sirina, 148 + rnd() * 30, 1 + rnd() * 3, 1, rnd() < 0.5 ? '#6c697c' : '#8a8798');
  for (const y of [163, 173]) p.r(0, y, sirina, 3, '#5a5768').r(0, y, sirina, 1, '#c4c9d4').r(0, y + 1, sirina, 1, '#8f93a4');
  for (let x = 8; x < sirina; x += 90) p.r(x, 150, 30, 2, '#e3d9b0');
}

/* ---------- Predmeti ---------- */

/** Neonska kuća: ribe, čajnik i mjesec, svatko na svom katu. */
export function nacrtajNeonsku(p: Platno): void {
  p.r(6, 8, 108, 126, O).r(7, 9, 106, 125, '#5a4a78').r(7, 9, 4, 125, '#7a68a0');
  for (let y = 20; y < 88; y += 17) for (let x = 16; x < 106; x += 18) {
    // Prozora nema ondje gdje su neonski natpisi, da ih ne režu napola.
    const podRibom = x < 52 && y < 50;
    const podCajnikom = x > 48 && y > 32 && y < 78;
    if (podRibom || podCajnikom) continue;
    p.r(x, y, 12, 11, O).r(x + 1, y + 1, 10, 9, '#7f8cb0').r(x + 1, y + 1, 10, 2, '#a4b0cc').r(x - 1, y + 11, 14, 2, '#3f3458');
  }
  // Izlog i ulaz
  p.r(12, 94, 96, 40, O).r(13, 95, 94, 39, '#2f2848').r(17, 100, 52, 28, '#a4d4e0').r(17, 100, 52, 3, BIJELA).r(76, 100, 26, 34, O).r(77, 101, 24, 33, '#c4392f').r(88, 101, 1, 33, O);
  for (const [x, boja] of [[22, '#e8963c'], [34, '#d8564a'], [46, '#e3bb6a'], [58, '#6fa84f']] as const) p.r(x, 114, 8, 13, O).r(x + 1, 115, 6, 12, boja);
  crtajNeon(p, false);
}

function crtajNeon(p: Platno, gori: boolean): void {
  const [a, b, c] = gori ? ['#ff6fa8', '#6fe8ff', '#ffe06a'] : ['#b4486f', '#4a9ab4', '#c4a040'];
  // Riba
  p.krug(36, 34, 13, O).krug(36, 34, 12, gori ? '#5a1f48' : '#3f2848');
  p.trapez(28, 12, 26, 16, 30, 4, a!).trapez(26, 16, 28, 12, 34, 5, a!).trapez(42, 2, 46, 5, 31, 4, a!).trapez(46, 5, 42, 2, 35, 4, a!).r(30, 33, 2, 2, gori ? '#ffffff' : O);
  // Čajnik koji toči
  p.r(62, 44, 44, 32, O).r(63, 45, 42, 30, gori ? '#1f3f5a' : '#28304a').krug(84, 61, 9, b!).krug(84, 61, 6, gori ? '#1f3f5a' : '#28304a').linija(75, 60, 69, 53, b!).linija(75, 61, 69, 54, b!).r(82, 49, 5, 2, b!).r(94, 56, 4, 9, b!).r(94, 58, 2, 5, gori ? '#1f3f5a' : '#28304a').r(67, 57, 1, 12, c!);
  // Mjesec i zvijezda na uskoj ploči sa strane
  p.r(106, 14, 20, 66, O).r(107, 15, 18, 64, gori ? '#4a3a12' : '#33304a').krug(116, 28, 7, c!).krug(119, 26, 6, gori ? '#4a3a12' : '#33304a');
  napisiZnakove(p, 'caj', 112, 42, b!);
  p.r(111, 58, 10, 1, a!).r(111, 62, 10, 1, c!).r(111, 66, 10, 1, b!).r(111, 70, 10, 1, a!);
}

export function nacrtajSvjetlaNeonske(p: Platno): void {
  p.krug(36, 34, 20, '#ff4f8a24').krug(84, 60, 26, '#4fe0ff20').krug(116, 44, 24, '#ffd23f20');
  crtajNeon(p, true);
  p.r(17, 100, 52, 28, '#ffe9a870');
}

export const TRAMVAJ_KAT = { sirina: 104, visina: 74 };

/** Uski tramvaj na kat, zelen, s previše prozora za svoju širinu. */
export function nacrtajTramvaj(p: Platno): void {
  const t = TRAMVAJ;
  p.r(50, 0, 3, 6, O).r(44, 0, 16, 2, O);
  p.r(6, 5, 92, 60, O).r(4, 9, 96, 54, O).r(7, 6, 90, 58, t.osnovna).r(5, 10, 94, 52, t.osnovna).r(7, 6, 90, 3, t.svijetla).r(5, 34, 94, 4, BIJELA).r(5, 36, 94, 1, '#c4392f').r(5, 58, 94, 4, t.tamna);
  for (let x = 11; x < 94; x += 14) {
    p.r(x, 13, 11, 16, O).r(x + 1, 14, 9, 14, '#a4d4e0').r(x + 1, 14, 9, 3, BIJELA);
    if (x !== 81) p.r(x, 41, 11, 14, O).r(x + 1, 42, 9, 12, '#a4d4e0').r(x + 1, 42, 9, 3, BIJELA);
  }
  p.r(80, 40, 14, 24, O).r(81, 41, 12, 23, t.svijetla).r(83, 43, 8, 11, '#a4d4e0').r(97, 50, 4, 5, O).r(98, 51, 3, 3, '#fff2c0');
  p.r(12, 65, 78, 4, O);
  for (const x of [24, 76]) p.krug(x, 67, 6, O).krug(x, 67, 4, '#8f97a8').krug(x, 67, 1, O);
}

export function nacrtajSvjetlaTramvaja(p: Platno): void {
  for (let x = 11; x < 94; x += 14) {
    p.r(x + 1, 14, 9, 14, '#ffe9a8');
    if (x !== 81) p.r(x + 1, 42, 9, 12, '#ffe9a8');
  }
  p.krug(100, 52, 8, '#fff2c050');
}

/** Tortice od jaja, tople i pod staklom. */
export function nacrtajStandTortica(p: Platno): void {
  p.r(4, 16, 4, 58, O).r(84, 16, 4, 58, O).r(5, 16, 2, 57, BETON.svijetli).r(85, 16, 2, 57, BETON.svijetli);
  for (let i = 0; i < 9; i++) p.r(1 + i * 10, 3, 10, 14, O).r(1 + i * 10, 4, 9, 12, i % 2 ? '#ffe06a' : '#d8564a');
  p.r(0, 2, 92, 2, O).r(3, 46, 86, 5, O).r(4, 47, 84, 3, BETON.svijetli).r(6, 51, 80, 23, O).r(7, 52, 78, 21, '#d8564a').r(7, 60, 78, 4, BIJELA);
  p.r(12, 26, 66, 20, O).r(13, 27, 64, 18, '#e4f2f4');
  for (const y of [33, 41]) {
    p.r(13, y + 3, 64, 1, BETON.osnovni);
    for (let x = 18; x < 74; x += 11) p.r(x - 4, y - 1, 9, 5, O).r(x - 3, y, 7, 3, '#d99a4f').r(x - 3, y - 1, 7, 2, '#ffd23f').r(x - 1, y - 1, 2, 1, '#fff2a0');
  }
  for (const x of [30, 52]) p.r(x, 18, 2, 6, '#ffffff80').r(x + 1, 14, 2, 5, '#ffffff50');
}

/** Carina: deset šaltera na papiru, a dva stvarna. Između njih je prazan zid. */
export const CARINA = { sirina: 200, visina: 112 };

export function nacrtajCarinu(p: Platno): void {
  p.r(4, 18, 192, 94, O).r(5, 19, 190, 93, '#cfd6e0').r(5, 19, 190, 4, BIJELA).r(5, 92, 190, 20, '#9aa6ba').r(0, 12, 200, 8, O).r(1, 13, 198, 6, '#3f6c9a').r(1, 13, 198, 2, '#6f9cc4');
  p.r(66, 1, 68, 17, O).r(67, 2, 66, 15, '#27407a').r(67, 2, 66, 1, '#ffd66a').tekst('CARINA', 82, 3, '#ffd66a');
  const salter = (x: number, broj: string, natpis: string, boja: string) => {
    p.r(x, 34, 56, 46, O).r(x + 1, 35, 54, 44, '#6f86a4').r(x + 1, 35, 54, 5, '#8fa6c4').r(x + 6, 44, 44, 30, '#a4d4e0').linija(x + 12, 72, x + 28, 46, '#e9fbff').r(x - 3, 76, 62, 7, O).r(x - 2, 77, 60, 5, DRVO.svijetlo);
    p.krug(x + 8, 30, 8, O).krug(x + 8, 30, 7, boja).tekst(broj, x + 6, 24, BIJELA).r(x + 19, 23, 37, 13, O).r(x + 20, 24, 35, 11, BIJELA).tekst(natpis, x + 22, 23, O);
  };
  salter(14, '3', 'VOZILA', '#3f8a5a');
  salter(130, '7', 'HRANA', '#d8643c');
  // Mjesto za šalter koji još ne postoji
  for (let y = 40; y < 78; y += 4) for (const x of [80, 118]) p.r(x, y, 2, 2, '#8f9ab0');
  for (let x = 80; x < 120; x += 4) for (const y of [38, 78]) p.r(x, y, 2, 2, '#8f9ab0');
  p.tekst('10?', 92, 50, '#8f9ab0');
  p.r(74, 94, 3, 18, O).r(122, 94, 3, 18, O);
  for (let i = 0; i <= 45; i++) p.r(77 + i, 96 + Math.round(Math.sin((i / 45) * Math.PI) * 5), 1, 2, '#c4392f');
}

export function nacrtajSvjetlaCarine(p: Platno): void {
  for (const x of [20, 136]) p.r(x, 44, 44, 30, '#ffe9a8b0');
  p.r(67, 2, 66, 15, '#ffd66a30');
}

/** Bitva s konopom i brodski trup u pozadini. */
export function nacrtajBitvu(p: Platno): void {
  p.r(4, 20, 30, 8, O).r(5, 21, 28, 6, '#5a5f78').r(5, 21, 28, 2, '#8f97b0').r(10, 27, 18, 16, O).r(11, 28, 16, 14, '#4a4f68').r(11, 28, 4, 14, '#6c7490').r(3, 41, 32, 5, O).r(4, 42, 30, 3, '#5a5f78');
  for (let i = 0; i < 4; i++) p.r(8, 29 + i * 3, 22, 3, O).r(9, 30 + i * 3, 20, 1, i % 2 ? '#e3cfa0' : '#c4a870');
  // Smotan konop pokraj nje
  for (const [y, w] of [[42, 26], [38, 24], [34, 20]] as const) p.r(38 + (26 - w) / 2, y, w, 5, O).r(39 + (26 - w) / 2, y + 1, w - 2, 3, '#e3cfa0').r(39 + (26 - w) / 2, y + 3, w - 2, 1, '#b09058');
}

/** Pristan za prijelaz na drugu stranu zaljeva. */
export function nacrtajPristan(p: Platno): void {
  p.r(4, 28, 112, 70, O).r(5, 29, 110, 69, '#e8e2d0').r(5, 78, 110, 20, TRAMVAJ.osnovna).r(5, 78, 110, 2, TRAMVAJ.svijetla);
  p.trapez(16, 88, 0, 120, 14, 15, O).trapez(17, 86, 2, 116, 15, 13, TRAMVAJ.osnovna).trapez(17, 86, 14, 92, 15, 4, TRAMVAJ.svijetla);
  // Sat na krovu
  p.r(46, 0, 28, 20, O).r(47, 1, 26, 18, BIJELA).krug(60, 10, 7, O).krug(60, 10, 6, '#fff6d8').r(60, 5, 1, 6, O).r(60, 10, 4, 1, O);
  p.r(38, 44, 44, 54, O).r(39, 45, 42, 53, '#4f86a8').r(39, 45, 42, 20, '#a4c8d8').r(39, 66, 42, 1, '#e4f2f6');
  for (const x of [10, 88]) p.okvir(x, 46, 22, 22, '#a4d4e0', O).r(x + 10, 47, 2, 20, O);
  p.r(24, 31, 72, 12, O).r(25, 32, 70, 10, '#27407a').tekst('TRAJEKT', 40, 31, BIJELA);
}

export function nacrtajSvjetlaPristana(p: Platno): void {
  for (const x of [11, 89]) p.r(x, 47, 9, 20, '#ffd98c').r(x + 11, 47, 9, 20, '#ffd98c');
  p.krug(60, 10, 12, '#fff2c040').krug(60, 10, 6, '#fff6d8').r(60, 5, 1, 6, O).r(60, 10, 4, 1, O).r(25, 32, 70, 10, '#ffd66a24');
}

/** Suvenir: mali limeni tramvaj, na kat i na navijanje. */
export function nacrtajSuvenir(p: Platno): void {
  const t = TRAMVAJ;
  p.r(4, 5, 24, 21, O).r(5, 6, 22, 19, t.osnovna).r(5, 6, 22, 2, t.svijetla).r(5, 15, 22, 2, BIJELA).r(5, 23, 22, 2, t.tamna);
  for (const x of [7, 13, 19]) p.r(x, 9, 5, 5, O).r(x + 1, 10, 3, 3, '#ffe9a8').r(x, 18, 5, 5, O).r(x + 1, 19, 3, 3, '#ffe9a8');
  p.krug(10, 27, 3, O).krug(10, 27, 1, '#c9d3dc').krug(22, 27, 3, O).krug(22, 27, 1, '#c9d3dc').r(27, 17, 4, 2, O).r(29, 14, 3, 8, O).r(30, 15, 1, 6, '#ffd66a');
}

/* ---------- Mini igra: trajekt ---------- */

/** Luka odozgo: gat uz gornji rub, a ispod njega voda. */
export function nacrtajLukuOdozgo(p: Platno, gat: number): void {
  const rnd = sijac(1611);
  p.r(0, 0, 320, 180, VODA.osnovna);
  for (let i = 0; i < 260; i++) p.r(rnd() * 314, gat + rnd() * (180 - gat), 4 + rnd() * 8, 1, rnd() < 0.5 ? VODA.svijetla : VODA.tamna);
  p.r(0, 0, 320, gat, BETON.osnovni).r(0, gat - 4, 320, 4, BETON.svijetli).r(0, gat, 320, 2, O);
  for (let x = 0; x < 320; x += 20) p.r(x, gat - 4, 1, 4, BETON.tamni).r(x + 8, gat - 2, 6, 5, O).r(x + 9, gat - 1, 4, 3, '#3a3448');
}

export const TRAJEKT_ODOZGO = { sirina: 24, visina: 36 };

/** Mali zeleno-bijeli trajekt odozgo; pramac gleda gore. */
export function nacrtajTrajektOdozgo(p: Platno): void {
  p.poligon([[12, 0], [22, 8], [24, 18], [22, 30], [17, 36], [7, 36], [2, 30], [0, 18], [2, 8]], () => O);
  p.poligon([[12, 1.5], [21, 9], [22.6, 18], [21, 29], [16.5, 34.6], [7.5, 34.6], [3, 29], [1.4, 18], [3, 9]], () => TRAMVAJ.osnovna);
  p.r(5, 9, 14, 21, O).r(6, 10, 12, 19, BIJELA).r(6, 10, 12, 2, '#ffffff').r(6, 24, 12, 5, '#d9d2c0').r(8, 13, 8, 4, '#a4d4e0').r(8, 13, 8, 1, O);
  p.krug(12, 22, 3, O).krug(12, 22, 2, '#d8432f').r(10, 5, 4, 2, TRAMVAJ.svijetla).r(4, 14, 1, 10, '#ffd23f').r(19, 14, 1, 10, '#ffd23f');
}

export const PRIVEZAN = { sirina: 40, visina: 50 };

/** Privezani brodovi odozgo: teretni, jahta i ribarica; svi zauzmu više mjesta nego što im treba. */
export function nacrtajPrivezani(p: Platno, kadar: number): void {
  const [trup, paluba] = ([['#b8432f', '#d9b48a'], ['#f4f6fa', '#c9d3dc'], ['#3f6c9a', '#a87a54']] as const)[kadar]!;
  p.trapez(1, 38, 1, 38, 0, 34, O).trapez(1, 38, 14, 12, 34, 16, O).trapez(3, 34, 3, 34, 0, 33, trup!).trapez(3, 34, 15, 10, 33, 15, trup!).r(6, 2, 28, 32, paluba!).trapez(6, 28, 14, 12, 34, 8, paluba!);
  if (kadar === 0) for (const [x, y, boja] of [[8, 4, '#e8963c'], [21, 4, '#3f8a5a'], [8, 15, '#3f6c9a'], [21, 15, '#d8564a'], [8, 26, '#ffd23f']] as const) p.r(x, y, 12, 10, O).r(x + 1, y + 1, 10, 8, boja).r(x + 4, y + 1, 1, 8, '#00000030').r(x + 7, y + 1, 1, 8, '#00000030');
  if (kadar === 1) p.r(11, 6, 18, 22, O).r(12, 7, 16, 20, BIJELA).r(14, 20, 12, 6, '#5a7a9a').r(14, 9, 12, 7, '#a4d4e0').krug(20, 38, 2, '#d8432f');
  if (kadar === 2) {
    p.r(13, 4, 14, 12, O).r(14, 5, 12, 10, '#e8dcb8');
    for (let y = 19; y < 33; y += 3) for (let x = 9 + (y % 2); x < 32; x += 3) p.r(x, y, 1, 1, '#4a6a7c');
    p.krug(12, 38, 2, '#e8963c').krug(27, 36, 2, '#e8963c');
  }
}

/** Džunka u prolazu, crvenih jedara; na slici plovi udesno. */
export const DZUNKA = { sirina: 38, visina: 20 };

export function nacrtajDzunku(p: Platno, kadar: number): void {
  p.r(0, 9, 6, 2, '#e4f2f6').poligon([[3, 4], [28, 3], [38, 10], [28, 17], [3, 16]], () => O);
  p.poligon([[4.5, 5.5], [27.5, 4.5], [36, 10], [27.5, 15.5], [4.5, 14.5]], () => '#8a5a3f').r(5, 9, 28, 2, DRVO.svijetlo);
  for (const [x, h] of [[9, 15], [21, 13]] as const) {
    p.trapez(x, 4, x + 3 + kadar, 4, 10 - h / 2 - 1, h + 2, O).trapez(x + 1, 2, x + 4 + kadar, 2, 10 - h / 2, h, '#d8432f');
  }
}

/* ---------- Posao: konop ---------- */

/** Mol izbliza: trup broda, voda i golema bitva dolje u sredini. */
export function nacrtajMol(p: Platno): void {
  p.r(0, 0, 320, 165, '#7fa8c4');
  for (const { x, w, h } of NEBODERI.slice(0, 26)) p.r(x, 58 - h * 0.4, w, 60, '#6f88ac');
  p.r(0, 52, 320, 40, VODA.osnovna).r(0, 52, 320, 1, VODA.svijetla);
  for (let i = 0; i < 40; i++) p.r((i * 47) % 310, 55 + ((i * 11) % 34), 9, 1, i % 2 ? VODA.svijetla : VODA.tamna);
  // Pramac broda koji ne želi mirovati
  p.poligon([[210, 0], [320, 0], [320, 96], [246, 96]], () => O).poligon([[213, 0], [320, 0], [320, 78], [240, 78]], () => '#fff1d0').poligon([[240, 78], [320, 78], [320, 94], [247, 94]], () => '#2ba7b8').r(238, 72, 82, 3, '#d8432f').krug(258, 30, 7, O).krug(258, 30, 5, '#4a4660');
  p.r(0, 92, 320, 73, O).r(0, 93, 320, 72, BETON.osnovni).r(0, 93, 320, 5, BETON.svijetli).r(0, 98, 320, 2, BETON.tamni);
  for (const [y, pomak] of [[118, 0], [142, 40]] as const) {
    p.r(0, y, 320, 1, BETON.tamni);
    for (let x = pomak; x < 320; x += 80) p.r(x, y, 1, 24, BETON.tamni);
  }
}

export const VELIKA_BITVA = { sirina: 64, visina: 66 };

/** Bitva odozgo malo ukoso: klobuk, vrat i postolje. */
export function nacrtajVelikuBitvu(p: Platno): void {
  p.r(6, 54, 52, 12, O).r(7, 55, 50, 10, '#4a4f68').r(7, 55, 50, 3, '#6c7490').r(18, 12, 28, 46, O).r(19, 13, 26, 44, '#5a5f78').r(19, 13, 6, 44, '#8f97b0').r(40, 13, 5, 44, '#3f445c');
  p.r(4, 0, 56, 16, O).r(2, 3, 60, 10, O).r(5, 1, 54, 14, '#6c7490').r(3, 4, 58, 8, '#6c7490').r(6, 2, 52, 4, '#a4acc4').r(24, 4, 16, 6, '#ffc247').r(24, 4, 16, 2, '#ffe08a');
}

/* ---------- Trk do broda ---------- */

/** Jedan odsječak doka; slaže se u niz. Kadar mijenja što je na njemu. */
export const DOK = { sirina: 200, vrsta: 4 };

export function nacrtajDok(p: Platno, kadar: number): void {
  const kontejner = (x: number, y: number, boja: string, tamna: string) => {
    p.r(x, y, 74, 30, O).r(x + 1, y + 1, 72, 28, boja).r(x + 1, y + 1, 72, 3, '#ffffff40');
    for (let k = x + 5; k < x + 72; k += 6) p.r(k, y + 4, 2, 24, tamna);
  };
  p.r(0, 142, 200, 38, O).r(0, 143, 200, 37, BETON.osnovni).r(0, 143, 200, 3, BETON.svijetli).r(0, 146, 200, 1, BETON.tamni);
  for (let x = 0; x < 200; x += 50) p.r(x, 146, 1, 34, BETON.tamni);
  if (kadar === 0) {
    kontejner(12, 112, '#e8643c', '#b8472f');
    kontejner(24, 82, '#3f8a5a', '#2a6443');
    kontejner(108, 112, '#3f6c9a', '#2a4c74');
  } else if (kadar === 1) {
    // Dizalica
    for (const x of [30, 92]) p.r(x, 26, 9, 118, O).r(x + 1, 27, 7, 116, '#ffc247').r(x + 1, 27, 2, 116, '#ffe08a');
    for (let y = 40; y < 130; y += 22) p.linija(39, y, 92, y + 20, O).linija(39, y + 1, 92, y + 21, '#cf8a2a');
    p.r(10, 18, 150, 12, O).r(11, 19, 148, 10, '#ffc247').r(11, 19, 148, 2, '#ffe08a').r(138, 30, 2, 40, O).r(130, 68, 18, 8, O).r(131, 69, 16, 6, '#8f97a8');
  } else if (kadar === 2) {
    kontejner(4, 112, '#ffc247', '#cf8a2a');
    p.r(100, 96, 84, 48, O).r(101, 97, 82, 47, '#c9b48c').r(98, 92, 88, 6, O).r(99, 93, 86, 4, '#d8564a').r(110, 106, 26, 38, O).r(111, 107, 24, 37, '#5a4a40').okvir(146, 106, 26, 16, '#a4d4e0', O);
    visiLampion(p, 104, 100, DRVO.crveno, 14);
    visiLampion(p, 178, 100, DRVO.crveno, 14);
  } else {
    p.r(20, 60, 5, 84, O).r(21, 61, 3, 82, BETON.svijetli).r(12, 56, 21, 6, O).r(13, 57, 19, 4, '#fff2c0');
    for (const [x, y] of [[70, 128], [84, 128], [98, 128], [77, 114], [91, 114], [84, 100]] as const) p.r(x, y, 14, 15, O).r(x + 1, y + 1, 12, 13, '#c99a62').r(x + 1, y + 6, 12, 2, '#8a6a40').r(x + 6, y + 1, 2, 13, '#a5743f');
    kontejner(124, 112, '#8a5bb0', '#5f3d80');
  }
}

export function nacrtajMostic(p: Platno): void {
  for (let i = 0; i < 74; i++) p.r(i, 44 - Math.round(i * 0.5), 1, 8, O).r(i, 45 - Math.round(i * 0.5), 1, 5, i % 6 < 1 ? '#8a5a3f' : DRVO.svijetlo);
  for (let i = 0; i < 74; i += 12) p.r(i, 26 - Math.round(i * 0.5), 2, 20, O);
  for (let i = 0; i < 74; i++) p.r(i, 26 - Math.round(i * 0.5) + Math.round(Math.sin(((i % 12) / 12) * Math.PI) * 3), 1, 1, '#e3cfa0');
}

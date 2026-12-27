import { OSNOVNE } from './palete';
import type { Platno } from './platno';

const O = OSNOVNE.obrub;

export const DRVO = { osnovno: '#8a5a3f', svijetlo: '#b57f55', tamno: '#5f3d33', crveno: '#d8432f', crvenoTamno: '#a92c33', crvenoSvijetlo: '#f27a5a' };
export const CRIJEP = { osnovni: '#4a5878', svijetli: '#6f80a4', tamni: '#36415f' };
export const SNIJEG = { osnovni: '#f4f8fc', sjena: '#c9d9ec', tamni: '#a4bbd8' };

/** Krov s uzdignutim krajevima; (x, y) je vrh lijevo od donjeg ruba, a `snijeg` ostavi bijelu kapu. */
export function krov(p: Platno, x: number, y: number, w: number, h: number, boje = CRIJEP, snijeg = false): void {
  for (let i = 0; i < h; i++) {
    const t = i / Math.max(1, h - 1);
    const uvuci = Math.round((1 - t ** 0.7) * w * 0.2);
    p.r(x + uvuci - 1, y + i, w - uvuci * 2 + 2, 1, O);
    const bijelo = snijeg && i < h - 4;
    p.r(x + uvuci, y + i, w - uvuci * 2, 1, bijelo ? (i > h - 7 ? SNIJEG.sjena : SNIJEG.osnovni) : i < 2 ? boje.svijetli : boje.osnovni);
    if (!bijelo && i > 1) for (let k = x + uvuci + 3; k < x + w - uvuci - 1; k += 5) p.r(k, y + i, 1, 1, boje.tamni);
  }
  p.r(x + w * 0.2 - 2, y - 2, w * 0.6 + 4, 3, O).r(x + w * 0.2 - 1, y - 1, w * 0.6 + 2, 1, snijeg ? SNIJEG.osnovni : boje.svijetli);
  // Uzdignuti vrhovi strehe
  for (const [vrh, smjer] of [[x - 1, -1], [x + w, 1]] as const) p.r(vrh + (smjer < 0 ? -3 : 0), y + h - 4, 4, 3, O).r(vrh + (smjer < 0 ? -2 : 0), y + h - 3, 3, 1, snijeg ? SNIJEG.osnovni : boje.svijetli);
  p.r(x - 1, y + h - 1, w + 2, 2, O);
}

/** Crvena vrata: dva stupa, dvije grede, a gornja malo svinuta. */
export function vrata(p: Platno, x: number, y: number, w: number, h: number, boje: { osnovno: string; svijetlo: string; tamno: string } = { osnovno: DRVO.crveno, svijetlo: DRVO.crvenoSvijetlo, tamno: DRVO.crvenoTamno }): void {
  const s = Math.max(4, Math.round(w / 9));
  for (const sx of [x + s, x + w - s * 2]) {
    p.r(sx - 1, y + 5, s + 2, h - 5, O).r(sx, y + 5, s, h - 6, boje.osnovno).r(sx, y + 5, 1, h - 6, boje.svijetlo).r(sx + s - 1, y + 5, 1, h - 6, boje.tamno);
    p.r(sx - 2, y + h - 6, s + 4, 6, O).r(sx - 1, y + h - 5, s + 2, 4, '#4a4458');
  }
  const greda = Math.round(h * 0.24);
  p.r(x + 2, y + greda, w - 4, s + 1, O).r(x + 3, y + greda + 1, w - 6, s - 1, boje.osnovno).r(x + 3, y + greda + 1, w - 6, 1, boje.svijetlo);
  p.r(x + w / 2 - 3, y + 5, 6, greda - 4, O).r(x + w / 2 - 2, y + 5, 4, greda - 5, boje.tamno);
  for (let i = 0; i < w + 4; i++) {
    const luk = Math.round(((i - w / 2 - 2) / (w / 2)) ** 2 * 3);
    p.r(x - 2 + i, y + 3 - luk, 1, 7, O).r(x - 2 + i, y + 4 - luk, 1, 2, '#3a3448').r(x - 2 + i, y + 6 - luk, 1, 3, boje.osnovno);
  }
}

/** Kameni fenjer, 20x40. */
export function fenjer(p: Platno, x: number, y: number): void {
  p.r(x + 1, y + 34, 18, 6, O).r(x + 2, y + 35, 16, 4, '#8f95a4').r(x + 6, y + 20, 8, 15, O).r(x + 7, y + 20, 6, 14, '#a9afbd').r(x + 7, y + 20, 2, 14, '#c4c9d4');
  p.r(x + 2, y + 17, 16, 4, O).r(x + 3, y + 18, 14, 2, '#a9afbd').r(x + 4, y + 9, 12, 9, O).r(x + 5, y + 10, 10, 7, '#8f95a4').r(x + 7, y + 11, 6, 5, '#3a3448');
  p.trapez(x + 7, 6, x, 20, y + 3, 7, O).trapez(x + 8, 4, x + 2, 16, y + 4, 5, '#a9afbd').r(x + 8, y, 4, 4, O).r(x + 9, y + 1, 2, 3, '#c4c9d4').r(x + 3, y + 8, 5, 1, '#7fae5a');
}

/** Papirnata vrata od letvica, kroz koja se nazire svjetlo. */
export function papir(p: Platno, x: number, y: number, w: number, h: number, stupaca: number, redaka: number): void {
  p.r(x, y, w, h, O).r(x + 1, y + 1, w - 2, h - 2, '#fff4d8');
  for (let i = 1; i < stupaca; i++) p.r(x + (w * i) / stupaca, y + 1, 1, h - 2, DRVO.tamno);
  for (let i = 1; i < redaka; i++) p.r(x + 1, y + (h * i) / redaka, w - 2, 1, DRVO.tamno);
}

export function visiLampion(p: Platno, x: number, y: number, boja: string = DRVO.crveno, h = 14): void {
  p.r(x, y - 3, 1, 3, O).krug(x, y + h / 2, 6, O).r(x - 5, y + 3, 11, h - 6, O).krug(x, y + h / 2, 5, boja).r(x - 4, y + 4, 9, h - 8, boja).r(x - 2, y + 2, 2, h - 4, '#ffffff50').r(x - 3, y, 7, 2, O).r(x - 3, y + h - 1, 7, 2, O);
  for (let i = 4; i < h - 2; i += 3) p.r(x - 4, y + i, 9, 1, '#00000030');
}

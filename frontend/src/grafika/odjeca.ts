import likovi from '../podaci/likovi.json';
import type { Kroj } from './likovi';
import { nacrtajPortret, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import type { Platno } from './platno';

const O = OSNOVNE.obrub;
const PUTNA = { svijetla: '#ff9a6a', osnovna: '#e9683f', tamna: '#b8472f', rub: '#7a2b33', ovratnik: '#fff1d0' };
const JAKNA = { svijetla: '#ffcf6b', osnovna: '#f0a030', tamna: '#c06f25', rub: '#7d432f' };
const KIMONO = { osnovna: '#3f4f94', tamna: '#2c3870', ovratnik: '#1f274f', pojas: '#e8b43c', val: '#a9c4f0' };
const UTRKA = { osnovna: '#e0353c', tamna: '#a8242f', pruga: '#ffffff', pojas: '#2a2447' };
const VUNA = { osnovna: '#3f8a6a', tamna: '#2a6450', rukav: '#d8a03c', bijela: '#fff1d0', crvena: '#d8564a' };
const PANDA = { osnovna: '#7fc46a', tamna: '#589a4a', bijela: '#ffffff' };
const MORNAR = { osnovna: '#fffaf0', tamna: '#cdd2ea', pruga: '#27407a', zlatna: '#ffc247' };
const KUHAR = { kosulja: '#7fb0d8', kosuljaTamna: '#5a88b4', pregaca: '#ffffff', sjena: '#d4dae4', mrlja: '#c96a3c' };
const KOSULJA = { bijela: '#fffaf0', sjena: '#cdd2ea' };

interface Stil extends Kroj {
  portret?: Partial<Izgled>;
  naPortretu?: (p: Platno) => void;
  /** Kako odjeća visi na štriku, 22x26. */
  naStriku: (p: Platno) => void;
}

function majica(p: Platno, boja: string, sjena: string): void {
  p.r(4, 2, 14, 20, O).r(0, 3, 22, 8, O).r(1, 4, 4, 6, sjena).r(17, 4, 4, 6, sjena).r(5, 3, 12, 18, boja).r(14, 5, 3, 16, sjena);
  p.r(8, 2, 6, 3, O).r(9, 2, 4, 2, sjena);
}

/** Odjeća po imenu iz odjeca.json. */
export const STILOVI: Record<string, Stil> = {
  // Vjetrovka: krem ovratnik, zip do pola i džepovi na svemu.
  obicna: {
    boje: { w: PUTNA.osnovna, W: PUTNA.tamna, e: PUTNA.osnovna, E: PUTNA.tamna, 1: PUTNA.ovratnik, 2: PUTNA.rub, 3: PUTNA.svijetla, 4: KOSULJA.bijela },
    uzorak(x, y, znak) {
      if (y === 16 && 'jJ'.includes(znak)) return '2';
      if (!'wW'.includes(znak)) return znak;
      if (y === 11) return x >= 10 ? '4' : '1';
      if (x === 11) return y === 12 ? '4' : '2';
      if (y === 14 && x >= 8 && x <= 9) return '2';
      return y === 12 ? '3' : znak;
    },
    portret: { gore: PUTNA.osnovna },
    naPortretu(p) {
      p.trapez(12, 8, 14, 4, 27, 3, KOSULJA.bijela).linija(9, 26, 14, 30, PUTNA.ovratnik).linija(10, 26, 15, 30, PUTNA.ovratnik).linija(22, 26, 17, 30, PUTNA.ovratnik).linija(21, 26, 16, 30, PUTNA.ovratnik);
      p.r(15, 30, 2, 2, PUTNA.rub).r(6, 29, 5, 1, PUTNA.rub).r(21, 29, 5, 1, PUTNA.rub).r(5, 27, 3, 1, PUTNA.svijetla);
    },
    naStriku(p) {
      majica(p, PUTNA.osnovna, PUTNA.tamna);
      p.trapez(7, 8, 9, 4, 2, 4, PUTNA.ovratnik).r(10, 6, 2, 15, PUTNA.rub).r(5, 20, 12, 1, PUTNA.rub).r(6, 6, 3, 1, PUTNA.svijetla);
      for (const [x, y] of [[6, 9], [13, 9], [6, 15], [13, 15]] as const) p.r(x, y, 3, 4, PUTNA.tamna).r(x, y, 3, 1, PUTNA.rub);
    },
  },

  // Legenda: široki rukavi, tamni ovratnik koji se križa i val po rubu.
  kimono: {
    boje: { w: KIMONO.osnovna, W: KIMONO.tamna, e: KIMONO.osnovna, E: KIMONO.tamna, 1: KIMONO.ovratnik, 2: KIMONO.pojas, 3: KIMONO.val, 4: KOSULJA.bijela },
    uzorak(x, y, znak) {
      if (y === 16 && 'jJ'.includes(znak)) return x % 2 ? '3' : 'w';
      if (!'wW'.includes(znak)) return znak;
      if (y === 11 && x >= 10) return '4';
      if (x === y - 2 || x === 21 - y) return y < 14 ? '1' : znak;
      return y === 14 ? '2' : y === 15 && x % 3 === 0 ? '3' : znak;
    },
    // Rukav je dovoljno širok da u njega stane rezervni kulen.
    dodaci: (p, y) => p.r(6, 14 + y, 5, 3, O).r(7, 14 + y, 3, 2, KIMONO.osnovna).r(7, 15 + y, 3, 1, KIMONO.val),
    portret: { gore: KIMONO.osnovna, pozadina: '#f2c9d8' },
    naPortretu(p) {
      p.trapez(12, 8, 14, 4, 26, 4, KOSULJA.bijela);
      for (const d of [0, 1, 2]) p.linija(10 - d, 26, 17 - d, 32, KIMONO.ovratnik).linija(21 + d, 26, 15 + d, 32, KIMONO.ovratnik);
      p.r(4, 29, 5, 1, KIMONO.val).r(24, 29, 4, 1, KIMONO.val);
    },
    naStriku(p) {
      p.trapez(6, 10, 4, 14, 2, 23, O).r(0, 4, 22, 10, O).r(0, 14, 6, 3, O).r(16, 14, 6, 3, O);
      p.r(1, 5, 20, 8, KIMONO.osnovna).r(1, 13, 4, 3, KIMONO.osnovna).r(17, 13, 4, 3, KIMONO.osnovna).trapez(7, 8, 5, 12, 3, 21, KIMONO.osnovna).linija(8, 3, 13, 11, KIMONO.ovratnik).linija(14, 3, 9, 11, KIMONO.ovratnik).r(5, 13, 12, 3, KIMONO.pojas);
      for (let x = 5; x < 17; x += 3) p.r(x, 21, 2, 1, KIMONO.val).r(x + 1, 20, 1, 1, KIMONO.val);
      p.r(1, 14, 4, 1, KIMONO.val).r(17, 14, 4, 1, KIMONO.val);
    },
  },

  // Najbrži na Rivi: jednodijelan, s prugom od ramena do gležnja i brojem 1.
  kombinezon: {
    boje: { w: UTRKA.osnovna, W: UTRKA.tamna, e: UTRKA.osnovna, E: UTRKA.tamna, j: UTRKA.osnovna, J: UTRKA.tamna, 1: UTRKA.pruga, 2: UTRKA.pojas, 3: O },
    uzorak(x, y, znak) {
      if (y === 16 && 'jJ'.includes(znak)) return '2';
      if (y > 16) return znak === 'j' && x === 6 ? '1' : znak;
      if (!'wW'.includes(znak)) return znak;
      if (y === 11) return '1';
      if (y >= 13 && y <= 14 && x >= 10 && x <= 11) return x === 11 ? '3' : '1';
      return x === 7 ? '1' : znak;
    },
    portret: { gore: UTRKA.osnovna, pozadina: '#c9d3dc' },
    naPortretu(p) {
      p.r(11, 26, 10, 2, UTRKA.pruga).r(15, 28, 2, 4, UTRKA.tamna).linija(6, 27, 6, 32, UTRKA.pruga).linija(7, 27, 7, 32, UTRKA.pruga).linija(25, 27, 25, 32, UTRKA.pruga).linija(24, 27, 24, 32, UTRKA.pruga).krug(20, 30, 2, KOSULJA.bijela).r(20, 29, 1, 3, O);
    },
    naStriku(p) {
      p.r(5, 2, 12, 13, O).r(1, 4, 20, 5, O).r(1, 9, 3, 5, O).r(18, 9, 3, 5, O).r(5, 15, 5, 10, O).r(12, 15, 5, 10, O);
      p.r(6, 3, 10, 12, UTRKA.osnovna).r(2, 5, 18, 3, UTRKA.osnovna).r(2, 8, 1, 5, UTRKA.osnovna).r(19, 8, 1, 5, UTRKA.osnovna).r(6, 15, 3, 9, UTRKA.osnovna).r(13, 15, 3, 9, UTRKA.osnovna).r(6, 14, 10, 1, UTRKA.pojas).r(6, 3, 1, 21, UTRKA.pruga).r(15, 3, 1, 21, UTRKA.pruga).krug(11, 8, 3, KOSULJA.bijela).r(11, 6, 1, 5, O);
    },
  },

  // Dobar sin: vuna iz trinaest gradova, a rukavi nisu isti jer ni gradovi nisu.
  dzemper: {
    boje: { w: VUNA.osnovna, W: VUNA.tamna, e: VUNA.rukav, E: VUNA.tamna, 1: VUNA.bijela, 2: VUNA.crvena },
    uzorak(x, y, znak) {
      if (y === 16 && 'jJ'.includes(znak)) return 'W';
      if (!'wW'.includes(znak)) return znak;
      if (y === 11) return 'W';
      if (y === 13) return x % 2 ? '1' : '2';
      return y === 12 || y === 14 ? (x % 2 ? '2' : znak) : znak;
    },
    portret: { gore: VUNA.osnovna, pozadina: '#f3dfae' },
    naPortretu(p) {
      p.r(11, 25, 10, 3, VUNA.tamna).r(11, 26, 10, 1, VUNA.osnovna);
      for (let x = 5; x < 27; x += 3) p.r(x, 29, 1, 1, VUNA.bijela).r(x + 1, 30, 1, 1, VUNA.crvena).r(x + 2, 29, 1, 1, VUNA.bijela);
    },
    naStriku(p) {
      p.r(4, 2, 14, 20, O).r(0, 4, 22, 7, O).r(0, 11, 4, 8, O).r(18, 11, 4, 8, O).r(7, 0, 8, 3, O);
      p.r(5, 3, 12, 18, VUNA.osnovna).r(8, 1, 6, 2, VUNA.tamna).r(1, 5, 4, 13, VUNA.rukav).r(17, 5, 4, 13, VUNA.crvena).r(5, 19, 12, 2, VUNA.tamna).r(1, 16, 3, 2, VUNA.tamna).r(18, 16, 3, 2, VUNA.tamna);
      for (let x = 5; x < 17; x += 2) p.r(x, 9, 1, 1, VUNA.bijela).r(x + 1, 10, 1, 1, VUNA.crvena).r(x, 11, 1, 1, VUNA.bijela);
    },
  },

  // Dvije medalje, nula kulena: Knedla na prsima, zatvorenih očiju.
  panda: {
    boje: { w: PANDA.osnovna, W: PANDA.tamna, e: PANDA.osnovna, E: PANDA.tamna, 1: PANDA.bijela, 2: O },
    uzorak(x, y, znak) {
      if (!'wW'.includes(znak)) return znak;
      if (y === 12) return x === 9 || x === 12 ? '2' : znak;
      if (y === 13 || y === 14) return x >= 9 && x <= 12 ? (y === 13 && (x === 10 || x === 12) ? '2' : '1') : znak;
      return znak;
    },
    portret: { gore: PANDA.osnovna, pozadina: '#cfe8b8' },
    naPortretu: (p) => p.krug(16, 31, 4, PANDA.bijela).krug(12, 28, 1, O).krug(20, 28, 1, O).r(13, 30, 2, 1, O).r(18, 30, 2, 1, O),
    naStriku(p) {
      majica(p, PANDA.osnovna, PANDA.tamna);
      p.krug(8, 8, 2, O).krug(14, 8, 2, O).krug(11, 11, 4, PANDA.bijela).r(8, 11, 2, 2, O).r(12, 11, 2, 2, O).r(10, 13, 2, 1, O).r(16, 6, 1, 1, PANDA.bijela).r(15, 8, 1, 1, PANDA.bijela);
    },
  },

  // Večera na molu: Stipina rezervna kapa, za broj veća.
  kapetan: {
    boje: { w: MORNAR.osnovna, W: MORNAR.tamna, e: MORNAR.osnovna, E: MORNAR.tamna, 1: MORNAR.pruga, 2: MORNAR.zlatna },
    uzorak(x, y, znak) {
      if (!'wW'.includes(znak)) return znak;
      return y === 12 || y === 14 ? '1' : x === 11 && y === 13 ? '2' : znak;
    },
    dodaci: (p, y) => p.r(4, 1 + y, 10, 4, O).r(3, y, 11, 3, O).r(4, y, 9, 2, KOSULJA.bijela).r(5, 2 + y, 8, 1, MORNAR.pruga).r(9, 1 + y, 2, 2, MORNAR.zlatna).r(10, 4 + y, 5, 1, O),
    portret: { gore: MORNAR.osnovna, pozadina: '#8fc4dc' },
    naPortretu(p) {
      p.trapez(4, 24, 7, 18, 0, 6, O).trapez(5, 22, 8, 16, 0, 5, KOSULJA.bijela).r(6, 5, 20, 5, O).r(7, 6, 18, 3, MORNAR.pruga).krug(16, 6, 2, MORNAR.zlatna).r(7, 9, 19, 2, O).r(5, 28, 5, 1, MORNAR.pruga).r(22, 28, 5, 1, MORNAR.pruga).r(5, 30, 6, 1, MORNAR.pruga).r(21, 30, 6, 1, MORNAR.pruga);
    },
    naStriku(p) {
      p.trapez(1, 20, 4, 14, 3, 7, O).r(4, 10, 14, 4, O).r(2, 14, 18, 3, O);
      p.trapez(2, 18, 5, 12, 4, 6, KOSULJA.bijela).r(5, 10, 12, 3, MORNAR.pruga).krug(11, 9, 2, MORNAR.zlatna).r(3, 14, 16, 1, '#4a4660').r(4, 5, 5, 1, '#ffffff');
    },
  },

  // Kuhar na teretnom brodu: mrlje su kronološke.
  pregaca: {
    boje: { w: KUHAR.kosulja, W: KUHAR.kosuljaTamna, e: KUHAR.kosulja, E: KUHAR.kosuljaTamna, 1: KUHAR.pregaca, 2: KUHAR.mrlja, 3: KUHAR.sjena },
    uzorak(x, y, znak) {
      if (y === 12 && x === 10) return '1';
      if (y >= 13 && y <= 19 && x >= 8 && x <= 12 && !'.orh'.includes(znak)) return (x === 10 && y === 14) || (x === 9 && y === 17) || (x === 11 && y === 18) ? '2' : x === 12 ? '3' : '1';
      return znak;
    },
    portret: { gore: KUHAR.kosulja, pregaca: KUHAR.pregaca, pozadina: '#d8e4ea' },
    naPortretu: (p) => p.r(13, 30, 2, 1, KUHAR.mrlja).r(18, 31, 1, 1, KUHAR.mrlja),
    naStriku(p) {
      p.r(6, 1, 1, 6, O).r(15, 1, 1, 6, O).r(6, 6, 10, 8, O).trapez(3, 16, 1, 20, 13, 12, O);
      p.r(7, 7, 8, 7, KUHAR.pregaca).trapez(4, 14, 2, 18, 14, 10, KUHAR.pregaca).r(6, 17, 10, 5, KUHAR.sjena).r(7, 18, 8, 3, KUHAR.pregaca).r(9, 9, 2, 2, KUHAR.mrlja).r(13, 15, 2, 1, KUHAR.mrlja).r(5, 20, 1, 2, KUHAR.mrlja);
    },
  },

  // Iz prve igre: samo košulja i traperice, i sunce koje se podrazumijeva.
  ljetna: {
    portret: { gore: KOSULJA.bijela, pozadina: '#ffd98c' },
    naStriku(p) {
      majica(p, KOSULJA.bijela, KOSULJA.sjena);
      p.r(10, 4, 1, 17, KOSULJA.sjena);
      for (const y of [7, 11, 15, 19]) p.r(11, y, 1, 1, O);
      p.r(13, 8, 3, 3, KOSULJA.sjena);
    },
  },

  // Iz druge igre: otkopčana pri vratu, jer je Mati uvijek vruće.
  zimska: {
    boje: { w: JAKNA.osnovna, W: JAKNA.tamna, e: JAKNA.osnovna, E: JAKNA.tamna, 1: KOSULJA.bijela, 2: JAKNA.rub, 3: JAKNA.svijetla },
    uzorak(x, y, znak) {
      // Jakna seže do bokova i ispod pojasa ima tamniji rub.
      if (y === 16 && 'jJ'.includes(znak)) return '2';
      if (!'wW'.includes(znak)) return znak;
      // Otkopčana je pri vratu, pa se vidi košulja.
      if ((y === 11 && x >= 10) || (y === 12 && x >= 11)) return '1';
      if (x === 11) return '2';
      return y === 11 ? '3' : znak;
    },
    portret: { gore: JAKNA.osnovna },
    naPortretu(p) {
      p.trapez(11, 10, 14, 4, 27, 5, KOSULJA.bijela).linija(9, 26, 13, 31, JAKNA.rub).linija(22, 26, 18, 31, JAKNA.rub);
      p.r(5, 28, 4, 1, JAKNA.svijetla).r(23, 28, 3, 1, JAKNA.tamna).r(6, 30, 5, 1, JAKNA.tamna).r(21, 30, 5, 1, JAKNA.tamna);
    },
    naStriku(p) {
      majica(p, JAKNA.osnovna, JAKNA.tamna);
      p.trapez(8, 6, 10, 2, 3, 5, KOSULJA.bijela).r(10, 8, 2, 13, JAKNA.rub).r(5, 20, 12, 1, JAKNA.rub).r(6, 8, 3, 1, JAKNA.svijetla).r(6, 13, 3, 3, JAKNA.tamna).r(13, 13, 3, 3, JAKNA.rub);
    },
  },
};

export function nacrtajPortretMate(p: Platno, kadar: number, odjeca: string): void {
  const { portret, naPortretu } = STILOVI[odjeca]!;
  nacrtajPortret(p, { ...(likovi.mate.izgled as Izgled), ...portret }, kadar);
  naPortretu?.(p);
}

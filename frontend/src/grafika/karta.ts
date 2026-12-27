import karta from '../podaci/karta.json';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
/** Zadana točka na karti i koliko piksela ima jedan stupanj zemljopisne širine; dužina je na ovoj širini kraća. */
const KUT = { lon: 104.1, lat: 42, x: 170, y: 34 };
const MJERILO = 4.7;
const SUZENJE = 0.83;
const KOPNO = { osnovno: '#b7c47c', svijetlo: '#ccd796', tamno: '#9dae69' };

export function naKarti(lon: number, lat: number): { x: number; y: number } {
  return { x: Math.round(KUT.x + (lon - KUT.lon) * SUZENJE * MJERILO), y: Math.round(KUT.y + (KUT.lat - lat) * MJERILO) };
}

/** Istočna Azija: samo kopno, more i planine, bez granica. Crta rute dolazi preko toga. */
export function nacrtajKartu(p: Platno): void {
  const rnd = sijac(41);
  p.r(0, 0, 320, 180, '#3f7fc4');
  for (let i = 0; i < 110; i++) p.r(rnd() * 320, rnd() * 180, 3 + rnd() * 5, 1, rnd() < 0.5 ? '#5a98d8' : '#3570b0');
  const obale = [karta.kopno, ...karta.otoci].map((obala) => obala.map(([lon, lat]) => {
    const { x, y } = naKarti(lon!, lat!);
    return [x, y] as const;
  }));
  const rub = (obala: readonly (readonly [number, number])[], pomaci: readonly (readonly [number, number])[], boja: string) =>
    obala.forEach(([x, y], i) => {
      const [x2, y2] = obala[(i + 1) % obala.length]!;
      for (const [dx, dy] of pomaci) p.linija(x + dx, y + dy, x2 + dx, y2 + dy, boja);
    });
  for (const obala of obale) rub(obala, [[-2, 0], [2, 0], [0, -2], [0, 2]], '#6fb0e0');
  for (const obala of obale) {
    p.poligon(obala, () => (rnd() < 0.12 ? KOPNO.svijetlo : rnd() < 0.08 ? KOPNO.tamno : KOPNO.osnovno));
    rub(obala, [[0, 0]], O);
  }
  for (const [lon, lat] of karta.planine) {
    const { x, y } = naKarti(lon!, lat!);
    p.trapez(x, 1, x - 5, 11, y - 5, 6, '#8a8f6a').trapez(x, 1, x - 2, 5, y - 5, 3, '#fffaf0');
  }
}

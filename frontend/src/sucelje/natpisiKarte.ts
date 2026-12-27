import { SIRINA, VISINA } from '../sustavi/ekran';

export interface Okvir {
  x: number;
  y: number;
  sirina: number;
  visina: number;
}

export interface GradNaKarti {
  x: number;
  y: number;
  /** Širina imena u pikselima. */
  tekst: number;
  /** Strana na kojoj ime stoji ako ondje ima mjesta. */
  natpis: string;
  /** Kulen ovdje kreće ili staje, pa mu treba mjesta iznad točke. */
  kulen: boolean;
}

export const VISINA_NATPISA = 13;
const RUB = 2;
/** Traka sa stanjem na vrhu. */
const TRAKA = 14;

export const preklop = (a: Okvir, b: Okvir): number =>
  Math.max(0, Math.min(a.x + a.sirina, b.x + b.sirina) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.visina, b.y + b.visina) - Math.max(a.y, b.y));

/** Moguća mjesta pločice s imenom: sa sve četiri strane, a iznad i ispod i pomaknuto ulijevo ili udesno. */
function mjesta({ x, y, tekst, natpis }: GradNaKarti): { okvir: Okvir; kazna: number }[] {
  const sirina = tekst + 5;
  const [lijevo, sredina, desno] = [x + 8 - sirina, Math.round(x + 1 - sirina / 2), x - 6];
  const sva: [string, number, number, number][] = [
    ['gore', sredina, y - 24, 0], ['gore', lijevo, y - 24, 1], ['gore', desno, y - 24, 1],
    ['dolje', sredina, y + 6, 0], ['dolje', lijevo, y + 6, 1], ['dolje', desno, y + 6, 1],
    ['lijevo', x - sirina - 5, y - 5, 0], ['desno', x + 6, y - 5, 0],
  ];
  return sva.map(([strana, ox, oy, pomak]) => ({
    okvir: { x: Math.max(RUB, Math.min(SIRINA - RUB - sirina, ox)), y: oy, sirina, visina: VISINA_NATPISA },
    kazna: pomak + (strana === natpis ? 0 : 3),
  }));
}

/**
 * Raspored imena na karti: imena se ne preklapaju, ne ulaze pod ploču i ne prekrivaju imenovane gradove
 * ni kulen iznad njih. Tek onda se gleda koju stranu grad inače voli.
 * @param ploca Dio ekrana koji zauzima ploča s opisom.
 * @param ostali Točke gradova bez imena; bolje ih je ne prekriti.
 */
export function rasporediNatpise(gradovi: GradNaKarti[], ostali: { x: number; y: number }[], ploca?: Okvir): Okvir[] {
  const tocka = ({ x, y }: { x: number; y: number }): Okvir => ({ x: x - 1, y: y - 1, sirina: 4, visina: 4 });
  const kulen = ({ x, y }: { x: number; y: number }): Okvir => ({ x: x - 6, y: y - 8, sirina: 12, visina: 6 });
  const cijena = (o: Okvir): number =>
    (ploca ? preklop(o, ploca) * 100 : 0) +
    (o.y < TRAKA || o.y + o.visina > VISINA ? 10_000 : 0) +
    gradovi.reduce((zbroj, g) => zbroj + preklop(o, tocka(g)) * 50 + (g.kulen ? preklop(o, kulen(g)) * 8 : 0), 0) +
    ostali.reduce((zbroj, g) => zbroj + preklop(o, tocka(g)), 0);

  let najbolji: { okviri: Okvir[]; cijena: number } = { okviri: [], cijena: Infinity };
  const slozi = (i: number, okviri: Okvir[], dosad: number): void => {
    if (dosad >= najbolji.cijena) return;
    if (i === gradovi.length) {
      najbolji = { okviri, cijena: dosad };
      return;
    }
    for (const { okvir, kazna } of mjesta(gradovi[i]!)) {
      const sudar = okviri.reduce((zbroj, o) => zbroj + preklop(o, okvir) * 1000, 0);
      slozi(i + 1, [...okviri, okvir], dosad + kazna + cijena(okvir) + sudar);
    }
  };
  slozi(0, [], 0);
  return najbolji.okviri;
}

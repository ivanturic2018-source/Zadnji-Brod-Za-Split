import karta from '../podaci/karta.json';

/** Jen (¥) u Japanu, juan (元) u Kini, HK$ u Hong Kongu. Iznos ostaje isti: mijenja se po maminom tečaju. */
export function valutaU(mjesto: string): string {
  return karta.ruta.find((m) => m.mjesto === mjesto)?.valuta ?? karta.ruta.at(-1)!.valuta;
}

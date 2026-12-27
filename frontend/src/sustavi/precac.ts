import type Phaser from 'phaser';
import { MJESTA, type ImeMjesta } from './mjesta';
import { pohraniSamoUMemoriju } from './pohrana';
import type { Stanje } from './pravila';
import { igra } from './stanje';
import { oznaka, PECAT, RATNIK, type Oznaka } from './trag';
import { KONACNI_ROK, KRAJ_PUTA, PORUKA_O_ROKU } from './vrijeme';
import { dolazakU, imaVoznju, trajanjeVoznje } from './voznje';
import { zavrseci } from './zavrsetak';

const NAKLONI: Oznaka[] = ['naklon-1', 'naklon-2', 'naklon-3'];
const SLOZENO: Oznaka[] = [...NAKLONI, 'usao', 'car', 'mama', 'slozeno'];
/** "?tajna=...": scena i dokle je Mate dotad stigao na putu do dvora. */
const TAJNA: Record<string, { scena: [ime: string, ulaz: object]; oznake: Oznaka[] }> = {
  ratnik: { scena: ['Mjesto', { ime: RATNIK, x: 1090 }], oznake: [] },
  lampion: { scena: ['Lampion', { smjer: 'odlazak' }], oznake: NAKLONI },
  dvor: { scena: ['Dvor', { stize: true }], oznake: [...NAKLONI, 'usao'] },
  slaganje: { scena: ['mini-slaganje', { mjesto: RATNIK }], oznake: [...NAKLONI, 'usao', 'car', 'mama'] },
  cijel: { scena: ['Dvor', {}], oznake: [...SLOZENO, 'cijel'] },
  krivo: { scena: ['Dvor', {}], oznake: [...SLOZENO, 'krivo'] },
  povratak: { scena: ['Lampion', { smjer: 'povratak' }], oznake: [...SLOZENO, 'cijel', 'kulen', 'gotovo'] },
};

/** Koliko minuta otprilike prođe u jednom mjestu. */
const MINUTA_PO_MJESTU = 70;

/** Put kakav bi mogao dovesti do zadanog završetka. */
function stanjeZa(id: string | null, bioNaDvoru: boolean): Partial<Stanje> | undefined {
  const uvjet = zavrseci.find((z) => z.id === id)?.uvjet;
  if (!uvjet) return undefined;
  const ocjene = ['odlicno', 'prolaz', 'lose'] as const;
  const nacini = ['A', 'B', 'C'] as const;
  const poMjestima = <T>(sto: readonly T[]) => Object.fromEntries(MJESTA.map((m, i) => [m, sto[i % sto.length]!]));
  return {
    minute: KONACNI_ROK + (uvjet.naVrijeme ? -150 : 40),
    obavljeno: [PORUKA_O_ROKU.join('/'), ...(bioNaDvoru ? [...SLOZENO, 'cijel', 'kulen', 'gotovo'].map((o) => oznaka(o as Oznaka)) : [])],
    novac: 12,
    energija: 60,
    kulen: Math.min(100, uvjet.kulen + 9),
    odluke: poMjestima(nacini),
    miniIgre: poMjestima(ocjene),
    suveniri: MJESTA.slice(0, uvjet.suvenira ?? 5),
    mamaPozivi: MJESTA.slice(0, uvjet.mamaPoziva ?? 5),
  };
}

/** Od koje scene kreće "?zavrsetak=": bez "&od" od obrata. */
const OD: Record<string, [scena: string, ulaz: object]> = {
  trk: ['Trk', {}],
  zavrsetak: ['Zavrsetak', { bezObrata: true }],
  spica: ['Spica', {}],
  upis: ['Upis', {}],
  kraj: ['Kraj', {}],
};

/**
 * Samo u razvoju: "?mjesto=osaka" kreće od zadanog mjesta, uz "&kulen=30", "&novac=5", "&energija=20"
 * ili "&minute=600"; "&uvod" u Tokiju kreće od bijega kulena.
 * "?zavrsetak=legenda" kreće od obrata i zadanog završetka, a uz "&od=trk", "zavrsetak", "spica", "upis" ili "kraj" od te scene; "&kulen" i "&minute" i ondje vrijede.
 * "?tajna=ratnik", "lampion", "dvor", "slaganje", "cijel", "krivo" ili "povratak" kreće od tog dijela tajnog levela, a uz "?zavrsetak=" znači da je dvor već iza njega.
 * Prava spremljena igra i vitrina pritom ostaju netaknute.
 */
export function precac(scena: Phaser.Scene): boolean {
  const upit = new URLSearchParams(window.location.search);
  const broj = (ime: string, inace: number) => Number(upit.get(ime) ?? inace);
  const stanje = stanjeZa(upit.get('zavrsetak'), upit.has('tajna'));
  if (stanje) {
    pohraniSamoUMemoriju();
    igra.ucitaj({ ...stanje, minute: broj('minute', stanje.minute!), kulen: broj('kulen', stanje.kulen!) });
    igra.mjesto = KRAJ_PUTA;
    scena.scene.start(...(OD[upit.get('od') ?? ''] ?? ['Zavrsetak', {}]));
    return true;
  }
  const tajna = TAJNA[upit.get('tajna') ?? ''];
  if (tajna) {
    pohraniSamoUMemoriju();
    igra.ucitaj({ minute: broj('minute', 1500), kulen: broj('kulen', 78), energija: broj('energija', 50), novac: broj('novac', 20), suveniri: [PECAT], obavljeno: tajna.oznake.map(oznaka) });
    igra.mjesto = RATNIK;
    scena.scene.start(...tajna.scena);
    return true;
  }
  const mjesto: ImeMjesta | undefined = MJESTA.find((m) => m === upit.get('mjesto'));
  if (!mjesto) return false;
  const redni = MJESTA.indexOf(mjesto);
  pohraniSamoUMemoriju();
  igra.ucitaj({
    // Tko je prošao Guilin, zna da brod kasni.
    obavljeno: redni > MJESTA.indexOf(PORUKA_O_ROKU[0]) ? [PORUKA_O_ROKU.join('/')] : [],
    minute: broj('minute', MJESTA.slice(0, redni).reduce((zbroj, m) => zbroj + MINUTA_PO_MJESTU + (imaVoznju(m) ? trajanjeVoznje(m) : 0), 0)),
    novac: broj('novac', 20),
    kulen: broj('kulen', redni ? 78 : 100),
    energija: broj('energija', redni ? 80 : 100),
  });
  igra.mjesto = mjesto;
  scena.scene.start(...dolazakU(mjesto, { uvod: upit.has('uvod') }));
  return true;
}

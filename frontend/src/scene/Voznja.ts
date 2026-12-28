import Phaser from 'phaser';
import type { Zvuk } from '../sustavi/sinteza';
import { sviraj } from '../sustavi/zvuk';
import { napraviVozilo } from '../grafika/napraviVozilo';
import { SVJETLO } from '../grafika/palete';
import type { Vozilo, VrstaVozila } from '../grafika/Vozilo';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { ponudi } from '../sucelje/ponudi';
import { PRIKAZ_RAZLIKE, TrakaStanja } from '../sucelje/TrakaStanja';
import { Kisa } from '../sucelje/Kisa';
import { Snijeg } from '../sucelje/Snijeg';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { SIRINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import { DUBINA_DALJINE, Krajolik } from '../sustavi/krajolik';
import { ucinakVoznje } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import {
  dolazakU,
  iduceMjesto,
  trajanjeVoznje,
  voznjaIz,
  type DogadajVoznje,
  type Presjedanje,
  type PocetakVoznje,
  type Voznja as PodaciVoznje,
} from '../sustavi/voznje';

/** Tko pretječe: trajanje prolaska i dio puta nakon kojeg ga netko komentira. */
const PROLAZNICI: Record<
  DogadajVoznje,
  {
    trajanje: number;
    komentar: number;
    /** Kad se slika ne zove kao događaj. */
    slika?: string;
    animacija?: string;
    /** Visina, za one koji lete ili stoje u daljini. */
    y?: number;
    /** Ne pretječe, nego ostaje iza vozila. */
    ostaje?: boolean;
    /** Noću se preko slike pali "<slika>-svjetla". */
    svjetla?: boolean;
    /** U daljini, iza polja i kuća. */
    daleko?: boolean;
    /** Ostaje, ali bliže kameri nego vozilo. */
    ispred?: boolean;
  }
> = {
  // Natpis na postaji prolazi jednako brzo kao i zid tunela.
  'stanica-izlaz': { trajanje: 3600, komentar: 0.45, y: 81, ostaje: true },
  'planina-fuji': { trajanje: 15000, komentar: 0.4, y: 128, ostaje: true, daleko: true },
  lignjari: { trajanje: 15000, komentar: 0.36, y: 112, ostaje: true, daleko: true, svjetla: true },
  'sangaj-obris': { trajanje: 19000, komentar: 0.34, y: 111, ostaje: true, daleko: true, svjetla: true },
  vjetrenjace: { trajanje: 14000, komentar: 0.34, animacija: 'vjetrenjace-vrte', y: 124, ostaje: true, daleko: true },
  'baka-bicikl': { trajanje: 5200, komentar: 0.42, animacija: 'baka-vozi' },
  koze: { trajanje: 4600, komentar: 0.42, y: 156, ostaje: true },
  'mei-trci': { trajanje: 4600, komentar: 0.42, slika: 'lik-mei', animacija: 'mei-trci' },
  'selo-lampiona': { trajanje: 11000, komentar: 0.36, y: 88, ostaje: true, daleko: true, svjetla: true },
  'dnevna-soba': { trajanje: 9500, komentar: 0.36, y: 113, ostaje: true },
  // Odbojnik je bliže nego autobus, pa majmuni prođu ispred njega.
  majmuni: { trajanje: 6200, komentar: 0.45, animacija: 'majmuni-masu', ostaje: true, ispred: true },
};
/** Donji lijevi kut vozila, tako da svako stoji otprilike na sredini ekrana. */
const MJESTO_VOZILA: Record<VrstaVozila, { x: number; y: number }> = {
  metro: { x: 12, y: 174 },
  'brzi-vlak': { x: 6, y: 175 },
  zicara: { x: 0, y: 160 },
  bus: { x: 30, y: 172 },
  riksa: { x: 92, y: 172 },
  'lokalni-vlak': { x: 14, y: 175 },
  trajekt: { x: 4, y: 178 },
  'brzi-vlak-kina': { x: 6, y: 175 },
  'trokolica-vozi': { x: 92, y: 172 },
  sanjke: { x: 74, y: 158 },
  'spavaci-vlak': { x: -10, y: 180 },
  'bus-brda': { x: 26, y: 173 },
  'vlak-jug': { x: 10, y: 175 },
  'vlak-zgrada': { x: 14, y: 174 },
  'stakleno-dizalo': { x: 74, y: 172 },
  minibus: { x: 54, y: 173 },
  kabina: { x: -6, y: 184 },
};
/** Čime se krene; svako vozilo ima svoj znak da je vrijeme. */
const POLAZAK: Partial<Record<VrstaVozila, Zvuk>> = {
  metro: 'vlak',
  'brzi-vlak': 'vlak',
  zicara: 'skljoc',
  bus: 'truba',
  riksa: 'bicikl',
  'lokalni-vlak': 'vlak',
  trajekt: 'sirena',
  'brzi-vlak-kina': 'vlak',
  'trokolica-vozi': 'truba',
  sanjke: 'kotrljanje',
  'spavaci-vlak': 'vlak',
  'bus-brda': 'truba',
  'vlak-jug': 'vlak',
  'vlak-zgrada': 'vlak',
  'stakleno-dizalo': 'dizalo',
  minibus: 'truba',
};
/** Slojevi krajolika, od najudaljenijeg do onoga po kojem se ide. */
const SLOJEVI: Record<PodaciVoznje['krajolik'], [string, string, string]> = {
  tunel: ['tunel-daleko', 'tunel-sredina', 'tunel-tlo'],
  polja: ['polja-daleko', 'polja-sredina', 'polja-tlo'],
  snijeg: ['visina-daleko', 'visina-sredina', 'visina-tlo'],
  brda: ['polja-daleko', 'brda-sredina', 'cesta'],
  bambus: ['polja-daleko', 'bambus-sredina', 'bambus-tlo'],
  ravnica: ['polja-daleko', 'ravnica-sredina', 'polja-tlo'],
  'zid-brda': ['zid-brda-daleko', 'zid-brda-sredina', 'cesta'],
  padina: ['zid-brda-daleko', 'padina-sredina', 'padina-tlo'],
  terase: ['polja-daleko', 'terase-sredina', 'polja-tlo'],
  sume: ['sume-daleko', 'sume-sredina', 'cesta'],
  'grad-magla': ['magla-daleko', 'magla-sredina', 'magla-tlo'],
  stupovi: ['stupovi-daleko', 'stupovi-sredina', 'stupovi-tlo'],
  krs: ['krs-daleko', 'krs-sredina', 'polja-tlo'],
  more: ['pucina-daleko', 'pucina-sredina', 'pucina-tlo'],
  predgrade: ['polja-daleko', 'predgrade-sredina', 'polja-tlo'],
};
/** Pretječu bliže kameri, da ih vozilo ne sakrije. */
const TRAKA_ZA_PRETJECANJE = 178;

/** Vožnja između dva mjesta: krajolik prolazi, likovi razgovaraju i igrač bira odgovor. */
export class Voznja extends Phaser.Scene {
  private kontrole!: Kontrole;
  private krajolik!: Krajolik;
  private vozilo!: Vozilo;
  private razgovor!: OkvirRazgovora;
  private tama!: Zatamnjenje;
  private brzina = 0;
  private oborine?: Snijeg | Kisa;

  constructor() {
    super('Voznja');
  }

  create({ iz }: { iz: PocetakVoznje }): void {
    const voznja = voznjaIz(iz);
    igra.mjesto = iz;
    this.brzina = voznja.brzina;
    this.kontrole = new Kontrole(this);
    this.krajolik = this.slozi(voznja.krajolik, voznja.kisa);
    this.oborine = voznja.snijeg ? new Snijeg(this, 200, 180) : voznja.kisa ? new Kisa(this, 200) : undefined;
    this.vozilo = this.dovezi(voznja.vozilo);
    this.razgovor = new OkvirRazgovora(this, (tko) => this.vozilo.gdje(tko));
    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, true);
    void this.vozi(iz, voznja);
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    const dt = Math.min(delta, 50) / 1000;
    this.krajolik.pomakni(this.brzina * dt);
    this.vozilo.osvjezi(dt);
    this.oborine?.osvjezi(dt);
    this.razgovor.osvjezi(dt * 1000);
    if (this.kontrole.radnja()) this.razgovor.dalje();
  }

  private async vozi(iz: PocetakVoznje, voznja: PodaciVoznje): Promise<void> {
    this.najaviPolazak(voznja.vozilo);
    await cekaj(this, 900);
    for (const { dogadaj, presjedanje, redci } of voznja.dijelovi) {
      if (presjedanje) await this.presjedni(presjedanje);
      if (dogadaj) await this.pretekni(dogadaj);
      await this.razgovor.prikazi(redci);
    }

    const odabir = await ponudi(this, this.kontrole, {
      naslov: voznja.pitanje,
      mogucnosti: voznja.odgovori.map(({ natpis, ucinak }, i) => ({ id: String(i), natpis, ucinak })),
    });
    const odgovor = voznja.odgovori[Number(odabir)]!;
    igra.obavi(odgovor.ucinak);
    await cekaj(this, PRIKAZ_RAZLIKE);
    await this.razgovor.prikazi(odgovor.poslije);

    this.vozilo.uspavajMatu();
    await cekaj(this, 1200);
    await this.tama.zatamni(voznja.dolazak);
    const dosad = voznja.dijelovi.reduce((zbroj, { presjedanje }) => zbroj + (presjedanje?.minute ?? 0), 0);
    igra.obavi(ucinakVoznje(trajanjeVoznje(iz) - dosad));
    await cekaj(this, 3000);
    this.tama.opisi('');
    this.scene.start(...dolazakU(iduceMjesto(iz)));
  }

  private slozi(krajolik: PodaciVoznje['krajolik'], kisa = false): Krajolik {
    const [daleko, sredina, blizu] = SLOJEVI[krajolik];
    return new Krajolik(this, igra.sada.minute, [
      { slika: daleko, brzina: 0.15 },
      { slika: sredina, brzina: 0.45 },
      { slika: blizu, brzina: 1 },
    ], igra.mjesto, kisa);
  }

  private najaviPolazak(vozilo: VrstaVozila): void {
    const zvuk = POLAZAK[vozilo];
    if (zvuk) sviraj(zvuk);
  }

  private dovezi(vrsta: VrstaVozila): Vozilo {
    const { x, y } = MJESTO_VOZILA[vrsta];
    return napraviVozilo(this, vrsta, x, y, this.krajolik.svjetlo).setDepth(170);
  }

  /** U mraku se zamijene vozilo i krajolik; oborine ostaju u planini. */
  private async presjedni({ vozilo, krajolik, brzina, minute, opis }: Presjedanje): Promise<void> {
    await this.tama.zatamni(opis);
    igra.obavi({ minute });
    this.vozilo.destroy();
    this.krajolik.unisti();
    this.oborine?.unisti();
    this.oborine = undefined;
    this.krajolik = this.slozi(krajolik);
    this.vozilo = this.dovezi(vozilo);
    this.brzina = brzina;
    await cekaj(this, 1900);
    this.najaviPolazak(vozilo);
    await this.tama.razvedri();
    await cekaj(this, 700);
  }

  /** Netko pretekne vozilo ili nešto prođe uz cestu; razgovor se nastavlja kad je već dobro vidljiv. */
  private async pretekni(tko: DogadajVoznje): Promise<void> {
    const { trajanje, komentar, animacija, y = TRAKA_ZA_PRETJECANJE, ostaje, daleko, svjetla, ispred = !ostaje, slika: ime = tko } = PROLAZNICI[tko];
    const dodaj = (ime: string) =>
      this.add
        .sprite(0, y, ime)
        .setOrigin(0.5, 1)
        .setDepth(ispred ? TRAKA_ZA_PRETJECANJE : daleko ? DUBINA_DALJINE : 1);
    const slika = dodaj(ime).setTint(this.krajolik.svjetlo);
    const dijelovi = [slika, ...(svjetla && this.krajolik.svjetlo === SVJETLO.noc ? [dodaj(`${tko}-svjetla`)] : [])];
    if (animacija) slika.play(animacija);
    const izvan = slika.width / 2 + 6;
    const [od, doX] = ostaje ? [SIRINA + izvan, -izvan] : [-izvan, SIRINA + izvan];
    for (const dio of dijelovi) dio.x = od;
    this.tweens.add({ targets: dijelovi, x: doX, duration: trajanje, onComplete: () => dijelovi.forEach((dio) => dio.destroy()) });
    await cekaj(this, trajanje * komentar);
  }
}

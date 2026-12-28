import type Phaser from 'phaser';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import type { VrstaVozila } from '../grafika/Vozilo';
import mjestaJson from '../podaci/mjesta.json';
import { SIRINA, manjePokreta } from './ekran';
import { MJESTA, type ImeMjesta } from './mjesta';
import { dobaDana, sat, type DobaDana } from './vrijeme';

export { MJESTA, type ImeMjesta };

interface Polozaj {
  x: number;
  y: number;
}

export interface PodaciMjesta {
  naziv: string;
  sirina: number;
  /** Visina na kojoj Mate hoda. */
  tlo: number;
  pocetakX: number;
  miniigra: string;
  /** `svjetla`: navečer se preko sloja pali slika "<slika>-svjetla". */
  slojevi: { slika: string; brzina: number; svjetla?: boolean }[];
  oblaci: (Polozaj & { kadar: number; brzina: number })[];
  /**
   * `svjetla`: navečer se preko predmeta pali slika "<slika>-svjetla". `animacija`: npr. žaruljice koje trepere.
   * `svijetli`: cijeli je obasjan, pa ni noću ne potamni, npr. divovski natpis.
   */
  predmeti: (Polozaj & { slika: string; svjetla?: boolean; svijetli?: boolean; animacija?: string })[];
  /** Javni sat čije kazaljke prate vrijeme. */
  sat?: Polozaj;
  /** `doKoljena`: noge se ne vide, jer je lik na prozoru, u plićaku ili sjedi. */
  likovi: { lik: string; x: number; y?: number; doKoljena?: boolean; /** Uporno gleda na krivu stranu. */ okrenutOd?: boolean; /** Pojavi se tek kad je glavni problem riješen. */ tekKadRijeseno?: boolean }[];
  /** Prolaznici koje Mate sam zaustavi kad prvi put prođe točku `odX`. */
  susreti?: { lik: string; x: number; odX: number }[];
  /** `posaoSlika`: predmet koji se makne dok Mate radi; nema ga ako se posao radi na šalteru. */
  tocke: { hrana: number; posao: number; posaoSlika?: string; suvenir: number };
  /** Nema ga u Hong Kongu: ondje mama ne zove. */
  mamaZoveX?: number;
  /** Kad Mate prvi put prođe ovu točku, u daljini prođe mali čamac; isti ga prati na četiri mjesta. */
  camacX?: number;
  /** Dno čamca i sloj iza kojega prolazi, npr. tlo s ogradom; čamac je uvijek na vodi. */
  camac?: { y: number; iza: string };
  /** Kulena nema u ruksaku, npr. dok trči po gradu. */
  bezKulena?: boolean;
  jozo: Polozaj;
  /** Lik koji u uvodu govori, a zatim odjuri udesno i više ga nema. */
  odlazi?: { lik: string; x: number };
  /** U uvodu se kulen otkotrlja odavde, a Mate dotrči prekasno. */
  bijeg?: number;
  /** Stalno svjetlo koje ne ovisi o satu, npr. pod zemljom. */
  doba?: DobaDana;
  kisa?: boolean;
  snijeg?: boolean;
  /** Snijeg nosi jak vjetar, pa pada ukoso i brže. */
  vjetar?: boolean;
  /** Lokve na cesti, [lijevi rub, širina]; Mate se u njima zrcali. */
  lokve?: number[][];
  /** Predmeti kojih više nema kad je glavni problem riješen. */
  sakrijKadRijeseno?: string[];
  /** Vozilo kojim je Mate stigao i koje nakon uvoda odlazi; tko dođe pješice, nema ga. */
  dolazak?: Polozaj & { vozilo: VrstaVozila };
  /** Ispod upute ide tamna podloga, jer se na pijesku ili preko crta na cesti ne bi vidjela. */
  svijetloTlo?: boolean;
  /** Stoji dok igrač ne krene; na mobitelu, ako postoji, ona za gumbe na ekranu. */
  uputa: string;
  uputaDodir?: string;
}

type Obojivo = Phaser.GameObjects.Image | Phaser.GameObjects.Sprite;

const mjesta = mjestaJson as Partial<Record<ImeMjesta, PodaciMjesta>>;

export function podaciMjesta(ime: ImeMjesta): PodaciMjesta {
  const mjesto = mjesta[ime];
  if (!mjesto) throw new Error(`Mjesto "${ime}" još nije napravljeno.`);
  return mjesto;
}

/** Kazaljke javnog sata; (x, y) je sredina brojčanika. */
export function nacrtajKazaljke(
  crtez: Phaser.GameObjects.Graphics,
  { x, y }: Polozaj,
  { sati, minute }: { sati: number; minute: number },
): void {
  const kazaljka = (krug: number, duljina: number) => {
    const kut = krug * Math.PI * 2;
    for (let i = 0; i <= duljina; i++) {
      crtez.fillRect(x + Math.round(Math.sin(kut) * i), y - Math.round(Math.cos(kut) * i), 1, 1);
    }
  };
  crtez.clear().fillStyle(Number(OSNOVNE.obrub.replace('#', '0x')));
  kazaljka(((sati % 12) + minute / 60) / 12, 3);
  kazaljka(minute / 60, 4);
}

/**
 * Pozadina i predmeti jednog mjesta u zadanom trenutku. Izbornik i igra koriste isti
 * prizor pa je prijelaz između njih neprimjetan.
 */
export class Prizor {
  private readonly slike: Obojivo[] = [];
  private readonly slojevi = new Map<string, Phaser.GameObjects.Image>();
  /** Predmeti po imenu slike; kod ponovljenih (npr. bala) ostaje zadnji. */
  private readonly predmeti = new Map<string, Phaser.GameObjects.Sprite>();
  /** Svjetla se ne zatamnjuju s ostatkom prizora. */
  private readonly svjetla: Phaser.GameObjects.Image[] = [];
  /** Prvi predmet u nizu; ispred slojeva, a iza svega ostalog. */
  private prviPredmet?: Phaser.GameObjects.Sprite;
  private readonly kazaljke: Phaser.GameObjects.Graphics;
  private nebo: Phaser.GameObjects.Image;
  private doba: DobaDana;
  private readonly mjesto: PodaciMjesta;

  constructor(
    private readonly scena: Phaser.Scene,
    private readonly ime: ImeMjesta,
    minute: number,
  ) {
    const mjesto = podaciMjesta(ime);
    this.mjesto = mjesto;
    this.doba = mjesto.doba ?? dobaDana(minute, ime);
    this.nebo = this.dodajNebo();
    this.dodajOblake();
    for (const { slika, brzina, svjetla } of mjesto.slojevi) {
      const sloj = scena.add.image(0, 0, slika).setOrigin(0).setScrollFactor(brzina, 0);
      this.dodaj(sloj);
      this.slojevi.set(slika, sloj);
      if (svjetla) this.svjetla.push(scena.add.image(0, 0, `${slika}-svjetla`).setOrigin(0).setScrollFactor(brzina, 0));
    }
    for (const { slika, x, y, svjetla, svijetli, animacija } of mjesto.predmeti) {
      const predmet = scena.add.sprite(x, y, slika, animacija ? 0 : undefined).setOrigin(0, 1);
      if (!svijetli) this.dodaj(predmet);
      if (animacija && !manjePokreta()) predmet.play(animacija);
      this.predmeti.set(slika, predmet);
      this.prviPredmet ??= predmet;
      if (svjetla) this.svjetla.push(scena.add.image(x, y, `${slika}-svjetla`).setOrigin(0, 1));
    }
    this.upaliSvjetla();
    this.kazaljke = scena.add.graphics();
    this.postaviVrijeme(minute);
  }

  /** Predaje sliku prizoru, da dobije boju svjetla doba dana. */
  dodaj<T extends Obojivo>(slika: T): T {
    this.slike.push(slika);
    slika.setTint(SVJETLO[this.doba]);
    return slika;
  }

  /** Kao dodaj, ali slika prolazi iza zadanog sloja, npr. po rijeci iza ograde; bez sloja iza svih predmeta. */
  dodajIza(slika: Phaser.GameObjects.Sprite, sloj = ''): Phaser.GameObjects.Sprite {
    const ispred = this.slojevi.get(sloj) ?? this.prviPredmet;
    if (ispred) this.scena.children.moveBelow(slika as never, ispred as never);
    return this.dodaj(slika);
  }

  get svjetlo(): number {
    return SVJETLO[this.doba];
  }

  /** Miče predmet s mape, npr. kad ga Mate uzme ili kad vozilo krene. */
  sakrij(...slike: (string | undefined)[]): void {
    for (const slika of slike) this.predmeti.get(slika ?? '')?.setVisible(false);
  }

  /** Vraća sakriveni predmet, npr. kad Mate ipak odustane od posla. */
  pokazi(slika = ''): void {
    this.predmeti.get(slika)?.setVisible(true);
  }

  /** Predmet se nakloni i vrati, kao pravi ratnik onome tko mu je tri puta iskazao poštovanje. */
  nakloni(slika: string, smjer: number): void {
    const predmet = this.predmeti.get(slika);
    if (!predmet) return;
    predmet.setOrigin(0.5, 1).setX(predmet.x + predmet.width / 2);
    this.scena.tweens.add({ targets: predmet, angle: smjer * 16, duration: 700, hold: 900, yoyo: true, ease: 'Sine.easeInOut' });
  }

  /** Pomiče kazaljke na satu i po potrebi mijenja nebo i svjetlo. */
  postaviVrijeme(minute: number): void {
    if (this.mjesto.sat) nacrtajKazaljke(this.kazaljke, this.mjesto.sat, sat(minute, this.ime));
    const doba = this.mjesto.doba ?? dobaDana(minute, this.ime);
    if (doba === this.doba) return;

    this.doba = doba;
    for (const slika of this.slike) slika.setTint(SVJETLO[doba]);
    this.upaliSvjetla();
    const staro = this.nebo;
    this.nebo = this.dodajNebo().setAlpha(0);
    this.scena.tweens.add({
      targets: this.nebo,
      alpha: 1,
      duration: 1200,
      onComplete: () => staro.destroy(),
    });
  }

  private upaliSvjetla(): void {
    const vecer = this.doba === 'zalazak' || this.doba === 'noc';
    for (const svjetlo of this.svjetla) svjetlo.setVisible(vecer);
  }

  private dodajNebo(): Phaser.GameObjects.Image {
    return this.scena.add.image(0, 0, `nebo-${this.doba}`).setOrigin(0).setScrollFactor(0).setDepth(-10);
  }

  private dodajOblake(): void {
    const { scena } = this;
    const put = SIRINA + 48;
    const oblaci = this.mjesto.oblaci.map((oblak) => ({
      ...oblak,
      slika: this.dodaj(scena.add.image(0, oblak.y, 'oblak', oblak.kadar).setOrigin(0).setScrollFactor(0)),
    }));
    // Položaj ovisi o ukupnom vremenu, pa oblaci ne skoče kad se promijeni scena.
    const pomakni = () => {
      const sekunde = manjePokreta() ? 0 : scena.game.loop.time / 1000;
      for (const o of oblaci) o.slika.x = Math.round(((o.x + 48 + sekunde * o.brzina) % put) - 48);
    };
    pomakni();
    scena.events.on('update', pomakni);
    scena.events.once('shutdown', () => scena.events.off('update', pomakni));
  }
}

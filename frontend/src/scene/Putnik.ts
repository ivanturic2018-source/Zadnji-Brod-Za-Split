import Phaser from 'phaser';
import type { Dionica, RedakLjestvice } from '../api/ljestvica';
import { napisi, uFontu } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import karta from '../podaci/karta.json';
import tekstovi from '../podaci/ljestvica.json';
import pravila from '../podaci/pravila.json';
import { Popis } from '../sucelje/Popis';
import { pokaziGumbe } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';
import type { ImeMjesta } from '../sustavi/mjesto';
import type { Ocjena } from '../sustavi/pravila';
import { opisOdluke } from '../sustavi/razgovori';
import { popuni } from '../sustavi/tekst';
import { danISat, KRAJ_PUTA } from '../sustavi/vrijeme';
import { odaberiZavrsetak } from '../sustavi/zavrsetak';
import type { UlazLjestvice } from './Ljestvica';

const { putnik: t } = tekstovi;
const RUB = 8;
const DESNO = SIRINA - RUB;
/** Petnaest mjesta stane samo ovako zbijeno, od zaglavlja do gumba na dnu. */
const PRVI_REDAK = 27;
const ZAGLAVLJE = PRVI_REDAK - 13;
/** Ispod zadnjeg retka ostane mjesta za repiće slova. */
const GUMBI_Y = VISINA - 14;
const VISINA_RETKA = 9;
const VISINA_GUMBA = 13;
/** Širina polja za prethodnog i idućeg putnika. */
const SUSJED = 70;
/** Lijevi rubovi tekstova i sredine stupaca s oznakama. */
const X = { mjesto: 11, kako: 86, igra: 210, suvenir: 268, mama: 298 };
const BOJA_OCJENE: Record<Ocjena, string> = { odlicno: OSNOVNE.zlatna, prolaz: OSNOVNE.krema, lose: OSNOVNE.plocaTekst };

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Od "2026-12-25T18:00:00Z" ostaje "25. 12. 2026." */
const datum = (uneseno: string) => uneseno.slice(0, 10).split('-').reverse().map((d) => `${Number(d)}.`).join(' ');

/** Kako je jedan putnik s ljestvice prošao cijeli put, mjesto po mjesto. */
export class Putnik extends Phaser.Scene {
  constructor() {
    super('Putnik');
  }

  create({ natrag }: { natrag: UlazLjestvice & { popis: RedakLjestvice[]; odabran: number } }): void {
    pokaziGumbe([]);
    const { popis, odabran } = natrag;
    const putnik = popis[odabran]!;
    const { minute, kulen, bodovi, suveniri, mamaPozivi, uneseno, put } = putnik;
    this.add.rectangle(0, 0, SIRINA, VISINA, boja(OSNOVNE.plocaTamna)).setOrigin(0);
    this.add.image(0, 0, 'traka').setOrigin(0);
    const ime = napisi(this, RUB, 0, `${putnik.mjesto}. ${uFontu(putnik.nadimak)}`, OSNOVNE.zlatna);

    // U istom su retku i natpisi zadnjih triju stupaca.
    napisi(this, X.mjesto, ZAGLAVLJE, popuni(t.sazetak, { stigao: danISat(minute, KRAJ_PUTA), kulen, bodovi }), OSNOVNE.krema);
    // Za završetak je važno samo koliko ih je, a ne koji.
    const { naziv } = odaberiZavrsetak({
      minute,
      kulen,
      suveniri: Array<string>(suveniri).fill(''),
      mamaPozivi: Array<string>(mamaPozivi).fill(''),
    });
    const zavrsetak = napisi(this, 0, 0, naziv, OSNOVNE.krema);
    zavrsetak.x = DESNO - Math.ceil(zavrsetak.width);
    if (uneseno) {
      const kada = napisi(this, ime.x + ime.width + 8, 0, datum(uneseno), OSNOVNE.plocaTekst);
      // Uz najdulji nadimak i završetak za datum nema mjesta.
      kada.setVisible(kada.x + kada.width + 6 <= zavrsetak.x);
    }

    if (put) this.nacrtajPut(put);
    else napisi(this, SIRINA / 2, 88, t.bezPuta, OSNOVNE.krema).setOrigin(0.5, 0);

    const zatvori = () => this.scene.start('Ljestvica', natrag);
    new Popis(this, 85, GUMBI_Y, 150, [{ id: 'natrag', natpis: t.natrag }], zatvori);
    this.input.keyboard!.on('keydown-ESC', (dogadaj: KeyboardEvent) => {
      if (!dogadaj.repeat && preuzmi(dogadaj)) zatvori();
    });

    // Od igrača do igrača bez povratka na popis.
    const otvori = (i: number) => this.scene.restart({ natrag: { ...natrag, odabran: i } });
    if (odabran > 0) this.susjed(RUB, t.prethodni, ['LEFT', 'A'], () => otvori(odabran - 1));
    if (odabran < popis.length - 1) this.susjed(SIRINA - RUB - SUSJED, t.iduci, ['RIGHT', 'D'], () => otvori(odabran + 1));
  }

  /** Natpis sa strelicom na dnu, za dodir, miš i strelice na tipkovnici. */
  private susjed(x: number, natpis: string, tipke: string[], otvori: () => void): void {
    const y = GUMBI_Y;
    const ulijevo = x === RUB;
    this.add.rectangle(x, y, SUSJED, VISINA_GUMBA, boja(OSNOVNE.ploca)).setOrigin(0);
    this.sredina(x + SUSJED / 2 + (ulijevo ? 5 : -5), y - 1, natpis, OSNOVNE.krema);
    const strelica = this.add.graphics().fillStyle(boja(OSNOVNE.zlatna));
    for (let i = 0; i < 4; i++) strelica.fillRect(ulijevo ? x + 5 + i : x + SUSJED - 6 - i, y + 6 - i, 1, i * 2 + 1);
    this.add.zone(x, y - 4, SUSJED, VISINA_GUMBA + 6).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', otvori);
    for (const tipka of tipke) this.input.keyboard!.on(`keydown-${tipka}`, otvori);
  }

  private nacrtajPut(put: Record<string, Dionica>): void {
    // Prvo svi redovi, a tek onda slova, da idući redak ne odreže repić slovu g.
    karta.ruta.forEach((_, i) => this.add.rectangle(RUB, PRVI_REDAK + i * VISINA_RETKA, SIRINA - RUB * 2, VISINA_RETKA - 1, boja(OSNOVNE.ploca)).setOrigin(0));
    const { igra, suvenir, mama } = t.stupci;
    napisi(this, X.igra, ZAGLAVLJE, igra, OSNOVNE.plocaTekst);
    this.sredina(X.suvenir, ZAGLAVLJE, suvenir, OSNOVNE.plocaTekst);
    this.sredina(X.mama, ZAGLAVLJE, mama, OSNOVNE.plocaTekst);

    karta.ruta.forEach(({ mjesto: ime, naziv }, i) => {
      const y = PRVI_REDAK + i * VISINA_RETKA;
      // Kvačica velikog slova inače dotakne redak iznad, pa Osaka izgleda kao Qsaka.
      const sKvacicom = naziv[0] !== naziv.normalize('NFD')[0];
      napisi(this, X.mjesto, sKvacicom ? y : y - 1, naziv, OSNOVNE.zlatna);
      const dionica = put[ime];
      if (!dionica) return;
      const { nacin, ocjena } = dionica;
      if (nacin) napisi(this, X.kako, y - 1, opisOdluke(ime as ImeMjesta, nacin) ?? '', OSNOVNE.krema);
      if (ocjena) napisi(this, X.igra, y - 1, t.ocjene[ocjena], BOJA_OCJENE[ocjena]);
      this.oznaka(X.suvenir, y, dionica.suvenir);
      if (!pravila.bezMaminaPoziva.includes(ime)) this.oznaka(X.mama, y, dionica.mama);
    });
  }

  private oznaka(x: number, y: number, da: boolean): void {
    this.sredina(x, y - 1, da ? t.da : t.ne, da ? OSNOVNE.zlatna : OSNOVNE.plocaTekst);
  }

  private sredina(x: number, y: number, tekst: string, hex: string): void {
    const natpis = napisi(this, 0, y, tekst, hex);
    natpis.x = Math.round(x - natpis.width / 2);
  }
}

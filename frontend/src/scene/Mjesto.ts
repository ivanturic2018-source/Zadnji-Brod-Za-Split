import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { kljucMiniIgre, type ImeMiniIgre } from '../miniigre/MiniIgra';
import dvor from '../podaci/dvor.json';
import tekstoviPoslova from '../podaci/poslovi.json';
import pravila from '../podaci/pravila.json';
import type { ImePosla, Posao } from '../poslovi/Posao';
import { napraviPosao } from '../poslovi/poslovi';
import { DUBINA } from '../sucelje/dubine';
import { Kisa } from '../sucelje/Kisa';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { opisUcinka, ponudi } from '../sucelje/ponudi';
import { Snijeg } from '../sucelje/Snijeg';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { igraSeDodirom, pokaziGumbe, prikazaniGumbi } from '../sustavi/dodir';
import { manjePokreta, SIRINA, VISINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import { Prizor, podaciMjesta, type ImeMjesta, type PodaciMjesta } from '../sustavi/mjesto';
import { MJESTA } from '../sustavi/mjesta';
import { postavke } from '../sustavi/postavke';
import { nedostaje, ucinak, zbroji, type Nacin, type Ucinak } from '../sustavi/pravila';
import {
  opciTekstovi,
  razgovorS,
  tekstoviMjesta,
  type GlavniRazgovor,
  type ImeLika,
  type Redak,
  type SporedniRazgovor,
  type TekstoviMjesta,
} from '../sustavi/razgovori';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { ima, imaPecat, naklona, zapamti } from '../sustavi/tajna';
import { RATNIK, type Oznaka } from '../sustavi/trag';
import { PORUKA_O_ROKU, trajanje } from '../sustavi/vrijeme';
import { dodajUZbirku } from '../sustavi/zbirka';
import { dodajKorake, glazbaMjesta, sviraj } from '../sustavi/zvuk';

const BRZINA_HODA = pravila.hodanje.hod;
const BRZINA_TRKA = pravila.hodanje.trk;
/** Mate ostaje barem ovoliko udaljen od ruba mape. */
const RUB = 10;
/** Koliko blizu treba stati da bi se moglo nešto učiniti. */
const DOSEG = 22;
/** Sredina pravog ratnika u Xi'anu, na kraju grada. */
const PRAVI_X = 1153;
const RAZMAK_U_RAZGOVORU = 14;
/** Vozač stoji ovoliko iza Mate, prema rubu s kojeg su došli. */
const RAZMAK_VOZACA = 30;
/** Koliko snijeg ide ukoso ondje gdje puše, u pikselima u sekundi. */
const VJETAR_U_MJESTU = 46;
/** Uputa pri dnu ekrana; na mobitelu je pomaknuta, da je ne prekriju gumbi za hodanje. */
const UPUTA_X = { tipke: 10, dodir: 64 };

interface Ulaz {
  ime: ImeMjesta;
  /** Kulen se otkotrlja, a Mate trči za njim. */
  uvod?: boolean;
  /** Nastavak usred mjesta: Mate stoji ovdje, bez uvoda i dolaska. */
  x?: number;
}

interface Osoba {
  lik: ImeLika;
  slika: Phaser.GameObjects.Sprite;
  /** Gleda od Mate umjesto prema njemu. */
  okrenutOd: boolean;
}

/** Lik ili stvar uz koju Mate može nešto učiniti pritiskom na E. */
interface Meta {
  x: number;
  /** Visina na kojoj stoji oblačić. */
  vrh: number;
  uputa: string;
  cijena: string;
  radnja: () => Promise<void>;
}

/** Jedno mjesto: hodanje, razgovori, glavni problem i polazak. */
export class Mjesto extends Phaser.Scene {
  private ime!: ImeMjesta;
  private mjesto!: PodaciMjesta;
  private tekstovi!: TekstoviMjesta;
  private kontrole!: Kontrole;
  private prizor!: Prizor;
  private razgovor!: OkvirRazgovora;
  private tama!: Zatamnjenje;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private oborine?: Kisa | Snijeg;
  /** Matine noge naopako, vide se samo iznad lokve. */
  private odraz?: Phaser.GameObjects.Image;
  private sjaj?: Phaser.GameObjects.Sprite;
  private osobe: Osoba[] = [];
  private spavac!: Phaser.GameObjects.Sprite;
  private uputa!: Phaser.GameObjects.BitmapText;
  private podloga?: Phaser.GameObjects.Rectangle;
  private oblacic!: Phaser.GameObjects.Image;
  private uvod?: { kulen: Phaser.GameObjects.Sprite; brzina: number; stao: boolean };
  /** Mate odlazi u mini igru, pa mu se kontrola više ne vraća. */
  private odlazi = false;
  /** Tko je Matu dovezao, dok ne ode s ekrana. */
  private vozac?: { lik: ImeLika; slika: Phaser.GameObjects.Sprite };
  /** Lik iz uvoda koji zatim odjuri, dok ne ode s ekrana. */
  private bjegunac?: { lik: ImeLika; slika: Phaser.GameObjects.Sprite };
  /** Kratka igra dok Mate radi sitan posao. */
  private posao?: { igra: Posao; odX: number };
  /** Točan položaj; lik se crta na cijelim pikselima. */
  private x = 0;
  /** Traje razgovor ili neka radnja, pa Mate ne može hodati. */
  private zauzet = false;
  /** Koliko dugo je Mate već hodao, u sekundama; nakon toga početna uputa nestaje. */
  private hodao = 0;

  constructor() {
    super('Mjesto');
  }

  create({ ime, uvod, x: nastavak }: Ulaz): void {
    this.ime = ime;
    igra.mjesto = ime;
    this.mjesto = podaciMjesta(ime);
    this.tekstovi = tekstoviMjesta(ime)!;
    this.kontrole = new Kontrole(this, ['lijevo', 'desno', 'trk', 'radnja']);
    this.zauzet = false;
    this.hodao = 0;
    this.uvod = undefined;
    this.odlazi = false;
    this.vozac = undefined;
    this.bjegunac = undefined;
    this.posao = undefined;
    glazbaMjesta(ime);
    if (nastavak === undefined) spremiIgru({ mjesto: ime, gotovaMiniIgra: false, stanje: igra.sada });

    this.prizor = new Prizor(this, this.ime, igra.sada.minute);
    this.cameras.main.setBounds(0, 0, this.mjesto.sirina, VISINA);

    const { bijeg, tlo, pocetakX, susreti = [] } = this.mjesto;
    this.dodajJozu();
    this.osobe = [...this.mjesto.likovi, ...susreti.map(({ lik, x }) => ({ lik, x, y: undefined, doKoljena: false, okrenutOd: false }))].map(({ lik, x, y = tlo - 1, doKoljena, okrenutOd = false }) => {
      const slika = this.add.sprite(x, y, `lik-${lik}`).setOrigin(0.5, 1).setDepth(y);
      this.prizor.dodaj(slika).play(`${lik}-stoji`);
      if (doKoljena) slika.setCrop(0, 0, 16, 19);
      return { lik: lik as ImeLika, slika, okrenutOd };
    });
    this.dodajSpavaca();
    this.dodajSuvenir();
    if (igra.obavljeno(ime, 'posao')) this.prizor.sakrij(this.mjesto.tocke.posaoSlika);
    if (ime in igra.sada.odluke) {
      this.prizor.sakrij(...(this.mjesto.sakrijKadRijeseno ?? []));
      this.prizor.neka(this.mjesto.dobaKadRijeseno);
      this.prizor.postaviVrijeme(igra.sada.minute);
    }
    else this.skrivene(false);

    this.x = uvod ? -14 : Phaser.Math.Clamp(nastavak ?? pocetakX, RUB, this.mjesto.sirina - RUB);
    this.kulen = this.prizor.dodaj(this.add.image(0, 0, 'kulen-ruksak').setDepth(tlo));
    this.mate = this.prizor.dodaj(this.add.sprite(this.x, tlo, 'mate').setOrigin(0.5, 1).setDepth(tlo));
    dodajKorake(this.mate);

    const { kisa, snijeg, vjetar, lokve } = this.mjesto;
    this.oborine = kisa ? new Kisa(this, DUBINA.oznake - 10) : snijeg ? new Snijeg(this, DUBINA.oznake - 10, undefined, vjetar ? VJETAR_U_MJESTU : 0) : undefined;
    this.odraz = lokve
      ? this.add.image(0, tlo + 5, 'mate').setOrigin(0.5, 0).setFlipY(true).setAlpha(0.4).setTint(0x9fb6d0).setDepth(1)
      : undefined;
    if (nastavak === undefined) this.dodajVozaca();
    this.dodajSucelje(!uvod);

    if (uvod && bijeg !== undefined) {
      const kulen = this.prizor.dodaj(this.add.sprite(bijeg, tlo + 1, 'kulen-kotrlja').setOrigin(0.5, 1).setDepth(tlo + 1)).play('kulen-kotrlja');
      sviraj('kotrljanje');
      this.uvod = { kulen, brzina: 40, stao: false };
      this.mate.play('mate-trci');
    } else {
      this.mate.play('mate-stoji');
      if (nastavak === undefined) void this.zauzmi(() => this.stigni());
    }
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    // Nakon povratka iz druge kartice delta zna biti golema.
    const dt = Math.min(delta, 50) / 1000;

    if (this.uvod) this.odigrajUvod(dt);
    else if (this.posao) this.radi(dt);
    else if (this.zauzet) this.vodiRazgovor(dt);
    else this.hodaj(dt);

    this.oborine?.osvjezi(dt);
    this.postaviMatu();
    for (const { slika, okrenutOd } of this.osobe) slika.setFlipX(this.x < slika.x !== okrenutOd);
    this.jozo.setFlipX(this.x < this.jozo.x);
  }

  /* ---------- Postavljanje scene ---------- */

  private dodajJozu(): void {
    const { jozo } = this.mjesto;
    this.jozo = this.prizor.dodaj(this.add.sprite(jozo.x, jozo.y, 'jozo', 0).setOrigin(0.5, 1));
    this.time.addEvent({ delay: 2900, loop: true, callback: () => this.trepniJozo() });
  }

  /** Iza svih likova i iza Mate, da nikome ne smeta. */
  private dodajSpavaca(): void {
    const { spavac, tlo, spavacY = tlo - 2, spavacVozi } = this.mjesto;
    this.spavac = this.prizor.dodaj(this.add.sprite(spavac, spavacY, `spavac-${this.ime}`).setOrigin(0.5, 1).setDepth(tlo - 2));
    if (manjePokreta()) return;
    this.spavac.play(`spavac-${this.ime}-dise`);
    if (spavacVozi) this.tweens.add({ targets: this.spavac, x: { from: spavac - spavacVozi, to: spavac + spavacVozi }, duration: 9000, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });
  }

  /** Suvenir je skriven: vidi se samo povremeni odsjaj. */
  private dodajSuvenir(): void {
    this.sjaj = undefined;
    if (igra.sada.suveniri.includes(this.ime)) return;
    const { tocke, tlo } = this.mjesto;
    this.sjaj = this.add.sprite(tocke.suvenir, tlo - 8, 'sjaj').play('sjaj');
  }

  private dodajSucelje(izMraka: boolean): void {
    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, izMraka);
    this.razgovor = new OkvirRazgovora(this, (tko) => this.naEkranu(tko));
    const x = igraSeDodirom() ? UPUTA_X.dodir : UPUTA_X.tipke;
    this.podloga = this.mjesto.svijetloTlo
      ? this.add
          .rectangle(x - 4, 156, 10, 23, Phaser.Display.Color.HexStringToColor(OSNOVNE.plocaTamna).color)
          .setOrigin(0)
          .setScrollFactor(0)
          .setDepth(DUBINA.oznake)
          .setVisible(false)
      : undefined;
    this.uputa = napisi(this, x, 156, '', OSNOVNE.krema)
      .setLineSpacing(-1)
      .setScrollFactor(0)
      .setDepth(DUBINA.oznake);
    this.oblacic = this.add.image(0, 0, 'oblacic').setOrigin(0.5, 1).setDepth(DUBINA.oznake).setVisible(false);
  }

  /* ---------- Kretanje ---------- */

  private hodaj(dt: number): void {
    const { smjer, trci } = this.kontrole;
    const pomak = smjer * (trci ? BRZINA_TRKA : BRZINA_HODA) * dt;
    const novi = Phaser.Math.Clamp(this.x + pomak, RUB, this.mjesto.sirina - RUB);
    const krece = novi !== this.x;
    this.x = novi;
    if (krece) this.hodao += dt;

    if (smjer) this.mate.setFlipX(smjer < 0);
    this.mate.play(!krece ? 'mate-stoji' : trci ? 'mate-trci' : 'mate-hoda', true);

    if (this.x >= (this.mjesto.mamaZoveX ?? Infinity) && !igra.obavljeno(this.ime, 'mama')) {
      void this.zauzmi(() => this.mamaZove());
      return;
    }
    const susret = this.mjesto.susreti?.find(({ lik, x, odX }) => this.x >= odX && this.x <= x && !igra.obavljeno(this.ime, lik));
    if (susret) {
      void this.zauzmi(() => this.zaustavi(susret.lik as ImeLika));
      return;
    }
    const meta = this.najblizaMeta();
    this.pokaziUputu(meta);
    if (this.kontrole.radnja() && meta) void this.zauzmi(meta.radnja);
  }

  private postaviMatu(): void {
    this.mate.x = Math.round(this.x);
    this.cameras.main.scrollX = Phaser.Math.Clamp(this.mate.x - SIRINA / 2, 0, this.mjesto.sirina - SIRINA);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    if (!this.mate.visible || this.mjesto.bezKulena) this.kulen.setVisible(false);
    if (!this.odraz) return;
    const uLokvi = this.mjesto.lokve!.some(([x, sirina]) => this.x > x! + 6 && this.x < x! + sirina! - 6);
    this.odraz
      .setVisible(uLokvi)
      .setPosition(this.mate.x, this.mjesto.tlo + 5)
      .setFrame(this.mate.frame.name)
      .setFlipX(this.mate.flipX)
      // Lokva je plića od Mate, pa se vidi samo 14 redaka, od stopala naviše.
      .setCrop(0, 0, 16, 14);
  }

  /* ---------- Što se može učiniti ---------- */

  private najblizaMeta(): Meta | undefined {
    const udaljenost = (meta: Meta) => Math.abs(meta.x - this.x);
    return this.mete()
      .filter((meta) => udaljenost(meta) <= DOSEG)
      .sort((a, b) => udaljenost(a) - udaljenost(b))[0];
  }

  private mete(): Meta[] {
    const { tocke, tlo } = this.mjesto;
    const { hrana, posao, suvenir } = this.tekstovi.tocke;
    // S prolaznicima je razgovor već gotov, pa se do njih više ne prilazi.
    const sugovornici = this.osobe.filter(({ lik, slika }) => slika.visible && lik in this.tekstovi.likovi);
    const mete: Meta[] = sugovornici.map((osoba) => {
      const razgovor = razgovorS(this.ime, osoba.lik);
      const kosta = !('izbor' in razgovor) && !igra.obavljeno(this.ime, osoba.lik);
      return {
        x: osoba.slika.x,
        vrh: osoba.slika.y - osoba.slika.height - 1,
        uputa: razgovor.uputa,
        cijena: kosta ? opisUcinka(ucinak('razgovor')) : '',
        radnja: () => this.razgovaraj(osoba),
      };
    });
    if (!igra.obavljeno(this.ime, 'hrana')) {
      mete.push({
        x: tocke.hrana,
        vrh: tlo - 40,
        uputa: hrana.uputa,
        cijena: opisUcinka(ucinak('hrana')),
        radnja: () => this.pojedi(),
      });
    }
    if (!igra.obavljeno(this.ime, 'posao')) {
      mete.push({
        x: tocke.posao,
        vrh: tlo - 17,
        uputa: posao.uputa,
        cijena: opisUcinka(ucinak('posao')),
        radnja: () => this.zaradi(),
      });
    }
    if (this.sjaj) {
      mete.push({
        x: tocke.suvenir,
        vrh: tlo - 25,
        uputa: suvenir.uputa,
        cijena: '',
        radnja: () => this.uzmiSuvenir(),
      });
    }
    mete.push({ x: this.spavac.x, vrh: this.spavac.y - Math.max(44, this.spavac.height), uputa: this.imeSpavaca(), cijena: '', radnja: () => this.razgovor.prikazi(this.tekstovi.spavac) });
    if (this.ime === RATNIK) {
      mete.push({ x: PRAVI_X, vrh: tlo - 47, uputa: dvor.ratnik.uputa, cijena: '', radnja: () => this.nakloniSe() });
    }
    return mete;
  }

  /** Do Xi'ana samo hrče, a otad ima i jedno slovo. */
  private imeSpavaca(): string {
    const { uputa, poslije, od } = opciTekstovi.spavac;
    return MJESTA.indexOf(this.ime) > MJESTA.indexOf(od as ImeMjesta) ? poslije : uputa;
  }

  /** Uputa na cesti: što se može učiniti i koliko to košta. */
  private pokaziUputu(meta?: Meta): void {
    this.oblacic.setVisible(meta !== undefined);
    if (meta) {
      this.oblacic.setPosition(meta.x, meta.vrh);
      this.postaviUputu([meta.uputa, meta.cijena && `${meta.cijena}.`].filter(Boolean).join('\n'));
      return;
    }
    const { uputa, uputaDodir = uputa } = this.mjesto;
    if (this.ime in igra.sada.odluke) this.postaviUputu(this.obavijest());
    else this.postaviUputu(this.hodao > 1.2 ? '' : igraSeDodirom() ? uputaDodir : uputa);
  }

  private postaviUputu(tekst: string): void {
    if (this.uputa.text === tekst) return;
    this.uputa.setText(tekst);
    this.podloga?.setVisible(tekst !== '').setSize(this.uputa.width + 8, tekst.includes('\n') ? 23 : 13);
  }

  /** Što dalje kad je glavni problem riješen. */
  private obavijest(): string {
    const glavni = Object.values(this.tekstovi.likovi).find((razgovor): razgovor is GlavniRazgovor => 'izbor' in razgovor);
    return glavni?.obavijest ?? '';
  }

  /* ---------- Razgovori i radnje ---------- */

  private vodiRazgovor(dt: number): void {
    this.razgovor.osvjezi(dt * 1000);
    if (this.kontrole.radnja()) this.razgovor.dalje();
  }

  /** Dok radnja traje, Mate stoji i upute su skrivene. */
  private async zauzmi(radnja: () => Promise<void>): Promise<void> {
    this.zauzet = true;
    this.oblacic.setVisible(false);
    this.postaviUputu('');
    this.mate.play('mate-stoji', true);
    await radnja();
    if (this.odlazi) return;
    // Tek kad je radnja gotova, da se nikad ne spremi napola obavljena.
    spremiIgru({ mjesto: this.ime, gotovaMiniIgra: false, x: Math.round(this.x), stanje: igra.sada });
    this.kontrole.otpusti();
    this.zauzet = false;
  }

  private async razgovaraj({ lik, slika }: Osoba): Promise<void> {
    // Korak u stranu, da se dva lika ne crtaju jedan preko drugoga.
    const strana = this.x < slika.x ? -1 : 1;
    if (Math.abs(this.x - slika.x) < RAZMAK_U_RAZGOVORU) this.x = slika.x + strana * RAZMAK_U_RAZGOVORU;
    this.mate.setFlipX(strana > 0);

    const razgovor = razgovorS(this.ime, lik);
    if (!('izbor' in razgovor)) await this.popricaj(lik, razgovor);
    else if (this.ime in igra.sada.odluke) await this.krenimo(razgovor);
    else await this.rijesiProblem(lik, razgovor);
  }

  private async popricaj(lik: ImeLika, { prvi, poslije }: SporedniRazgovor): Promise<void> {
    if (igra.obavljeno(this.ime, lik)) {
      await this.razgovor.prikazi(poslije);
      return;
    }
    await this.razgovor.prikazi(prvi);
    igra.zabiljezi(this.ime, lik);
    await this.obavi(ucinak('razgovor'));
  }

  private async rijesiProblem(lik: ImeLika, { prvi, podsjetnik, izbor }: GlavniRazgovor): Promise<void> {
    await this.razgovor.prikazi(igra.obavljeno(this.ime, lik) ? podsjetnik : prvi);
    igra.zabiljezi(this.ime, lik);

    const nacini: Nacin[] = ['A', 'B', 'C'];
    const odabir = await ponudi<Nacin | 'odustani'>(this, this.kontrole, {
      naslov: izbor.zaglavlje.replace('{osnovno}', trajanje(ucinak('osnovno').minute ?? 0)),
      mogucnosti: [
        ...nacini.map((id) => ({ id, natpis: izbor[id].natpis, ucinak: ucinak(id) })),
        { id: 'odustani', natpis: izbor.odustani.natpis },
      ],
    });
    if (odabir === 'odustani') {
      await this.razgovor.prikazi(izbor.odustani.poslije);
      return;
    }
    igra.odluci(this.ime, odabir);
    await this.obavi(zbroji(ucinak('osnovno'), ucinak(odabir)), izbor[odabir].prizor, this.mjesto.sakrijKadRijeseno, () => {
      this.skrivene(true);
      this.prizor.neka(this.mjesto.dobaKadRijeseno);
    });
    await this.razgovor.prikazi(izbor[odabir].poslije);
  }

  /** Nešto za pojesti, jednom po mjestu. */
  private async pojedi(): Promise<void> {
    const manjak = nedostaje(igra.sada, ucinak('hrana'));
    if (manjak) {
      await this.razgovor.prikazi([{ tko: null, tekst: opciTekstovi.nedostaje[manjak] }]);
      return;
    }
    const { prizor, poslije } = this.tekstovi.tocke.hrana;
    igra.zabiljezi(this.ime, 'hrana');
    await this.obavi(ucinak('hrana'), prizor);
    if (poslije.length) await this.razgovor.prikazi(poslije);
  }

  /** Sitan posao je kratka igra; tko ne uspije, dobije pola plaće. */
  private async zaradi(): Promise<void> {
    const uspjeh = await this.igrajPosao();
    if (uspjeh === undefined) return;
    const { prizor, poslije } = uspjeh ? this.tekstovi.tocke.posao : (tekstoviPoslova[this.ime as ImePosla].neuspjeh as { prizor: string; poslije: Redak[] });
    igra.zabiljezi(this.ime, 'posao');
    // Ostaje mrak iz igre, pa se samo ispiše kako je prošlo.
    await this.obavi(ucinak(uspjeh ? 'posao' : 'posaoLose'), prizor);
    await this.razgovor.prikazi(poslije);
  }

  /** Vraća je li uspio, ili ništa ako je igrač odustao prije početka. */
  private async igrajPosao(): Promise<boolean | undefined> {
    const { kreni, kasnije } = tekstoviPoslova.zajednicko;
    await this.tama.zatamni();
    this.mate.setVisible(false);
    const posao = napraviPosao(this.ime, {
      scena: this,
      kontrole: this.kontrole,
      lakse: postavke().lakseMiniIgre,
      svjetlo: this.prizor.svjetlo,
    });
    const { posaoSlika } = this.mjesto.tocke;
    const glumac = this.osobe.find(({ lik }) => lik === posao.glumi)?.slika.setVisible(false);
    this.prizor.sakrij(posaoSlika);
    const odX = this.x;
    const gumbi = prikazaniGumbi();
    pokaziGumbe(posao.gumbi);
    this.posao = { igra: posao, odX };
    await this.tama.razvedri();

    const odabir = await ponudi(this, this.kontrole, {
      naslov: this.tekstovi.tocke.posao.uputa,
      tekst: posao.upute,
      mogucnosti: [
        { id: 'kreni', natpis: kreni },
        { id: 'kasnije', natpis: kasnije },
      ],
    });
    this.kontrole.otpusti();
    let uspjeh: boolean | undefined;
    if (odabir === 'kreni') {
      uspjeh = await posao.igraj();
      await cekaj(this, 1000);
    }
    await this.tama.zatamni();
    posao.unisti();
    this.posao = undefined;
    this.x = odX;
    this.mate.setVisible(true);
    glumac?.setVisible(true);
    pokaziGumbe(gumbi);
    if (uspjeh === undefined) {
      this.prizor.pokazi(posaoSlika);
      await this.tama.razvedri();
    }
    return uspjeh;
  }

  private radi(dt: number): void {
    const { igra: posao, odX } = this.posao!;
    posao.osvjezi(dt);
    this.x = Phaser.Math.Clamp(odX + posao.pomak, RUB, this.mjesto.sirina - RUB);
  }

  private async uzmiSuvenir(): Promise<void> {
    this.sjaj?.destroy();
    this.sjaj = undefined;
    igra.nasaoSuvenir(this.ime);
    dodajUZbirku('suveniri', this.ime);
    sviraj('uspjeh');
    await this.razgovor.prikazi(this.tekstovi.tocke.suvenir.poslije);
  }

  /** Tri naklona pravom ratniku otvaraju put do dvora, ali samo onome tko nosi pečat s Fujija. */
  private async nakloniSe(): Promise<void> {
    const strana = this.x < PRAVI_X ? 1 : -1;
    this.x = PRAVI_X - strana * 20;
    this.mate.setFlipX(strana < 0);
    await new Promise<void>((gotovo) => this.tweens.add({ targets: this.mate, angle: strana * 38, duration: 380, hold: 420, yoyo: true, ease: 'Sine.easeInOut', onComplete: () => gotovo() }));
    const { bezPecata, nakloni, poslije } = dvor.ratnik;
    if (!imaPecat()) {
      await this.razgovor.prikazi(bezPecata as Redak[]);
      return;
    }
    if (ima('naklon-3')) {
      await this.razgovor.prikazi(poslije as Redak[]);
      return;
    }
    const redni = naklona();
    zapamti(`naklon-${redni + 1}` as Oznaka);
    if (redni === 2) this.prizor.nakloni('pravi-ratnik', -strana);
    await this.razgovor.prikazi(nakloni[redni] as Redak[]);
  }

  /** Mama zove jednom u svakom mjestu i uvijek pita isto. */
  private async mamaZove(): Promise<void> {
    igra.zabiljezi(this.ime, 'mama');
    sviraj('mobitel');
    const { zaglavlje, javiSe, neJaviSe, pitanje, propusteno } = opciTekstovi.mama;
    const odabir = await ponudi(this, this.kontrole, {
      naslov: zaglavlje,
      mogucnosti: [
        { id: 'javiSe', natpis: javiSe, ucinak: ucinak('mama') },
        { id: 'neJaviSe', natpis: neJaviSe },
      ],
    });
    if (odabir === 'neJaviSe') {
      await this.razgovor.prikazi(propusteno);
      return;
    }
    igra.javioSeMami(this.ime);
    const mama = this.tekstovi.mama!;
    const odgovor = mama[igra.sada.kulen === 100 ? 'citav' : 'nacet'];
    await this.razgovor.prikazi([mama.pitanje ?? pitanje, ...odgovor]);
    await this.obavi(ucinak('mama'));
  }

  /**
   * Provodi radnju; dulje radnje prođu u mraku, uz opis i sat koji juri.
   * @param nestaje Predmeti kojih nakon radnje više nema na mapi.
   * @param uMraku Što se još promijeni dok se ništa ne vidi.
   */
  private async obavi(promjena: Ucinak, opis?: string, nestaje: string[] = [], uMraku?: () => void): Promise<void> {
    if (opis) await this.tama.zatamni(opis);
    this.prizor.sakrij(...nestaje);
    uMraku?.();
    const zaspao = igra.obavi(promjena);
    this.prizor.postaviVrijeme(igra.sada.minute);
    if (opis) {
      await cekaj(this, 2400);
      await this.tama.razvedri();
    }
    if (zaspao) await this.zaspi();
  }

  private async zaspi(): Promise<void> {
    this.mate.play('mate-spava');
    await cekaj(this, 900);
    if (igra.zaspi()) {
      this.jozo.setFrame(2);
      this.mate.play('mate-stoji');
      await this.razgovor.prikazi(opciTekstovi.san.jozo);
      return;
    }
    await this.tama.zatamni();
    this.prizor.postaviVrijeme(igra.sada.minute);
    await cekaj(this, 1400);
    await this.tama.razvedri();
    this.mate.play('mate-stoji');
    await this.razgovor.prikazi(opciTekstovi.san.prespavao);
  }

  /** Vodoravni položaj lika na ekranu, ako je u ovom mjestu. */
  private naEkranu(tko: ImeLika): number | undefined {
    const prolazni = [this.vozac, this.bjegunac].find((o) => o?.lik === tko);
    const x = tko === 'mate' ? this.mate.x : prolazni ? prolazni.slika.x : this.osobe.find((o) => o.lik === tko && o.slika.visible)?.slika.x;
    return x === undefined ? undefined : x - this.cameras.main.scrollX;
  }

  /* ---------- Dolazak i polazak ---------- */

  /** Dolazak: govori samo onaj tko je Matu dovezao; svi ostali čekaju da im Mate priđe. */
  private async stigni(): Promise<void> {
    const { odlazi } = this.mjesto;
    if (odlazi) {
      const { tlo } = this.mjesto;
      const slika = this.prizor.dodaj(this.add.sprite(odlazi.x, tlo - 1, `lik-${odlazi.lik}`).setOrigin(0.5, 1).setDepth(tlo - 1).setFlipX(true)).play(`${odlazi.lik}-stoji`);
      this.bjegunac = { lik: odlazi.lik as ImeLika, slika };
    }
    await cekaj(this, 700);
    await this.pricajSVozacem();
    if (this.ime === PORUKA_O_ROKU[0]) igra.zabiljezi(...PORUKA_O_ROKU);
    this.otrci();
  }

  private dodajVozaca(): void {
    const { vozac: lik, pocetakX, tlo } = this.mjesto;
    const slika = this.prizor.dodaj(this.add.sprite(pocetakX - RAZMAK_VOZACA, tlo - 1, `lik-${lik}`).setOrigin(0.5, 1).setDepth(tlo - 1)).play(`${lik}-stoji`);
    this.vozac = { lik: lik as ImeLika, slika };
  }

  /** Vozač kaže koga tražiti i gdje, pa ode odakle je došao. */
  private async pricajSVozacem(): Promise<void> {
    this.mate.setFlipX(true);
    await this.razgovor.prikazi(this.tekstovi.uvod);
    this.mate.setFlipX(false);
    if (!this.vozac) return;
    const { lik, slika } = this.vozac;
    slika.setFlipX(true).play({ key: `${lik}-trci`, frameRate: 6 });
    this.tweens.add({
      targets: slika,
      x: -14,
      duration: 1700,
      onComplete: () => {
        this.vozac = undefined;
        slika.setVisible(false);
      },
    });
  }

  private otrci(): void {
    if (!this.bjegunac) return;
    const { lik, slika } = this.bjegunac;
    sviraj('kotrljanje');
    slika.setFlipX(false).play(`${lik}-trci`);
    this.tweens.add({
      targets: slika,
      x: slika.x + SIRINA * 1.3,
      duration: 2600,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.bjegunac = undefined;
        slika.setVisible(false);
      },
    });
  }

  /** Likovi koji se pojave tek kad je glavni problem riješen. */
  private skrivene(vidljive: boolean): void {
    this.osobe.forEach(({ slika }, i) => {
      if (this.mjesto.likovi[i]?.tekKadRijeseno) slika.setVisible(vidljive);
    });
  }

  /** Prolaznik kojeg Mate sam zaustavi. */
  private async zaustavi(lik: ImeLika): Promise<void> {
    igra.zabiljezi(this.ime, lik);
    this.mate.setFlipX(false);
    await this.razgovor.prikazi(this.tekstovi.susreti?.[lik] ?? []);
  }

  private async krenimo({ rijeseno }: GlavniRazgovor): Promise<void> {
    await this.razgovor.prikazi(rijeseno);
    const { zaglavlje, kreni, scena } = this.tekstovi.polazak;
    const odabir = await ponudi(this, this.kontrole, {
      naslov: zaglavlje,
      mogucnosti: [
        { id: 'kreni', natpis: kreni },
        { id: 'ostani', natpis: opciTekstovi.polazak.ostani },
      ],
    });
    if (odabir === 'ostani') return;

    this.odlazi = true;
    await this.razgovor.prikazi(scena);
    await this.tama.zatamni();
    this.scene.start(kljucMiniIgre(this.mjesto.miniigra as ImeMiniIgre), { mjesto: this.ime });
  }

  /* ---------- Uvod i Jozo ---------- */

  private odigrajUvod(dt: number): void {
    const uvod = this.uvod!;
    const cilj = this.mjesto.pocetakX;

    uvod.brzina = Math.min(uvod.brzina + 70 * dt, 190);
    uvod.kulen.x += uvod.brzina * dt;

    if (!uvod.stao) {
      this.x = Math.min(this.x + BRZINA_TRKA * dt, cilj);
      if (this.x === cilj) {
        uvod.stao = true;
        this.mate.play('mate-stoji');
      }
    }

    const otisao = uvod.kulen.x > SIRINA + 14;
    if (this.kontrole.radnja() || (uvod.stao && otisao)) {
      uvod.kulen.setVisible(false);
      this.x = cilj;
      this.uvod = undefined;
      this.kontrole.otpusti();
      void this.zauzmi(() => this.pricajSVozacem());
    }
  }

  /** Jozo većinom gleda, a kad mu Mate priđe, polako ga procijeni. */
  private trepniJozo(): void {
    const blizu = Math.abs(this.x - this.jozo.x) < 45;
    this.jozo.setFrame(blizu ? 2 : 1);
    this.time.delayedCall(blizu ? 900 : 130, () => this.jozo.setFrame(0));
  }
}

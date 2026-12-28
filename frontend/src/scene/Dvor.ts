import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { kljucMiniIgre } from '../miniigre/MiniIgra';
import tekstovi from '../podaci/dvor.json';
import pravila from '../podaci/pravila.json';
import opcenito from '../podaci/razgovori/opcenito.json';
import { DUBINA } from '../sucelje/dubine';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { ponudi } from '../sucelje/ponudi';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { igraSeDodirom } from '../sustavi/dodir';
import { manjePokreta, SIRINA, VISINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import type { ImeLika, Redak } from '../sustavi/razgovori';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { ima, zapamti } from '../sustavi/tajna';
import { DVOR, RATNIK } from '../sustavi/trag';
import { dodajUZbirku } from '../sustavi/zbirka';
import { dodajKorake, glazba, sviraj } from '../sustavi/zvuk';

const SIRINA_DVORA = 1160;
const TLO = 158;
/** Predmeti stoje na rubu ploča, iza crvenog saga. */
const RUB_TLA = 148;
const RUB = 18;
const DOSEG = 24;
const VRATA_X = 71;
const HUA_X = 292;
/** Kad se četa slaže i nakon toga, Hua stoji uz stube, da car ne mora vikati. */
const HUA_KOD_CARA = 950;
const MAMA_X = 420;
const JOZO = { x: 640, y: 119 };
const WEN_X = 834;
const PRIJESTOLJE_X = 908;
/** Car sjedi na vrhu stuba, a Mate mu se obraća odozdo. */
const CAR = { x: PRIJESTOLJE_X + 115, y: 113 };
const PEC = { x: 186 + 143, y: 72 };

interface Meta {
  x: number;
  vrh: number;
  uputa: string;
  radnja: () => Promise<void>;
}

const kao = (redci: unknown) => redci as Redak[];

/** Tajni level: dvor cara, 210. prije Krista. Vrijeme stoji, vojska također, a peć radi. */
export class Dvor extends Phaser.Scene {
  private kontrole!: Kontrole;
  private razgovor!: OkvirRazgovora;
  private tama!: Zatamnjenje;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private osobe = new Map<ImeLika, Phaser.GameObjects.Sprite>();
  private uputa!: Phaser.GameObjects.BitmapText;
  private podloga!: Phaser.GameObjects.Rectangle;
  private oblacic!: Phaser.GameObjects.Image;
  private x = 0;
  private zauzet = false;
  private hodao = 0;

  constructor() {
    super('Dvor');
  }

  /** @param ulaz `stize`: Mate je upravo prošao kroz vrata. */
  create({ stize = false }: { stize?: boolean }): void {
    igra.mjesto = RATNIK;
    this.kontrole = new Kontrole(this, ['lijevo', 'desno', 'trk', 'radnja']);
    this.zauzet = false;
    this.hodao = 0;
    glazba('dvor');
    this.cameras.main.setBounds(0, 0, SIRINA_DVORA, VISINA);

    this.add.image(0, 0, 'nebo-zalazak').setOrigin(0).setScrollFactor(0);
    this.add.image(0, 0, 'dvor-daleko').setOrigin(0).setScrollFactor(0.2, 0);
    this.add.image(0, 0, 'dvor-sredina').setOrigin(0).setScrollFactor(0.5, 0);
    this.add.image(0, 0, 'dvor-tlo').setOrigin(0);
    this.dodajPredmete();
    this.dodajLjude();

    this.x = ima('slozeno') || ima('car') ? CAR.x - 40 : VRATA_X + 20;
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setDepth(TLO);
    this.mate = this.add.sprite(this.x, TLO, 'mate').setOrigin(0.5, 1).setDepth(TLO).play('mate-stoji');
    dodajKorake(this.mate);
    this.dodajSucelje();
    if (ima('slozeno') && !ima('kulen')) void this.zauzmi(() => this.nakonSlaganja());
    else if (stize) void this.zauzmi(() => this.pozdravi());
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    const dt = Math.min(delta, 50) / 1000;
    if (this.zauzet) {
      this.razgovor.osvjezi(dt * 1000);
      if (this.kontrole.radnja()) this.razgovor.dalje();
    } else {
      this.hodaj(dt);
    }
    this.mate.x = Math.round(this.x);
    this.cameras.main.scrollX = Phaser.Math.Clamp(this.mate.x - SIRINA / 2, 0, SIRINA_DVORA - SIRINA);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    this.kulen.setAlpha(this.mate.alpha);
    for (const slika of this.osobe.values()) slika.setFlipX(this.x < slika.x);
  }

  /* ---------- Postavljanje ---------- */

  private dodajPredmete(): void {
    const slika = (ime: string, x: number, y = RUB_TLA) => this.add.sprite(x, y, ime).setOrigin(0, 1).setDepth(y - 40);
    slika('vrata-dvor', VRATA_X - 59);
    const radionica = slika('radionica-dvor', 186);
    if (!manjePokreta()) radionica.play('pec-gori');
    slika('red-ratnika', 392, RUB_TLA + 2);
    slika('postolje', JOZO.x - 17, RUB_TLA + 2);
    slika('kip-joze', JOZO.x + 42, RUB_TLA + 2);
    slika('pisarnica', WEN_X - 78, RUB_TLA + 2);
    slika('prijestolje', PRIJESTOLJE_X, RUB_TLA + 2);
    // Straža uz stube; u zadnjem je redu jedan s dvije lijeve ruke, ali to se odavde ne vidi.
    for (const [i, x] of [PRIJESTOLJE_X - 34, PRIJESTOLJE_X + 226].entries()) slika('ratnik-dvor', x, RUB_TLA + 4).setFrame(i ? 4 : 0);
    const lampion = this.add.sprite(VRATA_X, 66, 'lampion', 1).setOrigin(0.5, 0).setDepth(RUB_TLA - 30);
    lampion.play('lampion-gori');
    if (!manjePokreta()) this.tweens.add({ targets: lampion, y: 60, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.dodajDim();
  }

  /** Dim iz peći: sporo i u kvadratićima, kao i sve ostalo. */
  private dodajDim(): void {
    if (manjePokreta()) return;
    for (let i = 0; i < 5; i++) {
      const oblak = this.add.rectangle(PEC.x, PEC.y, 7 + i, 6 + i, 0xfff1e0, 0).setDepth(RUB_TLA - 45);
      this.tweens.add({ targets: oblak, y: PEC.y - 58, x: PEC.x + 16 + i * 5, alpha: { from: 0.5, to: 0 }, duration: 3600, delay: i * 720, repeat: -1 });
    }
  }

  private dodajLjude(): void {
    const lik = (slika: string, x: number, y: number) => this.add.sprite(x, y, slika).setOrigin(0.5, 1).setDepth(y);
    this.osobe = new Map(([['hua', ima('slozeno') ? HUA_KOD_CARA : HUA_X, TLO - 3], ['wen', WEN_X, TLO - 3], ['car', CAR.x, CAR.y]] as const).map(([ime, x, y]) => [ime, lik(`lik-${ime}`, x, y).play(`${ime}-stoji`)]));
    this.osobe.get('car')!.setDepth(RUB_TLA - 30);
    this.jozo = lik('jozo-general', JOZO.x, JOZO.y).setDepth(RUB_TLA);
    this.time.addEvent({
      delay: 2900,
      loop: true,
      callback: () => {
        this.jozo.setFrame(1);
        this.time.delayedCall(130, () => this.jozo.setFrame(0));
      },
    });
    // Kipar se saginje, uspravlja, gleda i opet kreće ispočetka.
    const kipar = lik('segrt', JOZO.x + 92, TLO - 6).setFrame(4).setFlipX(true);
    if (!manjePokreta()) this.tweens.add({ targets: kipar, x: kipar.x - 7, angle: -12, duration: 420, yoyo: true, hold: 260, repeat: -1, repeatDelay: 900, ease: 'Sine.easeInOut' });
  }

  private dodajSucelje(): void {
    this.add.image(0, 15, 'okvir-dvor').setOrigin(0).setScrollFactor(0).setDepth(DUBINA.oznake - 1);
    new TrakaStanja(this, tekstovi.sat);
    this.tama = new Zatamnjenje(this, true);
    this.razgovor = new OkvirRazgovora(this, (tko) => {
      const x = tko === 'mate' ? this.mate.x : this.osobe.get(tko)?.x;
      return x === undefined ? undefined : x - this.cameras.main.scrollX;
    });
    const x = igraSeDodirom() ? 70 : 20;
    this.podloga = this.add
      .rectangle(x - 4, 158, 10, 13, Phaser.Display.Color.HexStringToColor(OSNOVNE.plocaTamna).color)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DUBINA.oznake)
      .setVisible(false);
    this.uputa = napisi(this, x, 158, '', OSNOVNE.krema).setLineSpacing(-1).setScrollFactor(0).setDepth(DUBINA.oznake);
    this.oblacic = this.add.image(0, 0, 'oblacic').setOrigin(0.5, 1).setDepth(DUBINA.oznake).setVisible(false);
  }

  /* ---------- Kretanje ---------- */

  private hodaj(dt: number): void {
    const { smjer, trci } = this.kontrole;
    const { hod, trk } = pravila.hodanje;
    const novi = Phaser.Math.Clamp(this.x + smjer * (trci ? trk : hod) * dt, RUB, SIRINA_DVORA - RUB);
    const krece = novi !== this.x;
    this.x = novi;
    if (krece) this.hodao += dt;
    if (smjer) this.mate.setFlipX(smjer < 0);
    this.mate.play(!krece ? 'mate-stoji' : trci ? 'mate-trci' : 'mate-hoda', true);
    if (this.x >= MAMA_X && !ima('mama') && !ima('slozeno')) {
      void this.zauzmi(() => this.mamaZove());
      return;
    }
    const meta = this.mete()
      .filter((m) => Math.abs(m.x - this.x) <= DOSEG)
      .sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x))[0];
    this.pokaziUputu(meta);
    if (meta && this.kontrole.radnja()) void this.zauzmi(meta.radnja);
  }

  private mete(): Meta[] {
    const vrh = TLO - 30;
    const { hua, wen, car, jozo, poslije } = tekstovi;
    const gotovo = ima('slozeno');
    const reci = (redci: unknown) => () => this.razgovor.prikazi(kao(redci));
    return [
      { x: this.osobe.get('hua')!.x, vrh, uputa: hua.uputa, radnja: gotovo ? reci(poslije.opetHua) : () => this.popricaj('hua') },
      { x: WEN_X, vrh, uputa: wen.uputa, radnja: () => this.popricaj('wen') },
      { x: JOZO.x, vrh: JOZO.y - 24, uputa: jozo.uputa, radnja: () => this.popricaj('jozo') },
      { x: CAR.x, vrh: CAR.y - 26, uputa: car.uputa, radnja: gotovo ? reci(poslije.opet) : () => this.kodCara() },
      ...(gotovo ? [{ x: VRATA_X, vrh: 58, uputa: poslije.uputa, radnja: () => this.vratiSe() }] : []),
    ];
  }

  private pokaziUputu(meta?: Meta): void {
    this.oblacic.setVisible(meta !== undefined);
    if (meta) this.oblacic.setPosition(meta.x, meta.vrh);
    this.postaviUputu(meta?.uputa ?? (ima('slozeno') ? tekstovi.poslije.obavijest : this.hodao < 1.5 ? tekstovi.uputa : ''));
  }

  private postaviUputu(tekst: string): void {
    if (this.uputa.text === tekst) return;
    this.uputa.setText(tekst);
    this.podloga.setVisible(tekst !== '').setSize(this.uputa.width + 8, 13);
  }

  private async zauzmi(radnja: () => Promise<void>): Promise<void> {
    this.zauzet = true;
    this.oblacic.setVisible(false);
    this.postaviUputu('');
    this.mate.play('mate-stoji', true);
    await radnja();
    if (!this.scene.isActive()) return;
    this.spremi();
    this.kontrole.otpusti();
    this.zauzet = false;
  }

  /** Igra se sprema kao da je Mate u Xi'anu; oznake znaju dokle je stigao ovdje. */
  private spremi(): void {
    spremiIgru({ mjesto: RATNIK, gotovaMiniIgra: true, stanje: igra.sada });
  }

  /* ---------- Događaji ---------- */

  private async pozdravi(): Promise<void> {
    await cekaj(this, 700);
    await this.razgovor.prikazi(kao(tekstovi.dolazak));
  }

  private async popricaj(s: 'hua' | 'wen' | 'jozo'): Promise<void> {
    const { prvi, poslije } = tekstovi[s];
    const sugovornik = s === 'jozo' ? undefined : this.osobe.get(s)!;
    if (sugovornik) {
      // Korak u stranu, da se dva lika ne crtaju jedan preko drugoga.
      const strana = this.x < sugovornik.x ? -1 : 1;
      if (Math.abs(this.x - sugovornik.x) < 16) this.x = sugovornik.x + strana * 16;
      this.mate.setFlipX(strana > 0);
    }
    await this.razgovor.prikazi(kao(ima(s) ? poslije : prvi));
    zapamti(s);
  }

  private async mamaZove(): Promise<void> {
    zapamti('mama');
    sviraj('mobitel');
    const { javiSe, neJaviSe, propusteno } = opcenito.mama;
    const odabir = await ponudi(this, this.kontrole, {
      naslov: tekstovi.mama.zaglavlje,
      mogucnosti: [
        { id: 'javiSe', natpis: javiSe },
        { id: 'neJaviSe', natpis: neJaviSe },
      ],
    });
    await this.razgovor.prikazi(kao(odabir === 'javiSe' ? tekstovi.mama.poslije : propusteno));
  }

  private async kodCara(): Promise<void> {
    const { prvi, podsjetnik, zaglavlje, slozi, razgledaj, odbio, krenimo } = tekstovi.car;
    await this.razgovor.prikazi(kao(ima('car') ? podsjetnik : prvi));
    zapamti('car');
    const odabir = await ponudi(this, this.kontrole, {
      naslov: zaglavlje,
      mogucnosti: [
        { id: 'slozi', natpis: slozi },
        { id: 'razgledaj', natpis: razgledaj },
      ],
    });
    if (odabir === 'razgledaj') {
      await this.razgovor.prikazi(kao(odbio));
      return;
    }
    await this.dotrciHua();
    await this.razgovor.prikazi(kao(krenimo));
    this.spremi();
    await this.tama.zatamni();
    this.scene.start(kljucMiniIgre('slaganje'), { mjesto: RATNIK });
  }

  private dotrciHua(): Promise<void> {
    const hua = this.osobe.get('hua')!.setX(HUA_KOD_CARA - 130).play('hua-trci');
    return new Promise((gotovo) =>
      this.tweens.add({
        targets: hua,
        x: HUA_KOD_CARA,
        duration: 1000,
        onComplete: () => {
          hua.play('hua-stoji');
          gotovo();
        },
      }),
    );
  }

  private async nakonSlaganja(): Promise<void> {
    const { cijel, krivo, kulen } = tekstovi.poslije;
    await cekaj(this, 800);
    await this.razgovor.prikazi(kao(ima('cijel') ? cijel : krivo));
    if (!manjePokreta()) this.cameras.main.flash(500, 255, 190, 110);
    await this.razgovor.prikazi(kao(kulen));
    zapamti('kulen');
    dodajUZbirku('suveniri', DVOR);
  }

  private async vratiSe(): Promise<void> {
    zapamti('gotovo');
    this.spremi();
    this.x = VRATA_X;
    sviraj('zvono');
    await new Promise<void>((gotovo) => this.tweens.add({ targets: this.mate, alpha: 0, duration: 600, onComplete: () => gotovo() }));
    await this.tama.zatamni(tekstovi.lampion.povratak);
    await cekaj(this, 3000);
    this.tama.opisi('');
    this.scene.start('Lampion', { smjer: 'povratak' });
  }
}

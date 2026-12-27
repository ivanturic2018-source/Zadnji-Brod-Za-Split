import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { nacrtajPadinu } from '../grafika/fuji';
import { KADAR_SJEDI, uskladiKulen } from '../grafika/likovi';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { Platno } from '../grafika/platno';
import { DUBINA } from '../sucelje/dubine';
import { Snijeg } from '../sucelje/Snijeg';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { ocjenaPoVremenu } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { naStazi, Uspon as Pravila, visinaUspona, VRSTE, type Strana } from '../sustavi/uspon';
import { dobaDana } from '../sustavi/vrijeme';
import { dodajKorake, sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const STAZA = 'uspon-padina';
/** Gdje na ekranu stoji Mate, da se iznad njega vidi sljedeće raskrižje. */
const MATE_Y = 128;
/** Zlatni krug oko Mate i koliko se krug disanja raširi oko njega. */
const KRUG = 17;
const SIRI = 40;
const IZBOR = { x: 160, y: 32 };
const TRAKA_DAHA = { x: 36, y: 35, sirina: 62 };

/** Put na vrh: na raskrižju se bira staza, a dah se hvata u ritmu. */
export class Uspon extends MiniIgra<'uspon'> {
  private pravila!: Pravila;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private snijeg!: Snijeg;
  private disanje!: Phaser.GameObjects.Graphics;
  private sucelje!: Phaser.GameObjects.Graphics;
  private znakovi!: Record<Strana, Phaser.GameObjects.Image>;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisPostaja!: Phaser.GameObjects.BitmapText;
  private natpisCilj!: Phaser.GameObjects.BitmapText;
  private trag: { x: number; y: number }[] = [];
  private udaha = 0;

  constructor() {
    super('uspon');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.trag = [];
    this.udaha = 0;
    const visina = visinaUspona(this.podaci.postaja);
    // Raskrižja su svaki put druga, pa se padina crta za svaku igru iznova.
    if (this.textures.exists(STAZA)) this.textures.remove(STAZA);
    const tekstura = this.textures.createCanvas(STAZA, SIRINA, visina)!;
    nacrtajPadinu(new Platno(tekstura.context), this.pravila.dionice);
    tekstura.refresh();
    const svjetlo = SVJETLO[dobaDana(igra.sada.minute, this.mjesto)];
    this.add.image(0, 0, STAZA).setOrigin(0).setTint(svjetlo);
    this.cameras.main.setBounds(0, 0, SIRINA, visina);

    this.jozo = this.add.sprite(0, 0, 'jozo', 0).setOrigin(0.5, 1).setTint(svjetlo).setDepth(9);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo).setDepth(10);
    this.mate = this.add.sprite(0, 0, 'mate').setOrigin(0.5, 1).setTint(svjetlo).setDepth(11).play('mate-stoji');
    dodajKorake(this.mate);
    this.disanje = this.add.graphics().setDepth(20);
    this.snijeg = new Snijeg(this, DUBINA.oznake - 10, VISINA);

    this.sucelje = this.add.graphics().setScrollFactor(0).setDepth(DUBINA.oznake);
    const natpis = () => napisi(this, 0, 17, '', OSNOVNE.krema).setScrollFactor(0).setDepth(DUBINA.oznake);
    [this.natpisVrijeme, this.natpisPostaja, this.natpisCilj] = [natpis(), natpis(), natpis()];
    napisi(this, 8, 32, this.podaci.natpisi.dah, OSNOVNE.krema).setScrollFactor(0).setDepth(DUBINA.oznake + 1);
    const znak = (x: number) => this.add.image(x, IZBOR.y, 'znak-staze', 0).setOrigin(0).setScrollFactor(0).setDepth(DUBINA.oznake + 1);
    this.znakovi = { lijevo: znak(IZBOR.x - 28), desno: znak(IZBOR.x + 4) };
    this.prikazi(0);
  }

  protected odigraj(dt: number): void {
    this.snijeg.osvjezi(dt);
    if (!this.traje) return;
    const { smjer } = this.kontrole;
    const prije = this.pravila.izbor;
    const dogadaj = this.pravila.osvjezi(dt, { ...(smjer && { strana: smjer < 0 ? 'lijevo' as const : 'desno' as const }), udah: this.kontrole.radnja() });
    if (this.pravila.izbor !== prije) sviraj('zig', 1.9);
    const { natpisi } = this.podaci;
    if (dogadaj === 'udah') {
      sviraj('udah');
      this.reci(natpisi.udah[this.udaha++ % natpisi.udah.length]!, OSNOVNE.zlatna);
    }
    if (dogadaj === 'kasalj' || dogadaj === 'klizanje') {
      sviraj(dogadaj === 'klizanje' ? 'zvizdaljka' : 'promasaj');
      this.reci(dogadaj === 'klizanje' ? natpisi.klizanje : this.pravila.faza < 0 ? natpisi.kasalj : natpisi.kasno, '#ffb3a0');
    }
    if (dogadaj === 'sjeo') {
      sviraj('neuspjeh');
      this.reci(natpisi.sjeo, '#ffb3a0');
    }
    if (dogadaj === 'raskrizje') sviraj('pogodak');
    this.prikazi(dt);
    if (!this.pravila.gotovo) return;
    this.disanje.clear();
    if (this.pravila.naVrhu) this.mate.play('mate-slavi');
    this.zavrsi(this.pravila.naVrhu ? ocjenaPoVremenu(this.pravila.vrijeme, this.podaci.vrijeme) : 'lose');
  }

  private prikazi(dt: number): void {
    const { postaja, dio, strana, vrsta, odmara, naVrhu, vrijeme, dah } = this.pravila;
    const { postaja: ukupno, natpisi, vrijeme: prag, umoran } = this.podaci;
    const { x, y } = naVrhu ? naStazi(ukupno - 1, ukupno, 'lijevo', 'blago', 1) : naStazi(postaja, ukupno, strana, vrsta, dio);
    // Staza vijuga, pa bi se po pomaku okretao svaki čas. Zato uvijek gleda prema sredini planine.
    this.mate.setFlipX(strana === 'desno');
    this.mate.setPosition(Math.round(x), Math.round(y) + 3);
    if (odmara) this.mate.stop().setFrame(KADAR_SJEDI);
    else if (!naVrhu) this.mate.play(this.traje ? 'mate-hoda' : 'mate-stoji', true);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);

    // Jozo ide istim putem, nekoliko koraka iza, i ne zadiše se.
    if (this.traje && dt) this.trag.push({ x, y });
    const iza = this.trag.length > 26 ? this.trag.splice(0, this.trag.length - 26)[0]! : (this.trag[0] ?? { x: x - 15, y });
    this.jozo.setPosition(Math.round(iza.x), Math.round(iza.y) + 3).setFlipX(this.mate.flipX).setFrame(this.traje && Math.floor(vrijeme * 8) % 2 ? 3 : 0);

    this.cameras.main.scrollY = Math.round(Phaser.Math.Clamp(y - MATE_Y, 0, visinaUspona(ukupno) - VISINA));
    this.nacrtajDisanje();

    this.natpisVrijeme.setText(popuni(natpisi.vrijeme, { broj: Math.floor(vrijeme) })).setX(8);
    this.natpisPostaja.setText(popuni(natpisi.postaja, { broj: Math.min(postaja + 1, ukupno), ukupno }));
    this.natpisPostaja.x = Math.round((SIRINA - this.natpisPostaja.width) / 2);
    this.natpisCilj.setText(popuni(natpisi.cilj, { broj: vrijeme < prag.odlicno ? prag.odlicno : prag.prolaz }));
    this.natpisCilj.setTint(boja(vrijeme < prag.odlicno ? OSNOVNE.zlatna : OSNOVNE.krema));
    this.natpisCilj.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisCilj.width;

    const g = this.sucelje.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x: od, width } of [this.natpisVrijeme, this.natpisPostaja, this.natpisCilj]) g.fillRect(od - 4, 18, width + 8, 12);
    g.fillRect(4, 33, TRAKA_DAHA.x + TRAKA_DAHA.sirina, 12);
    g.fillStyle(boja(OSNOVNE.obrub)).fillRect(TRAKA_DAHA.x - 1, TRAKA_DAHA.y, TRAKA_DAHA.sirina + 2, 8);
    g.fillStyle(dah < umoran ? 0xff6a5a : 0x8fdcf4).fillRect(TRAKA_DAHA.x, TRAKA_DAHA.y + 1, Math.round((TRAKA_DAHA.sirina * dah) / 100), 6);
    g.fillStyle(0xffffff, 0.5).fillRect(TRAKA_DAHA.x, TRAKA_DAHA.y + 1, Math.round((TRAKA_DAHA.sirina * dah) / 100), 1);
    g.fillStyle(boja(OSNOVNE.krema)).fillRect(TRAKA_DAHA.x + Math.round((TRAKA_DAHA.sirina * umoran) / 100), TRAKA_DAHA.y, 1, 8);

    // Što nudi sljedeće raskrižje; zlatni okvir je ono što je odabrano.
    const { iduca, izbor } = this.pravila;
    for (const s of ['lijevo', 'desno'] as const) {
      const znak = this.znakovi[s].setVisible(iduca !== undefined);
      if (!iduca) continue;
      znak.setFrame(VRSTE.indexOf(iduca[s])).setAlpha(s === izbor ? 1 : 0.7);
      g.fillStyle(boja(s === izbor ? OSNOVNE.zlatna : OSNOVNE.plocaTamna)).fillRect(znak.x - 2, znak.y - 1, 28, 17);
    }
  }

  private nacrtajDisanje(): void {
    const g = this.disanje.clear();
    if (!this.traje || this.pravila.odmara) return;
    const { x } = this.mate;
    const y = this.mate.y - 12;
    const { faza, punaPluca, smijeUdahnuti } = this.pravila;
    const obruc = (r: number, debljina: number, hex: number, alfa: number) => g.lineStyle(debljina, hex, alfa).strokeCircle(x, y, r);
    const zlatna = boja(OSNOVNE.zlatna);
    obruc(KRUG, 3, boja(OSNOVNE.obrub), 0.7);
    obruc(KRUG, 1, punaPluca && smijeUdahnuti ? 0xffffff : zlatna, 1);
    if (!smijeUdahnuti) return;
    obruc(KRUG + Math.abs(faza) * SIRI, punaPluca ? 3 : 2, punaPluca ? zlatna : 0x5f86ba, punaPluca ? 1 : 0.85);
  }

  private reci(tekst: string, hex: string): void {
    const natpis = napisi(this, 0, this.mate.y - 42, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake - 1);
    natpis.x = Phaser.Math.Clamp(Math.round(this.mate.x), natpis.width / 2 + 4, SIRINA - natpis.width / 2 - 4);
    this.tweens.add({ targets: natpis, y: natpis.y - 12, alpha: { from: 1, to: 0 }, duration: 900, onComplete: () => natpis.destroy() });
  }
}

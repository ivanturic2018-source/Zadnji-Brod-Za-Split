import type Phaser from 'phaser';
import slike from 'virtual:slike';
import likovi from '../podaci/likovi.json';
import miniigre from '../podaci/miniigre.json';
import mjesta from '../podaci/mjesta.json';
import { KAT } from '../sustavi/dizalo';
import { SVIJET } from '../sustavi/drift';
import { GAT } from '../sustavi/pristajanje';
import { POD, SKELA_Y } from '../sustavi/slaganje';
import { odabrana } from '../sustavi/odjeca';
import {
  BROJ_KADROVA_MATE,
  nacrtajJozu,
  nacrtajKulen,
  nacrtajKulenURuksaku,
  nacrtajMatu,
  nacrtajPortretJoze,
} from './likovi';
import * as chengdu from './chengdu';
import * as chongqing from './chongqing';
import * as drift from './drift';
import * as dvor from './dvor';
import * as fuji from './fuji';
import * as guilin from './guilin';
import * as hongkong from './hongkong';
import * as kraj from './kraj';
import * as luka from './luka';
import * as kyoto from './kyoto';
import * as nara from './nara';
import * as osaka from './osaka';
import { nacrtajNebo } from './nebo';
import { nacrtajKartu } from './karta';
import * as peking from './peking';
import { nacrtajOsobu, nacrtajPortret, type Izgled } from './osobe';
import { nacrtajPortretMate, STILOVI } from './odjeca';
import { KADAR_OKRET, PLOCICA, nacrtajPlocicu, nacrtajPlocu } from './ploca';
import { Platno } from './platno';
import * as putem from './putem';
import * as sangaj from './sangaj';
import * as fore from './fore';
import * as spavac from './spavac';
import * as split from './split';
import * as sucelje from './sucelje';
import * as tokio from './tokio';
import * as uvod from './uvod';
import * as vitrina from './vitrina';
import * as xian from './xian';
import * as zhangjiajie from './zhangjiajie';
import * as zid from './zid';

interface Slika {
  sirina: number;
  visina: number;
  /** Kadrovi stoje u jednom redu, slijeva nadesno. */
  kadrova?: number;
  crtaj: (p: Platno, kadar: number) => void;
}

export const PLOCA_IZBORNIKA = { sirina: 168, visina: 138, nosac: 6 };
export const PLOCA_PAUZE = { sirina: 128, visina: 67, nosac: 52 };
export const PLOCA_POSTAVKI = { sirina: 216, visina: 118, nosac: 24 };
export const PLOCA_RAZGOVORA = { sirina: 304, visina: 50, nosac: 3 };
export const PLOCA_IZBORA = { sirina: 304, visina: 74, nosac: 3 };
export const PLOCA_KOMENTARA = { sirina: 304, visina: 138, nosac: 3 };
export const PLOCA_KARTE = { sirina: 128, visina: 64, nosac: 3 };
export const PLOCA_SPICE = { sirina: 138, visina: 74, nosac: 12 };

/** Viseća ploča, ista kao u izborniku, u zadanoj veličini. */
function ploca({ sirina, visina, nosac }: { sirina: number; visina: number; nosac: number }): Slika {
  return { sirina, visina: visina + nosac, crtaj: (p) => nacrtajPlocu(p, sirina, visina, nosac) };
}

/** Zgrada i zasebna slika njezinih svjetala, koja se pali navečer. */
function saSvjetlima(ime: string, sirina: number, visina: number, crtaj: Slika['crtaj'], svjetla: Slika['crtaj']): Record<string, Slika> {
  return { [ime]: { sirina, visina, crtaj }, [`${ime}-svjetla`]: { sirina, visina, crtaj: svjetla } };
}

/**
 * Sve slike u igri. Ključ je ujedno ime PNG datoteke: kad u public/slike postoji
 * npr. "mate.png" istih dimenzija, igra koristi nju umjesto crteža iz koda.
 */
export const SLIKE: Record<string, Slika> = {
  mate: { sirina: 16, visina: 24, kadrova: BROJ_KADROVA_MATE, crtaj: (p, kadar) => nacrtajMatu(p, kadar, STILOVI[odabrana()]) },
  jozo: { sirina: 16, visina: 16, kadrova: 4, crtaj: nacrtajJozu },
  'portret-jozo': { sirina: 32, visina: 32, crtaj: nacrtajPortretJoze },
  kulen: { sirina: 12, visina: 6, crtaj: nacrtajKulen },
  'kulen-ruksak': { sirina: 4, visina: 9, crtaj: nacrtajKulenURuksaku },

  'nebo-zalazak': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'zalazak') },
  'nebo-noc': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'noc') },
  'nebo-zora': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'zora') },
  'nebo-dan': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'dan') },
  'nebo-kisa': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'kisa') },
  oblak: { sirina: 48, visina: 20, kadrova: 2, crtaj: putem.nacrtajOblak },

  'luka-daleko': { sirina: 320, visina: 180, crtaj: luka.nacrtajDaleko },
  'luka-odsjaj': { ...luka.ODSJAJ, kadrova: 3, crtaj: luka.nacrtajOdsjaj },
  'luka-gat': { sirina: 320, visina: 180, crtaj: luka.nacrtajGat },
  'luka-bitve': { sirina: 320, visina: 180, crtaj: luka.nacrtajBitve },
  brod: { ...luka.BROD, kadrova: 5, crtaj: luka.nacrtajBrod },
  'kulen-kotaci': { sirina: 60, visina: 34, crtaj: luka.nacrtajKulenNaKotacima },
  lampion: { sirina: 24, visina: 40, kadrova: 2, crtaj: luka.nacrtajLampion },

  'tokio-daleko': { sirina: 520, visina: 180, crtaj: (p) => tokio.nacrtajDaleko(p, 520) },
  'tokio-sredina': { sirina: 800, visina: 180, crtaj: (p) => tokio.nacrtajSredinu(p, 800) },
  'tokio-tlo': { sirina: 1240, visina: 180, crtaj: (p) => tokio.nacrtajTlo(p, 1240) },
  'dvorana-prvenstva': { sirina: 186, visina: 106, crtaj: tokio.nacrtajDvoranu },
  'zgrada-ekran': { sirina: 132, visina: 134, kadrova: 4, crtaj: tokio.nacrtajZgraduEkran },
  ...saSvjetlima('neon-visoki', 84, 132, tokio.nacrtajNeonVisoki, tokio.nacrtajSvjetlaVisokog),
  ...saSvjetlima('neon-siroki', 128, 116, tokio.nacrtajNeonSiroki, tokio.nacrtajSvjetlaSirokog),
  ...saSvjetlima('ramen', 112, 88, tokio.nacrtajRamen, tokio.nacrtajSvjetlaRamena),
  ...saSvjetlima('automati', 83, 46, tokio.nacrtajAutomate, tokio.nacrtajSvjetlaAutomata),
  ...saSvjetlima('metro-ulaz', 76, 64, tokio.nacrtajMetroUlaz, tokio.nacrtajSvjetlaMetroa),
  'znak-sunce': { sirina: 31, visina: 54, crtaj: fore.nacrtajSunceZabranjeno },
  'patka-stalak': { sirina: 37, visina: 29, crtaj: fore.nacrtajPatku },
  'list-kovceg': { sirina: 28, visina: 23, crtaj: fore.nacrtajListSKovcegom },
  'red-jelen': { sirina: 64, visina: 38, crtaj: fore.nacrtajRedSJelenom },
  'kraj-reda': { sirina: 58, visina: 54, crtaj: fore.nacrtajKrajReda },
  'usisavac-plese': { sirina: 31, visina: 23, crtaj: fore.nacrtajUsisavac },
  'brzina-bake': { sirina: 43, visina: 54, crtaj: fore.nacrtajBrzinuZaBake },
  'trazi-se-opeka': { sirina: 50, visina: 52, crtaj: fore.nacrtajTraziSeOpeka },
  'ratnik-rucak': { sirina: 31, visina: 46, crtaj: fore.nacrtajRatnikaNaRucku },
  'panda-pauza': { sirina: 40, visina: 50, crtaj: fore.nacrtajPanduNaPauzi },
  'kormoran-rucak': { sirina: 70, visina: 34, crtaj: fore.nacrtajKormoranaZaRucak },
  'galeb-kapetan': { sirina: 34, visina: 42, crtaj: fore.nacrtajGalebaKapetana },
  'automat-rukav': { sirina: 46, visina: 54, crtaj: tokio.nacrtajAutomatRukav },
  onigiri: { sirina: 64, visina: 54, crtaj: tokio.nacrtajOnigiri },
  kamera: { sirina: 27, visina: 38, crtaj: tokio.nacrtajKameru },
  semafor: { sirina: 19, visina: 64, crtaj: tokio.nacrtajSemafor },
  guzva: { sirina: 76, visina: 34, crtaj: tokio.nacrtajGuzvu },
  'kulen-kotrlja': { sirina: 18, visina: 15, kadrova: 4, crtaj: tokio.nacrtajKulenKotrlja },
  'suvenir-tokio': { sirina: 32, visina: 32, crtaj: tokio.nacrtajMacku },
  'prijelaz-polje': { sirina: 320, visina: 180, crtaj: tokio.nacrtajPrijelaz },
  'automat-otvoren': { sirina: 320, visina: 165, crtaj: tokio.nacrtajOtvoreniAutomat },
  limenka: { sirina: 20, visina: 13, kadrova: 3, crtaj: tokio.nacrtajLimenku },
  metro: { ...tokio.METRO, crtaj: tokio.nacrtajMetro },
  'tunel-daleko': { sirina: putem.KRUG, visina: 180, crtaj: tokio.nacrtajTunelDaleko },
  'tunel-sredina': { sirina: putem.KRUG, visina: 180, crtaj: tokio.nacrtajTunelSredina },
  'tunel-tlo': { sirina: putem.KRUG, visina: 180, crtaj: tokio.nacrtajTunelTlo },
  'stanica-izlaz': { sirina: 76, visina: 32, crtaj: tokio.nacrtajStanicuIzlaz },

  'drift-daleko': { sirina: 500, visina: 180, crtaj: (p) => drift.nacrtajDaleko(p, 500) },
  'drift-sredina': { sirina: 764, visina: 180, crtaj: (p) => drift.nacrtajSredinu(p, 764) },
  'drift-tlo': { sirina: 1200, visina: 180, crtaj: (p) => drift.nacrtajTlo(p, 1200, mjesta.drift.lokve as [number, number][]) },
  ...saSvjetlima('dizalo', 66, 104, drift.nacrtajDizalo, drift.nacrtajSvjetlaDizala),
  ...saSvjetlima('kombi-curry', 128, 68, drift.nacrtajKombi, drift.nacrtajSvjetlaKombija),
  ...saSvjetlima('hladnjak-kranjska', 38, 64, drift.nacrtajHladnjak, drift.nacrtajSvjetlaHladnjaka),
  ...saSvjetlima('radionica', 178, 108, drift.nacrtajRadionicu, drift.nacrtajSvjetlaRadionice),
  ...saSvjetlima('startna-vrata', 138, 112, drift.nacrtajStart, drift.nacrtajSvjetlaStarta),
  ...saSvjetlima('garazna-lampa', 76, 180, drift.nacrtajLampu, drift.nacrtajSvjetlaLampe),
  'sudacki-stol': { sirina: 48, visina: 37, crtaj: drift.nacrtajStol },
  'auto-plavi': { sirina: 78, visina: 32, crtaj: (p) => drift.nacrtajParkirani(p, '#3f6cb8', '#8fb4ee') },
  navijaci: { sirina: 120, visina: 48, kadrova: 2, crtaj: drift.nacrtajNavijace },
  'hrpa-guma': { sirina: 52, visina: 48, crtaj: drift.nacrtajHrpuGuma },
  autic: { sirina: 62, visina: 35, crtaj: drift.nacrtajAutic },
  'suvenir-drift': { sirina: 32, visina: 32, crtaj: drift.nacrtajKacigu },
  'gume-boks': { sirina: 320, visina: 165, crtaj: drift.nacrtajBoks },
  'guma-velika': { sirina: 70, visina: 70, kadrova: 2, crtaj: drift.nacrtajGumu },
  blato: { sirina: 18, visina: 18, kadrova: 2, crtaj: drift.nacrtajBlato },
  krpa: { sirina: 26, visina: 19, crtaj: drift.nacrtajKrpu },
  'drift-staza': { ...SVIJET, crtaj: drift.nacrtajStazu },
  'autic-odozgo': { sirina: drift.AUTIC_ODOZGO, visina: drift.AUTIC_ODOZGO, kadrova: drift.SMJEROVA, crtaj: drift.nacrtajAuticOdozgo },
  dim: { sirina: 11, visina: 11, kadrova: 3, crtaj: drift.nacrtajDim },
  'strelica-zavoj': { sirina: 17, visina: 17, kadrova: 3, crtaj: drift.nacrtajStrelicu },
  'brzi-vlak': { ...drift.VLAK, crtaj: (p) => drift.nacrtajVlak(p) },
  'polja-daleko': { sirina: putem.KRUG, visina: 180, crtaj: (p) => drift.nacrtajPoljaDaleko(p, putem.KRUG) },
  'polja-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => drift.nacrtajPoljaSredinu(p, putem.KRUG) },
  'polja-tlo': { sirina: putem.KRUG, visina: 180, crtaj: (p) => drift.nacrtajPrugu(p, putem.KRUG) },
  'planina-fuji': { sirina: 230, visina: 96, crtaj: drift.nacrtajFuji },

  'fuji-daleko': { sirina: 490, visina: 180, crtaj: (p) => fuji.nacrtajDaleko(p, 490) },
  'fuji-sredina': { sirina: 742, visina: 180, crtaj: (p) => fuji.nacrtajSredinu(p, 742) },
  'fuji-tlo': { sirina: 1160, visina: 180, crtaj: (p) => fuji.nacrtajTlo(p, 1160) },
  ...saSvjetlima('cajana', 138, 94, fuji.nacrtajCajanu, fuji.nacrtajSvjetlaCajane),
  ...saSvjetlima('kuca-planinara', 128, 98, fuji.nacrtajKucu, fuji.nacrtajSvjetlaKuce),
  ...saSvjetlima('staza-ulaz', 136, 106, fuji.nacrtajUlaz, fuji.nacrtajSvjetlaUlaza),
  'vrata-jezero': { sirina: 62, visina: 62, crtaj: fuji.nacrtajVrataUJezeru },
  'stalak-foto': { sirina: 24, visina: 36, crtaj: fuji.nacrtajStalak },
  'bor-snijeg': { sirina: 48, visina: 88, crtaj: fuji.nacrtajBor },
  'klupa-snijeg': { sirina: 34, visina: 19, crtaj: fuji.nacrtajKlupu },
  'hrpa-snijega': { sirina: 54, visina: 30, crtaj: fuji.nacrtajHrpu },
  snjegovic: { sirina: 29, visina: 37, crtaj: fuji.nacrtajSnjegovica },
  'suvenir-fuji': { sirina: 32, visina: 32, crtaj: fuji.nacrtajPecat },
  'mali-camac': { sirina: 42, visina: 30, kadrova: 3, crtaj: fuji.nacrtajCamac },
  'znak-staze': { sirina: 24, visina: 14, kadrova: 4, crtaj: fuji.nacrtajZnakStaze },
  'dvoriste-snijeg': { sirina: 320, visina: 165, crtaj: fuji.nacrtajDvoriste },
  lopata: { sirina: 25, visina: 25, crtaj: fuji.nacrtajLopatu },
  zicara: { ...fuji.ZICARA, crtaj: fuji.nacrtajZicaru },
  bus: { ...fuji.BUS, crtaj: fuji.nacrtajBus },
  'visina-daleko': { sirina: putem.KRUG, visina: 180, crtaj: (p) => fuji.nacrtajVisinu(p, putem.KRUG) },
  'visina-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => fuji.nacrtajKrosnje(p, putem.KRUG, 621, 156, 1) },
  'visina-tlo': { sirina: putem.KRUG, visina: 180, crtaj: (p) => fuji.nacrtajKrosnje(p, putem.KRUG, 622, 166, 1.6) },
  'brda-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => fuji.nacrtajBrda(p, putem.KRUG) },
  cesta: { sirina: putem.KRUG, visina: 180, crtaj: putem.nacrtajCestu },

  'kyoto-daleko': { sirina: 498, visina: 180, crtaj: (p) => kyoto.nacrtajDaleko(p, 498) },
  'kyoto-sredina': { sirina: 762, visina: 180, crtaj: (p) => kyoto.nacrtajSredinu(p, 762) },
  'kyoto-tlo': { sirina: 1200, visina: 180, crtaj: (p) => kyoto.nacrtajTlo(p, 1200) },
  ...saSvjetlima('kuca-kyoto', 122, 98, kyoto.nacrtajKucu, kyoto.nacrtajSvjetlaKuce),
  ...saSvjetlima('kuca-kolaci', 126, 94, kyoto.nacrtajKolace, kyoto.nacrtajSvjetlaKolaca),
  ...saSvjetlima('lampioni', 52, 32, kyoto.nacrtajLampione, kyoto.nacrtajSvjetlaLampiona),
  ...saSvjetlima('kameni-fenjer', 20, 40, kyoto.nacrtajFenjer, kyoto.nacrtajSvjetloFenjera),
  ...saSvjetlima('cajna-kuca', 148, 96, kyoto.nacrtajCajnuKucu, kyoto.nacrtajSvjetlaCajneKuce),
  'vrt-zid': { sirina: 160, visina: 72, crtaj: kyoto.nacrtajVrt },
  'crvena-vrata': { sirina: 64, visina: 88, crtaj: kyoto.nacrtajVrata },
  lisica: { sirina: 26, visina: 40, crtaj: kyoto.nacrtajLisicu },
  'suvenir-kyoto': { sirina: 34, visina: 32, crtaj: kyoto.nacrtajKisobran },
  'vrt-pijesak': { sirina: 320, visina: 165, crtaj: kyoto.nacrtajPijesak },
  list: { sirina: 9, visina: 9, kadrova: 3, crtaj: kyoto.nacrtajList },
  metla: { sirina: 37, visina: 37, crtaj: kyoto.nacrtajMetlu },
  'cajna-soba': { sirina: 320, visina: 180, crtaj: kyoto.nacrtajSobu },
  pokret: { sirina: 19, visina: 19, kadrova: 5, crtaj: kyoto.nacrtajPokret },
  zdjelica: { sirina: 15, visina: 11, crtaj: kyoto.nacrtajZdjelicu },
  riksa: { ...kyoto.RIKSA, crtaj: kyoto.nacrtajRiksu },
  'bambus-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => kyoto.nacrtajSumu(p, putem.KRUG) },
  'bambus-tlo': { sirina: putem.KRUG, visina: 180, crtaj: (p) => kyoto.nacrtajPutKrozSumu(p, putem.KRUG) },

  'nara-daleko': { sirina: 494, visina: 180, crtaj: (p) => nara.nacrtajDaleko(p, 494) },
  'nara-sredina': { sirina: 752, visina: 180, crtaj: (p) => nara.nacrtajSredinu(p, 752) },
  'nara-tlo': { sirina: 1180, visina: 180, crtaj: (p) => nara.nacrtajTlo(p, 1180) },
  'park-daleko': { sirina: putem.KRUG, visina: 180, crtaj: (p) => nara.nacrtajDaleko(p, putem.KRUG) },
  'park-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => nara.nacrtajSredinu(p, putem.KRUG) },
  'park-tlo': { sirina: putem.KRUG, visina: 180, crtaj: (p) => nara.nacrtajTlo(p, putem.KRUG) },
  jelen: { ...nara.JELEN, kadrova: 7, crtaj: nara.nacrtajJelena },
  lane: { sirina: 28, visina: 16, kadrova: 2, crtaj: nara.nacrtajLane },
  'portret-jelen': { sirina: 32, visina: 32, crtaj: nara.nacrtajPortretJelena },
  'stablo-nara': { sirina: 72, visina: 98, crtaj: nara.nacrtajStablo },
  'znak-jeleni': { sirina: 30, visina: 42, crtaj: nara.nacrtajZnak },
  ...saSvjetlima('stand-rezanci', 96, 76, nara.nacrtajStandRezanci, nara.nacrtajSvjetlaRezanaca),
  ...saSvjetlima('hram-nara', 176, 108, nara.nacrtajHram, nara.nacrtajSvjetlaHrama),
  'stand-keksi': { sirina: 78, visina: 62, crtaj: nara.nacrtajStandKeksi },
  'ulaz-park': { sirina: 80, visina: 74, crtaj: nara.nacrtajUlazPark },
  'suvenir-nara': { sirina: 32, visina: 32, crtaj: nara.nacrtajDrvenogJelena },
  'stol-keksi': { sirina: 320, visina: 165, crtaj: nara.nacrtajStolKeksi },
  keks: { sirina: 34, visina: 9, crtaj: nara.nacrtajKeks },
  'lokalni-vlak': { ...nara.LOKALNI, crtaj: nara.nacrtajLokalniVlak },
  'predgrade-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => nara.nacrtajPredgrade(p, putem.KRUG) },

  'osaka-daleko': { sirina: 498, visina: 180, crtaj: (p) => osaka.nacrtajDaleko(p, 498) },
  'osaka-sredina': { sirina: 762, visina: 180, crtaj: (p) => osaka.nacrtajSredinu(p, 762) },
  'osaka-sredina-svjetla': { sirina: 762, visina: 180, crtaj: (p) => osaka.nacrtajSredinu(p, 762, true) },
  'osaka-tlo': { sirina: 1200, visina: 180, crtaj: (p) => osaka.nacrtajTlo(p, 1200) },
  'most-osaka': { sirina: 72, visina: 62, crtaj: osaka.nacrtajMost },
  'dostavni-bicikl': { sirina: 46, visina: 37, crtaj: osaka.nacrtajBicikl },
  'kuca-hobotnica': { sirina: 130, visina: 134, kadrova: 2, crtaj: osaka.nacrtajKucuHobotnice },
  'kuca-skamp': { sirina: 120, visina: 126, crtaj: osaka.nacrtajKucuSkampa },
  ...saSvjetlima('terasa', 104, 55, osaka.nacrtajTerasu, osaka.nacrtajSvjetlaTerase),
  'kuca-zdjela': { sirina: 126, visina: 134, kadrova: 3, crtaj: osaka.nacrtajKucuZdjele },
  ...saSvjetlima('stand-kuglice', 130, 92, osaka.nacrtajStand, osaka.nacrtajSvjetlaStanda),
  ...saSvjetlima('ulaz-trajekt', 126, 112, osaka.nacrtajUlaz, osaka.nacrtajSvjetlaUlaza),
  'suvenir-osaka': { sirina: 32, visina: 32, crtaj: osaka.nacrtajLampionHobotnicu },
  'ploca-pecenje': { sirina: 320, visina: 180, crtaj: (p) => osaka.nacrtajPlocu(p, miniigre.kuglice.stupaca, miniigre.kuglice.redaka) },
  kuglica: { sirina: 28, visina: 28, kadrova: 8, crtaj: osaka.nacrtajKuglicu },
  'odabir-rupe': { sirina: 32, visina: 30, crtaj: osaka.nacrtajStapic },
  narudzba: { sirina: 22, visina: 19, kadrova: 4, crtaj: osaka.nacrtajNarudzbu },
  'terasa-izbliza': { sirina: 320, visina: 165, crtaj: osaka.nacrtajTerasuIzbliza },
  'dugi-stol': { sirina: 320, visina: 22, crtaj: osaka.nacrtajDugiStol },
  trajekt: { ...osaka.TRAJEKT, crtaj: osaka.nacrtajTrajekt },
  'trajekt-svjetla': { ...osaka.TRAJEKT, crtaj: osaka.nacrtajSvjetlaTrajekta },
  kabina: { ...osaka.KABINA, crtaj: osaka.nacrtajKabinu },
  'pucina-daleko': { sirina: putem.KRUG, visina: 180, crtaj: (p) => osaka.nacrtajPucinuDaleko(p, putem.KRUG) },
  'pucina-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => osaka.nacrtajVal(p, putem.KRUG, 128, ['#4a769a', '#8fb8d4', '#3a5f86'], 915) },
  'pucina-tlo': { sirina: putem.KRUG, visina: 180, crtaj: (p) => osaka.nacrtajVal(p, putem.KRUG, 152, ['#3a5f86', '#7fa8c8', '#2c4a6e'], 917) },
  ...saSvjetlima('lignjari', 170, 38, osaka.nacrtajLignjare, osaka.nacrtajSvjetlaLignjara),
  ...saSvjetlima('sangaj-obris', 220, 86, osaka.nacrtajObrisSangaja, osaka.nacrtajSvjetlaSangaja),

  'sangaj-daleko': { sirina: 502, visina: 180, crtaj: (p) => sangaj.nacrtajDaleko(p, 502) },
  'sangaj-daleko-svjetla': { sirina: 502, visina: 180, crtaj: (p) => sangaj.nacrtajDaleko(p, 502, true) },
  'sangaj-sredina': { sirina: 772, visina: 180, crtaj: (p) => sangaj.nacrtajSredinu(p, 772) },
  'sangaj-tlo': { sirina: 1220, visina: 180, crtaj: (p) => sangaj.nacrtajTlo(p, 1220) },
  ...saSvjetlima('svjetiljka-obala', 29, 72, sangaj.nacrtajSvjetiljku, sangaj.nacrtajSvjetloSvjetiljke),
  'klupa-obala': { sirina: 42, visina: 19, crtaj: sangaj.nacrtajKlupu },
  plesacice: { sirina: 104, visina: 36, kadrova: 2, crtaj: sangaj.nacrtajPlesacice },
  zvucnik: { sirina: 20, visina: 27, crtaj: sangaj.nacrtajZvucnik },
  'kamena-vrata': { sirina: 110, visina: 104, crtaj: sangaj.nacrtajKamenaVrata },
  ...saSvjetlima('stand-okruglice', 96, 76, sangaj.nacrtajStandOkruglice, sangaj.nacrtajSvjetlaOkruglica),
  rublje: { sirina: 64, visina: 24, crtaj: sangaj.nacrtajRublje },
  ...saSvjetlima('ducan-kutija', 130, 98, sangaj.nacrtajDucan, sangaj.nacrtajSvjetlaDucana),
  'hrpa-kutija': { sirina: 52, visina: 44, crtaj: sangaj.nacrtajHrpuKutija },
  'kolica-wei': { sirina: 50, visina: 43, crtaj: sangaj.nacrtajKolicaWei },
  'neboder-ulaz': { sirina: 176, visina: 148, crtaj: sangaj.nacrtajNeboder },
  'suvenir-sangaj': { sirina: 32, visina: 32, crtaj: sangaj.nacrtajLimenog },
  'kat-nebodera': { sirina: 320, visina: KAT, kadrova: sangaj.VRSTA_KATOVA, crtaj: sangaj.nacrtajKat },
  'vrata-okna': { ...sangaj.VRATA_DIZALA, crtaj: sangaj.nacrtajVrataOkna },
  'kabina-dizala': { ...sangaj.VRATA_DIZALA, kadrova: 2, crtaj: sangaj.nacrtajKabinuDizala },
  'strelica-dizala': { sirina: 11, visina: 9, kadrova: 2, crtaj: sangaj.nacrtajStrelicuDizala },
  'vrh-nebodera': { sirina: 320, visina: 124, crtaj: sangaj.nacrtajVrh },
  'trake-kutije': { sirina: 320, visina: 165, crtaj: sangaj.nacrtajTrake },
  'kutija-traka': { sirina: 30, visina: 24, kadrova: 2, crtaj: sangaj.nacrtajKutijuNaTraci },
  'pecat-etiketa': { sirina: 24, visina: 16, crtaj: sangaj.nacrtajPecat },
  'brzi-vlak-kina': { ...drift.VLAK, crtaj: (p) => drift.nacrtajVlak(p, { pruga: '#d8432f', crta: '#8f97a8', kranjska: false }) },
  'ravnica-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => sangaj.nacrtajRavnicu(p, putem.KRUG) },
  vjetrenjace: { sirina: 180, visina: 84, kadrova: 4, crtaj: sangaj.nacrtajVjetrenjace },

  'peking-daleko': { sirina: 502, visina: 180, crtaj: (p) => peking.nacrtajDaleko(p, 502) },
  'peking-sredina': { sirina: 772, visina: 180, crtaj: (p) => peking.nacrtajSredinu(p, 772) },
  'peking-tlo': { sirina: 1220, visina: 180, crtaj: (p) => peking.nacrtajTlo(p, 1220) },
  'svecana-vrata': { sirina: 128, visina: 116, crtaj: peking.nacrtajSvecanaVrata },
  'bakin-bicikl': { sirina: 46, visina: 38, crtaj: peking.nacrtajBakinBicikl },
  'parkirani-bicikli': { sirina: 84, visina: 35, crtaj: peking.nacrtajParkirane },
  ...saSvjetlima('siva-kuca', 126, 86, peking.nacrtajSivuKucu, peking.nacrtajSvjetlaSiveKuce),
  'crveni-zid': { sirina: 164, visina: 78, crtaj: peking.nacrtajCrveniZid },
  'stand-voce': { sirina: 46, visina: 62, crtaj: peking.nacrtajVoce },
  ...saSvjetlima('radionica-zmajeva', 146, 94, peking.nacrtajRadionicu, peking.nacrtajSvjetlaRadionice),
  'zmaj-lasta': { sirina: 52, visina: 37, kadrova: 2, crtaj: peking.nacrtajLastu },
  'zmaj-riba': { sirina: 42, visina: 28, kadrova: 2, crtaj: peking.nacrtajRibu },
  ...saSvjetlima('kula-bubnjeva', 156, 126, peking.nacrtajKulu, peking.nacrtajSvjetlaKule),
  'suvenir-peking': { sirina: 32, visina: 32, crtaj: peking.nacrtajZvono },
  'mate-bicikl': { ...peking.BICIKLIST, kadrova: 2, crtaj: (p, kadar) => peking.nacrtajMatuNaBiciklu(p, kadar, STILOVI[odabrana()]) },
  'baka-bicikl': { ...peking.BICIKLIST, kadrova: 2, crtaj: (p, kadar) => peking.nacrtajBaku(p, kadar, likovi.zhao.izgled as Izgled) },
  'sanduk-voca': { sirina: 32, visina: 28, kadrova: 3, crtaj: peking.nacrtajSanduk },
  'ulica-cesta': { sirina: putem.KRUG, visina: 180, crtaj: (p) => peking.nacrtajUlicu(p, putem.KRUG) },
  'ulica-zid': { sirina: putem.KRUG, visina: 180, crtaj: (p) => peking.nacrtajZidUlice(p, putem.KRUG) },
  'zmaj-nebo': { sirina: 320, visina: 165, crtaj: peking.nacrtajNebo },
  'trokolica-vozi': { ...peking.TROKOLICA, crtaj: peking.nacrtajTrokolicu },
  'zid-brda-daleko': { sirina: putem.KRUG, visina: 180, crtaj: (p) => peking.nacrtajZidDaleko(p, putem.KRUG) },
  'zid-brda-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => peking.nacrtajZidSredinu(p, putem.KRUG) },

  'zid-daleko': { sirina: 496, visina: 180, crtaj: (p) => zid.nacrtajDaleko(p, 496) },
  'zid-sredina': { sirina: 760, visina: 180, crtaj: (p) => zid.nacrtajSredinu(p, 760) },
  'zid-tlo': { sirina: 1200, visina: 180, crtaj: (p) => zid.nacrtajTlo(p, 1200) },
  ...saSvjetlima('kula-kriva', 150, 126, zid.nacrtajKrivuKulu, zid.nacrtajSvjetlaKule),
  ...saSvjetlima('kula-zakljucana', 150, 126, zid.nacrtajZakljucanuKulu, zid.nacrtajSvjetlaKule),
  'kula-izlaz': { sirina: 150, visina: 126, crtaj: zid.nacrtajIzlaznuKulu },
  'zastava-zid': { sirina: 38, visina: 78, kadrova: 3, crtaj: zid.nacrtajZastavu },
  'putokaz-zid': { sirina: 60, visina: 56, crtaj: zid.nacrtajPutokaz },
  'stand-jaja': { sirina: 94, visina: 70, crtaj: zid.nacrtajStandJaja },
  'hrpa-opeka': { sirina: 94, visina: 43, crtaj: zid.nacrtajOpeke },
  dalekozor: { sirina: 30, visina: 43, crtaj: zid.nacrtajDalekozor },
  'suvenir-zid': { sirina: 32, visina: 32, crtaj: zid.nacrtajZnacku },
  'stupac-zida': { ...zid.STUPAC_ZIDA, kadrova: 4, crtaj: zid.nacrtajStupac },
  'prsobran-zida': { sirina: 8, visina: 34, kadrova: 2, crtaj: zid.nacrtajPrsobran },
  krhotine: { sirina: 8, visina: 16, crtaj: zid.nacrtajKrhotine },
  'hrpica-opeka': { sirina: 17, visina: 13, crtaj: zid.nacrtajHrpicu },
  pomelo: { sirina: 14, visina: 14, kadrova: 4, crtaj: zid.nacrtajPomelo },
  'vreca-pomela': { sirina: 28, visina: 28, crtaj: zid.nacrtajVrecu },
  gradiliste: { sirina: 320, visina: 165, crtaj: zid.nacrtajGradiliste },
  opeka: { sirina: 22, visina: 12, kadrova: 3, crtaj: zid.nacrtajOpeku },
  'plocica-broj': { sirina: 50, visina: 26, crtaj: zid.nacrtajPlocicu },
  sanjke: { ...zid.SANJKE, crtaj: zid.nacrtajSanjke },
  'padina-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => zid.nacrtajPadinu(p, putem.KRUG) },
  'padina-tlo': { sirina: putem.KRUG, visina: 180, crtaj: (p) => zid.nacrtajZlijeb(p, putem.KRUG) },
  koze: { sirina: 120, visina: 60, crtaj: zid.nacrtajKoze },

  'xian-daleko': { sirina: 504, visina: 180, crtaj: (p) => xian.nacrtajDaleko(p, 504) },
  'xian-daleko-svjetla': { sirina: 504, visina: 180, crtaj: (p) => xian.nacrtajDaleko(p, 504, true) },
  'xian-sredina': { sirina: 780, visina: 180, crtaj: (p) => xian.nacrtajSredinu(p, 780) },
  'xian-sredina-svjetla': { sirina: 780, visina: 180, crtaj: (p) => xian.nacrtajSredinu(p, 780, true) },
  'xian-tlo': { sirina: 1240, visina: 180, crtaj: (p) => xian.nacrtajTlo(p, 1240) },
  ...saSvjetlima('vrata-xian', 156, 126, xian.nacrtajVrata, xian.nacrtajSvjetlaVrata),
  ...saSvjetlima('niska-lampiona', 121, 90, xian.nacrtajNisku, xian.nacrtajSvjetlaNiske),
  'stand-lepinje': { sirina: 91, visina: 76, crtaj: xian.nacrtajStandLepinje },
  ...saSvjetlima('stand-tijesto', 116, 90, xian.nacrtajStandTijesta, xian.nacrtajSvjetlaTijesta),
  'stol-krhotine': { sirina: 92, visina: 57, crtaj: xian.nacrtajStol },
  ...saSvjetlima('hala-jama', xian.HALA.sirina, xian.HALA.visina, xian.nacrtajHalu, xian.nacrtajSvjetlaHale),
  'pravi-ratnik': { ...xian.RATNIK, kadrova: 2, crtaj: xian.nacrtajPravog },
  'suvenir-xian': { sirina: 32, visina: 32, crtaj: xian.nacrtajMalogRatnika },
  ratnik: { ...xian.RATNIK, kadrova: xian.KADAR_TAMA + 1, crtaj: xian.nacrtajRatnika },
  'jama-2': { sirina: 320, visina: 180, crtaj: (p) => xian.nacrtajJamu(p, [103, 151]) },
  'jama-3': { sirina: 320, visina: 180, crtaj: (p) => xian.nacrtajJamu(p, [79, 127, 175]) },
  'kuhinja-rezanci': { sirina: 320, visina: 165, crtaj: xian.nacrtajKuhinju },
  'spavaci-vlak': { ...xian.SPAVACI, crtaj: xian.nacrtajSpavaci },
  'terase-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => xian.nacrtajTerase(p, putem.KRUG) },
  ...saSvjetlima('selo-lampiona', 192, 64, xian.nacrtajSelo, xian.nacrtajSvjetlaSela),

  'chongqing-daleko': { sirina: 500, visina: 180, crtaj: (p) => chongqing.nacrtajDaleko(p, 500) },
  ...saSvjetlima('chongqing-sredina', 780, 180, (p) => chongqing.nacrtajSredinu(p, 780), (p) => chongqing.nacrtajSvjetlaSredine(p, 780)),
  'chongqing-tlo': { sirina: 1240, visina: 180, crtaj: (p) => chongqing.nacrtajTlo(p, 1240) },
  'izlaz-prizemlje': { sirina: 104, visina: 108, crtaj: chongqing.nacrtajPrizemlje },
  ...saSvjetlima('kuce-stupovi', 200, 142, chongqing.nacrtajKuceNaStupovima, chongqing.nacrtajSvjetlaKuca),
  'stand-rezanci-cq': { sirina: 68, visina: 60, crtaj: chongqing.nacrtajStandRezanci },
  'teret-bo': { sirina: 64, visina: 41, crtaj: chongqing.nacrtajTeret },
  'zgrada-vlak': { ...chongqing.ZGRADA_VLAK, kadrova: 7, crtaj: chongqing.nacrtajZgraduSVlakom },
  'zgrada-vlak-svjetla': { ...chongqing.ZGRADA_VLAK, crtaj: chongqing.nacrtajSvjetlaZgrade },
  'uze-zicare': { sirina: chongqing.ZICARA_SIRINA, visina: 100, crtaj: chongqing.nacrtajUzeZicare },
  'stube-lan': { sirina: 62, visina: 66, crtaj: chongqing.nacrtajStube },
  ...saSvjetlima('restoran-lan', 162, 106, chongqing.nacrtajRestoran, chongqing.nacrtajSvjetlaRestorana),
  'kulen-nad-loncem': { sirina: 26, visina: 18, crtaj: chongqing.nacrtajKulenNadLoncem },
  'stanica-katovi': { sirina: 110, visina: 101, crtaj: chongqing.nacrtajStanicu },
  'putokaz-katovi': { sirina: 58, visina: 58, crtaj: chongqing.nacrtajPutokazKatova },
  'suvenir-chongqing': { sirina: 32, visina: 32, crtaj: chongqing.nacrtajSuvenir },
  'lonac-izbliza': { sirina: 320, visina: 180, crtaj: chongqing.nacrtajLonacIzbliza },
  'padalica-lonac': { sirina: 18, visina: 18, kadrova: 2, crtaj: chongqing.nacrtajPadalicu },
  'zlica-lonac': { sirina: 68, visina: 18, crtaj: chongqing.nacrtajZlicu },
  hladnjak: { sirina: 20, visina: 32, crtaj: chongqing.nacrtajHladnjak },
  kauc: { sirina: 34, visina: 21, crtaj: chongqing.nacrtajKauc },
  'ulica-stuba': { sirina: 320, visina: 165, crtaj: chongqing.nacrtajUlicuStuba },
  'vlak-zgrada': { ...chongqing.VLAK_ZGRADA, crtaj: chongqing.nacrtajVlak },
  'magla-daleko': { sirina: putem.KRUG, visina: 180, crtaj: (p) => chongqing.nacrtajMagluDaleko(p, putem.KRUG) },
  'magla-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => chongqing.nacrtajMagluSredinu(p, putem.KRUG) },
  'magla-tlo': { sirina: putem.KRUG, visina: 180, crtaj: (p) => chongqing.nacrtajMagluTlo(p, putem.KRUG) },
  'dnevna-soba': { sirina: 132, visina: 62, crtaj: chongqing.nacrtajSobu },

  'zhangjiajie-daleko': { sirina: 500, visina: 180, crtaj: (p) => zhangjiajie.nacrtajDaleko(p, 500) },
  'zhangjiajie-sredina': { sirina: 770, visina: 180, crtaj: (p) => zhangjiajie.nacrtajSredinu(p, 770) },
  'zhangjiajie-tlo': { sirina: 1220, visina: 180, crtaj: (p) => zhangjiajie.nacrtajTlo(p, 1220) },
  'ulaz-stupovi': { sirina: 106, visina: 104, crtaj: zhangjiajie.nacrtajUlaz },
  'pec-krumpir': { sirina: 68, visina: 60, crtaj: zhangjiajie.nacrtajPec },
  'salter-majmuni': { sirina: 82, visina: 76, crtaj: zhangjiajie.nacrtajSalter },
  'prijestolje-banana': { sirina: 72, visina: 58, crtaj: zhangjiajie.nacrtajPrijestolje },
  'stakleni-most': { ...zhangjiajie.MOST_SLIKA, crtaj: zhangjiajie.nacrtajOgradu },
  'kanta-staklo': { sirina: 38, visina: 31, crtaj: zhangjiajie.nacrtajKantu },
  'dizalo-litica': { sirina: 116, visina: 136, crtaj: zhangjiajie.nacrtajDizalo },
  'suvenir-zhangjiajie': { sirina: 32, visina: 32, crtaj: zhangjiajie.nacrtajSuvenir },
  provalija: { sirina: putem.KRUG, visina: 180, crtaj: (p) => zhangjiajie.nacrtajProvaliju(p, putem.KRUG) },
  'staza-staklo': { sirina: putem.KRUG, visina: 60, crtaj: (p) => zhangjiajie.nacrtajStakloStaze(p, putem.KRUG) },
  'majmun-penjac': { sirina: 18, visina: 21, kadrova: 3, crtaj: zhangjiajie.nacrtajPenjaca },
  'ploce-stakla': { sirina: 320, visina: 165, crtaj: zhangjiajie.nacrtajPloceStakla },
  'otisak-sape': { sirina: 20, visina: 18, crtaj: zhangjiajie.nacrtajSapu },
  brisac: { sirina: 32, visina: 40, crtaj: zhangjiajie.nacrtajBrisac },
  'stakleno-dizalo': { ...zhangjiajie.KABINA, kadrova: 4, crtaj: zhangjiajie.nacrtajKabinu },
  minibus: { ...zhangjiajie.MINIBUS, crtaj: zhangjiajie.nacrtajMinibus },
  'stupovi-daleko': { sirina: putem.KRUG, visina: 180, crtaj: (p) => zhangjiajie.nacrtajStupoveDaleko(p, putem.KRUG) },
  'stupovi-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => zhangjiajie.nacrtajStupoveSredinu(p, putem.KRUG) },
  'stupovi-tlo': { sirina: putem.KRUG, visina: 180, crtaj: (p) => zhangjiajie.nacrtajStupoveTlo(p, putem.KRUG) },

  'chengdu-daleko': { sirina: 500, visina: 180, crtaj: (p) => chengdu.nacrtajDaleko(p, 500) },
  'chengdu-sredina': { sirina: 770, visina: 180, crtaj: (p) => chengdu.nacrtajSredinu(p, 770) },
  'chengdu-tlo': { sirina: 1220, visina: 180, crtaj: (p) => chengdu.nacrtajTlo(p, 1220) },
  'ulaz-pande': { sirina: 118, visina: 106, crtaj: chengdu.nacrtajUlaz },
  ...saSvjetlima('cajana-chengdu', 146, 96, chengdu.nacrtajCajanu, chengdu.nacrtajSvjetlaCajane),
  ...saSvjetlima('vruci-lonac', 130, 90, chengdu.nacrtajLonac, chengdu.nacrtajSvjetlaLonca),
  'mala-panda': { sirina: 42, visina: 92, kadrova: 2, crtaj: chengdu.nacrtajMaluPandu },
  'hrpa-bambusa': { sirina: 68, visina: 39, crtaj: chengdu.nacrtajHrpu },
  'platforma-pande': { ...chengdu.PLATFORMA, crtaj: chengdu.nacrtajPlatformu },
  'panda-spava': { ...chengdu.PANDA_SPAVA, kadrova: 2, crtaj: chengdu.pandaSpava },
  stajaliste: { sirina: 56, visina: 64, crtaj: chengdu.nacrtajStajaliste },
  'zidina-xian': { sirina: 320, visina: 180, crtaj: xian.nacrtajZidinu },
  'dvor-daleko': { sirina: 560, visina: 180, crtaj: (p) => dvor.nacrtajDaleko(p, 560) },
  'dvor-sredina': { sirina: 760, visina: 180, crtaj: (p) => dvor.nacrtajSredinu(p, 760) },
  'dvor-tlo': { sirina: 1160, visina: 180, crtaj: (p) => dvor.nacrtajTlo(p, 1160) },
  'vrata-dvor': { sirina: 118, visina: 120, crtaj: dvor.nacrtajVrata },
  'radionica-dvor': { ...dvor.RADIONICA, kadrova: 2, crtaj: dvor.nacrtajRadionicu },
  'red-ratnika': { ...dvor.RED, crtaj: dvor.nacrtajRed },
  postolje: { sirina: 34, visina: 31, crtaj: dvor.nacrtajPostolje },
  'kip-joze': { sirina: 38, visina: 52, crtaj: dvor.nacrtajKip },
  'jozo-general': { sirina: 20, visina: 22, kadrova: 3, crtaj: dvor.nacrtajJozuGenerala },
  'portret-jozo-general': { sirina: 32, visina: 32, crtaj: (p) => dvor.nacrtajPortretGenerala(p, nacrtajPortretJoze) },
  pisarnica: { sirina: 106, visina: 68, crtaj: dvor.nacrtajPisarnicu },
  prijestolje: { ...dvor.PRIJESTOLJE, crtaj: dvor.nacrtajPrijestolje },
  'ratnik-dvor': { ...dvor.CIJELI, kadrova: 6, crtaj: dvor.nacrtajRatnika },
  'dio-ratnika': { ...dvor.DIO, crtaj: dvor.nacrtajDio },
  'skele-dvor': { sirina: 320, visina: 180, crtaj: (p) => dvor.nacrtajSkele(p, SKELA_Y, SKELA_Y + POD) },
  'okvir-dvor': { sirina: dvor.OKVIR_DVORA.sirina, visina: dvor.OKVIR_DVORA.visina, crtaj: dvor.nacrtajOkvir },
  'svitak-dvor': { ...dvor.SVITAK, crtaj: dvor.nacrtajSvitak },
  'kolica-dvor': { ...dvor.KOLICA, kadrova: 2, crtaj: dvor.nacrtajKolica },
  segrt: { sirina: 16, visina: 24, kadrova: 12, crtaj: dvor.nacrtajSegrta },
  'krhotine-dvor': { sirina: 34, visina: 12, kadrova: 3, crtaj: dvor.nacrtajKrhotine },
  'suvenir-dvor': { sirina: 32, visina: 32, crtaj: dvor.nacrtajKulenOdGline },
  'suvenir-chengdu': { sirina: 32, visina: 32, crtaj: chengdu.nacrtajSalicu },
  'soba-pande': { sirina: 320, visina: 180, crtaj: chengdu.nacrtajSobuPande },
  'panda-velika': { ...chengdu.PANDA, kadrova: 4, crtaj: chengdu.nacrtajPandu },
  'panda-ruka': { sirina: 44, visina: 36, kadrova: 2, crtaj: chengdu.nacrtajRuku },
  'kulen-veliki': { sirina: 98, visina: 18, crtaj: chengdu.nacrtajKulenVeliki },
  'staza-bambus': { sirina: putem.KRUG, visina: 165, crtaj: (p) => chengdu.nacrtajStazu(p, putem.KRUG) },
  'stap-bambusa': { sirina: 78, visina: 5, kadrova: 2, crtaj: chengdu.nacrtajStap },
  'bus-brda': { ...chengdu.BUS_BRDA, crtaj: chengdu.nacrtajBus },
  'sume-daleko': { sirina: putem.KRUG, visina: 180, crtaj: (p) => chengdu.nacrtajBrdaDaleko(p, putem.KRUG) },
  'sume-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => chengdu.nacrtajBrdaSredinu(p, putem.KRUG) },
  majmuni: { sirina: 116, visina: 52, kadrova: 2, crtaj: chengdu.nacrtajMajmune },

  'guilin-daleko': { sirina: 500, visina: 180, crtaj: (p) => guilin.nacrtajDaleko(p, 500) },
  'guilin-sredina': { sirina: 770, visina: 180, crtaj: (p) => guilin.nacrtajSredinu(p, 770) },
  'guilin-tlo': { sirina: 1220, visina: 180, crtaj: (p) => guilin.nacrtajTlo(p, 1220) },
  ...saSvjetlima('stanica-guilin', 132, 102, guilin.nacrtajStanicu, guilin.nacrtajSvjetlaStanice),
  stafelaj: { sirina: 52, visina: 62, crtaj: guilin.nacrtajStafelaj },
  'mreze-obala': { sirina: 109, visina: 64, crtaj: guilin.nacrtajMreze },
  'rostilj-riba': { sirina: 62, visina: 63, crtaj: guilin.nacrtajRostilj },
  bivol: { sirina: 68, visina: 40, kadrova: 2, crtaj: (p, kadar) => p.pomaknuto(0, 1, (q) => guilin.nacrtajBivola(q, kadar)) },
  splav: { ...guilin.SPLAV, kadrova: 2, crtaj: guilin.nacrtajSplav },
  kormoran: { sirina: 24, visina: 27, kadrova: 2, crtaj: guilin.nacrtajKormorana },
  'suvenir-guilin': { sirina: 32, visina: 32, crtaj: guilin.nacrtajSvitak },
  'splav-odozgo': { ...guilin.SPLAV_ODOZGO, crtaj: guilin.nacrtajSplavOdozgo },
  kormilo: { sirina: 10, visina: 24, crtaj: guilin.nacrtajKormilo },
  'stijena-rijeka': { sirina: 34, visina: 32, kadrova: 4, crtaj: guilin.nacrtajStijenu },
  'bivol-odozgo': { sirina: 32, visina: 30, kadrova: 2, crtaj: guilin.nacrtajBivolaOdozgo },
  'voda-rijeka': { sirina: 160, visina: 160, crtaj: guilin.nacrtajVodu },
  'grm-obala': { sirina: 30, visina: 30, kadrova: 3, crtaj: guilin.nacrtajGrm },
  pristan: { sirina: 130, visina: 39, crtaj: guilin.nacrtajPristan },
  susionica: { sirina: 320, visina: 165, crtaj: guilin.nacrtajSusionicu },
  mreza: { sirina: 168, visina: 86, crtaj: guilin.nacrtajMrezu },
  cvor: { sirina: 22, visina: 22, kadrova: 5, crtaj: guilin.nacrtajCvor },
  'vlak-jug': { ...guilin.VLAK_JUG, crtaj: guilin.nacrtajVlak },
  'krs-daleko': { sirina: putem.KRUG, visina: 180, crtaj: (p) => guilin.nacrtajKrsDaleko(p, putem.KRUG) },
  'krs-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => guilin.nacrtajKrsSredinu(p, putem.KRUG) },

  'hong-kong-daleko': { sirina: 504, visina: 180, crtaj: (p) => hongkong.nacrtajDaleko(p, 504) },
  'hong-kong-daleko-svjetla': { sirina: 504, visina: 180, crtaj: (p) => hongkong.nacrtajDaleko(p, 504, true) },
  'hong-kong-sredina': { sirina: 780, visina: 180, crtaj: (p) => hongkong.nacrtajSredinu(p, 780) },
  'hong-kong-sredina-svjetla': { sirina: 780, visina: 180, crtaj: (p) => hongkong.nacrtajSredinu(p, 780, true) },
  'hong-kong-tlo': { sirina: 1240, visina: 180, crtaj: (p) => hongkong.nacrtajTlo(p, 1240) },
  ...saSvjetlima('neon-kuca', 130, 134, hongkong.nacrtajNeonsku, hongkong.nacrtajSvjetlaNeonske),
  ...saSvjetlima('tramvaj-kat', hongkong.TRAMVAJ_KAT.sirina, hongkong.TRAMVAJ_KAT.visina, hongkong.nacrtajTramvaj, hongkong.nacrtajSvjetlaTramvaja),
  'stand-tortice': { sirina: 92, visina: 74, crtaj: hongkong.nacrtajStandTortica },
  ...saSvjetlima('carina', hongkong.CARINA.sirina, hongkong.CARINA.visina, hongkong.nacrtajCarinu, hongkong.nacrtajSvjetlaCarine),
  'bitva-konop': { sirina: 66, visina: 47, crtaj: hongkong.nacrtajBitvu },
  ...saSvjetlima('pristan-trajekt', 120, 98, hongkong.nacrtajPristan, hongkong.nacrtajSvjetlaPristana),
  'suvenir-hong-kong': { sirina: 32, visina: 32, crtaj: hongkong.nacrtajSuvenir },
  'luka-odozgo': { sirina: 320, visina: 180, crtaj: (p) => hongkong.nacrtajLukuOdozgo(p, GAT) },
  'trajekt-odozgo': { ...hongkong.TRAJEKT_ODOZGO, crtaj: hongkong.nacrtajTrajektOdozgo },
  'brod-privezan': { ...hongkong.PRIVEZAN, kadrova: 3, crtaj: hongkong.nacrtajPrivezani },
  'dzunka-odozgo': { ...hongkong.DZUNKA, kadrova: 2, crtaj: hongkong.nacrtajDzunku },
  'mol-konop': { sirina: 320, visina: 165, crtaj: hongkong.nacrtajMol },
  'velika-bitva': { ...hongkong.VELIKA_BITVA, crtaj: hongkong.nacrtajVelikuBitvu },
  dok: { sirina: hongkong.DOK.sirina, visina: 180, kadrova: hongkong.DOK.vrsta, crtaj: hongkong.nacrtajDok },
  mostic: { sirina: 74, visina: 53, crtaj: hongkong.nacrtajMostic },

  'paluba-brod': { sirina: 320, visina: 180, crtaj: kraj.nacrtajPalubuMaestrala },
  'spavac-tokio': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('tokio') },
  'spavac-drift': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('drift') },
  'spavac-fuji': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('fuji') },
  'spavac-kyoto': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('kyoto') },
  'spavac-nara': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('nara') },
  'spavac-osaka': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('osaka') },
  'spavac-sangaj': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('sangaj') },
  'spavac-peking': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('peking') },
  'spavac-zid': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('zid') },
  'spavac-chongqing': { ...spavac.SPAVAC_ZICARA, kadrova: 2, crtaj: spavac.nacrtajSpavacaZicara },
  'spavac-zhangjiajie': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('zhangjiajie') },
  'spavac-guilin': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('guilin') },
  'spavac-hong-kong': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('hong-kong') },
  'spavac-brod': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('brod') },
  'spavac-mol': { ...spavac.SPAVAC, kadrova: 2, crtaj: spavac.nacrtajSpavaca('mol') },
  'spavac-xian': { ...spavac.SPAVAC_SIROKI, kadrova: 2, crtaj: spavac.nacrtajSpavacaXian },
  'spavac-chengdu': { ...spavac.SPAVAC_SIROKI, kadrova: 2, crtaj: spavac.nacrtajSpavacaChengdu },
  'kuhinja-velika': { sirina: 320, visina: 180, crtaj: kraj.nacrtajKuhinjuVeliku },
  'stol-kuhinja': { sirina: 170, visina: 44, crtaj: kraj.nacrtajStolKuhinja },
  pladanj: { sirina: 54, visina: 24, kadrova: 4, crtaj: kraj.nacrtajPladanj },
  cavao: { sirina: 36, visina: 40, kadrova: 3, crtaj: kraj.nacrtajCavao },
  'natpis-riva': { sirina: 150, visina: 62, crtaj: kraj.nacrtajNatpisRive },
  'stol-riva': { sirina: 96, visina: 34, crtaj: kraj.nacrtajStolRiva },
  'cilj-riva': { sirina: 62, visina: 38, crtaj: kraj.nacrtajCilj },
  'mol-noc': { sirina: 320, visina: 180, crtaj: kraj.nacrtajMolNocu },
  'stol-mol': { sirina: 134, visina: 40, crtaj: kraj.nacrtajStolMol },
  'kuhinja-broda': { sirina: 320, visina: 180, crtaj: kraj.nacrtajKuhinjuBroda },
  'pult-broda': { sirina: 150, visina: 48, crtaj: kraj.nacrtajPult },
  'paluba-teretni': { sirina: 320, visina: 180, crtaj: kraj.nacrtajPalubu },

  karta: { sirina: 320, visina: 180, crtaj: nacrtajKartu },
  'uvod-kuhinja': { ...uvod.UVOD_SLIKA, crtaj: uvod.nacrtajMaminuKuhinju },
  'uvod-dvorana': { ...uvod.UVOD_SLIKA, crtaj: uvod.nacrtajDvoranu },
  'uvod-staza': { ...uvod.UVOD_SLIKA, crtaj: uvod.nacrtajStazu },
  'uvod-avion': { ...uvod.UVOD_SLIKA, crtaj: uvod.nacrtajAvion },
  'uvod-sjedala': { ...uvod.UVOD_SLIKA, crtaj: uvod.nacrtajSjedala },
  'uvod-putnik': { ...uvod.UVOD_PUTNIK, crtaj: uvod.nacrtajPutnika(likovi.hrkac.izgled as Izgled) },
  'uvod-polazak': { ...uvod.UVOD_SLIKA, crtaj: uvod.nacrtajPolazak(false) },
  'uvod-polazak-svijetlo': { ...uvod.UVOD_SLIKA, crtaj: uvod.nacrtajPolazak(true) },
  'uvod-silueta': { ...uvod.UVOD_SILUETA, kadrova: 2, crtaj: uvod.nacrtajSiluetu },
  'uvod-komisija': { ...uvod.UVOD_SLIKA, crtaj: uvod.nacrtajKomisiju(likovi.sato.izgled as Izgled) },
  'prazan-stolac': { sirina: 320, visina: 180, crtaj: uvod.nacrtajPrazanStolac },
  'kulen-izbliza': { sirina: 320, visina: 180, kadrova: 2, crtaj: uvod.nacrtajKulenIzbliza },
  'ruksak-izbliza': { sirina: 320, visina: 180, crtaj: uvod.nacrtajRuksakIzbliza },
  'pecat-veliki': { ...uvod.PECAT_VELIKI, crtaj: uvod.nacrtajPecatVeliki },
  'otisak-hrana': { ...uvod.OTISAK, crtaj: uvod.nacrtajOtisak },
  jastucic: { sirina: 12, visina: 8, crtaj: (p) => spavac.nacrtajJastucic(p, 0, 0) },
  'pecat-u-ruci': { sirina: 10, visina: 18, crtaj: uvod.nacrtajPecatURuci },
  'kapetan-ledja': { sirina: 16, visina: 24, crtaj: kraj.nacrtajKapetanaSLedja },
  'portret-ledja': { sirina: 32, visina: 32, crtaj: kraj.nacrtajPortretSLedja },
  'papir-pecat': { sirina: 32, visina: 32, crtaj: kraj.nacrtajPapirSPecatom },
  'uvod-nizbrdo': { ...uvod.UVOD_SLIKA, crtaj: uvod.nacrtajNizbrdo },
  'uvod-par': { ...uvod.UVOD_PAR, crtaj: uvod.nacrtajPar },

  'more-daleko': { sirina: putem.KRUG, visina: 180, crtaj: split.nacrtajMore },
  'split-sredina': { sirina: 720, visina: 180, crtaj: (p) => split.nacrtajSredinu(p, 720) },
  'split-tlo': { sirina: 1120, visina: 180, crtaj: (p) => split.nacrtajTlo(p, 1120) },
  palma: { sirina: 53, visina: 75, crtaj: split.nacrtajPalmu },

  sjaj: { sirina: 9, visina: 9, kadrova: 3, crtaj: putem.nacrtajSjaj },
  galeb: { sirina: 24, visina: 16, kadrova: 2, crtaj: putem.nacrtajGaleba },
  zvjezdica: { sirina: 9, visina: 9, crtaj: sucelje.nacrtajZvjezdicu },

  soba: { sirina: 320, visina: 180, crtaj: vitrina.nacrtajSobu },
  polica: { sirina: vitrina.POLICA.sirina, visina: vitrina.POLICA.visina, crtaj: vitrina.nacrtajPolicu },
  'suvenir-prekriven': { sirina: 32, visina: 32, crtaj: vitrina.nacrtajPrekriveno },
  'suvenir-nepoznat': { sirina: 32, visina: 32, crtaj: vitrina.nacrtajPraznuPolicu },

  plocica: { ...PLOCICA, kadrova: KADAR_OKRET + 1, crtaj: nacrtajPlocicu },
  'ploca-izbornika': ploca(PLOCA_IZBORNIKA),
  'ploca-pauze': ploca(PLOCA_PAUZE),
  'ploca-postavki': ploca(PLOCA_POSTAVKI),
  'ploca-razgovora': ploca(PLOCA_RAZGOVORA),
  'ploca-izbora': ploca(PLOCA_IZBORA),
  'ploca-komentara': ploca(PLOCA_KOMENTARA),
  'ploca-karte': ploca(PLOCA_KARTE),
  'ploca-spice': ploca(PLOCA_SPICE),

  traka: { ...sucelje.TRAKA, crtaj: sucelje.nacrtajTraku },
  ikone: { sirina: 9, visina: 9, kadrova: 4, crtaj: sucelje.nacrtajIkonu },
  'kulen-mjerac': { ...sucelje.KULEN_DUGI, kadrova: 2, crtaj: sucelje.nacrtajDugiKulen },
  'kulen-rez': { sirina: 4, visina: 9, crtaj: sucelje.nacrtajRez },
  oblacic: { sirina: 13, visina: 13, crtaj: sucelje.nacrtajOblacic },
  'rep-razgovora': { sirina: 11, visina: 6, crtaj: sucelje.nacrtajRep },
  dalje: { sirina: 7, visina: 4, crtaj: sucelje.nacrtajDalje },
};

// Svaki lik iz likovi.json dobije tijelo za mapu i portret za razgovor.
const izgledi = Object.entries(likovi).map(([ime, lik]) => [ime, lik.izgled as Izgled] as const);
for (const [ime, izgled] of izgledi) {
  SLIKE[`portret-${ime}`] = {
    sirina: 32,
    visina: 32,
    kadrova: 2,
    crtaj: (p, kadar) => (izgled.majmun ? zhangjiajie.nacrtajPortretMajmuna(p, kadar) : nacrtajPortret(p, izgled, kadar)),
  };
  if (ime !== 'mate') {
    SLIKE[`lik-${ime}`] = {
      sirina: 16,
      visina: 24,
      kadrova: 4,
      crtaj: (p, kadar) => (izgled.majmun ? zhangjiajie.nacrtajMajmuna(p, kadar) : nacrtajOsobu(p, izgled, kadar)),
    };
  }
}

tokio.PROLAZNICI.forEach((izgled, i) => {
  SLIKE[`prolaznik-${i}`] = { sirina: 16, visina: 24, kadrova: 4, crtaj: (p, kadar) => nacrtajOsobu(p, izgled, kadar) };
});

tokio.PROLAZNICI.forEach((_, i) => {
  SLIKE[`biciklist-${i}`] = { ...peking.BICIKLIST, kadrova: 2, crtaj: (p, kadar) => peking.nacrtajBiciklista(p, kadar, i) };
});

// Robot nije osoba, pa se crta sam.
SLIKE['lik-robot']!.crtaj = sangaj.nacrtajRobota;
SLIKE['portret-robot']!.crtaj = sangaj.nacrtajPortretRobota;

// Mate u razgovoru nosi isto što i na mapi.
SLIKE['portret-mate']!.crtaj = (p, kadar) => nacrtajPortretMate(p, kadar, odabrana());

for (const [ime, { naStriku }] of Object.entries(STILOVI)) {
  SLIKE[`odjeca-${ime}`] = { sirina: 22, visina: 26, crtaj: naStriku };
}

for (const ime of vitrina.IMENA_SLIKA) {
  const { sirina, visina } = vitrina.OKVIR;
  SLIKE[`slika-${ime}`] = { sirina, visina, crtaj: (p) => vitrina.nacrtajUokvireno(p, ime) };
}

/** Učitava PNG zamjene koje postoje u public/slike. */
export function ucitajZamjene(scena: Phaser.Scene): void {
  for (const ime of slike) {
    const slika = SLIKE[ime];
    if (!slika) {
      console.warn(`Slika "${ime}.png" se ne koristi: igra nema sliku s tim imenom.`);
      continue;
    }
    const putanja = `slike/${ime}.png`;
    if (slika.kadrova) {
      scena.load.spritesheet(ime, putanja, { frameWidth: slika.sirina, frameHeight: slika.visina });
    } else {
      scena.load.image(ime, putanja);
    }
  }
}

/** Crta kodom sve slike za koje nije učitan PNG. */
export function nacrtajOstale(scena: Phaser.Scene): void {
  for (const [ime, slika] of Object.entries(SLIKE)) {
    if (scena.textures.exists(ime)) continue;
    const kadrova = slika.kadrova ?? 1;
    const tekstura = scena.textures.createCanvas(ime, slika.sirina * kadrova, slika.visina)!;
    for (let i = 0; slika.kadrova && i < kadrova; i++) tekstura.add(i, 0, i * slika.sirina, 0, slika.sirina, slika.visina);
    nacrtajKadrove(tekstura, slika);
  }
}

function nacrtajKadrove(tekstura: Phaser.Textures.CanvasTexture, slika: Slika): void {
  const platno = new Platno(tekstura.context);
  tekstura.context.clearRect(0, 0, tekstura.width, tekstura.height);
  for (let i = 0; i < (slika.kadrova ?? 1); i++) platno.pomaknuto(i * slika.sirina, 0, (p) => slika.crtaj(p, i));
  tekstura.refresh();
}

/** Nakon presvlačenja: ista slika, pa se Mate promijeni odmah i svugdje. PNG zamjena ostaje kakva jest. */
export function presvuciMatu(scena: Phaser.Scene): void {
  for (const ime of ['mate', 'portret-mate', 'mate-bicikl']) {
    const tekstura = scena.textures.get(ime);
    if ('context' in tekstura) nacrtajKadrove(tekstura as Phaser.Textures.CanvasTexture, SLIKE[ime]!);
  }
}

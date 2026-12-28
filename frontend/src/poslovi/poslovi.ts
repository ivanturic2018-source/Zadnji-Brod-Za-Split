import type { ImeMjesta } from '../sustavi/mjesta';
import { Automat } from './Automat';
import { Bambus } from './Bambus';
import { Etikete } from './Etikete';
import { Gume } from './Gume';
import { Keksi } from './Keksi';
import { Lopata } from './Lopata';
import { Metla } from './Metla';
import { Mreze } from './Mreze';
import { Narudzbe } from './Narudzbe';
import { Nosac } from './Nosac';
import { Opeke } from './Opeke';
import type { Okruzenje, Posao } from './Posao';
import { Rezanci } from './Rezanci';
import { Staklo } from './Staklo';
import { Zmaj } from './Zmaj';
import { Vezanje } from './Vezanje';

const POSLOVI: Partial<Record<ImeMjesta, new (okruzenje: Okruzenje) => Posao>> = {
  tokio: Automat,
  drift: Gume,
  fuji: Lopata,
  kyoto: Metla,
  nara: Keksi,
  osaka: Narudzbe,
  sangaj: Etikete,
  peking: Zmaj,
  zid: Opeke,
  xian: Rezanci,
  chengdu: Bambus,
  chongqing: Nosac,
  zhangjiajie: Staklo,
  guilin: Mreze,
  'hong-kong': Vezanje,
};

export function napraviPosao(mjesto: ImeMjesta, okruzenje: Okruzenje): Posao {
  const Vrsta = POSLOVI[mjesto];
  if (!Vrsta) throw new Error(`Mjesto "${mjesto}" nema sitni posao.`);
  return new Vrsta(okruzenje).postavi();
}

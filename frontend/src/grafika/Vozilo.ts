import type Phaser from 'phaser';
import type { ImeLika } from '../sustavi/razgovori';

export type VrstaVozila = 'metro' | 'brzi-vlak' | 'zicara' | 'bus' | 'riksa' | 'lokalni-vlak' | 'trajekt' | 'kabina' | 'brzi-vlak-kina' | 'trokolica-vozi' | 'sanjke' | 'spavaci-vlak' | 'bus-brda' | 'vlak-jug' | 'vlak-zgrada' | 'stakleno-dizalo' | 'minibus';

/** Ono što scene traže od svakog vozila. */
export interface Vozilo extends Phaser.GameObjects.Container {
  /** Vodoravni položaj lika na ekranu, za strelicu razgovora. */
  gdje(tko: ImeLika): number | undefined;
  uspavajMatu(): void;
  /** Poziva se svaki kadar. */
  osvjezi(dt: number): void;
}

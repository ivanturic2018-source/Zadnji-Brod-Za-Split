import type Phaser from 'phaser';
import { manjePokreta } from '../sustavi/ekran';
import { OSNOVNE } from './palete';
import type { Platno } from './platno';

const SLOVA = [0, 0, 1];
const TRAJANJE = 2600;
/** Koliko se slova dignu i odnesu udesno. */
const PUT = { x: 11, y: 19 };

/** Z s tamnim rubom, da se vidi i na nebu i na zidu. Kadar 0 je malo, 1 veliko. */
export const SLOVO = { sirina: 9, visina: 9 };
export function nacrtajSlovo(p: Platno, kadar: number): void {
  const d = kadar ? 7 : 5;
  const [x, y] = [Math.floor((9 - d) / 2), 8 - d];
  p.r(x - 1, y - 1, d + 2, d + 2, OSNOVNE.obrub).r(x, y, d, 1, '#fffaf0').r(x, y + d - 1, d, 1, '#fffaf0');
  for (let i = 1; i < d - 1; i++) p.r(x + d - 1 - i, y + i, 1, 1, '#fffaf0');
}

/**
 * Slova koja se dižu iznad onoga tko hrče; (x, y) je mjesto uz usta.
 * Uz manje pokreta stoje u zraku.
 */
export function dodajHrkanje(scena: Phaser.Scene, x: number, y: number, dubina = 0): Phaser.GameObjects.Container {
  const mirno = manjePokreta();
  const slova = SLOVA.map((slovo, i) => {
    const dio = mirno ? i / SLOVA.length : 0;
    return scena.add.image(Math.round(PUT.x * dio), Math.round(-PUT.y * dio), 'slovo-hrkanja', slovo).setOrigin(0.5, 1).setAlpha(mirno ? 1 : 0);
  });
  const oblak = scena.add.container(x, y, slova).setDepth(dubina);
  if (mirno) return oblak;
  const pokreti = slova.map((slovo, i) =>
    scena.tweens.addCounter({
      from: 0,
      to: 1,
      duration: TRAJANJE,
      delay: (i * TRAJANJE) / SLOVA.length,
      repeat: -1,
      onUpdate: (pokret) => {
        const t = pokret.getValue() ?? 0;
        slovo.setPosition(Math.round(PUT.x * t + Math.sin(t * 9) * 2), Math.round(-PUT.y * t)).setAlpha(Math.min(1, t * 6, (1 - t) * 4));
      },
    }),
  );
  oblak.once('destroy', () => pokreti.forEach((pokret) => pokret.stop()));
  return oblak;
}

/** Gdje su usta na slici iz spavac.ts, u koordinatama scene. */
export function ustaSpavaca({ x, y, width, height, texture }: Phaser.GameObjects.Sprite): [number, number] {
  const [ustaX, ustaY] = texture.key === 'spavac-chengdu' ? [33, height - 18] : [17, height - 27];
  return [x - width / 2 + ustaX, y - height + ustaY];
}

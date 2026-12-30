/**
 * Builds the repeating parts of the skyline as SVG path strings. This runs at build time, so visitors
 * download only the finished drawing. Coordinates are in the drawing's 1440 x 560 box.
 */

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h-${w}z`;

/** A repeatable "random" number from 0 to 1, so that every build draws the same city. */
const noise = (n: number) => {
  const s = Math.sin(n * 91.7) * 4375.5;
  return s - Math.floor(s);
};

/** The pale row of buildings at the back. */
export function farCity(): string {
  let d = '';
  for (let i = 0, x = -60; x < 1500; i++) {
    const w = 38 + Math.floor(noise(i) * 40);
    const h = 58 + Math.floor(noise(i + 50) * 80);
    d += rect(x, 440 - h, w + 1, h); // 1px overlap hides seams between buildings
    x += w;
  }
  return d;
}

/** Window grids: left, top, columns, rows. Each one sits on a building drawn in Skyline.astro. */
type Grid = readonly [left: number, top: number, columns: number, rows: number];

/** Buildings that the train passes in front of. */
const BEHIND_TRAIN: Grid[] = [
  [264, 262, 4, 11], [392, 240, 4, 12], [336, 308, 3, 8], [554, 276, 4, 9], [1006, 312, 4, 7], [1160, 178, 5, 17], [818, 330, 5, 6],
];
/** Buildings that hide the train as it passes. */
const BEFORE_TRAIN: Grid[] = [[1086, 230, 3, 13], [914, 150, 4, 18], [1258, 318, 5, 6]];

export function windows(where: 'behind train' | 'before train'): string {
  let d = '';
  for (const [left, top, columns, rows] of where === 'behind train' ? BEHIND_TRAIN : BEFORE_TRAIN) {
    for (let c = 0; c < columns; c++) {
      for (let r = 0; r < rows; r++) {
        const lit = noise(left + c * 11 + r * 3) > 0.42;
        if (lit) d += rect(left + c * 11, top + r * 15, 5, 8);
      }
    }
  }
  return d;
}

/** The track that carries the train on from the bridge, past every building, and off to the right. */
export function track(): string {
  let d = rect(600, 410, 960, 5);
  for (let x = 806; x < 1560; x += 34) d += rect(x, 414, 5, 30);
  return d;
}

/** The Longfellow Bridge: deck, arches, and its two pairs of "salt and pepper" towers. */
export function bridge(): string {
  let d = rect(-60, 410, 700, 16);
  for (let i = 0; i < 5; i++) {
    const x = -60 + i * 122;
    d += `M${x} 424h122v36a52 30 0 0 0-104 0h-18z${rect(x - 3, 424, 24, 56)}`;
  }
  d += rect(547, 424, 24, 56);
  for (const pier of [306, 428]) {
    for (const x of [pier - 16, pier + 10]) {
      d += `${rect(x, 362, 18, 62)}M${x - 3} 364h24v-6h-24zM${x + 1} 358a8 10 0 0 1 16 0zM${x + 7} 349v-9h4v9z`;
    }
  }
  return d;
}

/** The far bank and the Esplanade's trees. */
export function trees(): string {
  let d = 'M560 442v-32h140l60 18h740v14z';
  for (let i = 0; i < 29; i++) {
    const x = 700 + i * 27 + noise(i) * 10;
    const r = 13 + noise(i + 9) * 9;
    d += `M${(x - r).toFixed(1)} 432a${r.toFixed(1)} ${(r * 1.15).toFixed(1)} 0 0 1 ${(r * 2).toFixed(1)} 0z`;
  }
  return d;
}

export function stars(): string {
  return Array.from(
    { length: 46 },
    (_, i) => `M${Math.floor(noise(i + 5) * 1440)} ${30 + Math.floor(noise(i + 300) * 190)}h.01`,
  ).join('');
}

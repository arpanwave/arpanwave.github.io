/**
 * Every shape is a list of points: x, y, z and brightness. All shapes hold the
 * same number of points, so each particle has a place to go in every one.
 */
export type Shape = Float32Array;

const TAU = Math.PI * 2;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

function build(count: number, place: (i: number) => [number, number, number, number]): Shape {
  const out = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) out.set(place(i), i * 4);
  return out;
}

/** Shuffle so neighbours in one shape scatter across the next. */
function shuffle(shape: Shape): Shape {
  for (let i = shape.length / 4 - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    for (let k = 0; k < 4; k++) {
      const t = shape[i * 4 + k];
      shape[i * 4 + k] = shape[j * 4 + k];
      shape[j * 4 + k] = t;
    }
  }
  return shape;
}

export const GLOBE_RADIUS = 2.15;

export function globe(count: number): Shape {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const surface = Math.floor(count * 0.86);
  return build(count, (i) => {
    if (i >= surface) {
      // A tilted ring of stars around the globe
      const a = rand(0, TAU);
      const r = GLOBE_RADIUS * (1.36 + Math.pow(Math.random(), 2) * 0.3);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      return [x, x * 0.34 + rand(-0.02, 0.02), z, rand(0.15, 0.6)];
    }
    const y = 1 - (2 * (i + 0.5)) / surface;
    const ring = Math.sqrt(1 - y * y);
    const a = i * golden;
    const x = Math.cos(a) * ring;
    const z = Math.sin(a) * ring;
    // Layered waves make patches that read as land and sea.
    const n =
      Math.sin(x * 2.9 + 1.3) * Math.cos(y * 3.1 - 0.4) +
      Math.sin(z * 3.3 + y * 2.1) * 0.8 +
      Math.sin((x + z) * 6.1 + y * 5) * 0.32 +
      Math.sin(y * 11 + x * 9) * 0.14;
    const land = n > 0.28;
    const r = GLOBE_RADIUS * (land ? 1.012 : 1);
    return [x * r, y * r, z * r, land ? rand(0.6, 1) : 0.11];
  });
}

type Part = { w: number; at: () => [number, number, number, number] };

/** Picks a part in proportion to its weight, then a random point on it. */
function fromParts(count: number, parts: Part[]): Shape {
  const total = parts.reduce((s, p) => s + p.w, 0);
  const ends = parts.map(((sum) => (p: Part) => (sum += p.w / total))(0));
  return shuffle(
    build(count, (i) => {
      const u = (i + 0.5) / count;
      return parts[Math.max(0, ends.findIndex((e) => u <= e))].at();
    }),
  );
}

const fill = (x: number, y: number, w: number, h: number, z: number, b: number, weight = 1): Part => ({
  w: w * h * weight,
  at: () => [rand(x, x + w), rand(y, y + h), z + rand(-0.02, 0.02), b * rand(0.7, 1)],
});

const line = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, b: number, weight = 0.12): Part => ({
  w: Math.hypot(bx - ax, by - ay, bz - az) * weight,
  at: () => {
    const t = Math.random();
    const j = () => rand(-0.014, 0.014);
    return [ax + (bx - ax) * t + j(), ay + (by - ay) * t + j(), az + (bz - az) * t + j(), b];
  },
});

const frame = (x: number, y: number, w: number, h: number, z: number, b: number, weight?: number): Part[] => [
  line(x, y, z, x + w, y, z, b, weight),
  line(x + w, y, z, x + w, y + h, z, b, weight),
  line(x + w, y + h, z, x, y + h, z, b, weight),
  line(x, y + h, z, x, y, z, b, weight),
];

/** Interface: a browser window in layers, with a pointer in front. */
export function browser(count: number): Shape {
  // The pointer, as a polygon filled by rejection
  const arrow = [[0, 0], [0, -0.98], [0.23, -0.76], [0.4, -1.12], [0.56, -1.05], [0.4, -0.69], [0.71, -0.69]];
  const inside = (x: number, y: number) => {
    let hit = false;
    for (let i = 0, j = arrow.length - 1; i < arrow.length; j = i++) {
      const [xi, yi] = arrow[i];
      const [xj, yj] = arrow[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  const pointer: Part = {
    w: 0.95,
    at: () => {
      for (;;) {
        const x = rand(0, 0.71);
        const y = rand(-1.12, 0);
        if (inside(x, y)) return [1.05 + x, -0.35 + y, 0.95 + rand(-0.05, 0.05), 0.8];
      }
    },
  };
  return fromParts(count, [
    ...frame(-2.5, -1.7, 5, 3.4, 0, 1, 0.16),
    ...frame(-2.5, -1.7, 5, 3.4, -0.3, 0.3, 0.08),
    fill(-2.5, -1.7, 5, 3.4, 0, 0.1, 0.16),
    line(-2.5, 1.28, 0, 2.5, 1.28, 0, 0.7),
    ...[-2.24, -2.02, -1.8].map((x) => fill(x, 1.43, 0.12, 0.12, 0.05, 1, 6)),
    fill(-1.2, 1.41, 2.6, 0.16, 0.05, 0.3, 0.8),
    // Headline, text and button
    fill(-2.15, 0.62, 1.9, 0.24, 0.3, 1, 1.4),
    fill(-2.15, 0.36, 1.5, 0.09, 0.3, 0.45, 1.4),
    fill(-2.15, 0.17, 1.7, 0.09, 0.3, 0.45, 1.4),
    fill(-2.15, -0.28, 0.75, 0.24, 0.3, 0.95, 1.6),
    // Picture and cards
    ...frame(0.2, -0.3, 1.95, 1.3, 0.2, 0.9),
    fill(0.2, -0.3, 1.95, 1.3, 0.2, 0.24, 0.55),
    ...[-2.15, -0.66, 0.83].flatMap((x) => [
      ...frame(x, -1.42, 1.32, 0.8, 0.3, 0.8),
      fill(x, -1.42, 1.32, 0.8, 0.3, 0.2, 0.5),
      fill(x + 0.14, -1.22, 0.8, 0.09, 0.34, 0.7, 1.2),
    ]),
    pointer,
  ]);
}

/** API: a pair of thick curly braces with the payload between them. */
export function braces(count: number): Shape {
  const H = 1.75;
  // Centre line of a right-facing brace, t from -1 (bottom) to 1 (top)
  const curve = (t: number): [number, number] => {
    const a = Math.abs(t);
    const tip = Math.exp(-a * 11) * 0.52;
    const end = Math.pow(a, 9) * 0.62;
    return [end - tip, t * H];
  };
  const brace = (side: number): Part => ({
    w: 1,
    at: () => {
      const [x, y] = curve(rand(-1, 1));
      // A tube around the line, brightest on its skin
      const ang = rand(0, TAU);
      const r = 0.2 * Math.sqrt(rand(0.5, 1));
      return [side * (x - 1.75) + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.5, Math.sin(ang) * r * 1.7, rand(0.45, 1)];
    },
  });
  const ball = (x: number): Part => ({
    w: 0.14,
    at: () => {
      const u = rand(-1, 1);
      const a = rand(0, TAU);
      const s = Math.sqrt(1 - u * u) * 0.25;
      return [x + Math.cos(a) * s, u * 0.25, Math.sin(a) * s, rand(0.7, 1)];
    },
  });
  return fromParts(count, [brace(1), brace(-1), ball(-0.78), ball(0), ball(0.78)]);
}

/** Data: a database drum in three tiers, with messages streaming round it. */
export function database(count: number): Shape {
  const R = 1.5;
  const parts: Part[] = [];
  for (const y of [-1.25, 0, 1.25]) {
    const half = 0.46;
    parts.push({
      w: 1,
      at: () => {
        const a = rand(0, TAU);
        return [Math.cos(a) * R, y + rand(-half, half), Math.sin(a) * R, rand(0.2, 0.42)];
      },
    });
    for (const edge of [-half, half]) {
      parts.push({
        w: 0.55,
        at: () => {
          const a = rand(0, TAU);
          const r = R + rand(-0.025, 0.025);
          return [Math.cos(a) * r, y + edge + rand(-0.018, 0.018), Math.sin(a) * r, 1];
        },
      });
    }
    parts.push({
      w: 0.5,
      at: () => {
        const a = rand(0, TAU);
        const r = R * Math.sqrt(Math.random());
        return [Math.cos(a) * r, y + half, Math.sin(a) * r, 0.22];
      },
    });
  }
  parts.push({
    w: 0.9,
    at: () => {
      const a = rand(0, TAU);
      const lane = Math.floor(rand(0, 3));
      const r = 2.1 + lane * 0.2;
      const on = Math.sin(a * 9 + lane * 2) > 0.2;
      return [Math.cos(a) * r, Math.sin(a * 2 + lane) * 0.18, Math.sin(a) * r, on ? 0.9 : 0.08];
    },
  });
  return fromParts(count, parts);
}

/** Infrastructure: a block of containers, a few of them lit up. */
export function containers(count: number): Shape {
  const parts: Part[] = [];
  const s = 0.5;
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        const n = Math.abs(Math.sin(x * 12.99 + y * 78.23 + z * 37.72) * 43758.55) % 1;
        if (y === 1 && n < 0.35) continue;
        const lit = n > 0.66;
        const b = lit ? 1 : 0.42;
        const c = [x * 1.3, y * 1.3, z * 1.3];
        for (const u of [-s, s]) {
          for (const v of [-s, s]) {
            parts.push(line(c[0] - s, c[1] + u, c[2] + v, c[0] + s, c[1] + u, c[2] + v, b));
            parts.push(line(c[0] + u, c[1] - s, c[2] + v, c[0] + u, c[1] + s, c[2] + v, b));
            parts.push(line(c[0] + u, c[1] + v, c[2] - s, c[0] + u, c[1] + v, c[2] + s, b));
          }
        }
        parts.push({
          w: lit ? 0.85 : 0.3,
          at: () => {
            const p = [rand(-s, s), rand(-s, s), rand(-s, s)];
            p[Math.floor(rand(0, 3))] = Math.random() < 0.5 ? -s : s;
            return [c[0] + p[0], c[1] + p[1], c[2] + p[2], lit ? 0.5 : 0.14];
          },
        });
      }
    }
  }
  return fromParts(count, parts);
}

// Small geometry helpers for the drawn cats, rooms and places: smooth outlines from a few points.
export type Pt = [number, number] | [number, number, 's'];

const n = (v: number) => String(Math.round(v * 10) / 10);
const xy = (x: number, y: number) => `${n(x)} ${n(y)}`;

/** Closed smooth outline through the points. A point marked 's' is a sharp corner (an ear tip, a tuft). */
export function blob(p: Pt[], k = 1): string {
  const m = p.length;
  const at = (i: number) => p[(i + m) % m];
  let d = `M${xy(p[0][0], p[0][1])}`;
  for (let i = 0; i < m; i++) d += seg(at(i - 1), at(i), at(i + 1), at(i + 2), k);
  return `${d}Z`;
}

/** Open smooth line through the points. */
export function line(p: Pt[], k = 1): string {
  let d = `M${xy(p[0][0], p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) d += seg(p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)], k);
  return d;
}

function seg(p0: Pt, p1: Pt, p2: Pt, p3: Pt, k: number) {
  const c1 = p1[2] ? [p1[0] + (p2[0] - p1[0]) / 3, p1[1] + (p2[1] - p1[1]) / 3] : [p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k];
  const c2 = p2[2] ? [p2[0] - (p2[0] - p1[0]) / 3, p2[1] - (p2[1] - p1[1]) / 3] : [p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k];
  return `C${xy(c1[0], c1[1])} ${xy(c2[0], c2[1])} ${xy(p2[0], p2[1])}`;
}

/** Points along an open smooth curve. */
export function sample(p: Pt[], count: number): [number, number][] {
  const out: [number, number][] = [];
  const s = p.length - 1;
  for (let j = 0; j <= count; j++) {
    const t = (j / count) * s;
    const i = Math.min(s - 1, Math.floor(t));
    const u = t - i;
    const [a, b, c, e] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(s, i + 2)]];
    const q = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * u * u * u);
    out.push([q(0), q(1)]);
  }
  return out;
}

const lerpAt = (w: number[], t: number) => {
  const x = t * (w.length - 1);
  const i = Math.min(w.length - 2, Math.floor(x));
  return w[i] + (w[i + 1] - w[i]) * (x - i);
};

/** A limb or a tail: a curve with a width that changes along the way, round at both ends. */
export function ribbonPts(p: Pt[], w: number[], count = 9): Pt[] {
  const s = sample(p, count);
  const L: Pt[] = [];
  const R: Pt[] = [];
  s.forEach(([x, y], i) => {
    const [a, b] = [s[Math.max(0, i - 1)], s[Math.min(count, i + 1)]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, ny] = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    const r = lerpAt(w, i / count);
    L.push([x + nx * r, y + ny * r]);
    R.push([x - nx * r, y - ny * r]);
  });
  const cap = (from: [number, number], to: [number, number], r: number) => {
    const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
    return [54, 18, -18, -54].map((d) => {
      const t = ang + (d * Math.PI) / 180;
      return [to[0] + Math.cos(t) * r, to[1] + Math.sin(t) * r] as Pt;
    });
  };
  return [...L.slice(1, -1), ...cap(s[count - 1], s[count], lerpAt(w, 1)), ...R.slice(1, -1).reverse(), ...cap(s[1], s[0], lerpAt(w, 0))];
}
export const ribbon = (p: Pt[], w: number[], count = 9): string => blob(ribbonPts(p, w, count));

/** The same points mirrored around a vertical line. */
export const mirror = (p: Pt[], axis = 0): Pt[] => p.map((q) => (q[2] ? [2 * axis - q[0], q[1], 's'] : [2 * axis - q[0], q[1]]) as Pt);
/** Right half given top to bottom: returns the whole symmetric outline. */
export const symmetric = (right: Pt[]): Pt[] => [...right, ...mirror(right.slice(1, -1)).reverse()];

/** The same "random" numbers every time, so a drawing never changes between two renders. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Even steps along a closed outline, each with the direction that points outwards. */
export function walkAlong(p: Pt[], step: number): { x: number; y: number; nx: number; ny: number }[] {
  const dense = sample([...p, p[0]], p.length * 16);
  let total = 0;
  for (let i = 1; i < dense.length; i++) total += Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]);
  const count = Math.max(8, Math.round(total / step));
  const each = total / count;
  const pts: [number, number][] = [dense[0]];
  let left = each;
  for (let i = 1; i < dense.length; i++) {
    let [ax, ay] = dense[i - 1];
    const [bx, by] = dense[i];
    let len = Math.hypot(bx - ax, by - ay);
    while (len >= left && pts.length < count) {
      const t = left / len;
      ax += (bx - ax) * t;
      ay += (by - ay) * t;
      pts.push([ax, ay]);
      len -= left;
      left = each;
    }
    left -= len;
  }
  let area = 0;
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length];
    area += a[0] * b[1] - b[0] * a[1];
  });
  const dir = area > 0 ? 1 : -1;
  return pts.map(([x, y], i) => {
    const [a, b] = [pts[(i - 1 + pts.length) % pts.length], pts[(i + 1) % pts.length]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { x, y, nx: (dir * (b[1] - a[1])) / len, ny: (-dir * (b[0] - a[0])) / len };
  });
}

// ---------- colors ----------
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** A color between two colors: 0 = the first, 1 = the second. */
export const mix = (a: string, b: string, t: number) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
/** How light a color is, 0 to 1. */
export const lum = (h: string) => {
  const [r, g, b] = rgb(h);
  return (0.3 * r + 0.59 * g + 0.11 * b) / 255;
};

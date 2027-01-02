import type { Pt } from './geom';
import { Drawn, Limb, Pose, PoseName, POSES } from './poses';

// Not Octocat, the cat with eight legs. They are ordinary cat legs with ordinary paws, only twice as many: every pose is the
// normal one plus the legs it is missing. Walking on eight needs a longer cat, so his back is stretched for that.

/** the back half of a cat that faces left, moved further back */
const longer = (by: number, from: number) => (x: number) => x + by * Math.min(1, Math.max(0, (x - from) / 60));

function eight(g: Drawn, name: PoseName): Pose {
  const P = POSES[g][name];
  const N = g !== 'realistic';
  // Realistic legs are a bit slimmer
  const k = N ? 1 : 0.9;
  const leg = (p: Pt[], w: number[], paw: [number, number, number], more: Partial<Limb> = {}): Limb => ({ p, w: w.map((v) => v * k), paw, ...more });
  const up = { up: true };
  const G = P.ground;

  switch (name) {
    // two more on each side, knees out, all paws on the floor
    case 'sit':
    case 'back':
    case 'wash':
    case 'wave': {
      const y = N ? 0 : -8;
      const out = (s: 1 | -1, high: boolean): Limb => {
        const X = (d: number) => 108 + s * d;
        return high
          ? leg([[X(38), 176 + y], [X(76), 170 + y], [X(103), 190 + y], [X(111), 222]], [14, 13, 12.5, 12], [X(112), G - 1, 0.92])
          : leg([[X(44), 200], [X(68), 202], [X(80), 214], [X(82), 226]], [13, 12.5, 12, 12], [X(83), G + 1, 0.92]);
      };
      const tail: Pt[] = [[140, 206], [176, 186], [196, 158], [214, 138], [234, 144]];
      return {
        ...P,
        tail: name === 'back' ? P.tail : tail,
        // waving, the arm is one of the eight
        far: name === 'wave' ? [out(1, true), out(-1, false), out(1, false), leg([[78, 186 + y], [36, 188 + y], [6, 198 + y], [-3, 222]], [13, 12.5, 12, 12], [-4, G - 1, 0.92])] : [out(-1, true), out(1, true), out(-1, false), out(1, false)],
        shadow: [108, 118],
      };
    }
    // four paws peek out on this side
    case 'loaf': {
      const [a, b] = P.near;
      const step = b.paw[0] - a.paw[0];
      const more = [2, 3].map((i) => ({ ...b, p: b.p.map(([x, y]) => [x + step * (i - 1), y - 1] as Pt), paw: [b.paw[0] + step * (i - 1), b.paw[1] - 1, 1] as [number, number, number] }));
      return { ...P, near: [a, b, ...more], tail: [[232, 160], [258, 154], [272, 130], [266, 104], [250, 98]], tailFront: false, lines: P.lines.slice(0, 1) };
    }
    case 'walk':
    case 'step':
    case 'sniff':
    case 'walk2': {
      const back = longer(74, 130);
      const move = (p: Pt[]): Pt[] => p.map(([x, y]) => [back(x), y] as Pt);
      const top = N ? 178 : 158;
      const s = name === 'step' ? 0 : name === 'walk2' ? -1 : 1;
      // four near legs, and the four far ones in the gaps between them; neighbors step in opposite ways
      const row = (xs: number[], dir: number, paw: number, dy: number) =>
        xs.map((x, i) => {
          const d = (i % 2 ? -1 : 1) * dir * s * 5;
          return leg([[x, top], [x + d * 0.4, top + (G - top) * 0.5], [x + d, G - 13]], [i === 3 ? 19 : 16, 13.5, 12], [x + d - 4, G + dy, paw], { side: -1 });
        });
      return {
        ...P,
        box: [P.box[0] + 74, P.box[1]],
        torso: move(P.torso),
        tail: P.tail.map(([x, y]) => [x + 74, y] as Pt),
        near: row([108, 164, 220, 276], -1, 0.96, 2),
        far: row([136, 192, 248, 299], 1, 0.9, -2),
        lines: N ? ['M262 150 Q253 166 262 180'] : ['M262 132 Q252 150 262 168'],
        shadow: [P.shadow[0] + 38, P.shadow[1] + 40],
      };
    }
    // four reach forward, four stay behind
    case 'stretch': {
      const back = longer(34, 160);
      const top = N ? 0 : -12;
      const hind = (x: number, dy: number, paw: number) => leg([[x, 140 + top], [x + 3, 166 + top / 2], [x + 5, 185]], [17, 14.5, 12.5], [x, G + dy, paw], { side: -1 });
      return {
        ...P,
        box: [P.box[0] + 34, P.box[1]],
        torso: P.torso.map(([x, y]) => [back(x), y] as Pt),
        tail: P.tail.map(([x, y]) => [x + 34, y] as Pt),
        near: [P.near[0], leg([[190, 160 + top], [150, 180], [112, 189]], [14, 13.5, 13], [99, G + 2, 0.96], { side: -1 }), hind(N ? 238 : 222, 2, 0.96), hind(N ? 284 : 264, 2, 1)],
        far: [P.far[0], leg([[180, 160 + top], [120, 180], [84, 185]], [13, 12.5, 12], [N ? 74 : 78, G - 4, 0.9], { side: -1 }), hind(N ? 214 : 200, -2, 0.9), hind(N ? 261 : 243, -2, 0.9)],
        lines: [],
        shadow: [P.shadow[0] + 14, P.shadow[1] + 18],
      };
    }
    // up on two legs, six paws in the air
    case 'reach': {
      const c = N ? 126 : 118;
      const y = N ? 0 : -16;
      return {
        ...P,
        tail: [[c + 30, 262], [c + 62, 280], [c + 96, 282], [c + 122, 270], [c + 130, 252]],
        far: [
          P.far[0],
          leg([[c - 22, 216 + y], [c - 62, 222 + y], [c - 94, 204 + y], [c - 104, 184 + y]], [14, 13, 12.5, 12.5], [c - 107, 174 + y, 0.94], up),
          leg([[c + 22, 216 + y], [c + 60, 224 + y], [c + 92, 210 + y], [c + 103, 192 + y]], [14, 13, 12.5, 12.5], [c + 107, 182 + y, 0.94], up),
          leg([[c - 24, 240 + y], [c - 58, 254 + y], [c - 86, 246 + y]], [14, 13, 12.5], [c - 96, 238 + y, 0.9], up),
          leg([[c + 24, 240 + y], [c + 56, 256 + y], [c + 82, 250 + y]], [14, 13, 12.5], [c + 92, 242 + y, 0.9], up),
        ],
        shadow: [P.shadow[0], P.shadow[1] + 14],
      };
    }
    // four paws over the edge
    case 'perch': {
      const [a, b] = P.near;
      const at = (l: Limb, x: number): Limb => ({ ...l, p: l.p.map(([px, py]) => [px + x - l.paw[0], py] as Pt), paw: [x, l.paw[1], l.paw[2]] });
      return { ...P, near: [a, at(b, N ? 104 : 101), at(b, N ? 150 : 144), at(b, N ? 196 : 187)] };
    }
    // on his back: a whole bouquet of paws
    case 'belly': {
      const y = N ? 0 : -8;
      const air = (x: number, h: number, lean: number, paw: number) => leg([[x, 136 + y], [x + lean * 0.4, h + 24 + y], [x + lean, h + 10 + y]], [14, 13, 12.5], [x + lean, h + y, paw], up);
      return {
        ...P,
        near: [air(140, 98, -6, 0.92), air(172, 82, 0, 0.94), air(205, 82, 6, 0.94), air(236, 98, 14, 0.94)],
        far: [air(156, 58, -4, 0.86), air(188, 46, 1, 0.86), air(222, 56, 9, 0.86), air(246, 74, 32, 0.86)],
      };
    }
    // asleep: a neat row of paws under his chin
    case 'curl':
      return P;
  }
}

const made: Partial<Record<string, Pose>> = {};
/** The pose this cat takes: everyone shares the same ones, Not Octocat has four more legs in his. */
export const poseOf = (g: Drawn, pose: PoseName, L: { eight?: boolean }): Pose => (L.eight ? (made[`${g}${pose}`] ??= eight(g, pose)) : POSES[g][pose]);

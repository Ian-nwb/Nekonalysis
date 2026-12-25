// Merges the touching parts of every pose into one outline and writes src/art/outlines.ts.
// Only needed after changing src/art/poses.ts or src/art/parts.ts:
//   npm i --no-save paper && npx tsx scripts/build-outlines.ts
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { blob } from '../src/art/geom';
import { bodyParts, BUILDS, locks, MOTMOT, shaggyParts } from '../src/art/parts';
import { Drawn, HEADS, PoseName, POSES } from '../src/art/poses';

const paper = createRequire(process.env.PAPER ?? import.meta.url)('paper/dist/paper-core');
paper.setup(new paper.Size(10, 10));

const r1 = (v: number) => String(Math.round(v * 10) / 10).replace(/^(-?)0\./, '$1.');
/** short relative commands, one decimal */
function compact(path: any): string {
  const subs = path.children ?? [path];
  let d = '';
  for (const s of subs) {
    const segs = s.segments;
    let [x, y] = [Math.round(segs[0].point.x * 10) / 10, Math.round(segs[0].point.y * 10) / 10];
    d += `M${r1(x)} ${r1(y)}`;
    for (let i = 0; i < segs.length; i++) {
      const a = segs[i];
      const b = segs[(i + 1) % segs.length];
      const at = (p: any, h?: any) => [p.x + (h?.x ?? 0), p.y + (h?.y ?? 0)];
      const to = [Math.round(b.point.x * 10) / 10, Math.round(b.point.y * 10) / 10];
      const pts = [at(a.point, a.handleOut), at(b.point, b.handleIn), to].map(([px, py]) => `${r1(px - x)} ${r1(py - y)}`);
      const flat = Math.abs(a.handleOut.x) + Math.abs(a.handleOut.y) + Math.abs(b.handleIn.x) + Math.abs(b.handleIn.y) < 0.05;
      d += (flat ? `l${pts[2]}` : `c${pts.join(' ')}`).replace(/ -/g, '-');
      [x, y] = to;
    }
    d += 'z';
  }
  return d;
}
function unite(parts: string[]): string {
  let u = new paper.Path(parts[0]);
  for (const d of parts.slice(1)) u = u.unite(new paper.Path(d));
  // drop tiny leftover holes
  if (u.children) {
    const big = u.children.filter((c: any) => Math.abs(c.area) > 60);
    u = new paper.CompoundPath({ children: big.map((c: any) => c.clone()) });
  }
  return compact(u);
}

const paths: string[] = [];
const index: Record<string, number> = {};
const put = (key: string, parts: string[]) => {
  if (!parts.length) return;
  const d = unite(parts);
  let i = paths.indexOf(d);
  if (i < 0) i = paths.push(d) - 1;
  index[key] = i;
};
for (const g of ['normal', 'realistic'] as Drawn[]) {
  const s = g[0];
  for (const pose of Object.keys(POSES[g]) as PoseName[]) {
    for (const b of BUILDS) {
      const p = bodyParts(g, pose, b);
      put(`${s}.${pose}.${b}.near`, p.near);
      put(`${s}.${pose}.${b}.far`, p.far);
      put(`${s}.${pose}.${b}.arm`, p.arm);
      put(`${s}.${pose}.${b}.tail`, p.tail);
    }
    const m = shaggyParts(g, pose);
    put(`${s}.${pose}.motmot.near`, [...m.near.base, ...m.near.hair]);
    put(`${s}.${pose}.motmot.nearBase`, m.near.base);
    if (m.far) put(`${s}.${pose}.motmot.far`, [...m.far.base, ...m.far.hair]), put(`${s}.${pose}.motmot.farBase`, m.far.base);
    if (m.arm) put(`${s}.${pose}.motmot.arm`, [...m.arm.base, ...m.arm.hair]), put(`${s}.${pose}.motmot.armBase`, m.arm.base);
    put(`${s}.${pose}.motmot.tail`, [...m.tail.base, ...m.tail.hair]);
  }
  put(`${s}.tuftEar`, [blob(HEADS[g].ear), blob(HEADS[g].tuft, 0.9)]);
}
put('motmot.head', [blob(MOTMOT.head), ...locks(MOTMOT.cowlick), ...locks(MOTMOT.cheeks)]);
put('motmot.ear', [blob(MOTMOT.ear), ...locks(MOTMOT.earHair)]);
put('motmot.muzzle', [blob(MOTMOT.muzzle), ...locks(MOTMOT.muzzleHair)]);

const out = `// Made by scripts/build-outlines.ts. Don't edit by hand: change the poses and run the script again.
const P = [
${paths.map((d) => `  '${d}',`).join('\n')}
];
const AT: Record<string, number> = {
${Object.entries(index).map(([k, i]) => `  '${k}': ${i},`).join('\n')}
};
/** One finished outline, for example 'n.sit.slim.near' (look, pose, build, part). */
export const outline = (key: string): string => P[AT[key]] ?? '';
`;
writeFileSync(new URL('../src/art/outlines.ts', import.meta.url), out);
console.log(`${paths.length} outlines, ${(out.length / 1024).toFixed(0)} KB`);

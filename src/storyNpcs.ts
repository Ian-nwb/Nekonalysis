import type { CatLook } from './cats';
import type { LocationId } from './content/storyWorld';

// Story Mode NPCs: Chubbs' crew. Fixed named captains (Siopao, Bruno, Kiko, Pancit, Adobo, Lumpia,
// Chicharon, Halo-halo) who guard the cats, and random street cats with a random name and look, seeded so they stay the same for a duel.
export type Npc = { name: string; look: CatLook; fixed?: boolean };

const PLUM = '#4A3550';
const SOFT = '#EDE6F2';
const LIGHT_LINE = '#9A8CA8';

const base = (o: Partial<CatLook> & Pick<CatLook, 'fur' | 'shade'>): CatLook => ({
  earL: o.fur, earR: o.fur, innerEar: '#F5A9C0', tail: o.fur, feet: o.fur, patches: 'none', collar: null,
  iris: '#D9B44A', nose: '#F58BA8', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, ...o,
});

export const FIXED_NPCS: Record<string, Npc> = {
  Siopao: { name: 'Siopao', fixed: true, look: base({ fur: '#FFFDF9', shade: '#EADFEA', earL: '#F6AE68', earR: '#F6AE68', tail: '#F6AE68', patches: 'cap', cap: '#F6AE68', tom: true, iris: '#E8B23A' }) },
  Bruno: { name: 'Bruno', fixed: true, look: base({ fur: '#8F8A95', shade: '#77727E', patches: 'tabby', stripe: '#4E4A56', muzzle: '#B9B4BF', tom: true, iris: '#E3C24A' }) },
  Kiko: { name: 'Kiko', fixed: true, look: base({ fur: '#26212B', shade: '#1E1922', feet: '#FFFDF9', patches: 'tuxedo', iris: '#9BD36A', line: LIGHT_LINE, ink: SOFT, lid: SOFT, whisker: SOFT, glasses: true }) },
  Pancit: { name: 'Pancit', fixed: true, look: base({ fur: '#E8D9C4', shade: '#D6C3A8', patches: 'tabby', stripe: '#A88A66', muzzle: '#F6EDE0', iris: '#E39A4B', tom: true }) },
  Adobo: { name: 'Adobo', fixed: true, look: base({ fur: '#5A3E30', shade: '#473024', patches: 'none', iris: '#F2D14B', line: LIGHT_LINE, ink: SOFT, lid: SOFT, whisker: SOFT, tom: true }) },
  Lumpia: { name: 'Lumpia', fixed: true, look: base({ fur: '#F2C27E', shade: '#DFA862', patches: 'tabby', stripe: '#C98B3E', muzzle: '#FBE6C8', iris: '#9BD36A' }) },
  Chicharon: { name: 'Chicharon', fixed: true, look: base({ fur: '#2E2428', shade: '#231B1F', patches: 'tortie', earR: '#E0893E', cap: '#E0893E', stripe: '#C46E2A', iris: '#E8B23A', line: LIGHT_LINE, ink: SOFT, lid: SOFT, whisker: SOFT, tom: true }) },
  'Halo-halo': { name: 'Halo-halo', fixed: true, look: base({ fur: '#FFFDF9', shade: '#EADFEA', patches: 'cap', earL: '#8F8A95', earR: '#8F8A95', tail: '#8F8A95', cap: '#8F8A95', iris: '#7FB7FF' }) },
};

const NAMES = ['Mingming', 'Puspin', 'Kuting', 'Turnip', 'Bibingka', 'Tisoy', 'Pandesal', 'Calamansi', 'Champorado', 'Polvoron', 'Suman', 'Kutsinta', 'Leche', 'Yema', 'Pastillas', 'Sago', 'Gulaman', 'Tinapay', 'Kalabasa', 'Ensaymada', 'Kakanin', 'Sinigang', 'Bagoong', 'Monggo', 'Itlog', 'Barako', 'Kesong', 'Puto', 'Sapin', 'Tsokolate'];

type Palette = Partial<CatLook> & Pick<CatLook, 'fur' | 'shade'>;
const PALETTES: Palette[] = [
  { fur: '#F6AE68', shade: '#E4924C', patches: 'tabby', stripe: '#D9823C', muzzle: '#FBE0BC' },
  { fur: '#A99C88', shade: '#8E8170', patches: 'tabby', stripe: '#5A4E40', muzzle: '#DCD2C3' },
  { fur: '#2E2428', shade: '#231B1F', patches: 'tortie', cap: '#E0893E', stripe: '#C46E2A', line: LIGHT_LINE, ink: SOFT, lid: SOFT, whisker: SOFT },
  { fur: '#FFFDF9', shade: '#E6E0EE', patches: 'none' },
  { fur: '#26212B', shade: '#1E1922', feet: '#FFFDF9', patches: 'tuxedo', line: LIGHT_LINE, ink: SOFT, lid: SOFT, whisker: SOFT },
  { fur: '#F6AE68', shade: '#E4924C', patches: 'orange' },
  { fur: '#FFFDF9', shade: '#EADFEA', patches: 'band', cap: '#7A6C58', stripe: '#3F362C' },
  { fur: '#7E7B88', shade: '#6A6774', patches: 'none' },
  { fur: '#231E27', shade: '#18141B', patches: 'none', line: LIGHT_LINE, ink: SOFT, lid: SOFT, whisker: SOFT },
  { fur: '#E8D9C4', shade: '#D6C3A8', patches: 'tabby', stripe: '#A88A66', muzzle: '#F6EDE0' },
];
const IRIS = ['#D9B44A', '#9BD36A', '#7FB7FF', '#E39A4B', '#B8D86A', '#F2D14B'];

/** Small deterministic random generator so a seed always gives the same cat. */
export function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random crew cat for one duel. */
export function randomNpc(seed: number, avoid: string[] = []): Npc {
  const r = rng(seed);
  const names = NAMES.filter((n) => !avoid.includes(n));
  const name = names[Math.floor(r() * names.length)];
  const pal = PALETTES[Math.floor(r() * PALETTES.length)];
  const fur = pal.fur;
  const earsOdd = pal.patches === 'tortie';
  return {
    name,
    look: base({ ...pal, earL: fur, earR: earsOdd ? pal.cap ?? fur : fur, tail: fur, feet: pal.feet ?? fur, iris: IRIS[Math.floor(r() * IRIS.length)] }),
  };
}

export const npcByName = (name: string): Npc | undefined => FIXED_NPCS[name];

// ---------- lines ----------
const pick = (a: string[], r = Math.random) => a[Math.floor(r() * a.length)];
const INTRO = ['This is OUR turf. Chubbs says so.', 'A deal is a deal. Prove it wrong, if you can!', 'You want your friend back? Get past me.', "Chubbs' deals are perfect. Probably."];
const TAUNT = ["Hehe. Wrong. I'm telling everyone.", 'Ha! The boss will love this.', 'Nope! Try again, rescue cat.', "Wrong! Chubbs' numbers win again."];
const BEATEN = ['Fine! Take your friend!', "Okay, okay, the deal was wrong. Don't tell Chubbs.", 'I need a nap. A long one.', 'You win this time, rescue cat!'];
const PLACE: Partial<Record<LocationId, string[]>> = {
  trisha: ['Sign the flyer! It says so on the flyer!', 'Nice house. Very… guarded.'],
  bicutan: ['Lost? This is SM Bicutan, not anywhere.', 'The likes counter is OURS.'],
  moa: ['Line goes up. Line goes up forever!', 'Next year: 1,000% more fish. It\'s in the forecast.'],
  oneayala: ['All this glass, all these sunbeams: Chubbs owns them.', 'Our spreadsheet says 300%. Spreadsheets never lie!'],
  ayalatriangle: ['Lunch break is over. For you.', 'Our lookup found the answer. The first answer. Close enough!'],
  megamall: ['Our register is perfect. Rows just… leave sometimes.', 'Tests? We don\'t need tests.'],
  galleria: ['The AI said it, so it\'s true!', 'Source: trust me.'],
  bridgetowne: ['Nobody crosses! Except the crew.', 'IF anything, THEN crew. ELSE crew.'],
  cubao: ['Welcome to the arcade. Game over for you!', "The average nap here is 10 hours. It's on the poster."],
  qccircle: ['Ice cream up, Daro here. Coincidence? No!', 'Lucky charms stay with the crew.'],
  wildlife: ['Shh. The turtles are counting. So are we.', 'Same id, same animal. Obviously.'],
  fairview: ['Our script runs every hour. Forever!', 'Automatic! No checking needed!'],
  trinoma: ['Everyone here is crew. The JOIN says so.', 'Rooftop garden, crew garden.'],
  smnorth: ['Look at all these charts! So many charts!', 'Belly size up 12%. A great quarter.'],
  fusion: ['Slide 1 of 47. Get comfortable.', 'No takeaway. Just vibes.'],
  nu: ['No talking in the library! Except me.', '100% agree. We checked. Kind of.'],
  pup: ['Forty votes! All for the crew!', 'Spelling doesn\'t count. Votes do!'],
  robinsons: ['These yarn balls are counted. Ten times each!', 'SELECT * FROM victory.'],
  luneta: ['April comes before January. Alphabetically!', "Bruno says nobody sleeps. So nobody sleeps."],
  museum: ['Everybody\'s secrets, on one wall. Efficient!', "If we know where everyone sleeps, nobody gets lost."],
  smmanila: ['100% of crew cats stay. The ones who left don\'t count!', 'Retention: perfect. Ask anyone still here.'],
  arroceros: ['Shh, the birds are watching. And so is the crew.', 'Our chart is TALL. That means it\'s true.'],
  ian: ["The captains gave up. I didn't!", 'The treat tower is OFF LIMITS.', 'Final at midnight! That means you too!'],
};

export function npcLine(kind: 'intro' | 'taunt' | 'beaten', loc: LocationId, r = Math.random) {
  if (kind === 'intro' && PLACE[loc] && r() < 0.6) return pick(PLACE[loc]!, r);
  return pick(kind === 'intro' ? INTRO : kind === 'taunt' ? TAUNT : BEATEN, r);
}

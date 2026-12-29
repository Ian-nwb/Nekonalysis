import type { CatLook } from './cats';
import type { LocationId } from './content/storyWorld';

// Story Mode NPCs: street cats Meng battles along the date trail, including former crew captains
// (Bruno, Kiko, Pancit, Adobo, Lumpia, Chicharon, Halo-halo) and random street cats.
export type Npc = { name: string; look: CatLook; fixed?: boolean };

const PLUM = '#4A3550';
const SOFT = '#EDE6F2';
const LIGHT_LINE = '#9A8CA8';

const base = (o: Partial<CatLook> & Pick<CatLook, 'fur' | 'shade'>): CatLook => ({
  earL: o.fur, earR: o.fur, innerEar: '#F5A9C0', tail: o.fur, feet: o.fur, patches: 'none', collar: null,
  iris: '#D9B44A', nose: '#F58BA8', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, ...o,
});

export const FIXED_NPCS: Record<string, Npc> = {
  Bruno: { name: 'Bruno', fixed: true, look: base({ fur: '#8F8A95', shade: '#77727E', patches: 'tabby', stripe: '#4E4A56', muzzle: '#B9B4BF', tom: true, iris: '#E3C24A' }) },
  Kiko: { name: 'Kiko', fixed: true, look: base({ fur: '#26212B', shade: '#1E1922', feet: '#FFFDF9', patches: 'tuxedo', iris: '#9BD36A', line: LIGHT_LINE, ink: SOFT, lid: SOFT, whisker: SOFT, glasses: true }) },
  Pancit: { name: 'Pancit', fixed: true, look: base({ fur: '#E8D9C4', shade: '#D6C3A8', patches: 'tabby', stripe: '#A88A66', muzzle: '#F6EDE0', iris: '#E39A4B', tom: true }) },
  Adobo: { name: 'Adobo', fixed: true, look: base({ fur: '#5A3E30', shade: '#473024', patches: 'none', iris: '#F2D14B', line: LIGHT_LINE, ink: SOFT, lid: SOFT, whisker: SOFT, tom: true }) },
  Lumpia: { name: 'Lumpia', fixed: true, look: base({ fur: '#F2C27E', shade: '#DFA862', patches: 'tabby', stripe: '#C98B3E', muzzle: '#FBE6C8', iris: '#9BD36A' }) },
  Chicharon: { name: 'Chicharon', fixed: true, look: base({ fur: '#2E2428', shade: '#231B1F', patches: 'tortie', earR: '#E0893E', cap: '#E0893E', stripe: '#C46E2A', iris: '#E8B23A', line: LIGHT_LINE, ink: SOFT, lid: SOFT, whisker: SOFT, tom: true }) },
  'Halo-halo': { name: 'Halo-halo', fixed: true, look: base({ fur: '#FFFDF9', shade: '#EADFEA', patches: 'cap', earL: '#8F8A95', earR: '#8F8A95', tail: '#8F8A95', cap: '#8F8A95', iris: '#7FB7FF' }) },
};

const FIXED_LIST: Npc[] = Object.values(FIXED_NPCS);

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

/** A random street NPC cat for one duel (includes the old crew captains as regular opponents). */
export function randomNpc(seed: number, avoid: string[] = []): Npc {
  const r = rng(seed);
  const availFixed = FIXED_LIST.filter((n) => !avoid.includes(n.name));
  if (availFixed.length && r() < 0.35) {
    return availFixed[Math.floor(r() * availFixed.length)];
  }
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
const INTRO = ['This is OUR date spot! Prove my numbers wrong if you want a clue!', 'Looking for your humans? Get past me first!', 'I saw everything! Well, maybe. Check my data!', 'Nobody passes without answering a data question!'];
const TAUNT = ["Hehe. Wrong. Good luck finding them now!", 'Nope! Better check your numbers again!', 'Ha! My chart wins again!', 'Wrong! Try again, detective cat.'];
const BEATEN = ['Okay, okay, you got me! Go on ahead!', 'Fine! My numbers were messy anyway.', 'I need a nap. You win this round!', 'Alright, alright—ask the boss cat up ahead!'];
const PLACE: Partial<Record<LocationId, string[]>> = {
  trisha: ['Check the flyer! It says everything in one line!', 'Leaving the yard? Not without checking the data!'],
  lakeshore: ['Welcome to Lakeshore! Watch out for mixed units!', 'By the lighthouse? Check the lakeside log first!'],
  bicutan: ['5,000 likes say they stayed at the food court!', 'The food court counter never lies!'],
  oneayala: ['Our spreadsheet says 300% of the afternoon!', 'Sunbeams and spreadsheets: good luck!'],
  ayalatriangle: ['Our VLOOKUP found 50 lunches. Close enough!', 'Lunch rush in the triangle!'],
  moa: ['Sunset by the bay! Line goes up forever!', 'Two photos = 1,000 hours of date time!'],
  megamall: ['500 visitors in, 120 out. Rows just vanish sometimes!', 'Ice rink data is slippery!'],
  galleria: ['The AI said 97.3% sure! Source: trust me.', 'Craft shop sightings—AI certified!'],
  bridgetowne: ['IF couples > 0, still here, ELSE still here!', 'Nobody crosses the bridge without checking the formula!'],
  cubao: ['Average arcade date: 10 hours! Totally normal!', 'Claw machine stats don\'t lie!'],
  qccircle: ['Ice cream up, cat naps up—definitely related!', 'Monument turf! Show me your stats!'],
  wildlife: ['Same ID, same animal. Obviously!', 'Shh, the turtles are counting too.'],
  fairview: ['Our check-in script runs every hour! No logs needed!', 'Automatic! Don\'t touch the script!'],
  trinoma: ['Every cat on the roof is on a date! The JOIN says so.', 'Rooftop garden turf!'],
  smnorth: ['Thirty charts! Good luck finding the right one!', 'Look at all these blinking KPIs!'],
  fusion: ['Slide 1 of 47! Get comfortable!', 'No takeaway, just street food vibes.'],
  nu: ['100% of campus cats agree! (We dropped the noes.)', 'Shh, quiet in the library!'],
  pup: ['Forty witnesses! Spelling doesn\'t count!', 'Big steps, messy data!'],
  robinsons: ['2,000 yarn balls! SELECT * FROM receipts!', 'Yarn shop math is tricky!'],
  luneta: ['April comes before January! Alphabetically!', 'Park patrol never sleeps!'],
  smmanila: ['100% of shoppers stay forever! Ask anyone still here!', 'Retention: perfect!'],
  arroceros: ['Our chart is TALL! That means it\'s true!', 'Shh, the birds are watching our bar chart.'],
  museum: ['Every date spot, posted right on the wall!', 'Quiet in the gallery—time for data ethics!'],
  ian: ['Almost at the door! Get past us first!', 'The treat tower is right inside—show us what you learned!'],
};

export function npcLine(kind: 'intro' | 'taunt' | 'beaten', loc: LocationId, r = Math.random) {
  if (kind === 'intro' && PLACE[loc] && r() < 0.6) return pick(PLACE[loc]!, r);
  return pick(kind === 'intro' ? INTRO : kind === 'taunt' ? TAUNT : BEATEN, r);
}

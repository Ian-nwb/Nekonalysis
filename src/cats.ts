import { LESSONS, STAGES } from './content';
import { stageBeaten } from './engine';
import { AppState } from './state';
import type { LocationId } from './content/storyWorld';

// Unlockable cats. Meng is the original; the others unlock by learning.
export type CatId = 'meng' | 'tuxedo' | 'orangina' | 'whitey' | 'dost' | 'expen' | 'lori' | 'chubbs' | 'renji' | 'sushi' | 'tilapia' | 'intra' | 'mengv1' | 'gitcat' | 'octocat' | 'bella' | 'daro' | 'lily' | 'marble' | 'dyno' | 'muning' | 'panda' | 'pastilan' | 'yellow' | 'scout' | 'mendiola' | 'bridge' | 'motmot' | 'siopao' | 'tori';

export type CatLook = {
  fur: string; // head + body base
  shade: string; // soft shading at the edges
  earL: string; // her right ear (viewer's left)
  earR: string;
  innerEar: string;
  tail: string;
  feet: string; // paws and arms
  patches: 'calico' | 'elegcalico' | 'tuxedo' | 'orange' | 'cap' | 'band' | 'blackcap' | 'tabby' | 'tortie' | 'points' | 'earpatch' | 'none';
  collar: string | null;
  iris: string;
  nose: string;
  line: string; // outline (lighter on dark cats so they stand out on the plum background)
  ink: string; // mouth
  lid: string; // closed eyes
  whisker: string;
  /** long fur: cheek ruff, chest mane, ear tufts and a bushy tail (color = the fluff highlight) */
  fluff?: string;
  /** tomcat build: wide jowly head, small notched ears, heavy lids, chunky body */
  tom?: boolean;
  /** tabby stripe color */
  stripe?: string;
  /** lighter muzzle (tabby) */
  muzzle?: string;
  /** color of a cap or band marking (defaults to the ear color) */
  cap?: string;
  /** a little dark spot beside the nose */
  smudge?: string;
  /** the very first Meng: her v1 drawing in Classic, pointy ears and narrow pupils in the drawn looks */
  retro?: boolean;
  /** a tail that forks like a branch, and dots for everything he saved (Gitcat) */
  git?: boolean;
  /** eight legs instead of four (Octocat) */
  eight?: boolean;
  /** long fur but regular ears (no lynx tufts) */
  plainEars?: boolean;
  /** a slightly bigger nose */
  bigNose?: boolean;
  /** visible teeth with a chipped front tooth (Daro) */
  tooth?: 'buck' | 'fang' | 'grin';
  /** forehead stripes: 'streaks' (Marble's M) or 'arcs' (Dyno's eyebrows) */
  brow?: string;
  browStyle?: 'streaks' | 'arcs';
  /** a small dark spot on the crown */
  crownSpot?: string;
  /** a tabby stripe down the bridge of the nose, with whisker dots */
  noseMask?: string;
  /** a colored spot on her left front paw */
  pawSpot?: string;
  /** big, tall ears (Dost, Marble, Mendiola) */
  tallEars?: boolean;
  /** heavy lids without the tomcat head: true = grumpy-sleepy (Dyno), 'half' = always half awake (Marble) */
  lids?: boolean | 'half';
  /** a round, fat cat: wider body and fuller cheeks, normal ears and face */
  chonk?: boolean;
  /** patches on the body, 1–3 colors (Panda's black spots, Pastilan's orange ones) */
  spots?: string[];
  /** a colored patch around her left eye (Pastilan) */
  eyePatch?: string;
  /** a shaggy fringe covering both eyes (Motmot) */
  fringe?: boolean;
  /** tiny round glasses (Kiko) */
  glasses?: boolean;
};

const PLUM = '#4A3550'; // soft plum outline
const WHITE = '#FFFDF9';
const ORANGE = '#F6AE68';
const BLACK = '#2B2230';
const DARK = '#26212B';
const PINK = '#F5A9C0';
const SOFT = '#EDE6F2';

export type Cat = {
  id: CatId;
  name: string;
  blurb: string;
  look: CatLook;
  secret?: boolean;
  /** a second way to unlock her at home: a Story Mode beat */
  alt?: { label: string; done: (s: AppState) => boolean };
  unlock: { label: string; progress: (s: AppState) => [number, number] } | null;
};

export const lessonsDone = (s: AppState) => s.completed.filter((id) => LESSONS.some((l) => l.id === id)).length;
export const bossesBeaten = (s: AppState) => STAGES.filter((st) => stageBeaten(s, st.n)).length;

export const CATS: Cat[] = [
  {
    id: 'meng',
    name: 'Meng',
    blurb: 'The original calico: white blaze, black forehead spot, golden eyes.',
    unlock: null,
    look: { fur: WHITE, shade: '#EADFEA', earL: BLACK, earR: ORANGE, innerEar: PINK, tail: BLACK, feet: WHITE, patches: 'calico', collar: '#E5A2F2', iris: '#D9B44A', nose: '#F58BA8', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM },
  },
  {
    id: 'tuxedo',
    name: 'Tuxedo',
    blurb: "A dapper tuxedo cat with white mittens and a blue collar. Always visiting Trisha's house, always ready to play.",
    alt: { label: "Clear Trisha's House in Story Mode", done: (s) => storyCleared(s, 'trisha') },
    unlock: { label: 'Finish 10 lessons', progress: (s) => [lessonsDone(s), 10] },
    look: { fur: DARK, shade: '#1E1922', earL: DARK, earR: DARK, innerEar: '#6B4A5E', tail: DARK, feet: WHITE, patches: 'tuxedo', collar: '#4A90E2', iris: '#B8D86A', nose: '#F58BA8', line: '#8C7F99', ink: PLUM, lid: SOFT, whisker: SOFT },
  },
  {
    id: 'orangina',
    name: 'Orangina',
    blurb: "Meng's frenemy from next door: a sunny orange cat with a white mouth and white shoulder. No collar, free spirit, chief snack inspector, and always asking Trisha for food.",
    alt: { label: 'Start Story Mode', done: storyStarted },
    unlock: { label: 'Reach a 7-day streak', progress: (s) => [s.bestStreak, 7] },
    look: { fur: ORANGE, shade: '#E4924C', earL: ORANGE, earR: ORANGE, innerEar: PINK, tail: ORANGE, feet: ORANGE, patches: 'orange', collar: null, iris: '#8FCB5A', nose: '#F58BA8', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM },
  },
  {
    id: 'whitey',
    name: 'Whitey',
    blurb: 'A fluffy white cat with blue eyes and a yellow collar.',
    alt: { label: 'Rescue Whitey at One Ayala in Story Mode', done: (s) => storyCleared(s, 'oneayala') },
    unlock: { label: 'Beat 2 boss levels', progress: (s) => [bossesBeaten(s), 2] },
    look: { fur: WHITE, shade: '#E6E0EE', earL: WHITE, earR: WHITE, innerEar: PINK, tail: WHITE, feet: WHITE, patches: 'none', collar: '#F6CF3E', iris: '#7FB7FF', nose: '#F58BA8', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM },
  },
  {
    id: 'muning',
    name: 'Muning',
    blurb: 'The food court cat of SM Bicutan: a dark tabby with amber eyes who watches everyone and remembers everything.',
    alt: { label: 'Rescue Muning at SM Bicutan in Story Mode', done: (s) => storyCleared(s, 'bicutan') },
    unlock: { label: 'Finish 15 lessons', progress: (s) => [lessonsDone(s), 15] },
    look: { fur: '#665B50', shade: '#544A41', earL: '#665B50', earR: '#665B50', innerEar: '#B98A86', tail: '#665B50', feet: '#776B5F', patches: 'tabby', collar: null, iris: '#E8B23A', nose: '#D98A80', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, stripe: '#262019', muzzle: '#D2C5B3' },
  },
  {
    id: 'dost',
    name: 'Dost',
    blurb: 'A sleek black cat with glowing golden eyes.',
    alt: { label: 'Rescue Dost at Luneta Park in Story Mode', done: (s) => storyCleared(s, 'luneta') || storyCleared(s, 'arroceros') },
    unlock: { label: 'Finish 30 lessons', progress: (s) => [lessonsDone(s), 30] },
    look: { fur: DARK, shade: '#1E1922', earL: DARK, earR: DARK, innerEar: '#6B4A5E', tail: DARK, feet: DARK, patches: 'none', collar: null, iris: '#F2D14B', nose: '#F58BA8', line: '#8C7F99', ink: SOFT, lid: SOFT, whisker: SOFT, tallEars: true },
  },
  {
    id: 'expen',
    name: 'Expen',
    blurb: "A big, fluffy black Maine Coon who turns up near Trisha's house at random. Nobody knows where he lives, or where he goes.",
    alt: { label: 'Rescue Expen at SM North EDSA in Story Mode', done: (s) => storyCleared(s, 'smnorth') },
    unlock: { label: 'Beat 3 boss levels', progress: (s) => [bossesBeaten(s), 3] },
    look: { fur: '#231E27', shade: '#18141B', earL: '#231E27', earR: '#231E27', innerEar: '#5E4256', tail: '#231E27', feet: '#231E27', patches: 'none', collar: '#7ED6B0', iris: '#E39A4B', nose: '#3A2F3F', line: '#9A8CA8', ink: SOFT, lid: SOFT, whisker: SOFT, fluff: '#3D3444', muzzle: '#4A3F53' },
  },
  {
    id: 'lori',
    name: 'Lori',
    blurb: 'A sweet white cat with a ginger cap over her ears and eyes, a white blaze and a ginger tail.',
    unlock: { label: 'Finish 5 lessons', progress: (s) => [lessonsDone(s), 5] },
    look: { fur: WHITE, shade: '#EADFEA', earL: '#F2B46F', earR: '#F2B46F', innerEar: PINK, tail: '#F2B46F', feet: WHITE, patches: 'cap', collar: null, iris: '#C9C25A', nose: '#F2A0AE', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, stripe: '#E39A52' },
  },
  {
    id: 'chubbs',
    name: 'Chubbs',
    blurb: 'The alpha tomcat of the street: big, round, all orange, with chunky cheeks and a notched ear from his adventures.',
    alt: { label: "Beat Chubbs at Ian's House in Story Mode", done: (s) => storyCleared(s, 'ian') },
    unlock: { label: 'Reach a 14-day streak', progress: (s) => [s.bestStreak, 14] },
    look: { fur: ORANGE, shade: '#E4924C', earL: ORANGE, earR: ORANGE, innerEar: '#F0A08A', tail: ORANGE, feet: ORANGE, patches: 'none', collar: null, iris: '#E8C14A', nose: '#E98A8A', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, tom: true },
  },
  {
    id: 'renji',
    name: 'Renji',
    blurb: "Daro's little brother: a pure orange cat with the loudest meow in Cubao, who keeps stealing his big brother's food.",
    alt: { label: 'Rescue Renji at Gateway Mall Cubao in Story Mode', done: (s) => storyCleared(s, 'cubao') },
    unlock: { label: 'Finish 20 lessons', progress: (s) => [lessonsDone(s), 20] },
    look: { fur: ORANGE, shade: '#E4924C', earL: ORANGE, earR: ORANGE, innerEar: PINK, tail: ORANGE, feet: ORANGE, patches: 'none', collar: null, iris: '#A7CF5A', nose: '#F58BA8', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM },
  },
  {
    id: 'sushi',
    name: 'Sushi',
    blurb: 'A white cat with a black cap on his head, peachy-pink ears, a black tail and his signature pink nose.',
    alt: { label: 'Rescue Sushi at SM Manila in Story Mode', done: (s) => storyCleared(s, 'smmanila') || storyCleared(s, 'robinsons') },
    unlock: { label: 'Finish 40 lessons', progress: (s) => [lessonsDone(s), 40] },
    look: { fur: WHITE, shade: '#EADFEA', earL: WHITE, earR: WHITE, innerEar: '#F4B3A8', tail: '#26212B', feet: WHITE, patches: 'blackcap', collar: null, iris: '#8E7A3E', nose: '#F29AAE', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, cap: '#26212B', bigNose: true },
  },
  {
    id: 'tilapia',
    name: 'Tilapia',
    blurb: 'A grey-brown tabby with stripes everywhere and big green eyes.',
    alt: { label: 'Rescue Tilapia at SM Mall of Asia in Story Mode', done: (s) => storyCleared(s, 'moa') },
    unlock: { label: 'Beat 4 boss levels', progress: (s) => [bossesBeaten(s), 4] },
    look: { fur: '#A99C88', shade: '#8E8170', earL: '#A99C88', earR: '#A99C88', innerEar: '#C9928F', tail: '#A99C88', feet: '#D8CEBF', patches: 'tabby', collar: null, iris: '#7FD3A2', nose: '#E59A8E', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, stripe: '#5A4E40', muzzle: '#DCD2C3' },
  },
  {
    id: 'intra',
    name: 'Intra',
    blurb: 'A tortoiseshell with a split face: half midnight, half marmalade, with amber eyes.',
    alt: { label: 'Rescue Intra at Arroceros Forest Park in Story Mode', done: (s) => storyCleared(s, 'arroceros') },
    unlock: { label: 'Finish 60 lessons', progress: (s) => [lessonsDone(s), 60] },
    look: { fur: '#2E2428', shade: '#231B1F', earL: '#2E2428', earR: '#E0893E', innerEar: '#7A4E58', tail: '#2E2428', feet: '#2E2428', patches: 'tortie', collar: '#F2C94C', iris: '#E6A93C', nose: '#B86F6F', line: '#9A8CA8', ink: SOFT, lid: SOFT, whisker: SOFT, cap: '#E0893E', stripe: '#C46E2A' },
  },
  {
    id: 'mengv1',
    name: 'MengV1',
    secret: true,
    blurb: 'The very first Meng, from the first version of the app: pointy ears, narrow eyes and a big lilac collar.',
    unlock: { label: 'Finish the tour', progress: (s) => [s.onboarded ? 1 : 0, 1] },
    look: { fur: WHITE, shade: WHITE, earL: BLACK, earR: ORANGE, innerEar: WHITE, tail: BLACK, feet: WHITE, patches: 'calico', collar: '#E5A2F2', iris: '#D9B44A', nose: '#F5A9C0', line: '#1B1420', ink: '#1B1420', lid: '#1B1420', whisker: '#1B1420', retro: true },
  },
  {
    id: 'bella',
    name: 'Bella',
    blurb: 'A fluffy grey cat with a soft lion ruff, golden eyes and a grey nose. Loves sitting in bags.',
    alt: { label: 'Rescue Bella at Robinsons Manila in Story Mode', done: (s) => storyCleared(s, 'robinsons') },
    unlock: { label: 'Finish 50 lessons', progress: (s) => [lessonsDone(s), 50] },
    look: { fur: '#7E7B88', shade: '#6A6774', earL: '#7E7B88', earR: '#7E7B88', innerEar: '#B98E9A', tail: '#7E7B88', feet: '#7E7B88', patches: 'none', collar: null, iris: '#D9C04A', nose: '#4E4A56', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, fluff: '#9894A3', plainEars: true },
  },
  {
    id: 'daro',
    name: 'Daro',
    blurb: "Renji's big brother: a calm black cat with tall ears and copper eyes. No collar, all charm, and he can nap for forty hours.",
    alt: { label: 'Rescue Daro at Quezon Memorial Circle in Story Mode', done: (s) => storyCleared(s, 'qccircle') || storyCleared(s, 'cubao') },
    unlock: { label: 'Finish 75 lessons', progress: (s) => [lessonsDone(s), 75] },
    look: { fur: '#231E27', shade: '#18141B', earL: '#231E27', earR: '#231E27', innerEar: '#6B4A5E', tail: '#231E27', feet: '#231E27', patches: 'none', collar: null, iris: '#E39A4B', nose: '#3A2F3F', line: '#9A8CA8', ink: SOFT, lid: SOFT, whisker: SOFT },
  },
  {
    id: 'lily',
    name: 'Lily',
    blurb: 'A Siamese with blue eyes, a dark mask and a talent for escaping. Somehow she always finds her way back.',
    alt: { label: 'Rescue Lily at SM Megamall in Story Mode', done: (s) => storyCleared(s, 'megamall') },
    unlock: { label: 'Reach a 21-day streak', progress: (s) => [s.bestStreak, 21] },
    look: { fur: '#F4E8D6', shade: '#E2D1BA', earL: '#4A3A33', earR: '#4A3A33', innerEar: '#8A6A60', tail: '#4A3A33', feet: '#4A3A33', patches: 'points', collar: null, iris: '#7FB7FF', nose: '#3E302B', line: PLUM, ink: SOFT, lid: PLUM, whisker: PLUM, cap: '#4A3A33' },
  },
  {
    id: 'marble',
    name: 'Marble',
    blurb: 'A PUP campus cat who sleeps on bags, bites papers and refuses to leave.',
    alt: { label: 'Rescue Marble at PUP Manila in Story Mode', done: (s) => storyCleared(s, 'pup') },
    unlock: { label: 'Finish 35 lessons', progress: (s) => [lessonsDone(s), 35] },
    look: { fur: '#F4EFE9', shade: '#E3DCD5', earL: '#E8A764', earR: '#E8A764', innerEar: '#F4B9B5', tail: '#E8A764', feet: '#F4EFE9', patches: 'cap', cap: '#E8A764', collar: '#E0883A', iris: '#B9C26A', nose: '#F29AAE', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, brow: '#3D3330', browStyle: 'streaks', crownSpot: '#2B2230', tallEars: true, lids: 'half' },
  },
  {
    id: 'dyno',
    name: 'Dyno',
    blurb: 'Runs the craft shop at Robinsons Galleria. Big, round, unimpressed, and the reason Sushi and Bella ever have yarn.',
    alt: { label: 'Rescue Dyno at Robinsons Galleria in Story Mode', done: (s) => storyCleared(s, 'galleria') },
    unlock: { label: 'Finish 45 lessons', progress: (s) => [lessonsDone(s), 45] },
    look: { fur: '#F7F4F0', shade: '#E6E0D8', earL: '#9A949E', earR: '#F1C79A', innerEar: '#F3D3D0', tail: '#E8A764', feet: '#F7F4F0', patches: 'earpatch', cap: '#F1C79A', collar: '#5A3A3A', iris: '#C08A3E', nose: '#E9A07A', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, brow: '#6B6470', browStyle: 'arcs', noseMask: '#8C8078', pawSpot: '#E8A764', lids: true, chonk: true },
  },
  {
    id: 'panda',
    name: 'Panda',
    blurb: 'The big, round Ayala Triangle cat: white with a black cap, two black spots on his back and a yellow bee collar. Always sleepy, never in a hurry.',
    alt: { label: 'Rescue Panda at Ayala Triangle in Story Mode', done: (s) => storyCleared(s, 'ayalatriangle') },
    unlock: { label: 'Finish 25 lessons', progress: (s) => [lessonsDone(s), 25] },
    look: { fur: WHITE, shade: '#E6E0EE', earL: BLACK, earR: WHITE, innerEar: '#F3B9B0', tail: BLACK, feet: WHITE, patches: 'blackcap', cap: BLACK, collar: '#F2C94C', iris: '#B9B06A', nose: '#F5A9B8', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, chonk: true, lids: true, spots: [BLACK] },
  },
  {
    id: 'pastilan',
    name: 'Pastilan',
    blurb: 'A sweet white cat with orange patches, a black patch over one eye and a striped tail. She sleeps curled up so tight she looks like a shell.',
    alt: { label: 'Rescue Pastilan at the wildlife center in Story Mode', done: (s) => storyCleared(s, 'wildlife') },
    unlock: { label: 'Finish 55 lessons', progress: (s) => [lessonsDone(s), 55] },
    look: { fur: WHITE, shade: '#EADFEA', earL: '#E0A060', earR: WHITE, innerEar: PINK, tail: '#C98846', feet: WHITE, patches: 'earpatch', cap: '#E0A060', collar: null, iris: '#C9B25A', nose: '#F5A9B8', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, eyePatch: BLACK, spots: ['#E0A060', '#D9934E', BLACK] },
  },
  {
    id: 'yellow',
    name: 'Yellow',
    blurb: 'A shy, pale ginger tabby with soft stripes and green-gold eyes. He waits in quiet corners and only comes out for people he trusts.',
    alt: { label: 'Rescue Yellow at SM Fairview in Story Mode', done: (s) => storyCleared(s, 'fairview') },
    unlock: { label: 'Finish 65 lessons', progress: (s) => [lessonsDone(s), 65] },
    look: { fur: '#F2CF9A', shade: '#E2B97E', earL: '#F2CF9A', earR: '#F2CF9A', innerEar: PINK, tail: '#F2CF9A', feet: '#FBEBD3', patches: 'tabby', stripe: '#D9A066', muzzle: '#FBEBD3', collar: null, iris: '#C2C86A', nose: '#F2A8A0', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM },
  },
  {
    id: 'scout',
    name: 'Scout',
    blurb: 'A curious calico with a white blaze, a black-and-orange mask, golden eyes and a yellow collar. First to say hi, first to explore.',
    alt: { label: 'Rescue Scout at TriNoma in Story Mode', done: (s) => storyCleared(s, 'trinoma') },
    unlock: { label: 'Finish 85 lessons', progress: (s) => [lessonsDone(s), 85] },
    look: { fur: WHITE, shade: '#EADFEA', earL: '#4A3A30', earR: '#C98846', innerEar: PINK, tail: '#C98846', feet: WHITE, patches: 'cap', cap: '#4A3A30', stripe: '#C98846', collar: '#E8C94A', iris: '#E8B23A', nose: '#3A2F2F', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, spots: [BLACK, '#C98846'] },
  },
  {
    id: 'mendiola',
    name: 'Mendiola',
    blurb: 'A grey tabby with a white face and chest, big ears and yellow-green eyes. He sits on the canteen tables at night and hears every story.',
    alt: { label: 'Rescue Mendiola at Fusion Alley in Story Mode', done: (s) => storyCleared(s, 'fusion') },
    unlock: { label: 'Finish 100 lessons', progress: (s) => [lessonsDone(s), 100] },
    look: { fur: WHITE, shade: '#E6E0EE', earL: '#8C8274', earR: '#8C8274', innerEar: '#E2A9A8', tail: '#8C8274', feet: WHITE, patches: 'band', cap: '#8C8274', stripe: '#3E362E', collar: null, iris: '#D2CB5A', nose: '#F2A8B0', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, tallEars: true, spots: ['#8C8274'] },
  },
  {
    id: 'bridge',
    name: 'Bridge',
    blurb: 'The tomcat of Bridgetowne: a big brownish-black cat with green eyes, a wide face and a heart much softer than he looks.',
    alt: { label: 'Rescue Bridge at Bridgetowne in Story Mode', done: (s) => storyCleared(s, 'bridgetowne') },
    unlock: { label: 'Finish 120 lessons', progress: (s) => [lessonsDone(s), 120] },
    look: { fur: '#3A2A24', shade: '#2C1F1A', earL: '#3A2A24', earR: '#3A2A24', innerEar: '#6B4A4E', tail: '#3A2A24', feet: '#3A2A24', patches: 'none', collar: null, iris: '#8FD36A', nose: '#2E2020', line: '#9A8CA8', ink: SOFT, lid: SOFT, whisker: SOFT, tom: true },
  },
  {
    id: 'motmot',
    name: 'Motmot',
    blurb: 'Long orange hair that has never met a brush, and a fringe that keeps falling over his eyes. Nobody knows how he finds his way. He always does.',
    alt: { label: 'Clear National Museum in Story Mode', done: (s) => storyCleared(s, 'museum') },
    unlock: { label: 'Finish 150 lessons', progress: (s) => [lessonsDone(s), 150] },
    look: { fur: ORANGE, shade: '#E4924C', earL: ORANGE, earR: ORANGE, innerEar: PINK, tail: ORANGE, feet: ORANGE, patches: 'none', collar: null, iris: '#8FCB5A', nose: '#F58BA8', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, fluff: '#FBC88E', muzzle: '#FBD9A8', fringe: true },
  },
  {
    id: 'siopao',
    name: 'Siopao',
    blurb: 'A round white tomcat with a ginger cap, amber eyes and cheeks like a steamed bun. Always ready for snacks.',
    alt: { label: 'Clear Lakeshore in Story Mode', done: (s) => storyCleared(s, 'lakeshore') },
    unlock: { label: 'Beat 1 boss level', progress: (s) => [bossesBeaten(s), 1] },
    look: { fur: WHITE, shade: '#EADFEA', earL: ORANGE, earR: ORANGE, innerEar: PINK, tail: ORANGE, feet: WHITE, patches: 'cap', cap: ORANGE, collar: null, iris: '#E8B23A', nose: '#F58BA8', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, tom: true },
  },
  {
    id: 'tori',
    name: 'Tori',
    blurb: 'An elegant silky calico with asymmetric espresso-and-apricot markings, emerald eyes, a rose-gold collar and fine gold-rimmed glasses. She studies a little every day and remembers everything she learns.',
    alt: { label: 'Clear National Museum in Story Mode', done: (s) => storyCleared(s, 'museum') },
    unlock: { label: 'Finish 150 lessons', progress: (s) => [lessonsDone(s), 150] },
    look: { fur: '#FFF9F2', shade: '#EFE3DA', earL: '#3B2938', earR: '#E89B58', innerEar: '#F6B5C6', tail: '#E89B58', feet: '#FFF9F2', patches: 'elegcalico', collar: '#D96E90', iris: '#5EBC8A', nose: '#F29AAE', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, fluff: '#FFF3E6', plainEars: true, glasses: true },
  },
  {
    id: 'gitcat',
    name: 'Gitcat',
    secret: true,
    blurb: 'A silver cat whose tail splits in two, like a road that could not decide. He remembers every version of everything.',
    unlock: { label: 'A secret', progress: (s) => [s.readNews ? 1 : 0, 1] },
    look: { fur: '#D9DFF0', shade: '#AEB8D8', earL: '#C3CCE4', earR: '#C3CCE4', innerEar: '#F3B7C6', tail: '#D9DFF0', feet: WHITE, patches: 'none', collar: '#6C5FD0', iris: '#2FB79A', nose: '#F29AAE', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, git: true },
  },
  {
    id: 'octocat',
    name: 'Octocat',
    secret: true,
    blurb: 'Half cat, half octopus, all code. Found by visiting where Nekonalysis is built.',
    unlock: { label: 'A secret', progress: (s) => [s.visitedRepo ? 1 : 0, 1] },
    look: { fur: '#2F2B36', shade: '#24202A', earL: '#2F2B36', earR: '#2F2B36', innerEar: '#6B4A5E', tail: '#2F2B36', feet: '#2F2B36', patches: 'none', collar: null, iris: '#B9A3F2', nose: '#F58BA8', line: '#9A8CA8', ink: SOFT, lid: SOFT, whisker: SOFT, eight: true },
  },
];

export const catById = (id: string | undefined) => CATS.find((c) => c.id === id) ?? CATS[0];
/** The v4 rule (lessons, streak, bosses…) is met. */
export const mainRuleMet = (s: AppState, c: Cat) => !c.unlock || c.unlock.progress(s)[0] >= c.unlock.progress(s)[1];
/** Unlocked at home by the v4 rule OR its Story Mode beat, whichever comes first. Never re-locks. */
export const isUnlocked = (s: AppState, c: Cat) => !!s.unlockAll || mainRuleMet(s, c) || (c.alt?.done(s) ?? false);
/** True when both Motmot and Tori are unlocked together. */
export const motmotAndToriUnlocked = (s: AppState) => isUnlocked(s, catById('motmot')) && isUnlocked(s, catById('tori'));
export const MOTMOT_TORI_NOTE = 'Two cats that suspiciously look like Ian and Trisha.';
// Story Mode progress, read straight from the save (no import of storyMode.ts, to avoid a cycle).
export function storyStarted(s: AppState) {
  return !!s.storyMode?.started;
}
export function storyCleared(s: AppState, id: string) {
  return !!s.storyMode?.locations?.[id as LocationId]?.cleared;
}
export const unlockedCats = (s: AppState) => CATS.filter((c) => isUnlocked(s, c)).map((c) => c.id);
/** The cat currently shown everywhere (falls back to Meng if the choice isn't unlocked). */
export const currentCat = (s: AppState) => {
  const c = catById(s.settings.cat);
  return isUnlocked(s, c) ? c : CATS[0];
};

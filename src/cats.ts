import { LESSONS, STAGES } from './content';
import { stageBeaten } from './engine';
import { AppState } from './state';

// Unlockable cats. Meng is the original; the others unlock by learning.
export type CatId = 'meng' | 'tuxedo' | 'orangina' | 'whitey' | 'dost' | 'expen' | 'lori' | 'chubbs' | 'renji' | 'sushi' | 'tilapia' | 'intra' | 'mengv1' | 'octocat' | 'bella' | 'daro' | 'lily';

export type CatLook = {
  fur: string; // head + body base
  shade: string; // soft shading at the edges
  earL: string; // her right ear (viewer's left)
  earR: string;
  innerEar: string;
  tail: string;
  feet: string; // paws and arms
  patches: 'calico' | 'tuxedo' | 'orange' | 'cap' | 'band' | 'blackcap' | 'tabby' | 'tortie' | 'points' | 'none';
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
  /** drawn in the original v1 style (MengV1) */
  retro?: boolean;
  /** five curly tentacles instead of a body, paws and tail (Octocat) */
  octo?: boolean;
  /** long fur but regular ears (no lynx tufts) */
  plainEars?: boolean;
  /** a slightly bigger nose */
  bigNose?: boolean;
  /** visible teeth with a chipped front tooth (Daro) */
  tooth?: 'buck' | 'fang' | 'grin';
};

const PLUM = '#4A3550'; // soft plum outline
const WHITE = '#FFFDF9';
const ORANGE = '#F6AE68';
const BLACK = '#2B2230';
const DARK = '#26212B';
const PINK = '#F5A9C0';
const SOFT = '#EDE6F2';

export type Cat = { id: CatId; name: string; blurb: string; look: CatLook; secret?: boolean; unlock: { label: string; progress: (s: AppState) => [number, number] } | null };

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
    blurb: 'A dapper tuxedo cat with white mittens and a blue collar.',
    unlock: { label: 'Finish 10 lessons', progress: (s) => [lessonsDone(s), 10] },
    look: { fur: DARK, shade: '#1E1922', earL: DARK, earR: DARK, innerEar: '#6B4A5E', tail: DARK, feet: WHITE, patches: 'tuxedo', collar: '#4A90E2', iris: '#B8D86A', nose: '#F58BA8', line: '#8C7F99', ink: PLUM, lid: SOFT, whisker: SOFT },
  },
  {
    id: 'orangina',
    name: 'Orangina',
    blurb: 'A sunny orange cat with a white mouth and white shoulder. No collar, free spirit.',
    unlock: { label: 'Reach a 7-day streak', progress: (s) => [s.bestStreak, 7] },
    look: { fur: ORANGE, shade: '#E4924C', earL: ORANGE, earR: ORANGE, innerEar: PINK, tail: ORANGE, feet: ORANGE, patches: 'orange', collar: null, iris: '#8FCB5A', nose: '#F58BA8', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM },
  },
  {
    id: 'whitey',
    name: 'Whitey',
    blurb: 'A fluffy white cat with blue eyes and a yellow collar.',
    unlock: { label: 'Beat 2 boss levels', progress: (s) => [bossesBeaten(s), 2] },
    look: { fur: WHITE, shade: '#E6E0EE', earL: WHITE, earR: WHITE, innerEar: PINK, tail: WHITE, feet: WHITE, patches: 'none', collar: '#F6CF3E', iris: '#7FB7FF', nose: '#F58BA8', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM },
  },
  {
    id: 'dost',
    name: 'Dost',
    blurb: 'A sleek black cat with glowing golden eyes.',
    unlock: { label: 'Finish 30 lessons', progress: (s) => [lessonsDone(s), 30] },
    look: { fur: DARK, shade: '#1E1922', earL: DARK, earR: DARK, innerEar: '#6B4A5E', tail: DARK, feet: DARK, patches: 'none', collar: null, iris: '#F2D14B', nose: '#F58BA8', line: '#8C7F99', ink: SOFT, lid: SOFT, whisker: SOFT },
  },
  {
    id: 'expen',
    name: 'Expen',
    blurb: 'A big, fluffy black Maine Coon with a lion mane, ear tufts and copper eyes. A gentle giant.',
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
    unlock: { label: 'Reach a 14-day streak', progress: (s) => [s.bestStreak, 14] },
    look: { fur: ORANGE, shade: '#E4924C', earL: ORANGE, earR: ORANGE, innerEar: '#F0A08A', tail: ORANGE, feet: ORANGE, patches: 'none', collar: null, iris: '#E8C14A', nose: '#E98A8A', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, tom: true },
  },
  {
    id: 'renji',
    name: 'Renji',
    blurb: 'A pure orange cat, sunny from ear to tail. Chubbs\' sleeker little buddy.',
    unlock: { label: 'Finish 20 lessons', progress: (s) => [lessonsDone(s), 20] },
    look: { fur: ORANGE, shade: '#E4924C', earL: ORANGE, earR: ORANGE, innerEar: PINK, tail: ORANGE, feet: ORANGE, patches: 'none', collar: null, iris: '#A7CF5A', nose: '#F58BA8', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM },
  },
  {
    id: 'sushi',
    name: 'Sushi',
    blurb: 'A white cat with a black cap on his head, peachy-pink ears, a black tail and his signature pink nose.',
    unlock: { label: 'Finish 40 lessons', progress: (s) => [lessonsDone(s), 40] },
    look: { fur: WHITE, shade: '#EADFEA', earL: WHITE, earR: WHITE, innerEar: '#F4B3A8', tail: '#26212B', feet: WHITE, patches: 'blackcap', collar: null, iris: '#8E7A3E', nose: '#F29AAE', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, cap: '#26212B', bigNose: true },
  },
  {
    id: 'tilapia',
    name: 'Tilapia',
    blurb: 'A grey-brown tabby with stripes everywhere and big green eyes.',
    unlock: { label: 'Beat 4 boss levels', progress: (s) => [bossesBeaten(s), 4] },
    look: { fur: '#A99C88', shade: '#8E8170', earL: '#A99C88', earR: '#A99C88', innerEar: '#C9928F', tail: '#A99C88', feet: '#D8CEBF', patches: 'tabby', collar: null, iris: '#7FD3A2', nose: '#E59A8E', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, stripe: '#5A4E40', muzzle: '#DCD2C3' },
  },
  {
    id: 'intra',
    name: 'Intra',
    blurb: 'A tortoiseshell with a split face: half midnight, half marmalade, with amber eyes.',
    unlock: { label: 'Finish 60 lessons', progress: (s) => [lessonsDone(s), 60] },
    look: { fur: '#2E2428', shade: '#231B1F', earL: '#2E2428', earR: '#E0893E', innerEar: '#7A4E58', tail: '#2E2428', feet: '#2E2428', patches: 'tortie', collar: '#F2C94C', iris: '#E6A93C', nose: '#B86F6F', line: '#9A8CA8', ink: SOFT, lid: SOFT, whisker: SOFT, cap: '#E0893E', stripe: '#C46E2A' },
  },
  {
    id: 'mengv1',
    name: 'MengV1',
    secret: true,
    blurb: 'The very first Meng, exactly as she was drawn in the first version of the app.',
    unlock: { label: 'Finish the tour', progress: (s) => [s.onboarded ? 1 : 0, 1] },
    look: { fur: WHITE, shade: WHITE, earL: BLACK, earR: ORANGE, innerEar: WHITE, tail: BLACK, feet: WHITE, patches: 'calico', collar: '#E5A2F2', iris: '#D9B44A', nose: '#F5A9C0', line: '#1B1420', ink: '#1B1420', lid: '#1B1420', whisker: '#1B1420', retro: true },
  },
  {
    id: 'bella',
    name: 'Bella',
    blurb: 'A fluffy grey cat with a soft lion ruff, golden eyes and a grey nose. Loves sitting in bags.',
    unlock: { label: 'Finish 50 lessons', progress: (s) => [lessonsDone(s), 50] },
    look: { fur: '#7E7B88', shade: '#6A6774', earL: '#7E7B88', earR: '#7E7B88', innerEar: '#B98E9A', tail: '#7E7B88', feet: '#7E7B88', patches: 'none', collar: null, iris: '#D9C04A', nose: '#4E4A56', line: PLUM, ink: PLUM, lid: PLUM, whisker: PLUM, fluff: '#9894A3', plainEars: true },
  },
  {
    id: 'daro',
    name: 'Daro',
    blurb: "Renji's brother: a black cat with copper eyes and a big grin that shows off his chipped front tooth. No collar, all charm.",
    unlock: { label: 'Finish 75 lessons', progress: (s) => [lessonsDone(s), 75] },
    look: { fur: '#231E27', shade: '#18141B', earL: '#231E27', earR: '#231E27', innerEar: '#6B4A5E', tail: '#231E27', feet: '#231E27', patches: 'none', collar: null, iris: '#E39A4B', nose: '#3A2F3F', line: '#9A8CA8', ink: SOFT, lid: SOFT, whisker: SOFT, tooth: 'grin' },
  },
  {
    id: 'lily',
    name: 'Lily',
    blurb: 'A Siamese with blue eyes, a dark mask and a talent for escaping. Somehow she always finds her way back.',
    unlock: { label: 'Reach a 21-day streak', progress: (s) => [s.bestStreak, 21] },
    look: { fur: '#F4E8D6', shade: '#E2D1BA', earL: '#4A3A33', earR: '#4A3A33', innerEar: '#8A6A60', tail: '#4A3A33', feet: '#4A3A33', patches: 'points', collar: null, iris: '#7FB7FF', nose: '#3E302B', line: PLUM, ink: SOFT, lid: PLUM, whisker: PLUM, cap: '#4A3A33' },
  },
  {
    id: 'octocat',
    name: 'Octocat',
    secret: true,
    blurb: 'Half cat, half octopus, all code. Found by visiting where ToriKit is built.',
    unlock: { label: 'A secret', progress: (s) => [s.visitedRepo ? 1 : 0, 1] },
    look: { fur: '#2F2B36', shade: '#24202A', earL: '#2F2B36', earR: '#2F2B36', innerEar: '#6B4A5E', tail: '#2F2B36', feet: '#2F2B36', patches: 'none', collar: null, iris: '#B9A3F2', nose: '#F58BA8', line: '#9A8CA8', ink: SOFT, lid: SOFT, whisker: SOFT, octo: true },
  },
];

export const catById = (id: string | undefined) => CATS.find((c) => c.id === id) ?? CATS[0];
export const isUnlocked = (s: AppState, c: Cat) => !c.unlock || c.unlock.progress(s)[0] >= c.unlock.progress(s)[1];
export const unlockedCats = (s: AppState) => CATS.filter((c) => isUnlocked(s, c)).map((c) => c.id);
/** The cat currently shown everywhere (falls back to Meng if the choice isn't unlocked). */
export const currentCat = (s: AppState) => {
  const c = catById(s.settings.cat);
  return isUnlocked(s, c) ? c : CATS[0];
};

import type { Outfit } from './art/Cat';
import type { StickerName } from './art/Sticker';
import type { AppState } from './state';

// Everything new in the cat's home: clothes, room colors, tricks, friends and the little games.
// Treats still come from learning only. Games and tricks give happiness and friendship.

// ---------- clothes ----------
export const OUTFITS: { id: Outfit; name: string; cost: number }[] = [
  { id: 'bow', name: 'Bow', cost: 2 },
  { id: 'flowers', name: 'Flowers', cost: 3 },
  { id: 'strawberry', name: 'Strawberry', cost: 4 },
  { id: 'frog', name: 'Frog', cost: 4 },
  { id: 'scarf', name: 'Scarf', cost: 3 },
  { id: 'party', name: 'Party hat', cost: 3 },
  { id: 'star', name: 'Stars', cost: 4 },
  { id: 'beanie', name: 'Beanie', cost: 4 },
  { id: 'headphones', name: 'Headset', cost: 5 },
  { id: 'glasses', name: 'Glasses', cost: 3 },
  { id: 'shades', name: 'Shades', cost: 5 },
  { id: 'bowtie', name: 'Bow tie', cost: 3 },
  { id: 'tie', name: 'Work tie', cost: 4 },
  { id: 'bandana', name: 'Bandana', cost: 3 },
  { id: 'pearls', name: 'Pearls', cost: 5 },
  { id: 'bunny', name: 'Bunny', cost: 4 },
  { id: 'chef', name: 'Chef hat', cost: 4 },
  { id: 'salakot', name: 'Salakot', cost: 5 },
  { id: 'cowboy', name: 'Cowboy', cost: 5 },
  { id: 'witch', name: 'Wizard', cost: 6 },
  { id: 'grad', name: 'Grad cap', cost: 7 },
  { id: 'crown', name: 'Crown', cost: 8 },
];
/** What the current cat says in the mirror. */
export const WEAR_LINES: Record<Outfit, string> = {
  bow: 'A bow. I look like a present.',
  flowers: 'Flowers! Do NOT let Orangina eat them.',
  strawberry: 'I am a berry now. Call me Berry.',
  frog: 'Ribbit. …I mean, meow.',
  scarf: 'Cozy. I am never taking this off.',
  party: "It's a party! Where is the tuna?",
  star: 'Two stars. I deserve three.',
  beanie: 'Warm ears. Very serious cat.',
  headphones: "What? I can't hear you over the purring.",
  crown: 'Finally. Somebody understood.',
  glasses: 'Now I can read the small print. It says: more tuna.',
  shades: 'Too cool for this couch.',
  bowtie: 'I am ready for the gala. Or dinner.',
  tie: 'I have a meeting at nap o’clock.',
  bandana: 'Howdy. Wait, that is the other hat.',
  pearls: 'These are not toys? We will see.',
  bunny: 'I can hear the fridge from here.',
  chef: 'Today’s special is fish. Every day is fish.',
  salakot: 'Shade everywhere I go. Very smart.',
  cowboy: 'This room is big enough for both of us.',
  witch: 'Abracatabra!',
  grad: 'Top of my class. I was the only cat.',
};

// ---------- the rooms ----------
export type DecorSlot = 'wall' | 'rug' | 'corner' | 'lights';
export const DECOR: { slot: DecorSlot; title: string; items: { id: string; name: string; cost: number; color?: string }[] }[] = [
  {
    slot: 'wall',
    title: 'Walls',
    items: [
      { id: 'plum', name: 'Plum', cost: 0, color: '#8E7CCB' },
      { id: 'rose', name: 'Rose', cost: 3, color: '#E58FBE' },
      { id: 'mint', name: 'Mint', cost: 3, color: '#6FC4B0' },
      { id: 'sky', name: 'Sky', cost: 3, color: '#78AEEA' },
      { id: 'peach', name: 'Peach', cost: 3, color: '#F2AE90' },
      { id: 'butter', name: 'Butter', cost: 3, color: '#E8CB84' },
    ],
  },
  {
    slot: 'rug',
    title: 'Rug',
    items: [
      { id: 'paw', name: 'Paw', cost: 0, color: '#DDB0F5' },
      { id: 'donut', name: 'Donut', cost: 4, color: '#FF9EC4' },
      { id: 'moon', name: 'Moon', cost: 4, color: '#544BB0' },
      { id: 'flower', name: 'Daisy', cost: 4, color: '#FFE28F' },
      { id: 'fish', name: 'Fish', cost: 4, color: '#7CC7F2' },
    ],
  },
  {
    slot: 'corner',
    title: 'Living room corner',
    items: [
      { id: 'plant', name: 'Plant', cost: 0, color: '#68CCAC' },
      { id: 'cactus', name: 'Cactus', cost: 3, color: '#6BCB9C' },
      { id: 'tank', name: 'Fish tank', cost: 6, color: '#7FCBEF' },
      { id: 'books', name: 'Books', cost: 3, color: '#FFE08A' },
    ],
  },
  {
    slot: 'lights',
    title: 'String lights',
    items: [
      { id: 'stars', name: 'Stars', cost: 0, color: '#FFE08A' },
      { id: 'hearts', name: 'Hearts', cost: 3, color: '#FF9EC4' },
      { id: 'fish', name: 'Fish', cost: 3, color: '#9FE0FF' },
      { id: 'bulbs', name: 'Bulbs', cost: 3, color: '#D7B4FF' },
    ],
  },
];
export const decorOf = (s: AppState) => ({
  wall: s.pet.decor?.wall ?? 'plum',
  rug: s.pet.decor?.rug ?? 'paw',
  corner: s.pet.decor?.corner ?? 'plant',
  lights: s.pet.decor?.lights ?? 'stars',
});
/** Classic draws the room with flat colors. */
export const swatch = (slot: DecorSlot, id: string) => DECOR.find((d) => d.slot === slot)?.items.find((i) => i.id === id)?.color;
export const owns = (s: AppState, key: string, cost: number) => cost === 0 || (s.pet.owned ?? []).includes(key);
/** Buy something for the wardrobe or the rooms (nothing happens without enough treats). */
export const buyThing = (s: AppState, key: string, cost: number): AppState =>
  owns(s, key, cost) || s.pet.treats < cost ? s : { ...s, pet: { ...s.pet, treats: s.pet.treats - cost, owned: [...(s.pet.owned ?? []), key] } };

// ---------- tricks ----------
export type Trick = 'highfive' | 'spin' | 'jump' | 'stretch' | 'roll' | 'statue';
/** It takes three tries to learn one: two funny misses, then it works. */
export const PRACTICE = 3;
export const TRICKS: { id: Trick; name: string; ask: string; tries: [string, string]; done: string; again: string[] }[] = [
  { id: 'highfive', name: 'High five', ask: 'Paw up!', tries: ['*looks at your hand* …is there food in it?', 'A paw goes up. The wrong one. Close!'], done: 'HIGH FIVE! We did it!', again: ['High five!', 'Smack. Perfect.'] },
  { id: 'spin', name: 'Spin', ask: 'Turn around!', tries: ['Only my head turned. That counts, right?', 'Half a spin! Now I am looking at the wall.'], done: 'A whole spin! Ta-da!', again: ['Wheee! Spin!', 'Round and round.'] },
  { id: 'jump', name: 'Big jump', ask: 'Jump!', tries: ['I am standing on my toes. Very tall now.', 'A tiny hop. One paw stayed on the floor.'], done: 'WOW! Did you see how high?', again: ['Boing!', 'So high!'] },
  { id: 'stretch', name: 'Long cat', ask: 'Streeetch!', tries: ['*yawn* Oh, STRETCH. I heard sleep.', 'Front half long. Back half still sitting.'], done: 'Loooong cat!', again: ['Looong.', 'I have no idea where I end.'] },
  { id: 'roll', name: 'Roll over', ask: 'Roll!', tries: ['Lying down is step one. I like step one.', 'Stuck halfway. Four paws in the air.'], done: 'All the way around! Belly and all!', again: ['Belly! Do not touch the belly.', 'Roly-poly!'] },
  { id: 'statue', name: 'Statue', ask: 'Freeze!', tries: ['My tail did not get the message.', 'Almost! Then a fly came by.'], done: '… … … Not one whisker moved!', again: ['…', 'Am I real? Nobody knows.'] },
];
export const tries = (s: AppState, t: Trick) => s.pet.tricks?.[t] ?? 0;
export const knows = (s: AppState, t: Trick) => tries(s, t) >= PRACTICE;

// ---------- friends ----------
const LEVELS: [number, string][] = [[0, 'Just met'], [2, 'Buddies'], [6, 'Good friends'], [12, 'Best friends'], [24, 'Family']];
/** so many visits or games make best friends */
export const BEST_FRIENDS = LEVELS[3][0];
export const friendPoints = (s: AppState, cat: string) => s.pet.friends?.[cat] ?? 0;
/** Friendship level 0 to 4, its name, and how many more visits the next one takes. */
export const friendship = (points: number) => {
  let level = 0;
  LEVELS.forEach(([n], i) => {
    if (points >= n) level = i;
  });
  const next = LEVELS[level + 1];
  return { level, name: LEVELS[level][1], more: next ? next[0] - points : 0 };
};
export const addFriend = (s: AppState, cat: string, n = 1): AppState => ({ ...s, pet: { ...s.pet, friends: { ...(s.pet.friends ?? {}), [cat]: friendPoints(s, cat) + n } } });

// ---------- games: no timers, no losing ----------
export type GameId = 'laser' | 'catch' | 'hide' | 'copy';
export const GAMES: { id: GameId; name: string; sub: string; art: StickerName; icon: 'eye' | 'fish' | 'search' | 'paw' }[] = [
  { id: 'laser', name: 'Laser dot', sub: 'Move it and watch the chase', art: 'laser', icon: 'eye' },
  { id: 'catch', name: 'Treat catch', sub: 'Work out where it lands', art: 'fish', icon: 'fish' },
  { id: 'hide', name: 'Hide and seek', sub: 'Read the clues, then look', art: 'hide', icon: 'search' },
  { id: 'copy', name: 'Copy the paws', sub: 'Remember the pattern', art: 'copy', icon: 'paw' },
];
export const saveBest = (s: AppState, game: GameId, n: number): AppState => (n > (s.pet.best?.[game] ?? 0) ? { ...s, pet: { ...s.pet, best: { ...(s.pet.best ?? {}), [game]: n } } } : s);

export type Spot = 0 | 1 | 2;
export const SPOTS = ['Left', 'Middle', 'Right'] as const;
/** `path`: where the treat hangs and how the wind moves it. `data`: a little table to read instead. */
export type CatchRound = { say: string; path: Spot[]; data?: [number, number, number]; unit?: string; answer: Spot; why: string };
const any = (n: number) => Math.floor(Math.random() * n);
/** Treat catch: small steps first, then a little table to read. One right answer, always. */
export function catchRounds(): CatchRound[] {
  const name = (s: number) => SPOTS[s].toLowerCase();
  const steps = (n: number, d: -1 | 1) => `${n === 1 ? '1 step' : `${n} steps`} to the ${d < 0 ? 'left' : 'right'}`;
  // one push of the wind
  const one = (): CatchRound => {
    const from = any(3) as Spot;
    const d = from === 0 ? 1 : from === 2 ? -1 : any(2) ? 1 : -1;
    const n = from === 1 ? 1 : 1 + any(2);
    const to = (from + d * n) as Spot;
    return { say: `The treat hangs over the ${name(from)}. The wind blows it ${steps(n, d)}.`, path: [from, to], answer: to, why: `${SPOTS[from]}, then ${steps(n, d)}, is ${name(to)}.` };
  };
  // two pushes
  const two = (): CatchRound => {
    const from = any(3) as Spot;
    const d = from === 0 ? 1 : from === 2 ? -1 : any(2) ? 1 : -1;
    const n = from === 1 ? 1 : 2;
    const mid = (from + d * n) as Spot;
    const to = (mid - d) as Spot;
    const back = -d as -1 | 1;
    return {
      say: `The treat hangs over the ${name(from)}. The wind blows it ${steps(n, d)}, then ${steps(1, back)}.`,
      path: [from, mid, to],
      answer: to,
      why: `${SPOTS[from]}, ${steps(n, d)}, then ${steps(1, back)}, is ${name(to)}.`,
    };
  };
  // read the counts
  const most = (): CatchRound => {
    const top = any(3) as Spot;
    const c: [number, number, number] = [1 + any(3), 1 + any(3), 1 + any(3)];
    c[top] = 6 + any(3);
    return { say: 'Here is where the last treats landed. The next one goes where most of them went.', data: c, unit: 'treats', path: [top], answer: top, why: `${c[top]} is the biggest number, and that is the ${name(top)}.` };
  };
  // the smallest share
  const least = (): CatchRound => {
    const low = any(3) as Spot;
    const p = [40, 45, 50].map((v) => v + any(4) * 5) as [number, number, number];
    p[low] = 5 + any(3) * 5;
    return { say: 'This treat is shy. It lands where the fewest cats wait.', data: p, unit: 'cats', path: [low], answer: low, why: `${p[low]} is the smallest number, and that is the ${name(low)}.` };
  };
  return [one(), one(), two(), any(2) ? most() : least(), any(2) ? two() : most()];
}

// ---------- hide and seek ----------
/** x and y: where her paws are when she pops out (in the room's own 412 × 640; in Classic a part of the width and height). */
export type HidingPlace = { name: string; x: number; y: number; size?: number; clues: [string, string]; inTub?: boolean };
const CORNER: Record<string, HidingPlace> = {
  plant: { name: 'Behind the plant', x: 62, y: 452, clues: ['Something green tickles my nose.', "I'm in the corner. It needs water. I don't."] },
  cactus: { name: 'Behind the cactus', x: 62, y: 452, clues: ['Ouch. Something here pokes back.', "It's green, it's in the corner, and I will not hug it."] },
  tank: { name: 'Behind the fish tank', x: 62, y: 452, clues: ['Somebody is swimming past me. Very slowly.', 'Blub blub. I promise I only look.'] },
  books: { name: 'Behind the books', x: 62, y: 452, clues: ['It smells like paper here.', "I'm somewhere between A and Z."] },
};
export const HIDING: Record<'living' | 'kitchen' | 'bedroom' | 'bath' | 'garden', (corner: string) => HidingPlace[]> = {
  living: (corner) => [
    { name: 'Behind the curtain', x: 226, y: 352, clues: ['I can see the whole city from here.', "It's very swishy in here, right next to the window."] },
    CORNER[corner] ?? CORNER.plant,
    { name: 'On the cat tree', x: 352, y: 222, size: 118, clues: ['I can see the top of your head.', "I'm up on the tallest thing a cat can own."] },
    { name: 'Under the rug', x: 206, y: 592, size: 180, clues: ["It's dark and very flat in here.", 'You walk on me every day. Well, on it.'] },
  ],
  kitchen: () => [
    { name: 'Behind the fridge', x: 132, y: 446, clues: ['Brrr. It hums, and it smells like tuna.', "I'm next to the coldest thing in the house."] },
    { name: 'On the shelf', x: 330, y: 226, size: 112, clues: ["I'm up high, next to three jars.", 'Look above the counter. Higher. There.'] },
    { name: 'Behind the oven', x: 250, y: 440, clues: ['Somebody baked here. I can smell cookies.', "I'm behind the thing with the big dark door."] },
    { name: 'Behind the food bowl', x: 66, y: 584, clues: ['Best spot ever. Dinner comes to me.', 'My hiding place is a bit small. It has kibble in it.'] },
  ],
  bedroom: () => [
    { name: 'Under the blanket', x: 206, y: 470, size: 160, clues: ["It's warm and soft. I may never come out.", "I'm in bed. Best idea of the day."] },
    { name: 'On the moon lamp', x: 338, y: 200, size: 108, clues: ["I'm so high up, I can almost touch the stars.", "It's yellow and it glows, but it isn't the sun."] },
    { name: 'Behind the alarm clock', x: 368, y: 412, size: 112, clues: ['Tick. Tock. Tick. Tock.', "I'm next to the thing that wakes you up."] },
    { name: 'Under the bed', x: 92, y: 516, clues: ["It's dusty down here. I found your sock.", 'You sleep right above me.'] },
  ],
  bath: () => [
    { name: 'In the bathtub', x: 206, y: 554, size: 210, inTub: true, clues: ["It's big and round, and it's empty. Good.", 'I hope nobody turns on the water.'] },
    { name: 'Behind the towel', x: 66, y: 402, clues: ["It's soft, and it has a paw on it.", "I'm behind the thing that dries you."] },
    { name: 'On the shelf', x: 340, y: 224, size: 108, clues: ['It smells like flowers up here.', "I'm next to the shampoo."] },
  ],
  garden: () => [
    { name: 'Behind the tree', x: 78, y: 474, clues: ['Nice and shady here.', "I'm behind something tall with leaves."] },
    { name: 'Behind the fence', x: 226, y: 408, size: 120, clues: ["I can see the neighbors' houses.", "I'm behind something long and made of wood."] },
    { name: 'In the flowers', x: 352, y: 492, clues: ['Achoo! It smells nice here.', 'A bee is looking at me. Hurry.'] },
    { name: 'Behind the pond', x: 340, y: 552, clues: ['A goldfish just winked at me.', "I'm next to the water. NOT in it."] },
  ],
};
/** Classic's rooms have fewer things in them, so she hides in three of them. */
export const HIDING_CLASSIC: Record<'living' | 'bath' | 'garden', HidingPlace[]> = {
  living: [
    { name: 'Behind the curtain', x: 0.8, y: 0.56, clues: ['I can see the moon and the sun from here.', "It's very swishy in here, right next to the window."] },
    { name: 'Behind the plant', x: 0.13, y: 0.66, clues: ['Something green tickles my nose.', "I'm in the corner. It needs water. I don't."] },
    { name: 'Under the rug', x: 0.5, y: 0.94, size: 180, clues: ["It's dark and very flat in here.", 'You walk on me every day. Well, on it.'] },
  ],
  bath: [
    { name: 'In the bathtub', x: 0.5, y: 0.92, size: 200, inTub: true, clues: ["It's big and round, and it's empty. Good.", 'I hope nobody turns on the water.'] },
    { name: 'Behind the towel', x: 0.19, y: 0.56, clues: ['It is soft, and it hangs on the wall.', "I'm behind the thing that dries you."] },
    { name: 'Behind the shower', x: 0.72, y: 0.56, clues: ['Drip. Drip. Drip. I do not like it.', "I'm under the thing that rains."] },
  ],
  garden: [
    { name: 'Behind the tree', x: 0.17, y: 0.66, clues: ['Nice and shady here.', "I'm behind something tall with leaves."] },
    { name: 'Behind the fence', x: 0.52, y: 0.62, clues: ["I can see the neighbors' houses.", "I'm behind something long and made of wood."] },
    { name: 'In the flowers', x: 0.82, y: 0.9, clues: ['Achoo! It smells nice here.', 'A bee is looking at me. Hurry.'] },
  ],
};
export const NOBODY = ['Nobody here. Just a sock.', 'Nope! But you hear a giggle.', 'Empty. Only a dust bunny.', 'Not here. But something purrs.'];

/** The four paws in "Copy the paws": a shape, a name and a color each, so it never depends on color alone. */
export const PAWS = [
  { name: 'Star', color: '#FFE08A', edge: '#C99A3E', art: 'star' },
  { name: 'Heart', color: '#FF9EC4', edge: '#C4608C', art: 'heart' },
  { name: 'Moon', color: '#C9B2FF', edge: '#8468C4', art: 'moon' },
  { name: 'Fish', color: '#9FE0FF', edge: '#5A9CC4', art: 'fish' },
] as const;

// ---------- idle moves and other lines ----------
export const BATH_LINES = {
  start: 'A bath? For me? …is the water warm?',
  water: 'Splash! Now rub me to make bubbles.',
  scrub: ['Behind the ears, please.', 'Hehe, bubbles in my whiskers!', 'More foam. MORE.', 'This is not a hat. …is it?'],
  rinse: 'So many bubbles! Time to rinse.',
  towel: 'Brrr, wet cat! Quick, the towel!',
  done: 'Fluffy, shiny, and I smell like flowers!',
};

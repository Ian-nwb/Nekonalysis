import { IconName } from './components/Icon';

// Things she can share with Meng. Cooked, cat-friendly treats only (no milk, no chocolate!).
// `play` = how a toy behaves in the living room. Pictures live in src/itemArt.ts.
export type PlayKind = 'fling' | 'wand' | 'scurry' | 'flutter' | 'box' | 'cuddle' | 'nibble' | 'hide';
export type PetItem = { id: string; name: string; kind: 'food' | 'toy'; cost: number; full: number; happy: number; icon: IconName; line: string; play?: PlayKind };

export const PET_ITEMS: PetItem[] = [
  { id: 'kibble', name: 'Crunchy kibble', kind: 'food', cost: 1, full: 15, happy: 2, icon: 'bowl', line: 'Crunch crunch! Thank you!' },
  { id: 'fish', name: 'Fish treat', kind: 'food', cost: 2, full: 20, happy: 6, icon: 'fish', line: 'A fishy treat! My favorite kind of data point.' },
  { id: 'egg', name: 'Scrambled egg', kind: 'food', cost: 2, full: 22, happy: 5, icon: 'bowl', line: 'Warm and fluffy, just like me!' },
  { id: 'chicken', name: 'Chicken bites', kind: 'food', cost: 3, full: 30, happy: 8, icon: 'bowl', line: 'Mmm, chicken! You spoil me.' },
  { id: 'tuna', name: 'Tuna can', kind: 'food', cost: 3, full: 35, happy: 6, icon: 'can', line: 'TUNA! Best. Day. Ever.' },
  { id: 'shrimp', name: 'Cooked shrimp', kind: 'food', cost: 4, full: 30, happy: 12, icon: 'fish', line: 'Shrimp?! You really get me.' },
  { id: 'beef', name: 'Beef bites', kind: 'food', cost: 4, full: 40, happy: 10, icon: 'bowl', line: 'Fancy dinner! I feel like a CEO.' },
  { id: 'salmon', name: 'Salmon feast', kind: 'food', cost: 5, full: 55, happy: 15, icon: 'fish', line: 'A whole salmon feast? I feel like a VIP customer!' },
  { id: 'yarn', name: 'Yarn ball', kind: 'toy', cost: 3, full: 0, happy: 25, icon: 'yarn', play: 'fling', line: 'Bat, bat, pounce! This is great.' },
  { id: 'ball', name: 'Bouncy ball', kind: 'toy', cost: 3, full: 0, happy: 25, icon: 'yarn', play: 'fling', line: 'Boing! Throw it again!' },
  { id: 'mouse', name: 'Catnip mouse', kind: 'toy', cost: 4, full: 0, happy: 35, icon: 'mouse', play: 'scurry', line: 'Catnip!! Wheee!' },
  { id: 'feather', name: 'Feather wand', kind: 'toy', cost: 4, full: 0, happy: 35, icon: 'feather', play: 'wand', line: 'I almost caught it! Again, again!' },
  { id: 'ribbon', name: 'Ribbon bow', kind: 'toy', cost: 4, full: 0, happy: 35, icon: 'feather', play: 'wand', line: 'Swish swish! So shiny!' },
  { id: 'wand', name: 'Fish on a stick', kind: 'toy', cost: 5, full: 0, happy: 40, icon: 'fish', play: 'wand', line: 'A fish that flies?! Must. Catch.' },
  { id: 'butterfly', name: 'Butterfly toy', kind: 'toy', cost: 5, full: 0, happy: 40, icon: 'sparkle', play: 'flutter', line: 'It flies! Hop hop hop!' },
  { id: 'box', name: 'Cardboard box', kind: 'toy', cost: 6, full: 0, happy: 50, icon: 'box', play: 'box', line: 'A box! The finest furniture known to cats.' },
  { id: 'notes', name: 'Old notes', kind: 'toy', cost: 4, full: 0, happy: 35, icon: 'pencil', play: 'nibble', line: 'Chomp. Chomp. Delicious homework.' },
  { id: 'bag', name: 'Paper bag', kind: 'toy', cost: 5, full: 0, happy: 40, icon: 'box', play: 'hide', line: "A bag! Nobody can see me in here." },
  { id: 'teddy', name: 'Teddy bear', kind: 'toy', cost: 6, full: 0, happy: 45, icon: 'heart', play: 'cuddle', line: 'A new best friend! Cuddle time.' },
];
export const playOf = (id: string | null) => (id ? PET_ITEMS.find((x) => x.id === id)?.play ?? null : null);

export const fullnessWord = (f: number) => (f >= 80 ? 'Full and happy' : f >= 50 ? 'Content' : f >= 30 ? 'A little peckish' : 'Snack time!');
export const happinessWord = (h: number) => (h >= 80 ? 'Over the moon' : h >= 50 ? 'Cheerful' : h >= 30 ? 'A bit bored' : 'Wants to play');

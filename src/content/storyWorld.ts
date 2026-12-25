import type { CatId } from '../cats';

// Story Mode world: "The Great Cat Rescue". One road, in this order: Trisha's House (the tutorial),
// twenty-one city places (each with one cat to rescue), then the finale at Ian's House.
// Each place opens when the one before it is cleared. The plot is explained at the top of storyScenes.ts.
export type LocationId =
  | 'trisha' | 'bicutan' | 'moa' | 'oneayala' | 'ayalatriangle' | 'megamall' | 'galleria' | 'bridgetowne' | 'cubao'
  | 'qccircle' | 'wildlife' | 'fairview' | 'trinoma' | 'smnorth' | 'fusion' | 'nu' | 'pup'
  | 'robinsons' | 'luneta' | 'museum' | 'smmanila' | 'arroceros' | 'ian';

export type Boss = { kind: 'cat'; id: CatId } | { kind: 'npc'; name: string };

/** The parts of Metro Manila on the map, in road order. */
export type District = 'taguig' | 'pasay' | 'makati' | 'ortigas' | 'qc' | 'manila' | 'malabon';
export const DISTRICTS: Record<District, string> = {
  taguig: 'Taguig',
  pasay: 'Pasay, by the bay',
  makati: 'Makati',
  ortigas: 'Ortigas',
  qc: 'Quezon City',
  manila: 'Manila',
  malabon: 'Malabon',
};

/** The story runs from Monday to Sunday: one chapter, and one part of the city, per day. */
export type Chapter = { district: District; day: string; title: string };
export const CHAPTERS: Chapter[] = [
  { district: 'taguig', day: 'Monday', title: 'The flyer' },
  { district: 'pasay', day: 'Tuesday', title: 'By the bay' },
  { district: 'makati', day: 'Wednesday', title: 'Sunbeams and lunches' },
  { district: 'ortigas', day: 'Thursday', title: 'The paper trail' },
  { district: 'qc', day: 'Friday', title: 'The long road north' },
  { district: 'manila', day: 'Saturday', title: 'Four old friends' },
  { district: 'malabon', day: 'Sunday', title: 'Come hungry' },
];

export type Location = {
  id: LocationId;
  name: string;
  district: District;
  /** the cat rescued here: joins the party (and can move into Meng's home) when it's cleared */
  meets: CatId[];
  /** the crew captain guarding the cat (Chubbs at the finale) */
  boss: Boss;
  /** the crew's bad deal here: the data mistake that keeps the cat stuck */
  page: string;
  /** what this location's questions are about */
  theme: string;
  /** soft suggestion only, never locks anything */
  pairsWith?: string;
};

const npc = (name: string): Boss => ({ kind: 'npc', name });

export const LOCATIONS: Location[] = [
  { id: 'trisha', name: "Trisha's House", district: 'taguig', meets: [], boss: npc('Siopao'), page: 'The crew flyer: everything crammed in one cell, no units', theme: 'Data foundations', pairsWith: 'Stage 0' },
  { id: 'bicutan', name: 'SM Bicutan', district: 'taguig', meets: ['muning'], boss: npc('Bruno'), page: '"5,000 likes: everyone wants Muning in the crew!" (one cat pressed like over and over)', theme: 'Thinking in data', pairsWith: 'Stage 1' },
  { id: 'moa', name: 'SM Mall of Asia', district: 'pasay', meets: ['tilapia'], boss: npc('Pancit'), page: '"Fish sales will grow 1,000% next year" (a straight line from 2 good weeks)', theme: 'Business analytics', pairsWith: 'Stage 12' },
  { id: 'oneayala', name: 'One Ayala', district: 'makati', meets: ['whitey'], boss: npc('Adobo'), page: '"Chubbs owns 300% of the sunbeams" (the SUM included the total row)', theme: 'Spreadsheets', pairsWith: 'Stage 2' },
  { id: 'ayalatriangle', name: 'Ayala Triangle', district: 'makati', meets: ['panda'], boss: npc('Adobo'), page: '"Panda owes the crew 50 lunches" (a lookup matched the wrong rows)', theme: 'Lookups and pivot tables', pairsWith: 'Stage 2' },
  { id: 'megamall', name: 'SM Megamall', district: 'ortigas', meets: ['lily'], boss: npc('Kiko'), page: 'The crew register: 500 cats in, 120 out. Lily was in a dropped row', theme: 'Modern data stack', pairsWith: 'Stage 9' },
  { id: 'galleria', name: 'Robinsons Galleria', district: 'ortigas', meets: ['dyno'], boss: npc('Kiko'), page: '"Dyno signed up for the crew, 97.3% sure (Source: Cat Times, 2019)": the AI made it up', theme: 'AI-assisted analytics', pairsWith: 'Stage 11' },
  { id: 'bridgetowne', name: 'Bridgetowne', district: 'ortigas', meets: ['bridge'], boss: npc('Kiko'), page: '=IF(naps>5, "crew", "crew"): both answers say crew', theme: 'IF logic and conditions', pairsWith: 'Stage 2' },
  { id: 'cubao', name: 'Gateway Mall Cubao', district: 'qc', meets: ['renji'], boss: npc('Halo-halo'), page: '"Crew cats nap 10 hours on average" (four short nappers and one who napped for 40)', theme: 'Statistics', pairsWith: 'Stage 3' },
  { id: 'qccircle', name: 'Quezon Memorial Circle', district: 'qc', meets: ['daro'], boss: npc('Halo-halo'), page: '"Ice cream sales went up when Daro arrived, so he\'s a lucky charm" (correlation, not cause)', theme: 'Correlation and regression', pairsWith: 'Stage 3' },
  { id: 'wildlife', name: 'Ninoy Aquino Parks and Wildlife', district: 'qc', meets: ['pastilan'], boss: npc('Halo-halo'), page: 'The crew list says Pastilan is a turtle (two animals share one id)', theme: 'Data modeling: keys and tables', pairsWith: 'Stage 4' },
  { id: 'fairview', name: 'SM Fairview', district: 'qc', meets: ['yellow'], boss: npc('Lumpia'), page: 'A crew script adds Yellow back to the crew list every hour, with no checks', theme: 'Automation: Power Query and scripts', pairsWith: 'Stage 2' },
  { id: 'trinoma', name: 'TriNoma', district: 'qc', meets: ['scout'], boss: npc('Lumpia'), page: '"Every cat in TriNoma is in the crew" (the wrong JOIN)', theme: 'SQL joins', pairsWith: 'Stage 4' },
  { id: 'smnorth', name: 'SM North EDSA', district: 'qc', meets: ['expen'], boss: npc('Lumpia'), page: 'The crew dashboard: 30 charts and "Belly size +12%"', theme: 'Dashboards and KPIs', pairsWith: 'Stage 10' },
  { id: 'fusion', name: 'Fusion Alley, España', district: 'manila', meets: ['mendiola'], boss: npc('Chicharon'), page: 'A 47-slide crew deck with no takeaway says Mendiola must stay', theme: 'Data storytelling', pairsWith: 'Stage 5' },
  { id: 'nu', name: 'National University Manila', district: 'manila', meets: ['lori'], boss: npc('Chicharon'), page: '"100% of NU cats want Lori in the crew" (the script dropped every "no" row)', theme: 'Python and pandas', pairsWith: 'Stage 6' },
  { id: 'pup', name: 'PUP Manila', district: 'manila', meets: ['marble'], boss: npc('Chicharon'), page: '"40 votes say Marble joins" (Chubbs, chubbs, CHUBBS, "Chubbs ")', theme: 'Cleaning data', pairsWith: 'Stage 1' },
  { id: 'robinsons', name: 'Robinsons Manila', district: 'manila', meets: ['bella'], boss: npc('Chicharon'), page: '"Bella owes the crew 2,000 yarn balls" (the query counted each ball 10 times)', theme: 'SQL', pairsWith: 'Stage 4' },
  { id: 'luneta', name: 'Luneta Park', district: 'manila', meets: ['dost'], boss: npc('Bruno'), page: '"Night patrol gets busy in April and never stops" (the months are sorted from A to Z)', theme: 'Dates and trends over time', pairsWith: 'Stage 3' },
  { id: 'smmanila', name: 'SM Manila', district: 'manila', meets: ['sushi'], boss: npc('Bruno'), page: '"100% of crew cats stay forever" (it only counted the cats still there)', theme: 'Retention and cohorts', pairsWith: 'Stage 12' },
  { id: 'arroceros', name: 'Arroceros Forest Park', district: 'manila', meets: ['intra'], boss: npc('Bruno'), page: 'A "Crew loves Chubbs" chart: 51 vs 49 on a y-axis starting at 48', theme: 'Charts', pairsWith: 'Stage 5' },
  { id: 'museum', name: 'National Museum', district: 'manila', meets: ['tori'], boss: npc('Bruno'), page: 'The crew posted every cat\'s home and secret nap spots on the wall', theme: 'Data ethics and privacy', pairsWith: 'Stage 11' },
  { id: 'ian', name: "Ian's House", district: 'malabon', meets: ['chubbs'], boss: { kind: 'cat', id: 'chubbs' }, page: 'The List: every cat in the city, final at midnight', theme: 'A bit of everything' },
];

/** The twenty-one city locations (not the tutorial, not the finale). */
export const CITY_IDS: LocationId[] = LOCATIONS.filter((l) => l.id !== 'trisha' && l.id !== 'ian').map((l) => l.id);
/** The last city place: clearing it reveals where Chubbs hides. */
export const LAST_CITY: LocationId = CITY_IDS[CITY_IDS.length - 1];
export const locationById = (id: string) => LOCATIONS.find((l) => l.id === id);
/** The cat rescued at a place (Chubbs at the finale). */
export const rescueOf = (l: Location): CatId | undefined => l.meets[0];
/** Meng's friends at home: in the party from the start. */
export const STARTERS: CatId[] = ['orangina', 'tuxedo'];

export const chapterOf = (d: District) => CHAPTERS.find((c) => c.district === d)!;
export const placesIn = (d: District) => LOCATIONS.filter((l) => l.district === d);
/** The last place of its chapter: the day ends here. */
export const endsChapter = (id: LocationId) => {
  const l = locationById(id)!;
  const all = placesIn(l.district);
  return all[all.length - 1].id === id;
};

/** What Meng writes into her notebook at each place. Together they explain why Chubbs does all this. */
export const CLUES: Record<LocationId, string> = {
  trisha: 'The List becomes final on Sunday night. Chubbs counts his crew every evening and never likes the number.',
  bicutan: 'Muning: he always sits facing the door. He looks up each time it opens.',
  moa: 'He, Tilapia, Dost and Intra were best friends. He asked them to dinner. They found a dark house.',
  oneayala: 'In Adobo\'s sheet, every cat "promised to stay". Nobody was asked.',
  ayalatriangle: 'At crew meals, four bowls come first. He eats from one. Nobody may touch the other three.',
  megamall: 'The first three names in the register say "not back yet". He wrote them in himself.',
  galleria: 'He asks Kiko\'s AI the same thing every day: "Will they come back?"',
  bridgetowne: 'Last June he stood on the bridge for a week and asked everyone about three cats.',
  cubao: 'The posters have to sound so nice that nobody looks at the door.',
  qccircle: 'He asks every new cat: "If I made dinner, you\'d come, right?"',
  wildlife: 'Last June he sat at the pond for a whole day. "At least you stay," he said to a turtle. It was Pastilan.',
  fairview: 'The crew\'s script starts with a date: 05/06. "Everything starts from there."',
  trinoma: 'Only three cats joined because they wanted to. He had been kind to each of them.',
  smnorth: 'Expen saw him in June: a window in Malabon, four bowls, one cat, all night. But Tilapia says they came!',
  fusion: 'Two versions of one story: "they never came" and "he wasn\'t there".',
  nu: 'Nobody may sit on his lap. "Laps get up and leave."',
  pup: 'He voted forty times. "If enough of me want somebody to stay, maybe one of them will."',
  robinsons: 'A year ago he ordered four napkins: C, T, D and I. He never picked them up.',
  luneta: 'Dost, Tilapia and Intra walked to that dinner on May 6. Bruno shouts: "He waited!"',
  smmanila: 'Bruno reads him the dates when cats left. He always stops him after the first three.',
  arroceros: 'Intra kept the card: "Dinner at my new house. 05/06. Come hungry!"',
  museum: 'Month first, 05/06 is May 6. Day first, it is June 5. They read one, he meant the other.',
  ian: 'Nobody forgot anybody. Next time, write the month as a word.',
};

import type { CatId } from '../cats';

// Story Mode world: "The Great Cat Rescue". One road, in this order: Trisha's House (the tutorial),
// twenty-one city places (each with one cat to rescue), then the finale at Ian's House.
// Each place opens when the one before it is cleared.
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
  { id: 'moa', name: 'SM Mall of Asia', district: 'pasay', meets: ['tilapia'], boss: npc('Pancit'), page: '"Fish sales will grow 1,000% next year" (a straight line from 2 good weeks)', theme: 'Business analytics', pairsWith: 'Stage 10' },
  { id: 'oneayala', name: 'One Ayala', district: 'makati', meets: ['whitey'], boss: npc('Adobo'), page: '"Chubbs owns 300% of the sunbeams" (the SUM included the total row)', theme: 'Spreadsheets', pairsWith: 'Stage 2' },
  { id: 'ayalatriangle', name: 'Ayala Triangle', district: 'makati', meets: ['panda'], boss: npc('Lumpia'), page: '"Panda owes the crew 50 lunches" (a lookup matched the wrong rows)', theme: 'Lookups and pivot tables', pairsWith: 'Stage 2' },
  { id: 'megamall', name: 'SM Megamall', district: 'ortigas', meets: ['lily'], boss: npc('Chicharon'), page: 'The crew register: 500 cats in, 120 out. Lily was in a dropped row', theme: 'Modern data stack', pairsWith: 'Stage 7' },
  { id: 'galleria', name: 'Robinsons Galleria', district: 'ortigas', meets: ['dyno'], boss: npc('Kiko'), page: '"Dyno signed up for the crew, 97.3% sure (Source: Cat Times, 2019)": the AI made it up', theme: 'AI-assisted analytics', pairsWith: 'Stage 9' },
  { id: 'bridgetowne', name: 'Bridgetowne', district: 'ortigas', meets: ['bridge'], boss: npc('Siopao'), page: '=IF(naps>5, "crew", "crew"): both answers say crew', theme: 'IF logic and conditions', pairsWith: 'Stage 2' },
  { id: 'cubao', name: 'Gateway Mall Cubao', district: 'qc', meets: ['renji'], boss: npc('Bruno'), page: '"Crew cats nap 14 hours a day on average" (one 40-hour napper)', theme: 'Statistics', pairsWith: 'Stage 3' },
  { id: 'qccircle', name: 'Quezon Memorial Circle', district: 'qc', meets: ['daro'], boss: npc('Halo-halo'), page: '"Ice cream sales went up when Daro arrived, so he\'s a lucky charm" (correlation, not cause)', theme: 'Correlation and regression', pairsWith: 'Stage 3' },
  { id: 'wildlife', name: 'Ninoy Aquino Parks and Wildlife', district: 'qc', meets: ['pastilan'], boss: npc('Pancit'), page: 'The crew list says Pastilan is a turtle (two animals share one id)', theme: 'Data modeling: keys and tables', pairsWith: 'Stage 4' },
  { id: 'fairview', name: 'SM Fairview', district: 'qc', meets: ['yellow'], boss: npc('Lumpia'), page: 'A crew script adds Yellow back to the crew list every hour, with no checks', theme: 'Automation: Power Query and scripts', pairsWith: 'Stage 2' },
  { id: 'trinoma', name: 'TriNoma', district: 'qc', meets: ['scout'], boss: npc('Adobo'), page: '"Every cat in TriNoma is in the crew" (the wrong JOIN)', theme: 'SQL joins', pairsWith: 'Stage 4' },
  { id: 'smnorth', name: 'SM North EDSA', district: 'qc', meets: ['expen'], boss: npc('Chicharon'), page: 'The crew dashboard: 30 charts and "Belly size +12%"', theme: 'Dashboards and KPIs', pairsWith: 'Stage 8' },
  { id: 'fusion', name: 'Fusion Alley, España', district: 'manila', meets: ['mendiola'], boss: npc('Halo-halo'), page: 'A 47-slide crew deck with no takeaway says Mendiola must stay', theme: 'Data storytelling', pairsWith: 'Stage 5' },
  { id: 'nu', name: 'National University Manila', district: 'manila', meets: ['lori'], boss: npc('Kiko'), page: '"100% of NU cats want Lori in the crew" (the script dropped every "no" row)', theme: 'Python and pandas', pairsWith: 'Stage 6' },
  { id: 'pup', name: 'PUP Manila', district: 'manila', meets: ['marble'], boss: npc('Siopao'), page: '"40 votes say Marble joins" (Chubbs, chubbs, CHUBBS, "Chubbs ")', theme: 'Cleaning data', pairsWith: 'Stage 1' },
  { id: 'robinsons', name: 'Robinsons Manila', district: 'manila', meets: ['bella'], boss: npc('Bruno'), page: '"Bella owes the crew 2,000 yarn balls" (the query counted each ball 10 times)', theme: 'SQL', pairsWith: 'Stage 4' },
  { id: 'luneta', name: 'Luneta Park', district: 'manila', meets: ['dost'], boss: npc('Pancit'), page: '"Night patrol is busiest in April" (dates sorted as text)', theme: 'Dates and trends over time', pairsWith: 'Stage 3' },
  { id: 'smmanila', name: 'SM Manila', district: 'manila', meets: ['sushi'], boss: npc('Lumpia'), page: '"100% of crew cats stay forever" (it only counted the cats still there)', theme: 'Retention and cohorts', pairsWith: 'Stage 10' },
  { id: 'arroceros', name: 'Arroceros Forest Park', district: 'manila', meets: ['intra'], boss: npc('Chicharon'), page: 'A "Crew loves Chubbs" chart: 51 vs 49 on a y-axis starting at 48', theme: 'Charts', pairsWith: 'Stage 5' },
  { id: 'museum', name: 'National Museum', district: 'manila', meets: ['tori'], boss: npc('Adobo'), page: 'The crew posted every cat\'s home and secret nap spots on the wall', theme: 'Data ethics and privacy', pairsWith: 'Stage 9' },
  { id: 'ian', name: "Ian's House", district: 'malabon', meets: ['chubbs'], boss: { kind: 'cat', id: 'chubbs' }, page: 'Every bad deal, all at once', theme: 'A bit of everything' },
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

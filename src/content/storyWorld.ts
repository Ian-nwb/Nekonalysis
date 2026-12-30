import type { CatId } from '../cats';

// Story Mode world: "The Great Date Chase". One road across Metro Manila, starting at Trisha's House,
// through SM Bicutan, One Ayala, and all of Trisha and Ian's possible date spots, ending at Ian's House.
// Each stage unlocks its cat, and that cat is the stage's boss.
// After the ending there is one extra map: Lakeshore, Trisha and Ian's own story. It unlocks Tori and Motmot together.
export type LocationId =
  | 'trisha' | 'bicutan' | 'oneayala' | 'ayalatriangle' | 'moa' | 'megamall' | 'galleria' | 'bridgetowne' | 'cubao'
  | 'qccircle' | 'wildlife' | 'fairview' | 'trinoma' | 'smnorth' | 'fusion' | 'nu' | 'pup'
  | 'robinsons' | 'luneta' | 'smmanila' | 'arroceros' | 'museum' | 'ian' | 'lakeshore';

export type Boss = { kind: 'cat'; id: CatId } | { kind: 'npc'; name: string };

/** The parts of Metro Manila on the map, in road order. */
export type District = 'taguig' | 'makati' | 'pasay' | 'ortigas' | 'qc' | 'manila' | 'malabon' | 'lakeside';
export const DISTRICTS: Record<District, string> = {
  taguig: 'Taguig',
  makati: 'Makati',
  pasay: 'Pasay, by the bay',
  ortigas: 'Ortigas',
  qc: 'Quezon City',
  manila: 'Manila',
  malabon: 'Malabon',
  lakeside: 'Taguig, by the lake',
};

/** The story runs in 7 areas across Metro Manila (no 7-day countdown), and one extra map after the ending. */
export type Chapter = { district: District; label: string; title: string; extra?: boolean };
export const CHAPTERS: Chapter[] = [
  { district: 'taguig', label: 'Area 1', title: 'The trail begins' },
  { district: 'makati', label: 'Area 2', title: 'Coffee and sunbeams' },
  { district: 'pasay', label: 'Area 3', title: 'By the bay' },
  { district: 'ortigas', label: 'Area 4', title: 'The shopping strip' },
  { district: 'qc', label: 'Area 5', title: 'The long road north' },
  { district: 'manila', label: 'Area 6', title: 'Street food and sunset' },
  { district: 'malabon', label: 'Area 7', title: 'Found them' },
  { district: 'lakeside', label: 'Extra map', title: 'Trisha and Ian', extra: true },
];

export type Location = {
  id: LocationId;
  name: string;
  district: District;
  /** the cat(s) unlocked here: join the party (and can move into Meng's home) when cleared */
  meets: CatId[];
  /** the boss of this stage (the unlockable cat of this level) */
  boss: Boss;
  /** the bad data claim guarding this date spot */
  page: string;
  /** what this location's questions are about */
  theme: string;
  /** soft suggestion only, never locks anything */
  pairsWith?: string;
};

const catBoss = (id: CatId): Boss => ({ kind: 'cat', id });

export const LOCATIONS: Location[] = [
  { id: 'trisha', name: "Trisha's House", district: 'taguig', meets: ['tuxedo'], boss: catBoss('tuxedo'), page: 'The date-spots flyer: everything crammed in one cell, no units', theme: 'Data foundations', pairsWith: 'Stage 0' },
  { id: 'bicutan', name: 'SM Bicutan', district: 'taguig', meets: ['muning'], boss: catBoss('muning'), page: '"5,000 likes say Trisha and Ian are still at the food court!" (one cat pressed like over and over)', theme: 'Thinking in data', pairsWith: 'Stage 1' },
  { id: 'oneayala', name: 'One Ayala', district: 'makati', meets: ['whitey'], boss: catBoss('whitey'), page: '"They spent 300% of the afternoon here" (the SUM included the total row)', theme: 'Spreadsheets', pairsWith: 'Stage 2' },
  { id: 'ayalatriangle', name: 'Ayala Triangle', district: 'makati', meets: ['panda'], boss: catBoss('panda'), page: '"They ordered 50 lunches here" (a lookup matched the wrong rows)', theme: 'Lookups and pivot tables', pairsWith: 'Stage 2' },
  { id: 'moa', name: 'SM Mall of Asia', district: 'pasay', meets: ['tilapia'], boss: catBoss('tilapia'), page: '"Fish sales will grow 1,000% from one sunset date" (a straight line from 2 data points)', theme: 'Business analytics', pairsWith: 'Stage 12' },
  { id: 'megamall', name: 'SM Megamall', district: 'ortigas', meets: ['lily'], boss: catBoss('lily'), page: 'The mall register: 500 visitors in, 120 out—their exit row was dropped', theme: 'Modern data stack', pairsWith: 'Stage 9' },
  { id: 'galleria', name: 'Robinsons Galleria', district: 'ortigas', meets: ['dyno'], boss: catBoss('dyno'), page: '"97.3% sure they are still in the craft shop (Source: Cat Times, 2019)": the AI made it up', theme: 'AI-assisted analytics', pairsWith: 'Stage 11' },
  { id: 'bridgetowne', name: 'Bridgetowne', district: 'ortigas', meets: ['bridge'], boss: catBoss('bridge'), page: '=IF(couples>0, "still here", "still here"): both branches say the same thing', theme: 'IF logic and conditions', pairsWith: 'Stage 2' },
  { id: 'cubao', name: 'Gateway Mall Cubao', district: 'qc', meets: ['renji'], boss: catBoss('renji'), page: '"Arcade dates last 10 hours on average" (one huge outlier pulled the mean up)', theme: 'Statistics', pairsWith: 'Stage 3' },
  { id: 'qccircle', name: 'Quezon Memorial Circle', district: 'qc', meets: ['daro'], boss: catBoss('daro'), page: '"Ice cream sales rose when Daro napped here, so he\'s a lucky charm" (correlation, not cause)', theme: 'Correlation and regression', pairsWith: 'Stage 3' },
  { id: 'wildlife', name: 'Ninoy Aquino Parks and Wildlife', district: 'qc', meets: ['pastilan'], boss: catBoss('pastilan'), page: 'The park log lists Pastilan as a turtle (two animals share one id)', theme: 'Data modeling: keys and tables', pairsWith: 'Stage 4' },
  { id: 'fairview', name: 'SM Fairview', district: 'qc', meets: ['yellow'], boss: catBoss('yellow'), page: 'An hourly script keeps re-logging the same check-in with no checks', theme: 'Automation: Power Query and scripts', pairsWith: 'Stage 2' },
  { id: 'trinoma', name: 'TriNoma', district: 'qc', meets: ['scout'], boss: catBoss('scout'), page: '"Every visitor in TriNoma is on a date" (a JOIN missing ON)', theme: 'SQL joins', pairsWith: 'Stage 4' },
  { id: 'smnorth', name: 'SM North EDSA', district: 'qc', meets: ['expen'], boss: catBoss('expen'), page: 'A 30-chart dashboard hiding the one number that matters: they already left', theme: 'Dashboards and KPIs', pairsWith: 'Stage 10' },
  { id: 'fusion', name: 'Fusion Alley, España', district: 'manila', meets: ['mendiola'], boss: catBoss('mendiola'), page: 'A 47-slide deck with no takeaway buries where they ate', theme: 'Data storytelling', pairsWith: 'Stage 5' },
  { id: 'nu', name: 'National University Manila', district: 'manila', meets: ['lori'], boss: catBoss('lori'), page: '"100% of NU cats saw them stay" (the script dropped every "no" row)', theme: 'Python and pandas', pairsWith: 'Stage 6' },
  { id: 'pup', name: 'PUP Manila', district: 'manila', meets: ['marble'], boss: catBoss('marble'), page: '"40 witnesses saw them!" (same witness with messy capitalization and spaces)', theme: 'Cleaning data', pairsWith: 'Stage 1' },
  { id: 'robinsons', name: 'Robinsons Manila', district: 'manila', meets: ['bella'], boss: catBoss('bella'), page: '"They bought 2,000 yarn balls" (a bad JOIN counted each ball 10 times)', theme: 'SQL', pairsWith: 'Stage 4' },
  { id: 'luneta', name: 'Luneta Park', district: 'manila', meets: ['dost'], boss: catBoss('dost'), page: '"Park walks peak in April and never stop" (months sorted A to Z)', theme: 'Dates and trends over time', pairsWith: 'Stage 3' },
  { id: 'smmanila', name: 'SM Manila', district: 'manila', meets: ['sushi'], boss: catBoss('sushi'), page: '"100% of shoppers stay forever" (only counted people still inside)', theme: 'Retention and cohorts', pairsWith: 'Stage 12' },
  { id: 'arroceros', name: 'Arroceros Forest Park', district: 'manila', meets: ['intra'], boss: catBoss('intra'), page: 'A misleading bar chart: 51 vs 49 on a y-axis starting at 48', theme: 'Charts', pairsWith: 'Stage 5' },
  { id: 'museum', name: 'National Museum', district: 'manila', meets: ['siopao'], boss: catBoss('siopao'), page: 'A wall of private date-spot sightings posted without consent', theme: 'Data ethics and privacy', pairsWith: 'Stage 11' },
  { id: 'ian', name: "Ian's House", district: 'malabon', meets: ['chubbs'], boss: catBoss('chubbs'), page: 'Chubbs guards the gate with every data trick in the city', theme: 'A bit of everything' },
  { id: 'lakeshore', name: 'Lakeshore', district: 'lakeside', meets: ['tori', 'motmot'], boss: catBoss('tori'), page: 'Tori and Motmot\'s date log mixes minutes, hours, and pesos in one column', theme: 'Data types, units & tables', pairsWith: 'Stage 0' },
];

/** Opens after the ending, and is not part of the chase. */
export const EXTRA: LocationId = 'lakeshore';
/** The city locations before the finale (not Ian's House, not the extra map). */
export const CITY_IDS: LocationId[] = LOCATIONS.filter((l) => l.id !== 'ian' && l.id !== EXTRA).map((l) => l.id);
/** The last city place before Ian's House: clearing it reveals where Trisha and Ian are. */
export const LAST_CITY: LocationId = CITY_IDS[CITY_IDS.length - 1];
export const locationById = (id: string) => LOCATIONS.find((l) => l.id === id);
/** The main cat unlocked at a place (first entry in meets). */
export const rescueOf = (l: Location): CatId | undefined => l.meets[0];
/** Meng's travel starter: only Orangina starts alongside Meng. */
export const STARTERS: CatId[] = ['orangina'];

export const chapterOf = (d: District) => CHAPTERS.find((c) => c.district === d)!;
export const placesIn = (d: District) => LOCATIONS.filter((l) => l.district === d);
/** The last place of its area. */
export const endsChapter = (id: LocationId) => {
  const l = locationById(id)!;
  const all = placesIn(l.district);
  return all[all.length - 1].id === id;
};

/** What Meng writes into her notebook at each date spot as she tracks Trisha and Ian. */
export const CLUES: Record<LocationId, string> = {
  trisha: 'Trisha left a full bowl and went on a date with Ian. A food court stub points to SM Bicutan.',
  bicutan: 'Muning spotted them sharing fries in the food court, then catching a ride to One Ayala.',
  oneayala: 'Whitey watched them cross the sunlit walkway toward Ayala Triangle.',
  ayalatriangle: 'Panda blinked toward a bus ticket stub heading to SM Mall of Asia.',
  moa: 'Tilapia saw Ian taking sunset photos of Trisha by the bay before they headed to SM Megamall.',
  megamall: 'Lily watched from the ice rink scoreboard as they walked over to Robinsons Galleria.',
  galleria: 'Dyno says they bought lilac yarn for a cat toy and headed toward Bridgetowne.',
  bridgetowne: 'Bridge got head bumps from both of them before they rode north to Gateway Mall Cubao.',
  cubao: 'Renji saw Ian win a tiny plush cat for Trisha at the claw machine before going to QC Circle.',
  qccircle: 'Daro watched them split ice cream and stroll across to Ninoy Aquino Parks and Wildlife.',
  wildlife: 'Pastilan heard Ian mention a favorite milk-tea stop up at SM Fairview.',
  fairview: 'Yellow saw them wait out a quick rain shower, then head back down to TriNoma.',
  trinoma: 'Scout sniffed their trail across the footbridge straight into SM North EDSA.',
  smnorth: 'Expen pointed south toward Manila: "…España. Food."',
  fusion: 'Mendiola overheard them talking about campus snacks near National University Manila.',
  nu: 'Lori got chin scritches from Trisha before they headed over to PUP Manila.',
  pup: 'Marble bit the corner off their receipt, leaving the next stop readable: Robinsons Manila.',
  robinsons: 'Bella saw them pick up a big bag of cat treats (for Meng!) and walk toward Luneta Park.',
  luneta: 'Dost saw them watching the park lights come on before popping into SM Manila.',
  smmanila: 'Sushi watched them grab iced coffee and stroll into Arroceros Forest Park.',
  arroceros: 'Intra spotted them from a tree branch heading over to the National Museum.',
  museum: 'Siopao helped clear the wall. The last receipt says it all: the date is wrapping up with dinner at Ian\'s House in Malabon!',
  ian: 'Found them! Trisha and Ian had treats waiting—and Meng didn\'t even swat. Well, only softly.',
  lakeshore: 'Two benches by the water. Trisha and Ian on one. Tori and Motmot on the other. Meng is still comparing.',
};

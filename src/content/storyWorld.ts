import type { CatId } from '../cats';

// Story Mode world: "The Great Cat Census". Trisha's House is the tutorial, then eleven
// city locations in any order, then the finale at Ian's House.
export type LocationId =
  | 'trisha' | 'bicutan' | 'oneayala' | 'cubao' | 'robinsons' | 'arroceros'
  | 'nu' | 'pup' | 'smnorth' | 'moa' | 'megamall' | 'galleria' | 'ian';

export type Boss = { kind: 'cat'; id: CatId } | { kind: 'npc'; name: string };

export type Location = {
  id: LocationId;
  name: string;
  /** cats met here: they join the party (and can move into Meng's home) when it's cleared */
  meets: CatId[];
  boss: Boss;
  /** the Alpha Report page posted here: the data mistake to debunk */
  page: string;
  /** what this location's questions are about */
  theme: string;
  /** soft suggestion only, never locks anything */
  pairsWith?: string;
  /** map pin, 0–1 fractions, north at the top. Two columns (west / east) so the big labels never overlap. */
  x: number;
  y: number;
};

export const LOCATIONS: Location[] = [
  { id: 'trisha', name: "Trisha's House", meets: [], boss: { kind: 'npc', name: 'Siopao' }, page: 'The flyer: everything crammed in one cell, no units', theme: 'Data foundations', pairsWith: 'Stage 0', x: 0.73, y: 0.36 }, // TODO(Ian): place
  { id: 'bicutan', name: 'SM Bicutan', meets: [], boss: { kind: 'npc', name: 'Bruno' }, page: '"5,000 likes!" (one cat pressing like over and over)', theme: 'Thinking in data', pairsWith: 'Stage 1', x: 0.73, y: 0.92 },
  { id: 'oneayala', name: 'One Ayala', meets: ['whitey'], boss: { kind: 'cat', id: 'whitey' }, page: '"Chubbs owns 300% of sunbeams" (the SUM included the total row)', theme: 'Spreadsheets', pairsWith: 'Stage 2', x: 0.73, y: 0.72 },
  { id: 'cubao', name: 'Gateway Mall Cubao', meets: ['renji', 'daro'], boss: { kind: 'cat', id: 'daro' }, page: '"Average cat naps 14 hours a day" (one 40-hour napper)', theme: 'Statistics', pairsWith: 'Stage 3', x: 0.73, y: 0.1 },
  { id: 'robinsons', name: 'Robinsons Manila', meets: ['sushi', 'bella'], boss: { kind: 'cat', id: 'bella' }, page: '"The crew owns 2,000 yarn balls" (the query counted each ball 10 times)', theme: 'SQL', pairsWith: 'Stage 4', x: 0.27, y: 0.44 },
  { id: 'arroceros', name: 'Arroceros Forest Park', meets: ['dost', 'intra'], boss: { kind: 'cat', id: 'intra' }, page: 'A "Love Chubbs" chart: 51 vs 49 on a y-axis starting at 48', theme: 'Charts', pairsWith: 'Stage 5', x: 0.27, y: 0.31 },
  { id: 'nu', name: 'National University Manila', meets: ['lori'], boss: { kind: 'cat', id: 'lori' }, page: '"100% of NU cats agree" (the script dropped every "no" row)', theme: 'Python and pandas', pairsWith: 'Stage 6', x: 0.27, y: 0.18 },
  { id: 'pup', name: 'PUP Manila', meets: ['marble'], boss: { kind: 'cat', id: 'marble' }, page: '"40 votes for Chubbs" (Chubbs, chubbs, CHUBBS, "Chubbs ")', theme: 'Cleaning data', pairsWith: 'Stage 1', x: 0.73, y: 0.23 },
  { id: 'smnorth', name: 'SM North EDSA', meets: ['expen'], boss: { kind: 'cat', id: 'expen' }, page: 'The Alpha Dashboard: 30 charts and "Belly size +12%"', theme: 'Dashboards and KPIs', pairsWith: 'Stage 8', x: 0.27, y: 0.04 },
  { id: 'moa', name: 'SM Mall of Asia', meets: ['tilapia'], boss: { kind: 'cat', id: 'tilapia' }, page: '"Will own 1,000% of the bay next year" (a straight line from 2 weeks)', theme: 'Business analytics', pairsWith: 'Stage 10', x: 0.27, y: 0.64 },
  { id: 'megamall', name: 'SM Megamall', meets: ['lily'], boss: { kind: 'cat', id: 'lily' }, page: 'The "Alpha Pipeline": 500 cats in, 120 out (rows lost, no tests)', theme: 'Modern data stack', pairsWith: 'Stage 7', x: 0.73, y: 0.6 },
  { id: 'galleria', name: 'Robinsons Galleria', meets: ['dyno'], boss: { kind: 'cat', id: 'dyno' }, page: '"97.3% of cats love Chubbs (Source: Cat Times, 2019)": the AI made it up', theme: 'AI-assisted analytics', pairsWith: 'Stage 9', x: 0.73, y: 0.48 },
  { id: 'ian', name: "Ian's House", meets: ['chubbs'], boss: { kind: 'cat', id: 'chubbs' }, page: 'The whole Alpha Report', theme: 'A bit of everything', x: 0.27, y: 0.82 }, // TODO(Ian): place
];

/** The eleven city locations (not the tutorial, not the finale). */
export const CITY_IDS: LocationId[] = LOCATIONS.filter((l) => l.id !== 'trisha' && l.id !== 'ian').map((l) => l.id);
export const locationById = (id: string) => LOCATIONS.find((l) => l.id === id);
/** Meng's housemates: in the party from the start. */
export const STARTERS: CatId[] = ['orangina', 'tuxedo'];

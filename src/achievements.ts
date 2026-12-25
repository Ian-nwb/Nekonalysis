import { IconName } from './components/Icon';
import { BEST_FRIENDS, knows, OUTFITS, TRICKS } from './catroom';
import { bossesBeaten, CATS, isUnlocked, lessonsDone } from './cats';
import { LESSONS, STAGES } from './content';
import { PET_ITEMS } from './pet';
import { AppState } from './state';
import { LOCATIONS } from './content/storyWorld';
import { RESCUE_TOTAL, rescuedCount, isCleared, loc, partyOf, story } from './storyMode';

// Achievements are worked out from progress that's already saved, so nothing can be lost.
export type Achievement = { id: string; title: string; desc: string; icon: IconName; progress: (s: AppState) => [number, number]; secret?: boolean };

const catsOpen = (s: AppState) => CATS.filter((c) => isUnlocked(s, c)).length;
const ALL_TOYS = PET_ITEMS.filter((x) => x.kind === 'toy').length;
const placesCleared = (s: AppState) => LOCATIONS.filter((l) => isCleared(s, l.id)).length;
const flawless = (s: AppState) => LOCATIONS.filter((l) => loc(s, l.id).best >= 3).length;
const wins = (s: AppState) => LOCATIONS.reduce((n, l) => n + loc(s, l.id).wins, 0);
const comebacks = (s: AppState) => LOCATIONS.filter((l) => loc(s, l.id).cleared && loc(s, l.id).losses > 0).length;
const ALL_PARTY = new Set(['orangina', 'tuxedo', ...LOCATIONS.flatMap((l) => l.meets)]).size;

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'lesson1', title: 'First step', desc: 'Finish your first lesson', icon: 'play', progress: (s) => [lessonsDone(s), 1] },
  { id: 'lesson10', title: 'Getting the hang of it', desc: 'Finish 10 lessons', icon: 'book', progress: (s) => [lessonsDone(s), 10] },
  { id: 'lesson25', title: 'Data curious', desc: 'Finish 25 lessons', icon: 'book', progress: (s) => [lessonsDone(s), 25] },
  { id: 'lesson50', title: 'Half a hundred', desc: 'Finish 50 lessons', icon: 'chart', progress: (s) => [lessonsDone(s), 50] },
  { id: 'lesson100', title: 'Triple digits', desc: 'Finish 100 lessons', icon: 'chart', progress: (s) => [lessonsDone(s), 100] },
  { id: 'lesson200', title: 'Seasoned analyst', desc: 'Finish 200 lessons', icon: 'database', progress: (s) => [lessonsDone(s), 200] },
  // fixed at the size the course had when this badge was made, so nobody loses it when lessons are added
  { id: 'lessonAll', title: 'Four hundred and counting', desc: 'Finish 409 lessons', icon: 'database', progress: (s) => [lessonsDone(s), 409] },
  { id: 'lesson600', title: 'Every single lesson', desc: `Finish all ${LESSONS.length} lessons`, icon: 'crown', progress: (s) => [lessonsDone(s), LESSONS.length] },
  { id: 'streak3', title: 'Warming up', desc: 'Reach a 3-day streak', icon: 'flame', progress: (s) => [s.bestStreak, 3] },
  { id: 'streak7', title: 'One whole week', desc: 'Reach a 7-day streak', icon: 'flame', progress: (s) => [s.bestStreak, 7] },
  { id: 'streak14', title: 'Two weeks strong', desc: 'Reach a 14-day streak', icon: 'flame', progress: (s) => [s.bestStreak, 14] },
  { id: 'streak30', title: 'A month of data', desc: 'Reach a 30-day streak', icon: 'flame', progress: (s) => [s.bestStreak, 30] },
  { id: 'streak100', title: 'Unstoppable', desc: 'Reach a 100-day streak', icon: 'crown', progress: (s) => [s.bestStreak, 100] },
  { id: 'days30', title: 'Thirty cozy days', desc: 'Learn on 30 different days', icon: 'clock', progress: (s) => [s.daysDone.length, 30] },
  { id: 'boss1', title: 'Boss beaten', desc: 'Beat your first boss level', icon: 'trophy', progress: (s) => [bossesBeaten(s), 1] },
  { id: 'boss5', title: 'Boss hunter', desc: 'Beat 5 boss levels', icon: 'trophy', progress: (s) => [bossesBeaten(s), 5] },
  { id: 'bossAll', title: 'Job-ready', desc: 'Beat 15 boss levels', icon: 'crown', progress: (s) => [bossesBeaten(s), 15] },
  { id: 'boss18', title: 'No boss left', desc: `Beat all ${STAGES.length} boss levels`, icon: 'crown', progress: (s) => [bossesBeaten(s), STAGES.length] },
  { id: 'cases', title: 'Case closed', desc: 'Solve all 20 case files', icon: 'search', progress: (s) => [s.completed.filter((id) => /^s13u\d+$/.test(id)).length, 20] },
  { id: 'explain', title: 'Explain it like I\'m your boss', desc: 'Write your first boss explanation', icon: 'pencil', progress: (s) => [Object.keys(s.reflections).length, 1] },
  { id: 'cats5', title: 'Cat collector', desc: 'Unlock 5 cats', icon: 'paw', progress: (s) => [catsOpen(s), 5] },
  { id: 'catsAll', title: 'Cat whisperer', desc: 'Unlock every cat', icon: 'heart', progress: (s) => [catsOpen(s) - (s.readNews || s.unlockAll ? 1 : 0), CATS.length - 1] }, // Gitcat came later: nobody loses the badge
  { id: 'feed10', title: 'Snack chef', desc: 'Feed your cat 10 times', icon: 'bowl', progress: (s) => [s.pet.fedTotal, 10] },
  { id: 'feed50', title: 'Five-star kitchen', desc: 'Feed your cat 50 times', icon: 'fish', progress: (s) => [s.pet.fedTotal, 50] },
  { id: 'toysAll', title: 'Toy box full', desc: 'Buy every toy in the shop', icon: 'yarn', progress: (s) => [(s.pet.toys ?? []).length, ALL_TOYS] },
  // the cats' home
  { id: 'bath1', title: 'Squeaky clean', desc: 'Give your cat a bath', icon: 'bath', progress: (s) => [Object.keys(s.pet.bath ?? {}).length, 1] },
  { id: 'tricksAll', title: 'Show cat', desc: `Teach your cat all ${TRICKS.length} tricks`, icon: 'sparkle', progress: (s) => [TRICKS.filter((t) => knows(s, t.id)).length, TRICKS.length] },
  { id: 'wear5', title: 'Best dressed', desc: 'Own 5 things to wear', icon: 'bow', progress: (s) => [OUTFITS.filter((o) => (s.pet.owned ?? []).includes(o.id)).length, 5] },
  { id: 'paws6', title: 'Paws to remember', desc: 'Copy 6 paws in a row', icon: 'paw', progress: (s) => [s.pet.best?.copy ?? 0, 6] },
  { id: 'friend1', title: 'Best friends', desc: 'Become best friends with a cat', icon: 'heart', progress: (s) => [Math.max(0, ...Object.values(s.pet.friends ?? {})), BEST_FRIENDS] },
  // Story Mode (each one counts something different)
  { id: 'smStart', title: 'First steps out', desc: "Clear Trisha's House in Story Mode", icon: 'map', progress: (s) => [isCleared(s, 'trisha') ? 1 : 0, 1] },
  { id: 'sm5', title: 'Across the river', desc: 'Clear 5 places in Story Mode', icon: 'map', progress: (s) => [placesCleared(s), 5] },
  { id: 'smCensus', title: 'Every cat rescued', desc: `Rescue all ${RESCUE_TOTAL} cats across Metro Manila`, icon: 'chart', progress: (s) => [rescuedCount(s), RESCUE_TOTAL] },
  { id: 'smFinale', title: "Party at Ian's", desc: 'Beat Chubbs at Ian\'s House', icon: 'crown', progress: (s) => [isCleared(s, 'ian') ? 1 : 0, 1] },
  { id: 'smFlawless', title: 'Flawless', desc: 'Win a Story Mode battle with all 3 hearts', icon: 'heart', progress: (s) => [flawless(s), 1] },
  { id: 'smPerfect', title: 'Perfect rescue', desc: 'Win with all 3 hearts at every place, Ian\'s House too', icon: 'star', progress: (s) => [flawless(s), LOCATIONS.length] },
  { id: 'smParty', title: 'Full party', desc: 'Bring every cat into your Story Mode party', icon: 'paw', progress: (s) => [partyOf(s).length, ALL_PARTY] },
  { id: 'smWins25', title: 'Rescue regular', desc: 'Win 25 Story Mode battles', icon: 'trophy', progress: (s) => [wins(s), 25] },
  { id: 'smComeback', title: 'Nap, then win', desc: 'Win at a place after Meng needed a nap there', icon: 'moon', progress: (s) => [comebacks(s), 1] },
  { id: 'smPowers', title: 'Team player', desc: 'Use 20 party powers', icon: 'bolt', progress: (s) => [story(s).powersUsed, 20] },
  { id: 'smLily', title: 'Great escape', desc: 'Get pulled out by Lily', icon: 'sparkle', progress: (s) => [story(s).lilySaves, 1], secret: true },
  { id: 'paper', title: 'Paper shredder', desc: 'Give Marble the Old notes 10 times', icon: 'pencil', progress: (s) => [s.pet.notesPlayed ?? 0, 10] },
  { id: 'bag', title: 'Who\'s in the bag?', desc: 'Play with the Paper bag 10 times', icon: 'box', progress: (s) => [s.pet.bagPlayed ?? 0, 10] },
  { id: 'tour', title: 'Tour guide', desc: 'Finish the tour', icon: 'map', progress: (s) => [s.onboarded ? 1 : 0, 1], secret: true },
  { id: 'repo', title: 'Open source', desc: 'Visit the place where Nekonalysis is built', icon: 'code', progress: (s) => [s.visitedRepo ? 1 : 0, 1], secret: true },
];

export const earned = (s: AppState, a: Achievement) => {
  const [have, need] = a.progress(s);
  return have >= need;
};
export const earnedIds = (s: AppState) => ACHIEVEMENTS.filter((a) => earned(s, a)).map((a) => a.id);
export const achievementById = (id: string) => ACHIEVEMENTS.find((a) => a.id === id);

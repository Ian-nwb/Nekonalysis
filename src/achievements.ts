import { IconName } from './components/Icon';
import { bossesBeaten, CATS, isUnlocked, lessonsDone } from './cats';
import { LESSONS, STAGES } from './content';
import { PET_ITEMS } from './pet';
import { STORIES } from './content/stories';
import { AppState } from './state';

// Achievements are worked out from progress that's already saved, so nothing can be lost.
export type Achievement = { id: string; title: string; desc: string; icon: IconName; progress: (s: AppState) => [number, number]; secret?: boolean };

const catsOpen = (s: AppState) => CATS.filter((c) => isUnlocked(s, c)).length;
const ALL_TOYS = PET_ITEMS.filter((x) => x.kind === 'toy').length;

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'lesson1', title: 'First step', desc: 'Finish your first lesson', icon: 'play', progress: (s) => [lessonsDone(s), 1] },
  { id: 'lesson10', title: 'Getting the hang of it', desc: 'Finish 10 lessons', icon: 'book', progress: (s) => [lessonsDone(s), 10] },
  { id: 'lesson25', title: 'Data curious', desc: 'Finish 25 lessons', icon: 'book', progress: (s) => [lessonsDone(s), 25] },
  { id: 'lesson50', title: 'Half a hundred', desc: 'Finish 50 lessons', icon: 'chart', progress: (s) => [lessonsDone(s), 50] },
  { id: 'lesson100', title: 'Triple digits', desc: 'Finish 100 lessons', icon: 'chart', progress: (s) => [lessonsDone(s), 100] },
  { id: 'lesson200', title: 'Seasoned analyst', desc: 'Finish 200 lessons', icon: 'database', progress: (s) => [lessonsDone(s), 200] },
  { id: 'lessonAll', title: 'Every single lesson', desc: `Finish all ${LESSONS.length} lessons`, icon: 'crown', progress: (s) => [lessonsDone(s), LESSONS.length] },
  { id: 'streak3', title: 'Warming up', desc: 'Reach a 3-day streak', icon: 'flame', progress: (s) => [s.bestStreak, 3] },
  { id: 'streak7', title: 'One whole week', desc: 'Reach a 7-day streak', icon: 'flame', progress: (s) => [s.bestStreak, 7] },
  { id: 'streak14', title: 'Two weeks strong', desc: 'Reach a 14-day streak', icon: 'flame', progress: (s) => [s.bestStreak, 14] },
  { id: 'streak30', title: 'A month of data', desc: 'Reach a 30-day streak', icon: 'flame', progress: (s) => [s.bestStreak, 30] },
  { id: 'streak100', title: 'Unstoppable', desc: 'Reach a 100-day streak', icon: 'crown', progress: (s) => [s.bestStreak, 100] },
  { id: 'days30', title: 'Thirty cozy days', desc: 'Learn on 30 different days', icon: 'clock', progress: (s) => [s.daysDone.length, 30] },
  { id: 'boss1', title: 'Boss beaten', desc: 'Beat your first boss level', icon: 'trophy', progress: (s) => [bossesBeaten(s), 1] },
  { id: 'boss5', title: 'Boss hunter', desc: 'Beat 5 boss levels', icon: 'trophy', progress: (s) => [bossesBeaten(s), 5] },
  { id: 'bossAll', title: 'Job-ready', desc: `Beat all ${STAGES.length} boss levels`, icon: 'crown', progress: (s) => [bossesBeaten(s), STAGES.length] },
  { id: 'explain', title: 'Explain it like I\'m your boss', desc: 'Write your first boss explanation', icon: 'pencil', progress: (s) => [Object.keys(s.reflections).length, 1] },
  { id: 'cats5', title: 'Cat collector', desc: 'Unlock 5 cats', icon: 'paw', progress: (s) => [catsOpen(s), 5] },
  { id: 'catsAll', title: 'Cat whisperer', desc: 'Unlock every cat', icon: 'heart', progress: (s) => [catsOpen(s), CATS.length] },
  { id: 'feed10', title: 'Snack chef', desc: 'Feed your cat 10 times', icon: 'bowl', progress: (s) => [s.pet.fedTotal, 10] },
  { id: 'feed50', title: 'Five-star kitchen', desc: 'Feed your cat 50 times', icon: 'fish', progress: (s) => [s.pet.fedTotal, 50] },
  { id: 'toysAll', title: 'Toy box full', desc: 'Buy every toy in the shop', icon: 'yarn', progress: (s) => [(s.pet.toys ?? []).length, ALL_TOYS] },
  { id: 'stories', title: 'Bookworm', desc: 'Read every cat story to the end', icon: 'book', progress: (s) => [STORIES.filter((x) => (s.storiesRead?.[x.id] ?? -1) >= x.pages.length - 1).length, STORIES.length] },
  { id: 'tour', title: 'Tour guide', desc: 'Finish the tour', icon: 'map', progress: (s) => [s.onboarded ? 1 : 0, 1], secret: true },
  { id: 'repo', title: 'Open source', desc: 'Visit the place where ToriKit is built', icon: 'code', progress: (s) => [s.visitedRepo ? 1 : 0, 1], secret: true },
];

export const earned = (s: AppState, a: Achievement) => {
  const [have, need] = a.progress(s);
  return have >= need;
};
export const earnedIds = (s: AppState) => ACHIEVEMENTS.filter((a) => earned(s, a)).map((a) => a.id);
export const achievementById = (id: string) => ACHIEVEMENTS.find((a) => a.id === id);

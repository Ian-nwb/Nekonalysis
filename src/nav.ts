import type { LocationId } from './content/storyWorld';
import { ReviewItem } from './engine';

export type ReviewMode = 'warmup' | 'practice' | 'lite' | 'bugs' | 'focus' | 'arcade' | 'shortcuts';

export type Route =
  | { name: 'home' }
  | { name: 'review'; items: ReviewItem[]; then: string | null; mode: ReviewMode }
  | { name: 'lesson'; id: string; xpSoFar: number }
  | {
      name: 'reward';
      xp: number;
      title: string;
      newDay: boolean;
      usedFreeze: boolean;
      streak: number;
      levelUp: string | null;
      sheet: number | null;
      retried: boolean;
      treats: number;
      newCat?: string | null;
      newBadges?: string[];
      newStories?: string[];
    }
  | { name: 'path' }
  | { name: 'settings' }
  | { name: 'playground'; tool?: Play }
  | { name: 'bugbook' }
  | { name: 'vault' }
  | { name: 'sheet'; stage: number }
  | { name: 'tour' }
  | { name: 'guide'; id: string }
  | { name: 'meng' }
  | { name: 'library' }
  | { name: 'reader'; id: string }
  | { name: 'study'; stage: number }
  | { name: 'cats' }
  | { name: 'bio'; id: string }
  | { name: 'achievements' }
  | { name: 'world' }
  | { name: 'notebook' }
  /** after: 'outro' plays the outro (and any follow-up scene) right after a first clear */
  | { name: 'location'; id: LocationId; after?: 'outro' }
  | { name: 'battle'; id: LocationId; nonce?: number }
  | { name: 'certificate' }
  | { name: 'lab' };

/** the playground's tools */
export type Play = 'sheets' | 'sql' | 'python';
export type Go = (r: Route) => void;
/** missed = lesson step indexes answered wrong on the first try. */
export type Finish = (lessonId: string | null, xp: number, missed?: number[], retried?: boolean) => void;

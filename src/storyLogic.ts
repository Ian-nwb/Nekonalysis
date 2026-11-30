import { catById, isUnlocked, lessonsDone } from './cats';
import { STORIES, Story } from './content/stories';
import { AppState } from './state';

/** Is this story open to read? Main chapters open with lessons; tales open with their cats. */
export function storyOpen(s: AppState, st: Story) {
  if (s.unlockAll) return true;
  if (st.kind === 'main') return lessonsDone(s) >= (st.lessons ?? 0);
  return (st.needs ?? [st.cat]).every((id) => isUnlocked(s, catById(id)));
}
export const openStoryIds = (s: AppState) => STORIES.filter((st) => storyOpen(s, st)).map((st) => st.id);
export const storiesOn = (s: AppState) => s.settings.stories ?? true;
/** finished = read to the last page */
export const storyDone = (s: AppState, st: Story) => (s.storiesRead?.[st.id] ?? -1) >= st.pages.length - 1;
export const unreadOpen = (s: AppState) => STORIES.filter((st) => storyOpen(s, st) && !storyDone(s, st)).length;
export function storyLockLabel(st: Story) {
  if (st.kind === 'main') return `Finish ${st.lessons} lessons`;
  const names = (st.needs ?? [st.cat]).map((id) => catById(id).name);
  return `Unlock ${names.join(' and ')}`;
}

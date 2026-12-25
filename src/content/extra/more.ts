import { Step } from '../types';
import { MORE_0_2 } from './more/a';
import { MORE_3_4 } from './more/b';
import { MORE_5_6 } from './more/c';
import { MORE_9_17 } from './more/d';

/**
 * Extra practice for lessons that had only one or two questions, by lesson id. It is added after the questions a
 * lesson already had (see addSteps in ../index), so saved mistakes keep pointing at the right question.
 */
export const MORE: Record<string, Step[]> = { ...MORE_0_2, ...MORE_3_4, ...MORE_5_6, ...MORE_9_17 };

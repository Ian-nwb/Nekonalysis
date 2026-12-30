import { IconName } from './components/Icon';

// "How to use Nekonalysis" topic guides (Settings → Help).
export const GUIDES: { id: string; icon: IconName; title: string; body: string[] }[] = [
  {
    id: 'dose',
    icon: 'coffee',
    title: 'How daily doses work',
    body: [
      'Each day, tap Start on Home. You get a quick warm-up from earlier lessons, then one new lesson.',
      'Your daily goal is just a target. There is no limit: keep starting new lessons for as long as you like, or mix in Practice rounds.',
      'If you miss too many questions in a lesson, we practice the tricky ones again before moving on. That way everything sticks.',
    ],
  },
  {
    id: 'streak',
    icon: 'flame',
    title: 'Streaks and freezes',
    body: [
      'Finish any lesson or review each day to grow your streak.',
      'You get one free streak freeze every week. If you miss a single day, the freeze saves your streak automatically.',
    ],
  },
  {
    id: 'lite',
    icon: 'bolt',
    title: 'Lite days',
    body: ['Tired or busy? Tap Lite day on Home. It\'s a 2-minute review that still counts for your streak, with no new lesson.'],
  },
  {
    id: 'sql',
    icon: 'database',
    title: 'The SQL editor',
    body: [
      'Type your query in the big box, or tap the word buttons to insert keywords, table names and column names.',
      'Press Run to see your results, one row at a time. Use "Delete last word" to fix slips.',
      'Hint gives you a nudge. If you\'re stuck, "Show me the answer" appears after a try.',
    ],
  },
  {
    id: 'listen',
    icon: 'speaker',
    title: 'Listen mode and charts',
    body: [
      'Story Mode: the Great Cat Rescue, one story from Monday to Sunday. Meng, Orangina and Tuxedo travel Metro Manila, prove Chubbs\' deals wrong with data questions and free a cat at every stop. Each one joins your party with a power. Tap Story Mode on Home.',
      'Meng\'s notebook: on the Story Mode map, open it to see the clues you found and to read any day again.',
      'Meet the cats: open Cats and tap any cat to read their story. After the last chapter, every story goes on a little.',
      'Your other cats sometimes visit the living room. Tap a visitor to say hi. Renji and Daro are brothers and play together.',
      'Tap Listen on any screen to hear it read aloud. Charts have their own Listen button that reads every value.',
      'The round Listen button on the side of the screen reads the whole page, wherever you have scrolled. Drag it to move it; it remembers the spot. Turn it off in Me, then Reading and voice.',
      'Tap the little cat on top of the Listen button (or hold the button) to pick a voice. There are ten cat voices, and every English voice on your phone.',
      'In Settings you can turn on auto-reading, change the voice, and change the reading speed.',
    ],
  },
  {
    id: 'bugs',
    icon: 'bug',
    title: 'The Bug Book',
    body: [
      'Every question you get wrong is saved in your Bug Book.',
      'About a week later it comes back in your warm-up. Get it right and it\'s squashed. You can also practice them any time.',
    ],
  },
  {
    id: 'sheets',
    icon: 'sheet',
    title: 'Cheat sheets',
    body: ['Beat a stage\'s boss level to unlock its one-page cheat sheet. Open it any time, listen to it, or save it as a PDF.'],
  },
  {
    id: 'meng',
    icon: 'fish',
    title: "Meng's home",
    body: [
      'Lessons earn treats: +2 for a new lesson, +1 for a replay or review, +5 for a boss level, +3 for a level-up, and +5 at streak milestones.',
      "There are five rooms: Living room, Kitchen, Bathroom, Bedroom and Garden. Switch with the arrows next to the room's name.",
      'Kitchen: buy snacks in the Shop, then slide one up onto Meng, or just tap it. Bathroom: fill the tub, scrub, rinse and dry. Bedroom: turn off the lights for a nap. Garden: one flower grows for every day you learned this week.',
      'Play has four games without a clock: Laser dot, Treat catch, Hide and seek, and Copy the paws. It also has your toys, six tricks to teach, and friends to invite.',
      'Dress up is for hats, bows and more, and for new walls and rugs. Trying things on is free. Treats buy them, and they are yours for good.',
      'Rub Meng with your finger to pet her (a tap works too). She purrs, blinks and shows hearts. She gets a little peckish over time, but never sad.',
    ],
  },
  {
    id: 'playground',
    icon: 'flask',
    title: 'The Playground',
    body: [
      'Three tools to try things in: a spreadsheet, SQL and Python. Nothing there is graded, and you can\'t break anything.',
      'Sheets: tap a cell, type a value or a formula, and press Enter. Everything that depends on it changes right away.',
      'SQL: pick a dataset, write a query, press Run. The word buttons save you a lot of typing.',
      'Python: write a program and press Run. Tables work like in real pandas, and ten files are ready to open. The buttons under the box add brackets, quotes and spaces.',
      'If something stops, read the red box. It says which line, and usually what to change.',
    ],
  },
  {
    id: 'graphics',
    icon: 'sparkle',
    title: 'Seven looks',
    body: [
      'Nekonalysis comes in seven looks: Normal (soft and cute), Realistic (slimmer cats, more light and detail), Mochi (a round, squishy cat model that wobbles), Pixel (little game cats), Origami (folded from paper), Storybook (ink and crayon) and Classic (the look it always had).',
      'Switch any time in Me, under Graphics. It only changes how things look. Your cats, your lessons and your progress stay the same.',
      'They all work with the dark and the light theme, and with every text size.',
    ],
  },
  {
    id: 'focus',
    icon: 'bulb',
    title: 'Focus topics',
    body: [
      'Nekonalysis notices which lessons are trickiest for you. Those topics show up a little more often in warm-ups.',
      'When one is ready for extra practice, a Focus topic card appears on Home with a quick practice round.',
    ],
  },
  {
    id: 'formulas',
    icon: 'sheet',
    title: 'Spreadsheet practice',
    body: [
      'Some lessons show a small spreadsheet, one row per card. Type a formula in the box, or tap buttons to insert functions, ranges and symbols.',
      'Press Check formula to see the result. Not right yet? Adjust and check again. Hints are always there.',
    ],
  },
  {
    id: 'library',
    icon: 'book',
    title: 'The Learn tab',
    body: [
      'Lesson notes: every lesson you finish becomes a page you can re-read or listen to, with the answers to every check.',
      'Study guides: a calm read for each stage with the big ideas and key takeaways.',
      'Quick reference: formulas, SQL, pandas, DAX and shortcuts to look up anytime.',
      'Glossary: every analyst term in plain words, searchable. Free resources: trusted sites for extra practice.',
    ],
  },
  {
    id: 'games',
    icon: 'star',
    title: 'Games and the arcade',
    body: [
      'Lessons mix in games: match the pairs, build answers from tiles, true or false, sort into groups, find the bug, odd one out, and tap the chart.',
      'The Game arcade on Home plays a quick mix of games from lessons you have finished, plus a glossary matching round.',
    ],
  },
  {
    id: 'backup',
    icon: 'shield',
    title: 'Backups',
    body: [
      'In Settings, tap "Save a backup" and store the code somewhere safe, like Google Drive or an email to yourself.',
      'On a new phone, paste the code into Settings to get all your progress back.',
    ],
  },
];

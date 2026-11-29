import { mc } from './build';
import { Step } from './types';

// Shortcuts trainer: real tasks from spreadsheet jobs. Correct option first (the app shuffles).
// Windows keys; on a Mac, Cmd replaces Ctrl.
type App = 'Both' | 'Excel' | 'Sheets';
type Drill = { app: App; task: string; options: [string, string, string]; why: string };

const DRILLS: Drill[] = [
  // ---------- both apps ----------
  { app: 'Both', task: 'Undo the last change', options: ['Ctrl + Z', 'Ctrl + Y', 'Ctrl + U'], why: 'Ctrl + Z undoes, Ctrl + Y redoes.' },
  { app: 'Both', task: 'Redo what you just undid', options: ['Ctrl + Y', 'Ctrl + Z', 'Ctrl + R'], why: 'Ctrl + Y brings it back.' },
  { app: 'Both', task: 'Find a word in the sheet', options: ['Ctrl + F', 'Ctrl + H', 'Ctrl + G'], why: 'F for find. Ctrl + H opens find and replace.' },
  { app: 'Both', task: 'Make the selected cells bold', options: ['Ctrl + B', 'Ctrl + I', 'Ctrl + D'], why: 'B for bold, I for italic.' },
  { app: 'Both', task: 'Jump to the last row of your data', options: ['Ctrl + Down arrow', 'Page Down', 'Ctrl + End + Home'], why: 'Ctrl + an arrow jumps to the edge of the data.' },
  { app: 'Both', task: 'Select from here to the bottom of the data', options: ['Ctrl + Shift + Down arrow', 'Shift + Down arrow', 'Ctrl + A'], why: 'Add Shift to a jump and it selects everything on the way.' },
  { app: 'Both', task: 'Go back to cell A1', options: ['Ctrl + Home', 'Home', 'Ctrl + Up arrow'], why: 'Ctrl + Home is home base.' },
  { app: 'Both', task: 'Select the whole column', options: ['Ctrl + Space', 'Shift + Space', 'Ctrl + A'], why: 'Ctrl + Space picks the column, Shift + Space picks the row.' },
  { app: 'Both', task: 'Select the whole row', options: ['Shift + Space', 'Ctrl + Space', 'Alt + Space'], why: 'Shift + Space picks the row.' },
  { app: 'Both', task: 'Edit the cell you are on, without retyping it', options: ['F2', 'F4', 'F9'], why: 'F2 puts the cursor inside the cell.' },
  { app: 'Both', task: 'Lock a cell reference with $ signs while typing a formula', options: ['F4', 'F2', 'Ctrl + $'], why: 'F4 cycles through $A$1, A$1, $A1 and A1.' },
  { app: 'Both', task: 'Copy the formula from the cell above into the selected cells', options: ['Ctrl + D', 'Ctrl + R', 'Ctrl + U'], why: 'D for down. Ctrl + R fills right.' },
  { app: 'Both', task: "Type today's date into a cell", options: ['Ctrl + ;', 'Ctrl + D', 'Ctrl + T'], why: 'Ctrl + semicolon stamps the date.' },
  { app: 'Both', task: 'Add a new sheet tab', options: ['Shift + F11', 'Ctrl + N', 'Ctrl + T'], why: 'Shift + F11 adds a sheet. Ctrl + N opens a whole new file.' },
  { app: 'Both', task: 'Show only some rows, without deleting any', options: ['Turn on a filter', 'Sort the column', 'Hide the header'], why: 'Filters hide rows; turn them off and everything is back.' },
  // ---------- Excel ----------
  { app: 'Excel', task: 'Turn your data into an Excel Table', options: ['Ctrl + T', 'Ctrl + L + T', 'Alt + T'], why: 'Ctrl + T. Tables grow when you add rows.' },
  { app: 'Excel', task: 'Fill a column by example (type "Maria", let Excel do the rest)', options: ['Ctrl + E (Flash Fill)', 'Ctrl + F', 'Ctrl + D'], why: 'Flash Fill guesses the pattern from your first example.' },
  { app: 'Excel', task: 'Add a SUM of the numbers above, in one keystroke', options: ['Alt + =', 'Ctrl + S', 'Ctrl + ='], why: 'Alt + = is AutoSum.' },
  { app: 'Excel', task: 'Open the Format Cells window', options: ['Ctrl + 1', 'Ctrl + F', 'Alt + F'], why: 'Ctrl + 1 opens number, alignment and border settings.' },
  { app: 'Excel', task: 'Turn filters on or off', options: ['Ctrl + Shift + L', 'Ctrl + L', 'Alt + F'], why: 'Ctrl + Shift + L toggles the filter buttons.' },
  { app: 'Excel', task: 'Start a new line inside the same cell', options: ['Alt + Enter', 'Enter', 'Shift + Tab'], why: 'Alt + Enter adds a line break in the cell.' },
  { app: 'Excel', task: 'Make a pivot table', options: ['Insert tab, then PivotTable', 'Data tab, then Sort', 'View tab, then Zoom'], why: 'Pivot tables live on the Insert tab.' },
  { app: 'Excel', task: 'Remove duplicate rows', options: ['Data tab, then Remove Duplicates', 'Home tab, then Delete', 'Review tab, then Protect'], why: 'Data, then Remove Duplicates.' },
  { app: 'Excel', task: 'Split "Austin, TX" into two columns', options: ['Data tab, then Text to Columns', 'Home tab, then Merge', 'Insert tab, then Split'], why: 'Text to Columns splits on a comma or space.' },
  { app: 'Excel', task: 'Keep the header row visible while scrolling', options: ['View tab, then Freeze Panes', 'Home tab, then Lock', 'Data tab, then Filter'], why: 'View, then Freeze Panes, then Freeze Top Row.' },
  { app: 'Excel', task: 'Add a dropdown list to a cell', options: ['Data tab, then Data Validation', 'Insert tab, then Shapes', 'Formulas tab, then Name Manager'], why: 'Data Validation, then Allow: List.' },
  { app: 'Excel', task: 'Color cells red when sales drop below target', options: ['Home tab, then Conditional Formatting', 'Insert tab, then Chart', 'Data tab, then Sort'], why: 'Conditional Formatting styles cells by a rule.' },
  { app: 'Excel', task: 'Clean and combine data in steps you can refresh next month', options: ['Data tab, then Get Data (Power Query)', 'Home tab, then Clear', 'File, then Save As'], why: 'Power Query records every step.' },
  // ---------- Google Sheets ----------
  { app: 'Sheets', task: 'See every keyboard shortcut in Google Sheets', options: ['Ctrl + /', 'Ctrl + K', 'F1 + Shift'], why: 'Ctrl + / opens the shortcut list.' },
  { app: 'Sheets', task: 'Paste only the values, not the formulas', options: ['Ctrl + Shift + V', 'Ctrl + V', 'Ctrl + Alt + C'], why: 'Ctrl + Shift + V pastes values only.' },
  { app: 'Sheets', task: 'Add a comment to a cell', options: ['Ctrl + Alt + M', 'Ctrl + M', 'Alt + C'], why: 'Ctrl + Alt + M adds a comment.' },
  { app: 'Sheets', task: 'Make a pivot table', options: ['Insert menu, then Pivot table', 'Data menu, then Sort range', 'Format menu, then Theme'], why: 'Insert, then Pivot table.' },
  { app: 'Sheets', task: 'Remove duplicate rows', options: ['Data menu, then Data cleanup, then Remove duplicates', 'Edit menu, then Delete', 'Format menu, then Clear formatting'], why: 'Data, then Data cleanup, then Remove duplicates.' },
  { app: 'Sheets', task: 'Split "Austin, TX" into two columns', options: ['Data menu, then Split text to columns', 'Format menu, then Wrapping', 'Insert menu, then Columns'], why: 'Split text to columns, or =SPLIT(A2, ",").' },
  { app: 'Sheets', task: 'Keep the header row visible while scrolling', options: ['View menu, then Freeze, then 1 row', 'Format menu, then Lock', 'Data menu, then Protect'], why: 'View, then Freeze, then 1 row.' },
  { app: 'Sheets', task: 'Color cells red when sales drop below target', options: ['Format menu, then Conditional formatting', 'Insert menu, then Chart', 'Data menu, then Named ranges'], why: 'Format, then Conditional formatting.' },
  { app: 'Sheets', task: 'Open Apps Script to automate the sheet', options: ['Extensions menu, then Apps Script', 'Tools menu, then Macros only', 'Help menu, then Scripts'], why: 'Extensions, then Apps Script.' },
  { app: 'Sheets', task: 'Restore yesterday\'s version of the file', options: ['File menu, then Version history', 'Edit menu, then Undo all', 'View menu, then Show history bar'], why: 'Version history keeps every past version.' },
];

const label = (a: App) => (a === 'Both' ? 'Sheets and Excel' : a === 'Excel' ? 'Excel' : 'Google Sheets');

/** All drills as multiple-choice steps. */
export const SHORTCUT_STEPS: Step[] = DRILLS.map((d) => mc(`${label(d.app)}: ${d.task}?`, [...d.options], d.why));
export const SHORTCUT_COUNT = DRILLS.length;

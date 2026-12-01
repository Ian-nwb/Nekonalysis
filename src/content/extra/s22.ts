import { build, code, ex, L, list, match, mc, odd, ord, rc, sort, spot, tf } from '../build';

// Batch 22: Apps Script, part 2 (Stage 2). Follows s2z1–s2z7.

export const stage2a = [
  L('s2a1', 2, 'Apps Script: variables and if', 5, [
    ex('Remember and decide', 'A variable is a labeled box for a value. Use const when it won\'t change and let when it will. if lets your script choose what to do.', code('const sales = sheet.getRange("B2").getValue();\nlet note = "Normal day";\nif (sales > 100) {\n  note = "Busy day!";\n}\nsheet.getRange("C2").setValue(note);', 'If B2 is 140, C2 says: Busy day!')),
    mc('Which keyword makes a value you plan to change later?', ['let', 'const', 'return'], 'const stays the same; let can be updated.'),
    match('Match the comparison to its meaning.', [['===', 'Is equal to'], ['!==', 'Is not equal to'], ['>=', 'At least'], ['&&', 'And']], 'Use === (three equals) to compare in JavaScript.'),
    build('Build: if the cat\'s age is 7 or more...', ['if (', 'age', '>=', '7)', '{'], ['=', 'then'], 'One = assigns a value. Comparisons use >=, === and friends.'),
  ], [rc('In Apps Script, compare two values for equality with...', ['===', '=', ':='])]),

  L('s2a2', 2, 'Apps Script: looping through rows', 5, [
    ex('Do it for every row', 'A for...of loop runs the same steps on each row. Here we tidy every name: trim spaces and fix capitals, then write the whole column back at once.', code('const range = sheet.getRange("A2:A6");\nconst rows = range.getValues();\nfor (const row of rows) {\n  const name = String(row[0]).trim();\n  row[0] = name.charAt(0).toUpperCase()\n    + name.slice(1).toLowerCase();\n}\nrange.setValues(rows);', '"  mOCHI " becomes "Mochi"')),
    mc('Why change rows in the list and call setValues once at the end?', ['It\'s much faster than writing cell by cell', 'setValue doesn\'t exist', 'Loops can\'t write to sheets'], 'One read, one write: the golden rule of fast scripts.'),
    mc('What does .trim() do?', ['Removes spaces at the start and end', 'Deletes the cell', 'Makes text bold'], 'Same idea as TRIM in a formula.'),
    ord('Order the steps of a cleaning script.', ['Read the range with getValues', 'Loop over each row', 'Fix the value in the list', 'Write it back with setValues'], 'Read, loop, fix, write.'),
  ], [rc('Run the same steps on every row with...', ['A loop', 'A trigger', 'A chart'])]),

  L('s2a3', 2, 'Apps Script: onEdit timestamps', 5, [
    ex('Notice every change', 'onEdit(e) runs whenever someone edits a cell. The e (event) tells you which cell changed. A classic use: stamp the date and time next to a status update.', code('function onEdit(e) {\n  const cell = e.range;\n  if (cell.getColumn() === 2) {\n    cell.offset(0, 1).setValue(new Date());\n  }\n}', 'Change a status in column B, and column C gets the time.')),
    mc('What is e.range?', ['The cell that was just edited', 'The whole spreadsheet', 'A list of all users'], 'The event object tells you where the edit happened.'),
    mc('What does offset(0, 1) point to?', ['The cell one column to the right', 'The cell one row down', 'Cell A1'], 'offset(rows, columns): 0 rows down, 1 column right.'),
    tf('onEdit: true or false?', [['It runs by itself when a cell is edited', true], ['It runs when a script changes a cell', false], ['It can check which column changed', true]], 'Simple onEdit only fires for edits made by people.'),
  ], [rc('A script that runs when someone changes a cell is named...', ['onEdit', 'onOpen', 'onSave'])]),

  L('s2a4', 2, 'Apps Script: finding bugs', 5, [
    ex('Peek inside your script', 'When a script misbehaves, print values with console.log (or Logger.log) and read them in the Execution log. Check each step instead of guessing.', list([
      'console.log(total) shows a value in the log',
      'The Execution log opens under the editor after Run',
      'Errors show the line number. Start there',
      'Test on a copy of the sheet, never the real one',
    ])),
    spot('This script should read cell B2. Tap the bug.', ['const', 'total', '=', 'sheet.getRange("B2")', '.setValue()'], 4, '.getValue()', 'setValue writes. To read a cell, use getValue.'),
    mc('The error says "TypeError: Cannot read properties of null". A likely cause?', ['getSheetByName used a tab name that doesn\'t exist', 'The internet is slow', 'The font is too small'], 'null means "nothing found". Check the spelling of the tab name.'),
    sort('Good habit or bad habit?', ['Good habit', 'Bad habit'], [['Log values to check each step', 0], ['Test on a copy first', 0], ['Run it on the real sheet and hope', 1], ['Ignore the line number in the error', 1]], 'Small checks save big messes.'),
  ], [rc('Print a value to the Execution log with...', ['console.log', 'print()', 'alert.sheet'])]),

  L('s2a5', 2, 'Apps Script: working across tabs', 5, [
    ex('More than one tab', 'getSheetByName picks a tab by its name. appendRow adds a new row under the last one, which is perfect for logs and archives.', code('const ss = SpreadsheetApp.getActiveSpreadsheet();\nconst orders = ss.getSheetByName("Orders");\nconst log = ss.getSheetByName("Log");\nconst count = orders.getLastRow() - 1;\nlog.appendRow([new Date(), count]);', 'Log gets a new row: today\'s date and the order count.')),
    match('Match the method to what it does.', [['getSheetByName', 'Picks a tab by name'], ['appendRow', 'Adds a row at the bottom'], ['getLastRow', 'Finds the last row with data'], ['getActiveSpreadsheet', 'Gets the whole file']], 'These four cover most multi-tab scripts.'),
    mc('Why subtract 1 from getLastRow() to count orders?', ['Row 1 holds the headers', 'Rows start at 2', 'To be safe'], '10 rows used, 1 is headers: 9 orders.'),
    mc('appendRow takes...', ['A list of values, one per column', 'A single cell address', 'A chart'], 'appendRow([date, count]) fills two columns.'),
  ], [rc('Add a new row at the bottom of a tab with...', ['appendRow', 'insertChart', 'getValues'])]),

  L('s2a6', 2, 'Apps Script: dates', 4, [
    ex('Dates your way', 'new Date() is right now. Utilities.formatDate turns it into text in any style, using your time zone.', code('const now = new Date();\nconst tz = Session.getScriptTimeZone();\nconst label = Utilities.formatDate(now, tz, "yyyy-MM-dd");\nLogger.log(label);', '2026-12-01')),
    mc('What does new Date() give you?', ['The current date and time', 'January 1st', 'An empty cell'], 'Great for timestamps and file names.'),
    match('Match the pattern to the result for 1 December 2026.', [['yyyy-MM-dd', '2026-12-01'], ['MMM d', 'Dec 1'], ['EEEE', 'Tuesday']], 'Capital MM is month; lowercase mm is minutes!'),
    mc('In date patterns, mm (lowercase) means...', ['Minutes', 'Months', 'Milliseconds'], 'A very common mix-up. Months are MM.'),
  ], [rc('Turn a date into nicely formatted text with...', ['Utilities.formatDate', 'Date.pretty', 'setValue'])]),

  L('s2a7', 2, 'Apps Script: pulling data from the web', 5, [
    ex('Fetch fresh data', 'UrlFetchApp asks a website or API for data. Most APIs reply in JSON, which JSON.parse turns into objects your script can read.', code('const url = "https://api.example.com/rates";\nconst reply = UrlFetchApp.fetch(url);\nconst data = JSON.parse(reply.getContentText());\nsheet.getRange("B1").setValue(data.php);', 'B1 now holds today\'s rate.')),
    ord('Order the steps to load API data.', ['Fetch the URL with UrlFetchApp', 'Get the reply as text', 'Turn it into an object with JSON.parse', 'Write the value into the sheet'], 'Fetch, read, parse, write.'),
    mc('JSON.parse does what?', ['Turns JSON text into an object', 'Sends an email', 'Makes a chart'], 'Then data.php reads the "php" field.'),
    mc('You want new rates every morning. Add...', ['A time-driven trigger', 'An onEdit trigger', 'A custom menu'], 'Fetch + trigger = a sheet that updates itself.'),
  ], [rc('Call a web API from Apps Script with...', ['UrlFetchApp.fetch', 'SpreadsheetApp.open', 'MailApp.get'])]),

  L('s2a8', 2, 'Apps Script: safe and tidy scripts', 4, [
    ex('Scripts people can trust', 'Scripts touch real data, so a few habits keep them safe.', list([
      'Keep settings (emails, tab names) in a Settings tab, not inside the code',
      'Test on a copy before running on the real file',
      'Only ask for the permissions you need',
      'Scripts have daily limits, like how many emails they can send',
      'Name functions by what they do: cleanNames, sendWeeklyReport',
    ])),
    odd('Which is NOT a good habit?', ['Pasting passwords into the code', 'Testing on a copy', 'Keeping settings in a tab', 'Clear function names'], 'Never put passwords or keys in code. Use Script properties instead.'),
    tf('Safe scripts: true or false?', [['Apps Script has daily limits on things like emails', true], ['Every script needs access to your whole Google account', false], ['A clear name like sendWeeklyReport helps teammates', true]], 'Clear, careful and limited.'),
  ], [rc('Where should a secret API key go?', ['Script properties', 'Cell A1', 'The function name'])]),

  L('s2a9', 2, 'Apps Script project: the weekly summary', 6, [
    ex('Put it all together', 'The coffee shop wants a summary every Monday: total sales from the Orders tab, added to a Summary tab, then emailed to the owner.', code('function weeklySummary() {\n  const ss = SpreadsheetApp.getActiveSpreadsheet();\n  const rows = ss.getSheetByName("Orders")\n    .getRange("A2:C").getValues();\n  let total = 0;\n  for (const row of rows) {\n    if (row[0] !== "") total += row[2];\n  }\n  ss.getSheetByName("Summary")\n    .appendRow([new Date(), total]);\n  MailApp.sendEmail(OWNER, "Weekly sales",\n    "This week: $" + total);\n}')),
    mc('Why check row[0] !== "" in the loop?', ['To skip the empty rows at the bottom', 'To skip the headers', 'To make it slower'], '"A2:C" reaches the end of the sheet, so blank rows come too.'),
    match('Match each part to the skill you learned.', [['getValues', 'Read a range'], ['for...of', 'Loop through rows'], ['appendRow', 'Log a result'], ['MailApp', 'Send the report']], 'Every piece came from an earlier lesson.'),
    ord('Order: shipping the weekly summary.', ['Write weeklySummary', 'Test it on a copy', 'Add a Monday time-driven trigger', 'Tell the team it\'s live'], 'Write, test, schedule, share.'),
  ], [rc('A report that builds and emails itself every week needs...', ['A script plus a time-driven trigger', 'A pivot table', 'A bigger screen'])]),
];

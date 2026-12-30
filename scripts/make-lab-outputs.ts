// Runs every SQL example of the SQL Lab and writes what it gives to src/content/labs/outputs.ts.
// Usage: npx tsx scripts/make-lab-outputs.ts
import { DatabaseSync } from 'node:sqlite';
import { writeFileSync } from 'node:fs';
import { SQL_EXAMPLES } from '../src/content/build';
import '../src/content';
import { DATASETS } from '../src/sql/datasets';
import { rowsText } from './lab-rows';

const db = new DatabaseSync(':memory:');
for (const d of Object.values(DATASETS)) db.exec(d.sql);
const out = Object.fromEntries(SQL_EXAMPLES.map(([q]) => [q, rowsText(db.prepare(q).all() as Record<string, unknown>[])]));
writeFileSync(new URL('../src/content/labs/outputs.ts', import.meta.url), `// Made by scripts/make-lab-outputs.ts. Do not edit by hand.\nexport const LAB_OUTPUTS: Record<string, string> = ${JSON.stringify(out, null, 2)};\n`);
console.log(`${SQL_EXAMPLES.length} examples`);

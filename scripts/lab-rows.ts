/** Rows as a small text table with lined-up columns, for the SQL examples. */
export function rowsText(rows: Record<string, unknown>[]): string {
  if (!rows.length) return '(no rows)';
  const keys = Object.keys(rows[0]);
  const show = (v: unknown) => (v === null ? '(empty)' : String(v));
  const wide = keys.map((k) => Math.max(k.length, ...rows.map((r) => show(r[k]).length)));
  const num = keys.map((k) => rows.every((r) => r[k] === null || typeof r[k] === 'number'));
  const line = (cells: string[]) => cells.map((c, i) => (num[i] ? c.padStart(wide[i]) : c.padEnd(wide[i]))).join('  ').trimEnd();
  return [line(keys), ...rows.map((r) => line(keys.map((k) => show(r[k]))))].join('\n');
}

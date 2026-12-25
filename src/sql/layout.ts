// Breaks a one-line query into short lines, so long queries stay readable on a phone. Only whitespace changes.

const CLAUSE = /^(SELECT|FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|LEFT JOIN|JOIN|UNION ALL|UNION|EXCEPT|INTERSECT)\b/i;

export function layoutSql(query: string): string {
  const q = query.trim();
  let out = '';
  // For every open bracket: true when it holds a query of its own, false for functions and lists.
  const open: boolean[] = [];
  let i = 0;
  const depth = () => open.filter(Boolean).length;
  const breakLine = () => {
    out = out.replace(/[ \t]+$/, '');
    if (out && !out.endsWith('\n')) out += '\n';
    out += '  '.repeat(depth());
  };
  while (i < q.length) {
    const rest = q.slice(i);
    if (rest[0] === "'") {
      const end = q.indexOf("'", i + 1);
      const stop = end < 0 ? q.length : end + 1;
      out += q.slice(i, stop);
      i = stop;
      continue;
    }
    if (rest[0] === '(') {
      open.push(/^\(\s*(SELECT|WITH)\b/i.test(rest));
      out += '(';
      i++;
      while (/\s/.test(q[i] ?? '')) i++;
      continue;
    }
    if (rest[0] === ')') {
      const own = open.pop();
      if (own) breakLine();
      out += ')';
      i++;
      // A new step of a WITH list starts on its own line.
      if (own && /^\s*,\s*\w+\s+AS\s*\(/i.test(q.slice(i))) {
        out += ',\n';
        i += q.slice(i).indexOf(',') + 1;
        while (/\s/.test(q[i] ?? '')) i++;
      }
      continue;
    }
    const clause = CLAUSE.exec(rest);
    const wordStart = i === 0 || /[\s(]/.test(q[i - 1]);
    if (clause && wordStart && (open.length === 0 || open[open.length - 1])) {
      breakLine();
      out += clause[0];
      i += clause[0].length;
      continue;
    }
    out += rest[0] === '\n' ? ' ' : rest[0];
    i++;
  }
  return out.trim() + (/\s$/.test(query) ? ' ' : '');
}

/** The short table names a query uses, like p in "JOIN products p", ready to tap as "p.". */
export function shortNames(query: string): string[] {
  const found = [...query.matchAll(/\b(?:FROM|JOIN)\s+\w+\s+([a-z]\w?)\b(?!\s*\()/g)].map((m) => m[1]).filter((n) => !['as', 'on'].includes(n));
  return [...new Set(found)].map((n) => `${n}.`);
}

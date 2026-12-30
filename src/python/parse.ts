import { PyError } from './values';

// Reads Python code into a tree. It knows the part of Python an analyst needs: no classes, no decorators, no async.

export type Node = { k: string; line: number; [x: string]: any };
type Tok = { t: string; v: string; line: number };

const KEYWORDS = new Set(['and', 'or', 'not', 'if', 'elif', 'else', 'for', 'while', 'in', 'is', 'def', 'return', 'break', 'continue', 'pass', 'lambda', 'True', 'False', 'None', 'import', 'from', 'as', 'try', 'except', 'finally', 'raise', 'del', 'global', 'assert', 'with', 'class', 'yield']);
const OPS = ['**=', '//=', '...', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '**', '//', '->', ':=', '(', ')', '[', ']', '{', '}', ',', ':', '.', '=', '<', '>', '+', '-', '*', '/', '%', '&', '|', '~', '^', ';', '@'];

export const syntax = (msg: string, line: number) => {
  const e = new PyError('SyntaxError', msg);
  e.line = line;
  return e;
};

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  const indents = [0];
  // phones like to type curly quotes and long dashes
  const s = src.replace(/\r/g, '').replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\u00a0/g, ' ').replace(/\t/g, '    ') + '\n';
  let i = 0;
  let line = 1;
  let depth = 0;
  let start = true;
  while (i < s.length) {
    if (start && depth === 0) {
      const m = /^ */.exec(s.slice(i))!;
      const n = m[0].length;
      const c = s[i + n];
      if (c === '\n') {
        i += n + 1;
        line++;
        continue;
      }
      if (c === '#') {
        while (s[i] !== '\n') i++;
        continue;
      }
      i += n;
      if (n > indents[indents.length - 1]) {
        indents.push(n);
        out.push({ t: 'in', v: '', line });
      } else
        while (n < indents[indents.length - 1]) {
          indents.pop();
          out.push({ t: 'out', v: '', line });
          if (n > indents[indents.length - 1]) throw Object.assign(new PyError('IndentationError', 'unindent does not match any outer indentation level'), { line });
        }
      start = false;
    }
    const c = s[i];
    if (c === '\n') {
      if (depth === 0) {
        out.push({ t: 'nl', v: '', line });
        start = true;
      }
      line++;
      i++;
      continue;
    }
    if (c === ' ') {
      i++;
      continue;
    }
    if (c === '\\' && s[i + 1] === '\n') {
      i += 2;
      line++;
      continue;
    }
    if (c === '#') {
      while (s[i] !== '\n') i++;
      continue;
    }
    const sm = /^([rRfFbB]{0,2})("""|'''|"|')/.exec(s.slice(i, i + 5));
    if (sm) {
      const raw = /r/i.test(sm[1]);
      const f = /f/i.test(sm[1]);
      const q = sm[2];
      let j = i + sm[0].length;
      let v = '';
      for (;;) {
        if (j >= s.length || (q.length === 1 && s[j] === '\n')) throw syntax('this text has no closing quote', line);
        if (s.startsWith(q, j)) break;
        if (s[j] === '\\' && !raw) {
          const e = s[j + 1];
          v += e === 'n' ? '\n' : e === 't' ? '\t' : e === '\n' ? '' : '\\\'"'.includes(e) ? e : '\\' + e;
          j += 2;
          continue;
        }
        if (s[j] === '\n') line++;
        v += s[j++];
      }
      out.push({ t: f ? 'fstr' : 'str', v, line });
      i = j + q.length;
      continue;
    }
    const nm = /^(\d[\d_]*\.?[\d_]*([eE][+-]?\d+)?|\.\d+([eE][+-]?\d+)?)/.exec(s.slice(i, i + 40));
    if (nm) {
      out.push({ t: 'num', v: nm[0].replace(/_/g, ''), line });
      i += nm[0].length;
      if (/[A-Za-z_]/.test(s[i] ?? '')) throw syntax('a name cannot start with a number', line);
      continue;
    }
    const id = /^[A-Za-z_\u00c0-\uffff][\w\u00c0-\uffff]*/.exec(s.slice(i, i + 80));
    if (id) {
      out.push({ t: 'name', v: id[0], line });
      i += id[0].length;
      continue;
    }
    const op = OPS.find((o) => s.startsWith(o, i));
    if (!op) throw syntax(`Python does not know the sign ${c}`, line);
    if ('([{'.includes(op)) depth++;
    if (')]}'.includes(op)) depth--;
    if (depth < 0) throw syntax(`there is a ${op} too many`, line);
    out.push({ t: 'op', v: op, line });
    i += op.length;
  }
  if (depth > 0) throw syntax('a bracket was opened but never closed', out.length ? out[out.length - 1].line : 1);
  while (indents.length > 1) {
    indents.pop();
    out.push({ t: 'out', v: '', line });
  }
  out.push({ t: 'end', v: '', line });
  return out;
}

class Parser {
  p = 0;
  constructor(public toks: Tok[]) {}
  get cur(): Tok {
    return this.toks[this.p];
  }
  at(t: string) {
    return this.cur.t === t;
  }
  is(v: string) {
    const c = this.cur;
    return (c.t === 'op' || c.t === 'name') && c.v === v;
  }
  eat(v: string) {
    if (this.is(v)) {
      this.p++;
      return true;
    }
    return false;
  }
  need(v: string, why?: string) {
    if (!this.eat(v)) throw syntax(why ?? `expected ${v === ':' ? "':' at the end" : `'${v}'`}`, this.cur.t === 'nl' || this.cur.t === 'end' ? this.toks[Math.max(0, this.p - 1)].line : this.cur.line);
  }
  name() {
    const c = this.cur;
    if (c.t !== 'name' || KEYWORDS.has(c.v)) throw syntax(c.t === 'name' ? `'${c.v}' is a Python word, pick another name` : 'invalid syntax: a name is missing', c.line);
    this.p++;
    return c.v;
  }
  n(k: string, x: Record<string, any> = {}, line = this.cur.line): Node {
    return { k, line, ...x };
  }

  program() {
    const body: Node[] = [];
    while (this.cur.t !== 'end') {
      if (this.cur.t === 'in') throw Object.assign(new PyError('IndentationError', 'unexpected indent'), { line: this.cur.line });
      body.push(...this.statement());
    }
    return body;
  }
  block(): Node[] {
    const at = this.toks[Math.max(0, this.p - 1)].line;
    this.need(':');
    if (!this.at('nl')) return this.simpleLine();
    this.p++;
    if (this.cur.t !== 'in') throw Object.assign(new PyError('IndentationError', 'expected an indented block (4 spaces) after the colon'), { line: at });
    this.p++;
    const body: Node[] = [];
    while (!this.at('out') && !this.at('end')) {
      if (this.at('in')) throw Object.assign(new PyError('IndentationError', 'unexpected indent'), { line: this.cur.line });
      body.push(...this.statement());
    }
    if (this.at('out')) this.p++;
    return body;
  }
  statement(): Node[] {
    const { line } = this.cur;
    if (this.cur.t === 'name') {
      if (this.eat('if')) return [this.ifRest(line)];
      if (this.eat('while')) {
        const test = this.expr();
        return [{ k: 'while', line, test, body: this.block() }];
      }
      if (this.eat('for')) {
        const target = this.targets();
        this.need('in');
        const it = this.exprList();
        const body = this.block();
        const orelse = this.eat('else') ? this.block() : null;
        return [{ k: 'for', line, target, it, body, orelse }];
      }
      if (this.eat('def')) {
        const name = this.name();
        this.need('(');
        const params = this.params(')');
        this.need(')');
        if (this.eat('->')) this.expr();
        return [{ k: 'def', line, name, params, body: this.block() }];
      }
      if (this.eat('try')) {
        const body = this.block();
        const handlers: { type: Node | null; name: string | null; body: Node[] }[] = [];
        while (this.eat('except')) {
          const type = this.is(':') ? null : this.expr();
          const name = this.eat('as') ? this.name() : null;
          handlers.push({ type, name, body: this.block() });
        }
        const orelse = this.eat('else') ? this.block() : [];
        const final = this.eat('finally') ? this.block() : [];
        if (!handlers.length && !final.length) throw syntax("expected 'except' or 'finally' block", line);
        return [{ k: 'try', line, body, handlers, orelse, final }];
      }
      if (this.is('class') || this.is('with') || this.is('yield')) throw syntax(`this playground does not have '${this.cur.v}'. Analysts can do without it here`, line);
    }
    return this.simpleLine();
  }
  ifRest(line: number): Node {
    const test = this.expr();
    if (this.is('=')) throw syntax("to compare, use == (two equals signs)", line);
    const body = this.block();
    let orelse: Node[] = [];
    const l2 = this.cur.line;
    if (this.eat('elif')) orelse = [this.ifRest(l2)];
    else if (this.eat('else')) orelse = this.block();
    return { k: 'if', line, test, body, orelse };
  }
  params(end: string) {
    const ps: { name: string; def?: Node }[] = [];
    while (!this.is(end)) {
      const name = this.name();
      if (end === ')' && this.eat(':')) this.expr();
      ps.push({ name, def: this.eat('=') ? this.expr() : undefined });
      if (!this.eat(',')) break;
    }
    return ps;
  }
  simpleLine(): Node[] {
    const out = [this.simple()];
    while (this.eat(';')) if (this.cur.t !== 'nl') out.push(this.simple());
    const c = this.cur;
    if (c.t === 'nl') this.p++;
    else if (c.t !== 'end') throw syntax(c.t === 'in' ? 'unexpected indent' : `invalid syntax near ${c.v ? `'${c.v}'` : 'the end'}. Is a comma, a quote or a bracket missing?`, c.line);
    return out;
  }
  simple(): Node {
    const { line } = this.cur;
    if (this.eat('pass')) return { k: 'pass', line };
    if (this.eat('break')) return { k: 'break', line };
    if (this.eat('continue')) return { k: 'continue', line };
    if (this.eat('return')) return { k: 'return', line, v: this.cur.t === 'nl' || this.cur.t === 'end' ? null : this.exprList() };
    if (this.eat('raise')) return { k: 'raise', line, v: this.cur.t === 'nl' ? null : this.expr() };
    if (this.eat('assert')) return { k: 'assert', line, v: this.expr(), msg: this.eat(',') ? this.expr() : null };
    if (this.eat('del')) return { k: 'del', line, v: this.exprList() };
    if (this.eat('global')) {
      const names = [this.name()];
      while (this.eat(',')) names.push(this.name());
      return { k: 'global', line, names };
    }
    if (this.eat('import')) {
      const mods: { mod: string; as: string | null }[] = [];
      do {
        let mod = this.name();
        while (this.eat('.')) mod += '.' + this.name();
        mods.push({ mod, as: this.eat('as') ? this.name() : null });
      } while (this.eat(','));
      return { k: 'import', line, mods };
    }
    if (this.eat('from')) {
      let mod = this.name();
      while (this.eat('.')) mod += '.' + this.name();
      this.need('import');
      const names: { name: string; as: string }[] = [];
      do {
        const name = this.name();
        names.push({ name, as: this.eat('as') ? this.name() : name });
      } while (this.eat(','));
      return { k: 'from', line, mod, names };
    }
    const first = this.exprList();
    for (const op of ['+=', '-=', '*=', '/=', '//=', '%=', '**=']) if (this.eat(op)) return { k: 'aug', line, target: first, op: op.slice(0, -1), v: this.exprList() };
    if (first.k === 'name' && this.is(':')) {
      this.p++;
      this.expr(); // a type note
    }
    if (this.is('=')) {
      const targets = [first];
      let v = first;
      while (this.eat('=')) {
        v = this.exprList();
        targets.push(v);
      }
      targets.pop();
      targets.forEach((t) => {
        if (!['name', 'attr', 'sub', 'tuple', 'list'].includes(t.k)) throw syntax('you can only put a value into a name, like total = 5', line);
      });
      return { k: 'assign', line, targets, v };
    }
    if (first.k === 'name' && first.v === 'print' && (this.cur.t === 'str' || this.cur.t === 'fstr' || this.cur.t === 'name' || this.cur.t === 'num')) throw syntax('print needs brackets: print(...)', line);
    return { k: 'expr', line, v: first };
  }
  targets(): Node {
    const { line } = this.cur;
    const one = (): Node => {
      if (this.eat('(')) {
        const t = this.targets();
        this.need(')');
        return t;
      }
      const l = this.cur.line;
      return { k: 'name', line: l, v: this.name() };
    };
    const a = [one()];
    let many = false;
    while (this.eat(',')) {
      many = true;
      if (this.is('in') || this.is(')')) break;
      a.push(one());
    }
    return many ? { k: 'tuple', line, a } : a[0];
  }
  exprList(): Node {
    const { line } = this.cur;
    const a = [this.expr()];
    let many = false;
    while (this.eat(',')) {
      many = true;
      if (this.cur.t === 'nl' || this.cur.t === 'end' || this.is('=') || this.is(')') || this.is(']') || this.is(':')) break;
      a.push(this.expr());
    }
    return many ? { k: 'tuple', line, a } : a[0];
  }
  expr(): Node {
    const { line } = this.cur;
    if (this.eat('lambda')) {
      const params = this.params(':');
      this.need(':');
      return { k: 'lambda', line, params, body: this.expr() };
    }
    const v = this.or();
    if (this.is('if')) {
      this.p++;
      const test = this.or();
      this.need('else', "a one-line if needs an else: a if test else b");
      return { k: 'ifexp', line, test, a: v, b: this.expr() };
    }
    return v;
  }
  or(): Node {
    let a = this.and();
    while (this.is('or')) {
      const { line } = this.cur;
      this.p++;
      a = { k: 'or', line, a, b: this.and() };
    }
    return a;
  }
  and(): Node {
    let a = this.not();
    while (this.is('and')) {
      const { line } = this.cur;
      this.p++;
      a = { k: 'and', line, a, b: this.not() };
    }
    return a;
  }
  not(): Node {
    const { line } = this.cur;
    if (this.eat('not')) return { k: 'not', line, v: this.not() };
    return this.compare();
  }
  compare(): Node {
    const { line } = this.cur;
    const first = this.bin(0);
    const ops: string[] = [];
    const rest: Node[] = [];
    for (;;) {
      let op = '';
      for (const o of ['==', '!=', '<=', '>=', '<', '>']) if (this.eat(o)) { op = o; break; }
      if (!op) {
        if (this.is('not') && this.toks[this.p + 1]?.v === 'in') {
          this.p += 2;
          op = 'not in';
        } else if (this.eat('in')) op = 'in';
        else if (this.eat('is')) op = this.eat('not') ? 'is not' : 'is';
        else break;
      }
      ops.push(op);
      rest.push(this.bin(0));
    }
    return ops.length ? { k: 'cmp', line, first, ops, rest } : first;
  }
  bin(level: number): Node {
    const LEVELS = [['|'], ['^'], ['&'], ['+', '-'], ['*', '/', '//', '%', '@']];
    if (level === LEVELS.length) return this.unary();
    let a = this.bin(level + 1);
    for (;;) {
      const op = LEVELS[level].find((o) => this.cur.t === 'op' && this.cur.v === o);
      if (!op) return a;
      const { line } = this.cur;
      this.p++;
      a = { k: 'bin', line, op, a, b: this.bin(level + 1) };
    }
  }
  unary(): Node {
    const { line } = this.cur;
    for (const op of ['-', '+', '~']) if (this.eat(op)) return { k: 'un', line, op, v: this.unary() };
    const base = this.postfix();
    if (this.eat('**')) return { k: 'bin', line, op: '**', a: base, b: this.unary() };
    return base;
  }
  postfix(): Node {
    let v = this.atom();
    for (;;) {
      const { line } = this.cur;
      if (this.eat('.')) v = { k: 'attr', line, o: v, name: this.cur.t === 'name' ? this.toks[this.p++].v : this.name() };
      else if (this.eat('(')) {
        const args: Node[] = [];
        const kw: { name: string; v: Node }[] = [];
        while (!this.is(')')) {
          if (this.cur.t === 'name' && this.toks[this.p + 1].t === 'op' && this.toks[this.p + 1].v === '=') {
            const name = this.name();
            this.p++;
            kw.push({ name, v: this.expr() });
          } else if (this.eat('**')) kw.push({ name: '**', v: this.expr() });
          else if (this.eat('*')) args.push({ k: 'star', line, v: this.expr() });
          else {
            const e = this.expr();
            args.push(this.is('for') ? this.comp('gen', e, null, line) : e);
          }
          if (!this.eat(',')) break;
        }
        this.need(')', "a comma or a ')' is missing here");
        v = { k: 'call', line, f: v, args, kw };
      } else if (this.eat('[')) {
        const parts: Node[] = [];
        let many = false;
        for (;;) {
          parts.push(this.slice());
          if (!this.eat(',')) break;
          many = true;
          if (this.is(']')) break;
        }
        this.need(']');
        v = { k: 'sub', line, o: v, i: many ? { k: 'tuple', line, a: parts } : parts[0] };
      } else return v;
    }
  }
  slice(): Node {
    const { line } = this.cur;
    const at = () => (this.is(':') || this.is(']') || this.is(',') ? null : this.expr());
    const a = at();
    if (!this.eat(':')) return a ?? this.n('none');
    const b = at();
    const c = this.eat(':') ? at() : null;
    return { k: 'slice', line, a, b, c };
  }
  comp(kind: string, e: Node, val: Node | null, line: number): Node {
    const gens: { target: Node; it: Node; ifs: Node[] }[] = [];
    while (this.eat('for')) {
      const target = this.targets();
      this.need('in');
      const it = this.or();
      const ifs: Node[] = [];
      while (this.eat('if')) ifs.push(this.or());
      gens.push({ target, it, ifs });
    }
    return { k: 'comp', line, kind, e, val, gens };
  }
  atom(): Node {
    const c = this.cur;
    const { line } = c;
    if (c.t === 'num') {
      this.p++;
      return { k: 'num', line, v: Number(c.v), float: /[.eE]/.test(c.v) };
    }
    if (c.t === 'str' || c.t === 'fstr') {
      const parts: (string | Node)[] = [];
      while (this.cur.t === 'str' || this.cur.t === 'fstr') {
        const t = this.toks[this.p++];
        if (t.t === 'str') parts.push(t.v);
        else parts.push(...fstring(t.v, t.line));
      }
      return parts.every((x) => typeof x === 'string') ? { k: 'str', line, v: parts.join('') } : { k: 'fstr', line, parts };
    }
    if (c.t === 'name') {
      if (c.v === 'True' || c.v === 'False') {
        this.p++;
        return { k: 'bool', line, v: c.v === 'True' };
      }
      if (c.v === 'None') {
        this.p++;
        return { k: 'none', line };
      }
      return { k: 'name', line, v: this.name() };
    }
    if (this.eat('(')) {
      if (this.eat(')')) return { k: 'tuple', line, a: [] };
      const e = this.expr();
      if (this.is('for')) {
        const g = this.comp('gen', e, null, line);
        this.need(')');
        return g;
      }
      if (!this.is(',')) {
        this.need(')', "a ')' is missing here");
        return e.k === 'tuple' ? e : { ...e, paren: true };
      }
      const a = [e];
      while (this.eat(',')) if (!this.is(')')) a.push(this.expr());
      this.need(')', "a ')' is missing here");
      return { k: 'tuple', line, a };
    }
    if (this.eat('[')) {
      if (this.eat(']')) return { k: 'list', line, a: [] };
      const e = this.expr();
      if (this.is('for')) {
        const g = this.comp('list', e, null, line);
        this.need(']');
        return g;
      }
      const a = [e];
      while (this.eat(',')) if (!this.is(']')) a.push(this.expr());
      this.need(']', "a comma or a ']' is missing here");
      return { k: 'list', line, a };
    }
    if (this.eat('{')) {
      if (this.eat('}')) return { k: 'dict', line, a: [] };
      const e = this.expr();
      if (this.eat(':')) {
        const v = this.expr();
        if (this.is('for')) {
          const g = this.comp('dict', e, v, line);
          this.need('}');
          return g;
        }
        const a: [Node, Node][] = [[e, v]];
        while (this.eat(','))
          if (!this.is('}')) {
            const k = this.expr();
            this.need(':');
            a.push([k, this.expr()]);
          }
        this.need('}', "a comma or a '}' is missing here");
        return { k: 'dict', line, a };
      }
      if (this.is('for')) {
        const g = this.comp('set', e, null, line);
        this.need('}');
        return g;
      }
      const a = [e];
      while (this.eat(',')) if (!this.is('}')) a.push(this.expr());
      this.need('}');
      return { k: 'set', line, a };
    }
    throw syntax(c.t === 'nl' || c.t === 'end' ? 'the line stops too early: something is missing at the end' : c.t === 'in' ? 'unexpected indent' : `invalid syntax near '${c.v}'`, c.t === 'end' ? this.toks[Math.max(0, this.p - 1)].line : line);
  }
}

/** The pieces of an f-string: text and { } parts, each with its format. */
function fstring(s: string, line: number): (string | Node)[] {
  const out: (string | Node)[] = [];
  let text = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '{' && s[i + 1] === '{') {
      text += '{';
      i++;
    } else if (s[i] === '}' && s[i + 1] === '}') {
      text += '}';
      i++;
    } else if (s[i] === '{') {
      let depth = 0;
      let q = '';
      let j = i + 1;
      let colon = -1;
      for (; j < s.length; j++) {
        const c = s[j];
        if (q) {
          if (c === q) q = '';
        } else if (c === '"' || c === "'") q = c;
        else if ('([{'.includes(c)) depth++;
        else if (c === '}' && depth === 0) break;
        else if (')]}'.includes(c)) depth--;
        else if (c === ':' && depth === 0 && colon < 0) colon = j;
      }
      if (j >= s.length) throw syntax("a '}' is missing in the f-string", line);
      let src = s.slice(i + 1, colon < 0 ? j : colon);
      const spec = colon < 0 ? '' : s.slice(colon + 1, j);
      if (!src.trim()) throw syntax('there is nothing between { and } in the f-string', line);
      let label = '';
      if (/[^=!<>]=\s*$/.test(src)) {
        label = src;
        src = src.replace(/=\s*$/, '');
      }
      if (text) out.push(text);
      text = '';
      if (label) out.push(label);
      const ps = new Parser(tokenize(src).map((t) => ({ ...t, line: t.line + line - 1 })));
      const e = ps.exprList();
      out.push({ k: 'fmt', line, e, spec: spec.includes('{') ? fstring(spec, line) : [spec], repr: !!label && !spec });
      i = j;
    } else if (s[i] === '}') throw syntax("there is a '}' too many in the f-string", line);
    else text += s[i];
  }
  if (text) out.push(text);
  return out;
}

export const parse = (src: string) => new Parser(tokenize(src)).program();

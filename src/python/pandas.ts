import { csvFile } from './files';
import { cmp, F, fixed, floatRepr, fn, isNum, iterate, Kw, L, num, PyDict, PyError, PyFloat, PyFn, PyList, PyModule, PyObj, PySet, PySlice, PyTuple, repr, str, truth, typeName, V } from './values';

// A small pandas: tables with typed columns, and the methods an analyst uses every week. Its output is compared
// with real pandas (see scripts/check-python.py).

type DType = 'int64' | 'float64' | 'str' | 'bool' | 'datetime64[us]' | 'object';
/** One value in a column. Missing is null. Dates are milliseconds. */
type Cell = number | string | boolean | null;
type Key = Cell[]; // one label of an index, one part per level

const isTime = (d: DType) => d === 'datetime64[us]';
const err = (kind: string, msg: string) => new PyError(kind, msg);
const DAY = 86400000;
const two = (n: number) => String(n).padStart(2, '0');
const dayText = (ms: number) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())}`;
};
const timeText = (ms: number) => {
  const d = new Date(ms);
  return `${dayText(ms)} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())}`;
};
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const strftime = (ms: number, f: string) => {
  const d = new Date(ms);
  const map: Record<string, string> = { Y: String(d.getUTCFullYear()), m: two(d.getUTCMonth() + 1), d: two(d.getUTCDate()), H: two(d.getUTCHours()), M: two(d.getUTCMinutes()), S: two(d.getUTCSeconds()), y: two(d.getUTCFullYear() % 100), B: MONTHS[d.getUTCMonth()], b: MONTHS[d.getUTCMonth()].slice(0, 3), A: WEEK[d.getUTCDay()], a: WEEK[d.getUTCDay()].slice(0, 3) };
  return f.replace(/%([a-zA-Z])/g, (x, c) => map[c] ?? x);
};
function parseDate(s: string): number | null {
  let m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(s.trim());
  if (!m) {
    const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
    if (us) m = [us[0], us[3], us[1], us[2]] as unknown as RegExpExecArray;
  }
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0));
  const d = new Date(t);
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t : null;
}

export class Timestamp extends PyObj {
  type = 'Timestamp';
  constructor(public ms: number) {
    super();
  }
  repr() {
    return timeText(this.ms);
  }
  attr(n: string): V | undefined {
    const d = new Date(this.ms);
    const M: Record<string, V> = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour: d.getUTCHours() };
    if (n in M) return M[n];
    if (n === 'strftime') return fn(n, ([f]) => strftime(this.ms, str(f)));
    if (n === 'day_name') return fn(n, () => WEEK[d.getUTCDay()]);
    if (n === 'weekday') return fn(n, () => (d.getUTCDay() + 6) % 7);
    if (n === 'date') return fn(n, () => dayText(this.ms));
    return undefined;
  }
  binop(op: string, o: V, swapped: boolean): V | undefined {
    if (o instanceof Timestamp) {
      if (op === '-') return new Timedelta(swapped ? o.ms - this.ms : this.ms - o.ms);
      const c = this.ms - o.ms;
      const R: Record<string, boolean> = { '<': c < 0, '>': c > 0, '<=': c <= 0, '>=': c >= 0, '==': c === 0, '!=': c !== 0 };
      return R[op];
    }
    if (o instanceof Timedelta && (op === '+' || op === '-')) return new Timestamp(this.ms + (op === '+' ? o.ms : -o.ms));
    return undefined;
  }
}
class Timedelta extends PyObj {
  type = 'Timedelta';
  constructor(public ms: number) {
    super();
  }
  attr(n: string) {
    return n === 'days' ? Math.floor(this.ms / DAY) : undefined;
  }
  repr() {
    const t = Math.abs(this.ms % DAY) / 1000;
    return `${Math.floor(this.ms / DAY)} days ${two(Math.floor(t / 3600))}:${two(Math.floor(t / 60) % 60)}:${two(t % 60)}`;
  }
}

// ---------- between Python values and cells ----------
const missing = (v: V) => v === null || (v instanceof PyFloat && Number.isNaN(v.v));
const toCell = (v: V): Cell => {
  if (missing(v)) return null;
  if (v instanceof PyFloat) return v.v;
  if (v instanceof Timestamp) return v.ms;
  if (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') return v;
  throw err('TypeError', `this playground can't put a ${typeName(v)} into a table`);
};
const toPy = (c: Cell, d: DType): V => (c === null ? F(NaN) : isTime(d) ? new Timestamp(c as number) : d === 'float64' ? F(c as number) : d === 'object' && typeof c === 'number' && !Number.isInteger(c) ? F(c) : c);
function typeOf(vals: V[]): DType {
  const has = vals.filter((v) => !missing(v));
  if (!has.length) return vals.some((v) => v instanceof PyFloat) || !vals.length ? 'float64' : 'object';
  if (has.every((v) => v instanceof Timestamp)) return 'datetime64[us]';
  if (has.every((v) => typeof v === 'boolean')) return has.length === vals.length ? 'bool' : 'object';
  if (has.every((v) => typeof v === 'string')) return 'str';
  if (has.every((v) => typeof v === 'number' || v instanceof PyFloat)) return has.length === vals.length && !has.some((v) => v instanceof PyFloat) ? 'int64' : 'float64';
  return 'object';
}
const isNumeric = (d: DType) => d === 'int64' || d === 'float64' || d === 'bool';
const cmpCell = (a: Cell, b: Cell): number => {
  if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1; // missing goes last
  if (typeof a === typeof b) return a < b ? -1 : a > b ? 1 : 0;
  return cmp(a, b);
};
const cmpKey = (a: Key, b: Key) => {
  for (let i = 0; i < a.length; i++) {
    const c = cmpCell(a[i], b[i]);
    if (c) return c;
  }
  return 0;
};
const keyId = (k: Key) => k.map((x) => typeof x + ':' + String(x)).join('\u0001');
/** numpy rounds after multiplying, ties to even. */
const npRound = (x: number, p: number) => {
  const f = 10 ** Math.abs(p);
  const y = p >= 0 ? x * f : x / f;
  const lo = Math.floor(y);
  const r = y - lo === 0.5 ? (lo % 2 === 0 ? lo : lo + 1) : Math.round(y);
  return p >= 0 ? r / f : r * f;
};

// ---------- the numbers behind sum, mean and friends ----------
type Stat = 'sum' | 'mean' | 'count' | 'min' | 'max' | 'median' | 'std' | 'var' | 'nunique' | 'size' | 'first' | 'last' | 'prod';
const STATS: Stat[] = ['sum', 'mean', 'count', 'min', 'max', 'median', 'std', 'var', 'nunique', 'size', 'first', 'last', 'prod'];
function quantile(a: number[], q: number) {
  const s = [...a].sort((x, y) => x - y);
  const at = (s.length - 1) * q;
  const lo = Math.floor(at);
  return s.length ? s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (at - lo) : null;
}
function stat(name: Stat, data: Cell[], d: DType): [Cell, DType] {
  const a = data.filter((x) => x !== null);
  if (name === 'size') return [data.length, 'int64'];
  if (name === 'count') return [a.length, 'int64'];
  if (name === 'nunique') return [new Set(a).size, 'int64'];
  if (name === 'first') return [a[0] ?? null, a.length ? d : 'float64'];
  if (name === 'last') return [a[a.length - 1] ?? null, a.length ? d : 'float64'];
  if (name === 'min' || name === 'max') return [a.length ? a.reduce((x, y) => (cmpCell(y, x) * (name === 'max' ? 1 : -1) > 0 ? y : x)) : null, d];
  if (name === 'sum' && d === 'str') return [a.join(''), 'str'];
  if (!isNumeric(d)) {
    if (name === 'mean' && isTime(d)) return [(a as number[]).reduce((x, y) => x + y, 0) / a.length, d];
    throw err('TypeError', `can't take the ${name} of a text column. Turn it into numbers first`);
  }
  const n = a.map(Number);
  const sum = n.reduce((x, y) => x + y, 0);
  const whole = d === 'float64' ? 'float64' : 'int64';
  if (name === 'sum') return [sum, whole];
  if (name === 'prod') return [n.reduce((x, y) => x * y, 1), whole];
  if (!n.length) return [null, 'float64'];
  if (name === 'mean') return [sum / n.length, 'float64'];
  if (name === 'median') return [quantile(n, 0.5), 'float64'];
  if (n.length < 2) return [null, 'float64'];
  const m = sum / n.length;
  const v = n.reduce((x, y) => x + (y - m) ** 2, 0) / (n.length - 1);
  return [name === 'std' ? Math.sqrt(v) : v, 'float64'];
}
const statName = (v: V): Stat => {
  const s = v instanceof PyFn ? v.name : str(v);
  if (!STATS.includes(s as Stat)) throw err('AttributeError', `'${s}' is not a valid function here. Try "sum", "mean" or "count"`);
  return s as Stat;
};

// ---------- printing ----------
/** Decimals of one column: as many as the longest needs, at most 6. */
function floatTexts(a: (number | null)[]): string[] {
  const vals = a.filter((x): x is number => x !== null && Number.isFinite(x));
  const long = vals.map((x) => fixed(x, 6));
  const big = vals.some((x) => Math.abs(x) >= 1e6) && Math.max(0, ...long.map((s) => s.length)) > 12 && vals.some((x) => !/\.0*$/.test(fixed(x, 6)));
  const small = vals.some((x) => x !== 0 && Math.abs(x) < 1e-6);
  if (small || (big && Math.max(...vals.map(Math.abs)) >= 1e15)) return a.map((x) => (x === null ? 'NaN' : x.toExponential(6).replace(/e([+-])(\d)$/, 'e$10$2')));
  const need = Math.max(1, ...long.map((s) => s.replace(/0+$/, '').split('.')[1].length));
  return a.map((x) => (x === null ? 'NaN' : Number.isFinite(x) ? fixed(x, need) : floatRepr(x)));
}
function cellTexts(data: Cell[], d: DType): string[] {
  if (d === 'float64') return floatTexts(data as (number | null)[]);
  if (isTime(d)) {
    const days = data.every((x) => x === null || (x as number) % DAY === 0);
    return data.map((x) => (x === null ? 'NaT' : days ? dayText(x as number) : timeText(x as number)));
  }
  return data.map((x) => (x === null ? (d === 'object' ? 'None' : 'NaN') : typeof x === 'boolean' ? (x ? 'True' : 'False') : typeof x === 'number' && d === 'object' && !Number.isInteger(x) ? fixed(x, 6).replace(/(\.\d+?)0+$/, '$1') : String(x)));
}
const wide = (s: string) => [...s].length;
const padL = (s: string, n: number) => ' '.repeat(Math.max(0, n - wide(s))) + s;
const padR = (s: string, n: number) => s + ' '.repeat(Math.max(0, n - wide(s)));

class Index {
  constructor(public names: (string | null)[], public keys: Key[], public dtypes: DType[]) {}
  static range(n: number) {
    return new Index([null], Array.from({ length: n }, (_, i) => [i]), ['int64']);
  }
  get plain() {
    return this.names.length === 1 && this.names[0] === null && this.keys.every((k, i) => k[0] === i);
  }
  take(at: number[]) {
    return new Index(this.names, at.map((i) => this.keys[i]), this.dtypes);
  }
  same(o: Index) {
    return this === o || (this.keys.length === o.keys.length && this.keys.every((k, i) => keyId(k) === keyId(o.keys[i])));
  }
  py(i: number): V {
    const k = this.keys[i];
    return k.length === 1 ? toPy(k[0], this.dtypes[0]) : new PyTuple(k.map((c, j) => toPy(c, this.dtypes[j])));
  }
  find(v: V): number[] {
    const want = (v instanceof PyTuple ? v.a : [v]).map((x) => (typeof x === 'string' && isTime(this.dtypes[0]) ? parseDate(x) : toCell(x)));
    const out: number[] = [];
    this.keys.forEach((k, i) => want.every((w, j) => k[j] === w) && out.push(i));
    return out;
  }
  /** One text per level and row; repeated outer labels stay empty. */
  texts(): string[][] {
    const cols = this.names.map((_, j) => cellTexts(this.keys.map((k) => k[j]), this.dtypes[j]));
    if (cols.length > 1)
      for (let i = this.keys.length - 1; i > 0; i--)
        for (let j = 0; j < cols.length - 1; j++) {
          if (this.keys[i].slice(0, j + 1).every((x, q) => x === this.keys[i - 1][q])) cols[j][i] = '';
        }
    return cols;
  }
}
class IndexView extends PyObj {
  type = 'Index';
  constructor(public vals: V[], public dtype: DType, /** what .unique() gives */ public plain = false) {
    super();
  }
  iter() {
    return this.vals;
  }
  len() {
    return this.vals.length;
  }
  getitem(k: V): V {
    if (k instanceof PySlice) return L(cut(k, this.vals.length).map((i) => this.vals[i]));
    const i = num(k);
    return this.vals[i < 0 ? i + this.vals.length : i];
  }
  attr(n: string): V | undefined {
    if (n === 'tolist' || n === 'to_list') return fn(n, () => L([...this.vals]));
    if (n === 'str') return new StrAccess(new Series(this.vals.map(toCell), this.dtype));
    return undefined;
  }
  repr() {
    if (this.plain) return `[${this.vals.map(repr).join(this.dtype === 'str' ? ', ' : ' ')}]${this.dtype === 'str' ? `\nLength: ${this.vals.length}, dtype: str` : ''}`;
    return `Index([${this.vals.map(repr).join(', ')}], dtype='${this.dtype}')`;
  }
}
const cut = (s: PySlice, n: number): number[] => {
  const at = (v: V, d: number) => (v === null ? d : Math.max(0, Math.min(n, num(v) < 0 ? num(v) + n : num(v))));
  const step = s.c === null ? 1 : num(s.c);
  const out: number[] = [];
  if (step < 0) for (let i = n - 1; i >= 0; i += step) out.push(i);
  else for (let i = at(s.a, 0); i < at(s.b, n); i += step) out.push(i);
  return out;
};

let call: (f: V, a: V[]) => V = () => null;
const flag = (v: V | undefined, d: boolean) => (v === undefined ? d : truth(v));
const names = (v: V | undefined): string[] => (v === undefined || v === null ? [] : typeof v === 'string' ? [v] : iterate(v).map(str));
/** Python gives arguments by position or by name. */
const arg = (a: V[], kw: Kw, i: number, name: string): V | undefined => a[i] ?? kw[name];

// ---------- Series ----------
export class Series extends PyObj {
  type = 'Series';
  index: Index;
  constructor(public data: Cell[], public dtype: DType, public name: string | null = null, index?: Index) {
    super();
    this.index = index ?? Index.range(data.length);
  }
  static of(vals: V[], name: string | null = null, index?: Index) {
    const d = typeOf(vals);
    return new Series(vals.map(toCell), d, name, index);
  }
  with(data: Cell[], dtype: DType = this.dtype, name = this.name) {
    return new Series(data, dtype, name, this.index);
  }
  take(at: number[]) {
    return new Series(at.map((i) => this.data[i]), this.dtype, this.name, this.index.take(at));
  }
  py(i: number) {
    return toPy(this.data[i], this.dtype);
  }
  iter() {
    return this.data.map((_, i) => this.py(i));
  }
  has(x: V) {
    return this.index.find(x).length > 0;
  }
  len() {
    return this.data.length;
  }
  truth(): boolean {
    throw err('ValueError', 'The truth value of a Series is ambiguous. Use a.empty, a.bool(), a.item(), a.any() or a.all().');
  }
  /** The other side of a calculation, lined up with this one by its labels. */
  align(o: V): { a: Series; b: Cell[]; d: DType } {
    if (o instanceof Series) {
      if (o.index.same(this.index)) return { a: this, b: o.data, d: o.dtype };
      const at = new Map(o.index.keys.map((k, i) => [keyId(k), i]));
      const mine = new Set(this.index.keys.map(keyId));
      const all = [...this.index.keys, ...o.index.keys.filter((k) => !mine.has(keyId(k)))].sort(cmpKey);
      const here = new Map(this.index.keys.map((k, i) => [keyId(k), i]));
      const pull = (s: Series, m: Map<string, number>) => all.map((k) => (m.has(keyId(k)) ? s.data[m.get(keyId(k))!] : null));
      const left = pull(this, here);
      const lost = left.some((x) => x === null) && this.dtype === 'int64' ? 'float64' : this.dtype;
      return { a: new Series(left, lost, this.name, new Index(this.index.names, all, this.index.dtypes)), b: pull(o, at), d: o.dtype };
    }
    if (o instanceof PyList) {
      if (o.a.length !== this.data.length) throw err('ValueError', `Lengths must match: ${this.data.length} and ${o.a.length}`);
      return { a: this, b: o.a.map(toCell), d: typeOf(o.a) };
    }
    if (isTime(this.dtype) && typeof o === 'string') {
      const t = parseDate(o);
      if (t === null) throw err('ValueError', `could not read the date ${repr(o)}`);
      return { a: this, b: this.data.map(() => t), d: this.dtype };
    }
    if (o instanceof PyObj && !(o instanceof Timestamp)) throw err('TypeError', `can't combine a Series with a ${o.type}`);
    const c = toCell(o);
    return { a: this, b: this.data.map(() => c), d: typeOf([o]) };
  }
  binop(op: string, o: V, swapped: boolean): V | undefined {
    if (o instanceof Frame || o instanceof Timedelta) return undefined;
    const { a: left, b, d } = this.align(o);
    const a = left.data;
    const name = o instanceof Series && o.name !== this.name ? null : this.name;
    const out = (x: Cell[], t: DType) => new Series(x, t, name, left.index);
    if (['==', '!=', '<', '>', '<=', '>='].includes(op)) {
      const test: Record<string, (x: number) => boolean> = { '==': (x) => x === 0, '!=': (x) => x !== 0, '<': (x) => x < 0, '>': (x) => x > 0, '<=': (x) => x <= 0, '>=': (x) => x >= 0 };
      return out(a.map((x, i) => {
        const y = b[i];
        if (x === null || y === null) return op === '!=';
        if (typeof x !== typeof y && !(typeof x !== 'string' && typeof y !== 'string')) {
          if (op === '==' || op === '!=') return op === '!=';
          throw err('TypeError', `'${op}' not supported between text and numbers`);
        }
        return test[op](x < y ? -1 : x > y ? 1 : 0);
      }), 'bool');
    }
    if (op === '&' || op === '|') {
      if (left.dtype !== 'bool' && left.dtype !== 'object') throw err('TypeError', `unsupported operand type(s) for ${op}. Put brackets around each condition`);
      return out(a.map((x, i) => (op === '&' ? !!x && !!b[i] : !!x || !!b[i])), 'bool');
    }
    if (left.dtype === 'str' || d === 'str') {
      if (op === '+' && (left.dtype === 'str' || left.dtype === 'object') && d === 'str') return out(a.map((x, i) => (x === null || b[i] === null ? null : swapped ? String(b[i]) + x : x + String(b[i]))), 'str');
      if (op === '*' && d === 'int64') return out(a.map((x, i) => (x === null ? null : String(x).repeat(Number(b[i])))), 'str');
      throw err('TypeError', `can't use ${op} with a text column and ${left.dtype === d ? 'text' : 'numbers'}. Turn the text into numbers first`);
    }
    if (isTime(left.dtype)) {
      if (op === '-' && isTime(d)) return new Delta(a.map((x, i) => (x === null || b[i] === null ? null : (swapped ? -1 : 1) * ((x as number) - (b[i] as number)))), name, left.index);
      return undefined;
    }
    const float = left.dtype === 'float64' || d === 'float64' || op === '/' || d === 'object';
    const f = (x: number, y: number): number => {
      switch (op) {
        case '+': return x + y;
        case '-': return x - y;
        case '*': return x * y;
        case '/': return y === 0 ? (x === 0 ? NaN : x > 0 ? Infinity : -Infinity) : x / y;
        case '//': return Math.floor(x / y);
        case '%': return ((x % y) + y) % y;
        case '**': return x ** y;
      }
      throw err('TypeError', `unsupported operand type(s) for ${op}`);
    };
    const res = a.map((x, i) => {
      const y = b[i];
      if (x === null || y === null) return null;
      const r = swapped ? f(Number(y), Number(x)) : f(Number(x), Number(y));
      return Number.isNaN(r) ? null : r;
    });
    return out(res, float || res.some((x) => x === null) ? 'float64' : 'int64');
  }
  unary(op: string): V | undefined {
    if (op === '~') return this.with(this.data.map((x) => !x), 'bool');
    if (op === '-') return this.with(this.data.map((x) => (x === null ? null : -(x as number))));
    return undefined;
  }
  getitem(k: V): V {
    if (k instanceof Series) return this.take(mask(k, this.index));
    if (k instanceof PySlice) return this.take(cut(k, this.data.length));
    if (k instanceof PyList) return this.take(k.a.flatMap((x) => this.where(x)));
    const at = this.where(k);
    return at.length === 1 ? this.py(at[0]) : this.take(at);
  }
  where(k: V) {
    const at = this.index.find(k);
    if (!at.length) throw err('KeyError', repr(k));
    return at;
  }
  setitem(k: V, v: V) {
    const at = k instanceof Series ? mask(k, this.index) : this.where(k);
    const c = toCell(v);
    at.forEach((i) => (this.data[i] = c));
    if (v instanceof PyFloat && this.dtype === 'int64') this.dtype = 'float64';
  }
  order(asc = true) {
    const at = this.data.map((_, i) => i);
    return at.sort((i, j) => {
      const a = this.data[i];
      const b = this.data[j];
      if (a === null || b === null) return cmpCell(a, b);
      return asc ? cmpCell(a, b) : cmpCell(b, a);
    });
  }
  counts(kw: Kw, a: V[]): Series {
    const m = new Map<Cell, number>();
    this.data.forEach((x) => (x !== null || !flag(kw.dropna, true)) && m.set(x, (m.get(x) ?? 0) + 1));
    let e = [...m];
    if (flag(kw.sort, true)) e = e.sort((x, y) => (truth(kw.ascending ?? false) ? x[1] - y[1] : y[1] - x[1]));
    const total = e.reduce((s, x) => s + x[1], 0);
    const norm = flag(arg(a, kw, 0, 'normalize'), false);
    return new Series(e.map((x) => (norm ? x[1] / total : x[1])), norm ? 'float64' : 'int64', norm ? 'proportion' : 'count', new Index([this.name], e.map((x) => [x[0]]), [this.dtype]));
  }
  attr(n: string): V | undefined {
    const S = this;
    const nums = () => {
      if (!isNumeric(S.dtype)) throw err('TypeError', 'this only works with numbers');
      return S.data.map((x) => (x === null ? null : Number(x)));
    };
    const running = (f: (acc: number, x: number) => number) => {
      let acc: number | null = null;
      return S.with(nums().map((x) => (x === null ? null : (acc = acc === null ? x : f(acc, x)))), S.dtype === 'bool' ? 'int64' : S.dtype);
    };
    if (STATS.includes(n as Stat) && n !== 'size') return fn(n, () => toPy(...stat(n as Stat, S.data, S.dtype)));
    switch (n) {
      case 'size': return S.data.length;
      case 'name': return S.name;
      case 'dtype': return S.dtype;
      case 'index': return new IndexView(S.index.keys.map((_, i) => S.index.py(i)), S.index.dtypes[0]);
      case 'values': return L(S.iter());
      case 'shape': return new PyTuple([S.data.length]);
      case 'empty': return S.data.length === 0;
      case 'str':
        if (S.dtype !== 'str' && S.data.some((x) => x !== null && typeof x !== 'string')) throw err('AttributeError', 'Can only use .str accessor with string values, not numbers');
        return new StrAccess(S);
      case 'dt':
        if (!isTime(S.dtype)) throw err('AttributeError', 'Can only use .dt accessor with datetimelike values. Use pd.to_datetime() first');
        return new DtAccess(S);
      case 'loc': return new SeriesLoc(S, false);
      case 'iloc': return new SeriesLoc(S, true);
    }
    const M: Record<string, (a: V[], kw: Kw) => V> = {
      head: ([k]) => S.take(cut(new PySlice(null, k ?? 5, null), S.data.length)),
      tail: ([k]) => S.take(cut(new PySlice(-num(k ?? 5), null, null), S.data.length)),
      tolist: () => L(S.iter()), to_list: () => L(S.iter()), copy: () => S.with([...S.data]),
      unique: () => new IndexView([...new Set(S.data)].map((c) => toPy(c, S.dtype)), S.dtype, true),
      value_counts: (a, kw) => S.counts(kw, a),
      isna: () => S.with(S.data.map((x) => x === null), 'bool'), isnull: () => S.with(S.data.map((x) => x === null), 'bool'),
      notna: () => S.with(S.data.map((x) => x !== null), 'bool'), notnull: () => S.with(S.data.map((x) => x !== null), 'bool'),
      fillna: ([v]) => {
        if (v instanceof Series) {
          const b = S.align(v).b;
          return S.with(S.data.map((x, i) => x ?? b[i]));
        }
        const out = S.data.map((x) => x ?? toCell(v));
        return S.with(out, S.dtype === 'float64' && typeof v === 'string' ? 'object' : S.dtype);
      },
      dropna: () => S.take(S.data.flatMap((x, i) => (x === null ? [] : [i]))),
      isin: ([v]) => {
        const set = new Set(iterate(v).map((x) => (typeof x === 'string' && isTime(S.dtype) ? parseDate(x) : toCell(x))));
        return S.with(S.data.map((x) => set.has(x)), 'bool');
      },
      between: ([a, b]) => (S.binop('>=', a, false) as Series).binop('&', S.binop('<=', b, false)!, false)!,
      sort_values: (a, kw) => {
        const s = S.take(S.order(flag(kw.ascending, true)));
        return flag(kw.ignore_index, false) ? new Series(s.data, s.dtype, s.name) : s;
      },
      sort_index: (_, kw) => S.take(S.index.keys.map((_k, i) => i).sort((i, j) => cmpKey(S.index.keys[i], S.index.keys[j]) * (flag(kw.ascending, true) ? 1 : -1))),
      nlargest: ([k]) => S.take(S.dropAt(S.order(false)).slice(0, num(k ?? 5))),
      nsmallest: ([k]) => S.take(S.dropAt(S.order(true)).slice(0, num(k ?? 5))),
      idxmax: () => S.index.py(S.order(false)[0]), idxmin: () => S.index.py(S.order(true)[0]),
      round: ([p], kw) => S.with(S.data.map((x) => (x === null ? null : npRound(x as number, num(p ?? kw.decimals ?? 0))))),
      abs: () => S.with(nums().map((x) => (x === null ? null : Math.abs(x)))),
      cumsum: () => running((s, x) => s + x), cummax: () => running(Math.max), cummin: () => running(Math.min),
      shift: ([k]) => {
        const by = num(k ?? 1);
        const out = S.data.map((_, i) => S.data[i - by] ?? null);
        return S.with(out, S.dtype === 'int64' ? 'float64' : S.dtype);
      },
      diff: ([k]) => S.with(nums().map((x, i, a) => (x === null || (a[i - num(k ?? 1)] ?? null) === null ? null : x - a[i - num(k ?? 1)]!)), 'float64'),
      pct_change: () => S.with(nums().map((x, i, a) => (x === null || (a[i - 1] ?? null) === null ? null : x / a[i - 1]! - 1)), 'float64'),
      quantile: ([q]) => {
        const d = nums().filter((x): x is number => x !== null);
        return q instanceof PyList ? new Series(q.a.map((x) => quantile(d, num(x))), 'float64', S.name, new Index([null], q.a.map((x) => [num(x)]), ['float64'])) : toPy(quantile(d, num(q ?? 0.5)), 'float64');
      },
      rank: (_, kw) => {
        const asc = flag(kw.ascending, true);
        const how = str(kw.method ?? 'average');
        const v = nums();
        return S.with(v.map((x, me) => {
          if (x === null) return null;
          const less = v.filter((y) => y !== null && (asc ? y < x : y > x)).length;
          const same = v.filter((y) => y === x).length;
          if (how === 'min') return less + 1;
          if (how === 'dense') return new Set(v.filter((y) => y !== null && (asc ? y < x : y > x))).size + 1;
          if (how === 'first') return less + v.slice(0, me).filter((y) => y === x).length + 1;
          return less + (same + 1) / 2;
        }), 'float64');
      },
      corr: ([o]) => {
        const p = nums().map((x, i) => [x, (o as Series).data[i]] as const).filter(([x, y]) => x !== null && y !== null) as [number, number][];
        const mean = (k: 0 | 1) => p.reduce((s, x) => s + x[k], 0) / p.length;
        const [mx, my] = [mean(0), mean(1)];
        const sxy = p.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0);
        return F(sxy / Math.sqrt(p.reduce((s, [x]) => s + (x - mx) ** 2, 0) * p.reduce((s, [, y]) => s + (y - my) ** 2, 0)));
      },
      describe: () => {
        if (!isNumeric(S.dtype)) {
          const c = S.counts({}, []);
          return new Series([S.data.filter((x) => x !== null).length, c.data.length, c.index.keys[0]?.[0] ?? null, c.data[0] ?? null], 'object', S.name, new Index([null], [['count'], ['unique'], ['top'], ['freq']], ['str']));
        }
        const d = nums().filter((x): x is number => x !== null);
        const g = (k: Stat) => stat(k, d, 'float64')[0];
        return new Series([d.length, g('mean'), g('std'), g('min'), quantile(d, 0.25), quantile(d, 0.5), quantile(d, 0.75), g('max')], 'float64', S.name, new Index([null], ['count', 'mean', 'std', 'min', '25%', '50%', '75%', 'max'].map((x) => [x]), ['str']));
      },
      astype: ([t]) => S.astype(t instanceof PyObj ? t.repr().replace(/<class '|'>/g, '') : str(t)),
      map: ([f]) => Series.of(S.iter().map((x) => (f instanceof PyDict ? f.get(x) ?? F(NaN) : call(f, [x]))), S.name, S.index),
      apply: ([f]) => Series.of(S.iter().map((x) => call(f, [x])), S.name, S.index),
      replace: ([a, b]) => {
        const swap = (x: V) => (a instanceof PyDict ? a.get(x) ?? x : (a instanceof PyList ? a.a : [a]).some((y) => cellEq(y, x)) ? b : x);
        return Series.of(S.iter().map(swap), S.name, S.index);
      },
      where: ([c, other]) => Series.of(S.iter().map((x, i) => ((c as Series).data[i] ? x : other === undefined ? F(NaN) : other instanceof Series ? other.py(i) : other)), S.name, S.index),
      clip: ([lo, hi], kw) => S.with(nums().map((x) => {
        const a = lo ?? kw.lower ?? null;
        const b = hi ?? kw.upper ?? null;
        return x === null ? null : Math.min(b === null ? Infinity : num(b), Math.max(a === null ? -Infinity : num(a), x));
      })),
      any: () => S.data.some(Boolean), all: () => S.data.every(Boolean),
      duplicated: (_, kw) => S.with(dups(S.data.map((x) => [x]), str(kw.keep ?? 'first')), 'bool'),
      drop_duplicates: () => S.take(dups(S.data.map((x) => [x]), 'first').flatMap((d, i) => (d ? [] : [i]))),
      reset_index: (_, kw) => {
        const s = new Series([...S.data], S.dtype, S.name);
        if (flag(kw.drop, false)) return s;
        const f = new Frame(new Map(), s.index);
        S.index.names.forEach((nm, j) => f.cols.set(nm ?? (S.index.names.length > 1 ? `level_${j}` : 'index'), new Series(S.index.keys.map((k) => k[j]), S.index.dtypes[j])));
        f.put(kw.name ? str(kw.name) : S.name ?? '0', s);
        return f;
      },
      to_frame: ([nm]) => {
        const f = new Frame(new Map(), S.index);
        f.put(nm === undefined ? S.name ?? '0' : str(nm), S);
        return f;
      },
      rename: ([nm]) => S.with(S.data, S.dtype, str(nm)),
      unstack: (_, kw) => unstack(S, kw.fill_value),
      rolling: ([w], kw) => {
        const k = num(w ?? kw.window);
        const least = kw.min_periods === undefined ? k : num(kw.min_periods);
        const roll = (st: Stat) => fn(st, () => {
          const a = nums();
          return S.with(a.map((_, i) => {
            const part = a.slice(Math.max(0, i - k + 1), i + 1).filter((x) => x !== null);
            return part.length >= least ? (stat(st, part, 'float64')[0] as number) : null;
          }), 'float64');
        });
        return new Bag('Rolling', Object.fromEntries((['sum', 'mean', 'min', 'max', 'median', 'std'] as Stat[]).map((x) => [x, roll(x)])));
      },
      agg: ([f]) => {
        if (f instanceof PyList) {
          const r = f.a.map((x) => stat(statName(x), S.data, S.dtype));
          return new Series(r.map((x) => x[0]), r.some((x) => x[1] === 'float64') ? 'float64' : r[0][1], S.name, new Index([null], f.a.map((x) => [statName(x)]), ['str']));
        }
        return toPy(...stat(statName(f), S.data, S.dtype));
      },
      item: () => S.py(0),
      to_string: (_, kw) => S.text(!flag(kw.index, true), false),
      groupby: ([k]) => {
        const f = new Frame(new Map(), S.index);
        f.put(S.name ?? '0', S);
        const key = k as Series;
        f.put('\u0000key', key);
        const gb = new GroupBy(f, ['\u0000key'], true);
        gb.shown = [key.name];
        return gb.getitem(S.name ?? '0');
      },
    };
    if (M[n]) return fn(n, M[n]);
    if (this.index.names.length === 1 && this.index.find(n).length) return this.getitem(n);
    return undefined;
  }
  dropAt(at: number[]) {
    return at.filter((i) => this.data[i] !== null);
  }
  astype(t: string): Series {
    if (t === 'int' || t === 'int64')
      return this.with(this.data.map((x) => {
        if (x === null) throw err('IntCastingNaNError', 'Cannot convert non-finite values (NA or inf) to integer');
        if (typeof x === 'string' && !/^\s*[+-]?\d+\s*$/.test(x)) throw err('ValueError', `invalid literal for int() with base 10: ${repr(x)}`);
        return Math.trunc(Number(x));
      }), 'int64');
    if (t === 'float' || t === 'float64')
      return this.with(this.data.map((x) => {
        if (typeof x === 'string' && (x.trim() === '' || Number.isNaN(Number(x)))) throw err('ValueError', `could not convert string to float: ${repr(x)}`);
        return x === null ? null : Number(x);
      }), 'float64');
    if (t === 'str' || t === 'string') return this.with(cellTexts(this.data, this.dtype === 'float64' ? 'object' : this.dtype).map((s, i) => (this.data[i] === null ? null : this.dtype === 'float64' ? floatRepr(this.data[i] as number) : s)), 'str');
    if (t === 'bool') return this.with(this.data.map(Boolean), 'bool');
    if (t.startsWith('datetime')) return toDatetime(this, {});
    throw err('TypeError', `data type '${t}' not understood`);
  }
  text(noIndex = false, footer = true): string {
    if (!this.data.length) return `Series([], ${this.name !== null ? `Name: ${this.name}, ` : ''}dtype: ${this.dtype})`;
    const n = this.data.length;
    const cutAt = footer && n > 60;
    const at = cutAt ? [0, 1, 2, 3, 4, n - 5, n - 4, n - 3, n - 2, n - 1] : this.data.map((_, i) => i);
    const part = cutAt ? this.take(at) : this;
    const vals = cellTexts(part.data, this.dtype);
    if (noIndex) {
      const w = Math.max(...vals.map(wide));
      return vals.map((v) => padL(v, w)).join('\n');
    }
    const idx = part.index.texts();
    const named = this.index.names.some((x) => x !== null);
    const w = idx.map((c, j) => Math.max(...c.map(wide), named && idx.length > 1 ? wide(this.index.names[j] ?? '') : 0));
    // a minus sign sits where a plain number has its empty space
    const vw = Math.max(...vals.map((v) => wide(v) + (isTime(this.dtype) || (isNumeric(this.dtype) && v.startsWith('-')) ? 0 : 1)));
    const row = vals.map((v, i) => (idx.map((c, j) => padR(c[i], w[j])).join('  ') + '   ' + padL(v, vw)).trimEnd());
    if (cutAt) row.splice(5, 0, padR('', w[0]) + '   ' + padL(' ... ', vw).trimEnd());
    if (named) row.unshift(this.index.names.map((x, j) => padR(x ?? '', w[j])).join('  ').trimEnd());
    if (footer) row.push([this.name !== null ? `Name: ${this.name}` : '', cutAt ? `Length: ${n}` : '', `dtype: ${this.dtype}`].filter(Boolean).join(', '));
    return row.join('\n');
  }
  repr() {
    return this.text();
  }
}
const cellEq = (a: V, b: V) => {
  const [x, y] = [toCell(a), toCell(b)];
  return x === y;
};
/** The difference of two date columns. */
class Delta extends PyObj {
  type = 'Series';
  constructor(public ms: (number | null)[], public name: string | null, public index: Index) {
    super();
  }
  attr(n: string): V | undefined {
    if (n === 'dt') {
      const gone = this.ms.some((x) => x === null);
      return new Bag('dt', { days: new Series(this.ms.map((x) => (x === null ? null : Math.floor(x / DAY))), gone ? 'float64' : 'int64', this.name, this.index) });
    }
    return undefined;
  }
  repr() {
    return new Series(this.ms.map((x) => (x === null ? null : `${Math.floor(x / DAY)} days`)), 'str', this.name, this.index).text().replace(/dtype: str$/, 'dtype: timedelta64[us]');
  }
}
class Bag extends PyObj {
  constructor(public type: string, public m: Record<string, V>) {
    super();
  }
  attr(n: string) {
    return this.m[n];
  }
  repr() {
    return `<${this.type}>`;
  }
}
/** Row numbers where a True/False column is True. */
function mask(m: Series, index: Index): number[] {
  if (m.dtype !== 'bool') throw err('KeyError', 'a filter needs a column of True and False');
  if (m.data.length !== index.keys.length) throw err('IndexingError', 'Unalignable boolean Series provided as indexer');
  if (m.index.same(index)) return m.data.flatMap((x, i) => (x ? [i] : []));
  const at = new Map(m.index.keys.map((k, i) => [keyId(k), m.data[i]]));
  return index.keys.flatMap((k, i) => (at.get(keyId(k)) ? [i] : []));
}
function dups(keys: Key[], keep: string): boolean[] {
  const ids = keys.map(keyId);
  const n = new Map<string, number>();
  ids.forEach((x) => n.set(x, (n.get(x) ?? 0) + 1));
  if (keep === 'False') return ids.map((x) => n.get(x)! > 1);
  const seen = new Set<string>();
  const run = (a: string[]) => a.map((x) => (seen.has(x) ? true : (seen.add(x), false)));
  return keep === 'last' ? run([...ids].reverse()).reverse() : run(ids);
}
class SeriesLoc extends PyObj {
  type = 'loc';
  constructor(public s: Series, public byPlace: boolean) {
    super();
  }
  getitem(k: V): V {
    if (!this.byPlace) return this.s.getitem(k);
    if (k instanceof PySlice) return this.s.take(cut(k, this.s.data.length));
    const i = num(k);
    const at = i < 0 ? i + this.s.data.length : i;
    if (at < 0 || at >= this.s.data.length) throw err('IndexError', 'single positional indexer is out-of-bounds');
    return this.s.py(at);
  }
  setitem(k: V, v: V) {
    this.s.setitem(k, v);
  }
  repr() {
    return '<loc>';
  }
}
class StrAccess extends PyObj {
  type = 'StringMethods';
  constructor(public s: Series) {
    super();
  }
  each(f: (x: string) => Cell, d: DType = 'str') {
    return this.s.with(this.s.data.map((x) => (x === null ? (d === 'bool' ? false : null) : f(String(x)))), this.s.data.some((x) => x === null) && d === 'int64' ? 'float64' : d);
  }
  getitem(k: V): V {
    return this.each((x) => (k instanceof PySlice ? cut(k, x.length).map((i) => x[i]).join('') : x[num(k) < 0 ? num(k) + x.length : num(k)] ?? null));
  }
  attr(n: string): V | undefined {
    const pat = (v: V, kw: Kw, d: boolean) => new RegExp(flag(kw.regex, d) ? str(v) : str(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flag(kw.case, true) ? 'g' : 'gi');
    const M: Record<string, (a: V[], kw: Kw) => V> = {
      upper: () => this.each((x) => x.toUpperCase()), lower: () => this.each((x) => x.toLowerCase()),
      title: () => this.each((x) => x.toLowerCase().replace(/[a-z\u00c0-\uffff]+/g, (w) => w[0].toUpperCase() + w.slice(1))),
      capitalize: () => this.each((x) => x.slice(0, 1).toUpperCase() + x.slice(1).toLowerCase()),
      strip: ([c]) => this.each((x) => {
        if (c === undefined) return x.trim();
        let [i, j] = [0, x.length];
        while (i < j && str(c).includes(x[i])) i++;
        while (j > i && str(c).includes(x[j - 1])) j--;
        return x.slice(i, j);
      }),
      len: () => this.each((x) => x.length, 'int64'),
      replace: ([a, b], kw) => this.each((x) => x.replace(pat(a, kw, false), () => str(b))),
      contains: ([a], kw) => this.each((x) => x.search(pat(a, kw, true)) >= 0, 'bool'),
      startswith: ([a]) => this.each((x) => x.startsWith(str(a)), 'bool'), endswith: ([a]) => this.each((x) => x.endsWith(str(a)), 'bool'),
      zfill: ([w]) => this.each((x) => x.padStart(num(w), '0')),
      slice: ([a, b]) => this.getitem(new PySlice(a ?? null, b ?? null, null)),
      split: ([sep], kw) => {
        const parts = this.s.data.map((x) => (x === null ? [] : sep === undefined ? String(x).trim().split(/\s+/) : String(x).split(str(sep))));
        if (flag(kw.expand, false)) {
          const f = new Frame(new Map(), this.s.index);
          const w = Math.max(...parts.map((p) => p.length));
          for (let i = 0; i < w; i++) f.put(String(i), new Series(parts.map((p) => p[i] ?? null), 'str', null, this.s.index));
          return f;
        }
        return new Bag('Splits', { str: new Pick(this.s, parts) });
      },
    };
    return M[n] ? fn(n, M[n]) : undefined;
  }
  repr() {
    return '<StringMethods>';
  }
}
class Pick extends PyObj {
  type = 'StringMethods';
  constructor(public s: Series, public parts: string[][]) {
    super();
  }
  getitem(k: V): V {
    return this.s.with(this.parts.map((p) => p[num(k) < 0 ? num(k) + p.length : num(k)] ?? null), 'str');
  }
  repr() {
    return '<StringMethods>';
  }
}
class DtAccess extends PyObj {
  type = 'DatetimeProperties';
  constructor(public s: Series) {
    super();
  }
  attr(n: string): V | undefined {
    const gone = this.s.data.some((x) => x === null);
    const part = (f: (d: Date) => number) => this.s.with(this.s.data.map((x) => (x === null ? null : f(new Date(x as number)))), gone ? 'float64' : 'int64');
    const text = (f: (ms: number) => string) => this.s.with(this.s.data.map((x) => (x === null ? null : f(x as number))), 'str');
    switch (n) {
      case 'year': return part((d) => d.getUTCFullYear());
      case 'month': return part((d) => d.getUTCMonth() + 1);
      case 'day': return part((d) => d.getUTCDate());
      case 'hour': return part((d) => d.getUTCHours());
      case 'quarter': return part((d) => Math.floor(d.getUTCMonth() / 3) + 1);
      case 'dayofweek': case 'weekday': return part((d) => (d.getUTCDay() + 6) % 7);
      case 'day_name': return fn(n, () => text((x) => WEEK[new Date(x).getUTCDay()]));
      case 'month_name': return fn(n, () => text((x) => MONTHS[new Date(x).getUTCMonth()]));
      case 'strftime': return fn(n, ([f]) => text((x) => strftime(x, str(f))));
    }
    return undefined;
  }
  repr() {
    return '<DatetimeProperties>';
  }
}

// ---------- DataFrame ----------
export class Frame extends PyObj {
  type = 'DataFrame';
  /** the name above the columns (after a pivot) */
  top: string | null = null;
  constructor(public cols: Map<string, Series>, public index: Index) {
    super();
  }
  static from(v: V | undefined, kw: Kw = {}): Frame {
    const f = new Frame(new Map(), Index.range(0));
    const want = names(kw.columns);
    if (v instanceof PyDict) {
      const e = v.entries();
      const lens = e.map(([, x]) => (x instanceof PyList || x instanceof Series || x instanceof PyTuple ? iterate(x).length : -1)).filter((x) => x >= 0);
      if (new Set(lens).size > 1) throw err('ValueError', 'All arrays must be of the same length');
      const s = e.find(([, x]) => x instanceof Series)?.[1] as Series | undefined;
      f.index = s ? s.index : Index.range(lens[0] ?? 0);
      e.forEach(([k, x]) => f.setitem(k, x));
    } else if (v !== undefined) {
      const rows = iterate(v);
      f.index = Index.range(rows.length);
      if (rows.every((r) => r instanceof PyDict)) {
        const keys: string[] = [];
        (rows as PyDict[]).forEach((r) => r.entries().forEach(([k]) => !keys.includes(str(k)) && keys.push(str(k))));
        keys.forEach((k) => f.put(k, Series.of((rows as PyDict[]).map((r) => r.get(k) ?? F(NaN)), k)));
      } else {
        const w = rows.length ? iterate(rows[0]).length : want.length;
        for (let j = 0; j < w; j++) f.put(want[j] ?? String(j), Series.of(rows.map((r) => iterate(r)[j])));
      }
    }
    return want.length && v instanceof PyDict ? f.pick(want) : f;
  }
  get n() {
    return this.index.keys.length;
  }
  names() {
    return [...this.cols.keys()];
  }
  put(name: string, s: Series) {
    this.cols.set(name, new Series(s.data, s.dtype, name, this.index));
  }
  col(name: string): Series {
    const s = this.cols.get(name);
    if (!s) throw err('KeyError', `'${name}'`);
    return s;
  }
  pick(want: string[]) {
    const gone = want.filter((w) => !this.cols.has(w));
    if (gone.length) throw err('KeyError', gone.length === want.length ? `"None of [${`Index([${gone.map((x) => `'${x}'`).join(', ')}], dtype='str')`}] are in the [columns]"` : `"[${gone.map((x) => `'${x}'`).join(', ')}] not in index"`);
    const f = new Frame(new Map(), this.index);
    want.forEach((w) => f.put(w, this.col(w)));
    f.top = this.top;
    return f;
  }
  take(at: number[]) {
    const f = new Frame(new Map(), this.index.take(at));
    this.cols.forEach((s, k) => f.cols.set(k, new Series(at.map((i) => s.data[i]), s.dtype, k, f.index)));
    f.top = this.top;
    return f;
  }
  copy() {
    const f = this.take(this.index.keys.map((_, i) => i));
    f.index = this.index;
    f.cols.forEach((s) => (s.index = f.index));
    return f;
  }
  iter() {
    return this.names() as V[];
  }
  has(x: V) {
    return this.cols.has(str(x));
  }
  len() {
    return this.n;
  }
  truth(): boolean {
    throw err('ValueError', 'The truth value of a DataFrame is ambiguous. Use a.empty, a.bool(), a.item(), a.any() or a.all().');
  }
  getitem(k: V): V {
    if (k instanceof Series) return this.take(mask(k, this.index));
    if (k instanceof PyList || k instanceof IndexView) return this.pick(iterate(k).map(str));
    if (k instanceof PySlice) return this.take(cut(k, this.n));
    if (typeof k !== 'string') throw err('KeyError', repr(k));
    return this.col(k);
  }
  setitem(k: V, v: V) {
    const name = str(k);
    if (v instanceof Series) {
      if (v.index.same(this.index)) return this.put(name, new Series([...v.data], v.dtype));
      const at = new Map(v.index.keys.map((x, i) => [keyId(x), i]));
      const data = this.index.keys.map((x) => (at.has(keyId(x)) ? v.data[at.get(keyId(x))!] : null));
      return this.put(name, new Series(data, data.some((x) => x === null) && v.dtype === 'int64' ? 'float64' : v.dtype));
    }
    if (v instanceof PyList || v instanceof PyTuple) {
      if (this.cols.size === 0 && this.n === 0) this.index = Index.range(v.a.length);
      if (v.a.length !== this.n) throw err('ValueError', `Length of values (${v.a.length}) does not match length of index (${this.n})`);
      return this.put(name, Series.of(v.a));
    }
    this.put(name, new Series(this.index.keys.map(() => toCell(v)), typeOf([v])));
  }
  setattr(name: string, v: V) {
    if (name === 'columns') {
      const to = iterate(v).map(str);
      if (to.length !== this.cols.size) throw err('ValueError', `Length mismatch: Expected axis has ${this.cols.size} elements, new values have ${to.length} elements`);
      const old = [...this.cols.values()];
      this.cols = new Map();
      to.forEach((x, i) => this.put(x, old[i]));
    } else if (this.cols.has(name)) this.setitem(name, v);
    else throw err('AttributeError', `to make a new column, write df["${name}"] = ...`);
  }
  binop(op: string, o: V, swapped: boolean): V | undefined {
    if (o instanceof Series) return undefined;
    const f = new Frame(new Map(), this.index);
    this.cols.forEach((s, k) => {
      const r = s.binop(op, o instanceof Frame ? o.col(k) : o, swapped);
      if (r instanceof Series) f.put(k, r);
    });
    return f;
  }
  numeric() {
    return this.names().filter((k) => ['int64', 'float64', 'bool'].includes(this.col(k).dtype));
  }
  /** One number per column. */
  each(st: Stat, only: boolean): Series {
    const ks = only ? this.numeric() : this.names();
    const r = ks.map((k) => stat(st, this.col(k).data, this.col(k).dtype));
    return new Series(r.map((x) => x[0]), r.every((x) => x[1] === 'int64') ? 'int64' : r.every((x) => isNumeric(x[1])) ? 'float64' : 'object', null, new Index([null], ks.map((k) => [k]), ['str']));
  }
  sort(by: string[], asc: boolean[]) {
    by.forEach((b) => this.col(b));
    return this.index.keys.map((_, i) => i).sort((i, j) => {
      for (let q = 0; q < by.length; q++) {
        const d = this.col(by[q]).data;
        const c = d[i] === null || d[j] === null ? cmpCell(d[i], d[j]) : cmpCell(d[i], d[j]) * (asc[q] ?? asc[0] ? 1 : -1);
        if (c) return c;
      }
      return 0;
    });
  }
  fresh() {
    this.index = Index.range(this.n);
    this.cols.forEach((s) => (s.index = this.index));
    return this;
  }
  rowSeries(i: number): Series {
    return Series.of([...this.cols.values()].map((s) => s.py(i)), String(this.index.keys[i][0]), new Index([null], this.names().map((k) => [k]), ['str']));
  }
  attr(n: string): V | undefined {
    const D = this;
    const done = (kw: Kw, f: Frame): V => {
      if (!flag(kw.inplace, false)) return f;
      D.cols = f.cols;
      D.index = f.index;
      return null;
    };
    if (STATS.includes(n as Stat) && n !== 'size') return fn(n, (_, kw) => {
      if (kw.axis !== undefined && num(kw.axis) === 1) {
        const ks = D.numeric();
        const r = D.index.keys.map((_k, i) => stat(n as Stat, ks.map((k) => D.col(k).data[i]), ks.every((k) => D.col(k).dtype === 'int64') ? 'int64' : 'float64'));
        return new Series(r.map((x) => x[0]), r[0]?.[1] ?? 'float64', null, D.index);
      }
      return D.each(n as Stat, flag(kw.numeric_only, false));
    });
    switch (n) {
      case 'shape': return new PyTuple([D.n, D.cols.size]);
      case 'size': return D.n * D.cols.size;
      case 'empty': return D.n === 0;
      case 'columns': return new IndexView(D.names(), 'str');
      case 'index': return new IndexView(D.index.keys.map((_, i) => D.index.py(i)), D.index.dtypes[0]);
      case 'dtypes': return new Series([...D.cols.values()].map((s) => s.dtype), 'object', null, new Index([null], D.names().map((k) => [k]), ['str']));
      case 'loc': return new Loc(D, false);
      case 'iloc': return new Loc(D, true);
      case 'at': return new Loc(D, false);
    }
    const M: Record<string, (a: V[], kw: Kw) => V> = {
      head: ([k]) => D.take(cut(new PySlice(null, k ?? 5, null), D.n)),
      tail: ([k]) => D.take(cut(new PySlice(-num(k ?? 5), null, null), D.n)),
      copy: () => D.copy(),
      sort_values: (a, kw) => {
        const asc = kw.ascending instanceof PyList ? kw.ascending.a.map(truth) : [flag(kw.ascending, true)];
        const f = D.take(D.sort(names(arg(a, kw, 0, 'by')), asc));
        return done(kw, flag(kw.ignore_index, false) ? f.fresh() : f);
      },
      sort_index: (_, kw) => D.take(D.index.keys.map((_k, i) => i).sort((i, j) => cmpKey(D.index.keys[i], D.index.keys[j]) * (flag(kw.ascending, true) ? 1 : -1))),
      nlargest: (a, kw) => D.take(D.sort(names(arg(a, kw, 1, 'columns')), [false]).slice(0, num(arg(a, kw, 0, 'n')!))),
      nsmallest: (a, kw) => D.take(D.sort(names(arg(a, kw, 1, 'columns')), [true]).slice(0, num(arg(a, kw, 0, 'n')!))),
      reset_index: (_, kw) => {
        const f = new Frame(new Map(), Index.range(D.n));
        if (!flag(kw.drop, false)) D.index.names.forEach((nm, j) => f.put(nm ?? (D.index.names.length > 1 ? `level_${j}` : 'index'), new Series(D.index.keys.map((k) => k[j]), D.index.dtypes[j])));
        D.cols.forEach((s, k) => f.put(k, s));
        f.top = flag(kw.drop, false) ? null : D.top;
        return done(kw, f);
      },
      set_index: (a, kw) => {
        const by = names(arg(a, kw, 0, 'keys'));
        const f = new Frame(new Map(), new Index(by, D.index.keys.map((_, i) => by.map((b) => D.col(b).data[i])), by.map((b) => D.col(b).dtype)));
        D.cols.forEach((s, k) => !by.includes(k) && f.put(k, s));
        return done(kw, f);
      },
      groupby: (a, kw) => {
        const by = arg(a, kw, 0, 'by')!;
        const list = by instanceof PyList ? by.a : [by];
        if (list.some((x) => x instanceof Series)) {
          const f = D.copy();
          const ks = list.map((x, i) => {
            if (!(x instanceof Series)) return str(x);
            const k = `\u0000${i}`;
            f.put(k, x);
            return k;
          });
          const gb = new GroupBy(f, ks, flag(kw.as_index, true));
          gb.shown = list.map((x) => (x instanceof Series ? x.name : str(x)));
          return gb;
        }
        const ks = list.map(str);
        ks.forEach((k) => D.col(k));
        return new GroupBy(D, ks, flag(kw.as_index, true));
      },
      merge: (a, kw) => merge(D, a[0] ?? kw.right, { ...kw, how: a[1] ?? kw.how, on: a[2] ?? kw.on }),
      drop_duplicates: (a, kw) => {
        const by = names(arg(a, kw, 0, 'subset'));
        const ks = by.length ? by : D.names();
        const d = dups(D.index.keys.map((_, i) => ks.map((k) => D.col(k).data[i])), str(kw.keep ?? 'first'));
        const f = D.take(d.flatMap((x, i) => (x ? [] : [i])));
        return done(kw, flag(kw.ignore_index, false) ? f.fresh() : f);
      },
      duplicated: (a, kw) => {
        const by = names(arg(a, kw, 0, 'subset'));
        const ks = by.length ? by : D.names();
        return new Series(dups(D.index.keys.map((_, i) => ks.map((k) => D.col(k).data[i])), str(kw.keep ?? 'first')), 'bool', null, D.index);
      },
      dropna: (_, kw) => {
        const ks = kw.subset === undefined ? D.names() : names(kw.subset);
        return done(kw, D.take(D.index.keys.flatMap((_k, i) => (ks.some((k) => D.col(k).data[i] === null) ? [] : [i]))));
      },
      fillna: ([v], kw) => {
        const f = D.copy();
        f.names().forEach((k) => {
          const x = v instanceof PyDict ? v.get(k) : v;
          if (x !== undefined && (f.col(k).dtype !== 'str' || typeof x === 'string')) f.put(k, (f.col(k).attr('fillna') as PyFn).fn([x], {}) as Series);
        });
        return done(kw, f);
      },
      isna: () => {
        const f = new Frame(new Map(), D.index);
        D.cols.forEach((s, k) => f.put(k, s.with(s.data.map((x) => x === null), 'bool')));
        return f;
      },
      rename: (_, kw) => {
        const m = kw.columns;
        if (m === undefined) throw err('TypeError', 'must pass columns={"old": "new"}');
        const f = new Frame(new Map(), D.index);
        D.cols.forEach((s, k) => f.put(m instanceof PyDict ? str(m.get(k) ?? k) : str(call(m, [k])), s));
        return done(kw, f);
      },
      drop: (a, kw) => {
        const c = kw.columns ?? (kw.axis !== undefined && num(kw.axis) === 1 ? a[0] : undefined);
        if (c !== undefined) {
          names(c).forEach((x) => {
            if (!D.cols.has(x)) throw err('KeyError', `"['${x}'] not found in axis"`);
          });
          return done(kw, D.pick(D.names().filter((k) => !names(c).includes(k))));
        }
        const rows = a[0] ?? kw.index;
        const gone = new Set((rows instanceof PyList ? rows.a : [rows]).flatMap((x) => D.index.find(x)));
        return done(kw, D.take(D.index.keys.flatMap((_, i) => (gone.has(i) ? [] : [i]))));
      },
      assign: (_, kw) => {
        const f = D.copy();
        Object.entries(kw).forEach(([k, v]) => f.setitem(k, v instanceof PyFn ? call(v, [f]) : v));
        return f;
      },
      pivot_table: (a, kw) => pivot(D, { index: a[1] ?? kw.index, columns: a[2] ?? kw.columns, values: a[0] ?? kw.values, aggfunc: a[3] ?? kw.aggfunc, fill_value: kw.fill_value }),
      apply: (a, kw) => {
        if (kw.axis === undefined || num(kw.axis) !== 1) throw err('ValueError', 'here, apply needs axis=1 to go through the rows');
        return Series.of(D.index.keys.map((_, i) => call(a[0], [D.rowSeries(i)])), null, D.index);
      },
      iterrows: () => L(D.index.keys.map((_, i) => new PyTuple([D.index.py(i), D.rowSeries(i)]))),
      describe: () => {
        const ks = D.numeric();
        const all = ks.map((k) => (D.col(k).attr('describe') as PyFn).fn([], {}) as Series);
        const f = new Frame(new Map(), all[0].index);
        ks.forEach((k, i) => f.put(k, all[i]));
        return f;
      },
      round: ([p], kw) => {
        const f = D.copy();
        const by = p ?? kw.decimals ?? 0;
        f.names().forEach((k) => {
          const x = by instanceof PyDict ? by.get(k) : by;
          if (x !== undefined && f.col(k).dtype === 'float64') f.put(k, (f.col(k).attr('round') as PyFn).fn([x], {}) as Series);
        });
        return f;
      },
      astype: ([t]) => {
        const f = D.copy();
        if (t instanceof PyDict) t.entries().forEach(([k, x]) => f.put(str(k), (f.col(str(k)).attr('astype') as PyFn).fn([x], {}) as Series));
        else f.names().forEach((k) => f.put(k, (f.col(k).attr('astype') as PyFn).fn([t], {}) as Series));
        return f;
      },
      value_counts: (a, kw) => {
        const by = a[0] === undefined && kw.subset === undefined ? D.names() : names(arg(a, kw, 0, 'subset'));
        const g = new GroupBy(D, by, true).size() as Series;
        return new Series(g.data, g.dtype, 'count', g.index).take(new Series(g.data, g.dtype, null, g.index).order(false));
      },
      to_string: (_, kw) => D.text(flag(kw.index, true), false),
      info: () => {
        throw err('NotImplementedError', 'info() is not here. Try df.shape, df.dtypes and df.isna().sum()');
      },
      corr: () => {
        const ks = D.numeric();
        const f = new Frame(new Map(), new Index([null], ks.map((k) => [k]), ['str']));
        ks.forEach((k) => f.put(k, new Series(ks.map((j) => num((D.col(k).attr('corr') as PyFn).fn([D.col(j)], {}))), 'float64')));
        return f;
      },
      to_dict: ([o], kw) => {
        const how = str(o ?? kw.orient ?? 'dict');
        if (how !== 'records') throw err('ValueError', 'here, use to_dict("records")');
        return L(D.index.keys.map((_, i) => {
          const d = new PyDict();
          D.cols.forEach((s, k) => d.set(k, s.py(i)));
          return d;
        }));
      },
      agg: ([f]) => {
        if (f instanceof PyDict) {
          const e = f.entries();
          const r = e.map(([k, x]) => stat(statName(x), D.col(str(k)).data, D.col(str(k)).dtype));
          return new Series(r.map((x) => x[0]), r.every((x) => x[1] === 'int64') ? 'int64' : 'float64', null, new Index([null], e.map(([k]) => [str(k)]), ['str']));
        }
        return D.each(statName(f), false);
      },
      query: ([q]) => {
        throw err('NotImplementedError', `query() is not here. Write a filter like df[df["x"] > 5] instead of ${repr(q)}`);
      },
    };
    M.isnull = M.isna;
    if (M[n]) return fn(n, M[n]);
    if (this.cols.has(n)) return this.col(n);
    return undefined;
  }
  text(index = true, sizes = true): string {
    const ks = this.names();
    if (!this.n || !ks.length) return `Empty DataFrame\nColumns: [${ks.join(', ')}]\nIndex: []`;
    const long = sizes && this.n > 60;
    const f = long ? this.take([0, 1, 2, 3, 4, this.n - 5, this.n - 4, this.n - 3, this.n - 2, this.n - 1]) : this;
    const named = index && this.index.names.some((x) => x !== null);
    const cols: string[][] = [];
    if (index) {
      const t = f.index.texts();
      t.forEach((c, j) => {
        const head = named ? ['', this.index.names[j] ?? ''] : [''];
        if (this.top !== null && j === t.length - 1) head[0] = this.top;
        const all = [...head, ...c];
        if (long) all.splice(head.length + 5, 0, '..');
        const w = Math.max(...all.map(wide));
        cols.push(all.map((x) => padR(x, w)));
      });
    }
    ks.forEach((k, j) => {
      const vals = cellTexts(f.col(k).data, this.col(k).dtype);
      const all = [k, ...(named ? [''] : []), ...vals];
      if (long) all.splice((named ? 2 : 1) + 5, 0, '...');
      const d = this.col(k).dtype;
      // the spacing rules of pandas: numbers get a space before their heading, dates get none before their values
      const lead = index && !isTime(d) ? 1 : 0;
      const w = Math.max(wide(k) + (isNumeric(d) ? 1 : 0), ...all.slice(1).map((x) => wide(x) + (isNumeric(d) && x.startsWith('-') ? 0 : lead)));
      cols.push(all.map((x) => (index || j ? ' ' : '') + padL(x, w)));
    });
    const rows = cols[0].map((_, i) => cols.map((c, j) => (index && j > 0 && j < this.index.names.length ? ' ' : '') + c[i]).join('').trimEnd());
    if (long) rows.push('', `[${this.n} rows x ${ks.length} columns]`);
    return rows.join('\n');
  }
  repr() {
    return this.text();
  }
}
class Loc extends PyObj {
  type = 'loc';
  constructor(public f: Frame, public byPlace: boolean) {
    super();
  }
  split(k: V): [V, V | undefined] {
    return k instanceof PyTuple && k.a.length === 2 && this.f.index.names.length === 1 ? [k.a[0], k.a[1]] : [k, undefined];
  }
  rows(r: V): { at: number[]; one: boolean } {
    const { f } = this;
    if (r instanceof Series) return { at: mask(r, f.index), one: false };
    if (this.byPlace) {
      if (r instanceof PySlice) return { at: cut(r, f.n), one: false };
      const at = (r instanceof PyList ? r.a : [r]).map((x) => (num(x) < 0 ? num(x) + f.n : num(x)));
      if (at.some((i) => i < 0 || i >= f.n)) throw err('IndexError', 'single positional indexer is out-of-bounds');
      return { at, one: !(r instanceof PyList) };
    }
    if (r instanceof PySlice) {
      const a = r.a === null ? 0 : f.index.find(r.a)[0];
      const b = r.b === null ? f.n - 1 : f.index.find(r.b).slice(-1)[0];
      return { at: f.index.keys.flatMap((_, i) => (i >= a && i <= b ? [i] : [])), one: false };
    }
    if (r instanceof PyList) return { at: r.a.flatMap((x) => this.must(x)), one: false };
    const at = this.must(r);
    return { at, one: at.length === 1 };
  }
  must(x: V) {
    const at = this.f.index.find(x);
    if (!at.length) throw err('KeyError', repr(x));
    return at;
  }
  colNames(c: V | undefined): { ks: string[]; one: boolean } {
    const all = this.f.names();
    if (c === undefined) return { ks: all, one: false };
    if (this.byPlace) {
      if (c instanceof PySlice) return { ks: cut(c, all.length).map((i) => all[i]), one: false };
      if (c instanceof PyList) return { ks: c.a.map((i) => all[num(i)]), one: false };
      return { ks: [all[num(c) < 0 ? num(c) + all.length : num(c)]], one: true };
    }
    if (c instanceof PySlice) return { ks: all.slice(c.a === null ? 0 : all.indexOf(str(c.a)), c.b === null ? undefined : all.indexOf(str(c.b)) + 1), one: false };
    if (c instanceof PyList) return { ks: c.a.map(str), one: false };
    return { ks: [str(c)], one: true };
  }
  getitem(k: V): V {
    const [r, c] = this.split(k);
    const { at, one } = this.rows(r);
    const { ks, one: oneCol } = this.colNames(c);
    if (one && oneCol) return this.f.col(ks[0]).py(at[0]);
    if (oneCol) return this.f.col(ks[0]).take(at);
    const f = this.f.pick(ks).take(at);
    return one ? f.rowSeries(0) : f;
  }
  setitem(k: V, v: V) {
    const [r, c] = this.split(k);
    const { ks } = this.colNames(c);
    const { at } = this.rows(r);
    for (const name of ks) {
      if (!this.f.cols.has(name)) this.f.put(name, new Series(this.f.index.keys.map(() => null), typeof v === 'string' ? 'str' : 'float64'));
      const old = this.f.col(name);
      const data = [...old.data];
      at.forEach((i, j) => (data[i] = v instanceof Series ? v.data[j] : v instanceof PyList ? toCell(v.a[j]) : toCell(v)));
      const t = v instanceof Series ? v.dtype : typeOf([v]);
      this.f.put(name, new Series(data, old.dtype === t || missing(v) && old.dtype !== 'int64' ? old.dtype : old.dtype === 'float64' && t === 'int64' ? 'float64' : old.dtype === 'int64' && (t === 'float64' || missing(v)) ? 'float64' : 'object'));
    }
  }
  repr() {
    return '<loc>';
  }
}

// ---------- groupby ----------
class GroupBy extends PyObj {
  type = 'DataFrameGroupBy';
  picked: string[] | null = null;
  one = false;
  /** the names to show for the keys (they differ when a Series was given) */
  shown: (string | null)[];
  groups: { key: Key; at: number[] }[];
  constructor(public f: Frame, public by: string[], public asIndex: boolean) {
    super();
    this.shown = by;
    const m = new Map<string, { key: Key; at: number[] }>();
    for (let i = 0; i < f.n; i++) {
      const key = by.map((b) => f.col(b).data[i]);
      if (key.some((x) => x === null)) continue;
      const id = keyId(key);
      const g = m.get(id);
      if (g) g.at.push(i);
      else m.set(id, { key, at: [i] });
    }
    this.groups = [...m.values()].sort((a, b) => cmpKey(a.key, b.key));
  }
  clone(picked: string[], one: boolean) {
    const g = new GroupBy(this.f, this.by, this.asIndex);
    g.shown = this.shown;
    g.picked = picked;
    g.one = one;
    picked.forEach((p) => this.f.col(p));
    return g;
  }
  getitem(k: V): V {
    return k instanceof PyList ? this.clone(k.a.map(str), false) : this.clone([str(k)], true);
  }
  idx() {
    return new Index([...this.shown], this.groups.map((g) => g.key), this.by.map((b) => this.f.col(b).dtype));
  }
  calc(col: string, st: Stat | PyFn, name: string): Series {
    const s = this.f.col(col);
    if (st instanceof PyFn && !STATS.includes(st.name as Stat)) return Series.of(this.groups.map((g) => call(st, [s.take(g.at)])), name, this.idx());
    const r = this.groups.map((g) => stat(statName(st as V), g.at.map((i) => s.data[i]), s.dtype));
    return new Series(r.map((x) => x[0]), r.some((x) => x[1] === 'float64') ? 'float64' : r[0]?.[1] ?? s.dtype, name, this.idx());
  }
  frame(cols: Series[]): Frame {
    const f = new Frame(new Map(), this.asIndex ? this.idx() : Index.range(this.groups.length));
    if (!this.asIndex) this.by.forEach((b, j) => f.put(this.shown[j] ?? b, new Series(this.groups.map((g) => g.key[j]), this.f.col(b).dtype)));
    cols.forEach((c) => f.put(c.name!, c));
    return f;
  }
  size(): V {
    const s = new Series(this.groups.map((g) => g.at.length), 'int64', null, this.idx());
    return this.asIndex ? s : this.frame([s.with(s.data, s.dtype, 'size')]);
  }
  targets() {
    return this.picked ?? this.f.names().filter((k) => !this.by.includes(k));
  }
  /** Back in the shape of the table: one value per row. */
  spread(f: (at: number[], s: Series) => Cell[], d: (s: Series) => DType): V {
    const one = (k: string) => {
      const s = this.f.col(k);
      const out: Cell[] = s.data.map(() => null);
      this.groups.forEach((g) => f(g.at, s).forEach((x, j) => (out[g.at[j]] = x)));
      return new Series(out, d(s), k, this.f.index);
    };
    if (this.one) return one(this.picked![0]);
    const fr = new Frame(new Map(), this.f.index);
    this.targets().forEach((k) => fr.put(k, one(k)));
    return fr;
  }
  all(st: Stat, kw: Kw): V {
    if (this.one) {
      const s = this.calc(this.picked![0], st as unknown as PyFn, this.picked![0]);
      return this.asIndex ? s : this.frame([s]);
    }
    const ks = this.targets().filter((k) => !flag(kw.numeric_only, false) || isNumeric(this.f.col(k).dtype));
    return this.frame(ks.map((k) => this.calc(k, st as unknown as PyFn, k)));
  }
  attr(n: string): V | undefined {
    if (n === 'size') return fn(n, () => this.size());
    if (STATS.includes(n as Stat)) return fn(n, (_, kw) => this.all(n as Stat, kw));
    const rowwise = (name: string) => (at: number[], s: Series) => ((s.take(at).attr(name) as PyFn).fn([], {}) as Series).data;
    const M: Record<string, (a: V[], kw: Kw) => V> = {
      agg: ([f], kw) => {
        if (f === undefined) {
          const e = Object.entries(kw);
          if (!e.length) throw err('TypeError', "Must provide 'func' or tuples of '(column, aggfunc)'.");
          return this.frame(e.map(([name, t]) => {
            if (this.one) return this.calc(this.picked![0], t as PyFn, name);
            if (!(t instanceof PyTuple) || t.a.length !== 2) throw err('TypeError', 'write it as name=("column", "sum")');
            return this.calc(str(t.a[0]), t.a[1] as PyFn, name);
          }));
        }
        if (f instanceof PyList) {
          if (!this.one) throw err('NotImplementedError', 'pick one column first, like groupby("a")["b"].agg([...])');
          return this.frame(f.a.map((x) => this.calc(this.picked![0], x as PyFn, x instanceof PyFn ? x.name : str(x))));
        }
        if (f instanceof PyDict) return this.frame(f.entries().map(([k, x]) => this.calc(str(k), x as PyFn, str(k))));
        if (f instanceof PyFn && !STATS.includes(f.name as Stat)) return this.one ? this.calc(this.picked![0], f, this.picked![0]) : this.frame(this.targets().map((k) => this.calc(k, f, k)));
        return this.all(statName(f), {});
      },
      transform: ([f]) => {
        if (f instanceof PyFn && !STATS.includes(f.name as Stat))
          return this.spread((at, s) => {
            const r = call(f, [s.take(at)]);
            return r instanceof Series ? r.data : at.map(() => toCell(r));
          }, () => 'float64');
        const st = statName(f);
        return this.spread((at, s) => {
          const v = stat(st, at.map((i) => s.data[i]), s.dtype)[0];
          return at.map(() => v);
        }, (s) => stat(st, s.data, s.dtype)[1]);
      },
      cumsum: () => this.spread(rowwise('cumsum'), (s) => s.dtype),
      shift: ([k]) => this.spread((at, s) => ((s.take(at).attr('shift') as PyFn).fn(k === undefined ? [] : [k], {}) as Series).data, (s) => (s.dtype === 'int64' ? 'float64' : s.dtype)),
      diff: () => this.spread(rowwise('diff'), () => 'float64'),
      pct_change: () => this.spread(rowwise('pct_change'), () => 'float64'),
      rank: (_, kw) => this.spread((at, s) => ((s.take(at).attr('rank') as PyFn).fn([], kw) as Series).data, () => 'float64'),
      cumcount: () => {
        const out: Cell[] = this.f.index.keys.map(() => null);
        this.groups.forEach((g) => g.at.forEach((i, j) => (out[i] = j)));
        return new Series(out, 'int64', null, this.f.index);
      },
      head: ([k]) => this.f.take(this.groups.flatMap((g) => g.at.slice(0, num(k ?? 5))).sort((a, b) => a - b)),
      value_counts: (a, kw) => {
        const c = new GroupBy(this.f, [...this.by, this.picked![0]], true).size() as Series;
        const norm = flag(kw.normalize, false);
        const tot = new Map<string, number>();
        c.index.keys.forEach((k, i) => tot.set(keyId(k.slice(0, -1)), (tot.get(keyId(k.slice(0, -1))) ?? 0) + (c.data[i] as number)));
        const at = c.data.map((_, i) => i).sort((i, j) => cmpKey(c.index.keys[i].slice(0, -1), c.index.keys[j].slice(0, -1)) || (c.data[j] as number) - (c.data[i] as number));
        return new Series(c.data.map((x, i) => (norm ? (x as number) / tot.get(keyId(c.index.keys[i].slice(0, -1)))! : x)), norm ? 'float64' : 'int64', norm ? 'proportion' : 'count', c.index).take(at);
      },
      apply: () => {
        throw err('NotImplementedError', 'apply() on groups is not here. Try agg() or transform()');
      },
    };
    if (M[n]) return fn(n, M[n]);
    if (this.f.cols.has(n)) return this.getitem(n);
    return undefined;
  }
  iter(): V[] {
    return this.groups.map((g) => new PyTuple([this.by.length === 1 ? toPy(g.key[0], this.f.col(this.by[0]).dtype) : new PyTuple(g.key.map((c, j) => toPy(c, this.f.col(this.by[j]).dtype))), this.one ? this.f.col(this.picked![0]).take(g.at) : this.f.take(g.at)]));
  }
  len() {
    return this.groups.length;
  }
  repr() {
    return `<${this.one ? 'SeriesGroupBy' : 'DataFrameGroupBy'}: add .sum(), .mean() or .agg() to get a result>`;
  }
}

function merge(a: Frame, right: V, kw: Kw): Frame {
  if (!(right instanceof Frame)) throw err('TypeError', `Can only merge Series or DataFrame objects, a ${typeName(right)} was passed`);
  const how = str(kw.how ?? 'inner');
  if (!['inner', 'left', 'right', 'outer'].includes(how)) throw err('ValueError', `'${how}' is not a valid Merge type: left, right, inner, outer`);
  const on = names(kw.on);
  let lo = on.length ? on : names(kw.left_on);
  let ro = on.length ? on : names(kw.right_on);
  if (!lo.length) {
    lo = ro = a.names().filter((k) => right.cols.has(k));
    if (!lo.length) throw err('MergeError', 'No common columns to perform merge on. Use left_on= and right_on=');
  }
  const ka = (i: number) => lo.map((k) => a.col(k).data[i]);
  const kb = (i: number) => ro.map((k) => right.col(k).data[i]);
  const pairs: [number, number][] = [];
  const table = (f: Frame, k: (i: number) => Key) => {
    const m = new Map<string, number[]>();
    for (let i = 0; i < f.n; i++) m.set(keyId(k(i)), [...(m.get(keyId(k(i))) ?? []), i]);
    return m;
  };
  if (how === 'right') {
    const m = table(a, ka);
    for (let j = 0; j < right.n; j++) (m.get(keyId(kb(j))) ?? [-1]).forEach((i) => pairs.push([i, j]));
  } else {
    const m = table(right, kb);
    const used = new Set<number>();
    for (let i = 0; i < a.n; i++) {
      const hit = m.get(keyId(ka(i)));
      if (hit) hit.forEach((j) => (pairs.push([i, j]), used.add(j)));
      else if (how !== 'inner') pairs.push([i, -1]);
    }
    if (how === 'outer') {
      for (let j = 0; j < right.n; j++) if (!used.has(j)) pairs.push([-1, j]);
      pairs.sort((p, q) => cmpKey(p[0] >= 0 ? ka(p[0]) : kb(p[1]), q[0] >= 0 ? ka(q[0]) : kb(q[1])));
    }
  }
  const f = new Frame(new Map(), Index.range(pairs.length));
  const [sa, sb] = kw.suffixes ? iterate(kw.suffixes).map(str) : ['_x', '_y'];
  const pull = (s: Series, at: number[]) => {
    const d = at.map((i) => (i < 0 ? null : s.data[i]));
    const lost = at.some((i) => i < 0);
    return new Series(d, lost && s.dtype === 'int64' ? 'float64' : lost && s.dtype === 'bool' ? 'object' : s.dtype);
  };
  const shared = (k: string) => lo.includes(k) && ro[lo.indexOf(k)] === k;
  a.cols.forEach((s, k) => {
    if (shared(k)) f.put(k, new Series(pairs.map(([i, j]) => (i >= 0 ? s.data[i] : right.col(k).data[j])), s.dtype));
    else f.put(right.cols.has(k) ? k + sa : k, pull(s, pairs.map((p) => p[0])));
  });
  right.cols.forEach((s, k) => {
    if (!shared(k)) f.put(a.cols.has(k) ? k + sb : k, pull(s, pairs.map((p) => p[1])));
  });
  if (flag(kw.indicator, false)) f.put('_merge', new Series(pairs.map(([i, j]) => (i < 0 ? 'right_only' : j < 0 ? 'left_only' : 'both')), 'str'));
  return f;
}
/** The last level of the index becomes the columns. */
function unstack(s: Series, fill?: V): Frame {
  const rows = new Map<string, Key>();
  const cols = new Map<string, Cell>();
  s.index.keys.forEach((k) => {
    rows.set(keyId(k.slice(0, -1)), k.slice(0, -1));
    cols.set(String(k[k.length - 1]), k[k.length - 1]);
  });
  const rk = [...rows.values()].sort(cmpKey);
  const f = new Frame(new Map(), new Index(s.index.names.slice(0, -1), rk, s.index.dtypes.slice(0, -1)));
  const at = new Map(s.index.keys.map((k, i) => [keyId(k), i]));
  const gaps = rk.length * cols.size > s.index.keys.length && (fill === undefined || fill === null);
  for (const c of [...cols.values()].sort(cmpCell)) {
    const d = rk.map((r) => {
      const i = at.get(keyId([...r, c]));
      return i === undefined ? (fill === undefined || fill === null ? null : toCell(fill)) : s.data[i];
    });
    f.put(String(c), new Series(d, gaps && s.dtype === 'int64' ? 'float64' : s.dtype));
  }
  f.top = s.index.names[s.index.names.length - 1];
  return f;
}
function pivot(D: Frame, kw: { index?: V; columns?: V; values?: V; aggfunc?: V; fill_value?: V }): Frame {
  const rows = names(kw.index);
  const cols = names(kw.columns);
  const st = kw.aggfunc === undefined ? 'mean' : statName(kw.aggfunc);
  const vals = names(kw.values);
  if (!cols.length) {
    const g = new GroupBy(D, rows, true);
    const ks = (vals.length ? vals : D.numeric().filter((k) => !rows.includes(k))).sort();
    return g.frame(ks.map((k) => g.calc(k, st as unknown as PyFn, k)));
  }
  if (vals.length !== 1 || cols.length !== 1) throw err('NotImplementedError', 'here, pivot_table takes one values column and one columns column');
  const s = new GroupBy(D, [...rows, ...cols], true).calc(vals[0], st as unknown as PyFn, vals[0]);
  const f = unstack(s, undefined);
  if (kw.fill_value === undefined || kw.fill_value === null) return f;
  f.names().forEach((k) => {
    const c = f.col(k);
    const d = c.data.map((x) => x ?? toCell(kw.fill_value!));
    f.put(k, new Series(d, s.dtype === 'int64' ? 'int64' : c.dtype));
  });
  return f;
}
function toDatetime(v: V, kw: Kw): Series {
  const s = v instanceof Series ? v : Series.of(iterate(v));
  if (isTime(s.dtype)) return s;
  const soft = str(kw.errors ?? '') === 'coerce';
  return s.with(s.data.map((x) => {
    if (x === null) return null;
    const t = parseDate(String(x));
    if (t === null && !soft) throw err('ValueError', `time data "${x}" doesn't match format "%Y-%m-%d". Use errors="coerce" to turn bad dates into NaT`);
    return t;
  }), 'datetime64[us]');
}
function toNumeric(v: V, kw: Kw): V {
  const s = v instanceof Series ? v : Series.of(iterate(v));
  const soft = str(kw.errors ?? '') === 'coerce';
  let float = s.dtype === 'float64';
  const d = s.data.map((x, i) => {
    if (x === null) return null;
    const y = typeof x === 'string' && x.trim() === '' ? NaN : Number(x);
    if (Number.isNaN(y)) {
      if (!soft) throw err('ValueError', `Unable to parse string ${repr(String(x))} at position ${i}`);
      return null;
    }
    if (typeof x === 'string' && x.includes('.')) float = true;
    return y;
  });
  return s.with(d, float || d.some((x) => x === null || !Number.isInteger(x)) ? 'float64' : 'int64');
}
export function readCsv(name: string, kw: Kw): Frame {
  const text = csvFile(name);
  if (text === undefined) throw err('FileNotFoundError', `No such file: '${name}'. The files here are listed under Files`);
  const rows = text.trim().split('\n').map((l) => {
    const out: string[] = [];
    for (const m of l.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)) {
      out.push(m[2] ?? m[1]);
      if (m[3] === '') break;
    }
    return out;
  });
  const f = new Frame(new Map(), Index.range(rows.length - 1));
  const dates = kw.parse_dates instanceof PyList ? names(kw.parse_dates) : [];
  rows[0].forEach((k, j) => {
    const raw = rows.slice(1).map((r) => (r[j] === undefined || r[j] === '' || r[j] === 'NaN' ? null : r[j]));
    const has = raw.filter((x): x is string => x !== null);
    let s: Series;
    if (has.length && has.every((x) => /^[+-]?\d+$/.test(x))) s = new Series(raw.map((x) => (x === null ? null : Number(x))), has.length === raw.length ? 'int64' : 'float64');
    else if (has.length && has.every((x) => /^[+-]?(\d+\.?\d*|\.\d+)$/.test(x))) s = new Series(raw.map((x) => (x === null ? null : Number(x))), 'float64');
    else s = new Series(raw, 'str');
    f.put(k, dates.includes(k) ? toDatetime(s, {}) : s);
  });
  return kw.usecols ? f.pick(names(kw.usecols)) : f;
}

export function pandasModules(caller: (f: V, a: V[]) => V): Record<string, PyModule> {
  call = caller;
  const pd = new PyModule('pandas', {
    DataFrame: fn('DataFrame', ([d], kw) => Frame.from(d ?? kw.data, kw)),
    Series: fn('Series', ([d], kw) => {
      if (d instanceof PyDict) return Series.of(d.entries().map((e) => e[1]), null, new Index([null], d.entries().map((e) => [toCell(e[0])]), [typeOf(d.entries().map((e) => e[0]))]));
      const vals = iterate(d);
      const idx = kw.index ? iterate(kw.index) : null;
      return Series.of(vals, kw.name ? str(kw.name) : null, idx ? new Index([null], idx.map((x) => [toCell(x)]), [typeOf(idx)]) : undefined);
    }),
    read_csv: fn('read_csv', ([p], kw) => readCsv(str(p), kw)),
    merge: fn('merge', ([a, b, h], kw) => merge((a ?? kw.left) as Frame, b ?? kw.right, { ...kw, how: h ?? kw.how })),
    concat: fn('concat', ([a], kw) => {
      const fs = iterate(a) as Frame[];
      const ks: string[] = [];
      fs.forEach((f) => f.names().forEach((k) => !ks.includes(k) && ks.push(k)));
      const n = fs.reduce((s, f) => s + f.n, 0);
      const out = new Frame(new Map(), flag(kw.ignore_index, false) ? Index.range(n) : new Index(fs[0].index.names, fs.flatMap((f) => f.index.keys), fs[0].index.dtypes));
      ks.forEach((k) => out.put(k, Series.of(fs.flatMap((f) => (f.cols.has(k) ? f.col(k).iter() : f.index.keys.map(() => F(NaN)))))));
      return out;
    }),
    to_datetime: fn('to_datetime', ([v], kw) => {
      if (typeof v !== 'string') return toDatetime(v, kw);
      const t = parseDate(v);
      if (t === null) throw err('ValueError', `could not read the date ${repr(v)}`);
      return new Timestamp(t);
    }),
    to_numeric: fn('to_numeric', ([v], kw) => toNumeric(v, kw)),
    Timestamp: fn('Timestamp', ([v]) => new Timestamp(parseDate(str(v)) ?? 0)),
    Timedelta: fn('Timedelta', (a, kw) => new Timedelta(num(kw.days ?? 0) * DAY)),
    isna: fn('isna', ([v]) => (v instanceof Series ? v.with(v.data.map((x) => x === null), 'bool') : missing(v))),
    notna: fn('notna', ([v]) => (v instanceof Series ? v.with(v.data.map((x) => x !== null), 'bool') : !missing(v))),
    pivot_table: fn('pivot_table', ([d, v, i, c, f], kw) => pivot(d as Frame, { values: v ?? kw.values, index: i ?? kw.index, columns: c ?? kw.columns, aggfunc: f ?? kw.aggfunc, fill_value: kw.fill_value })),
    cut: fn('cut', ([s, b], kw) => {
      const e = iterate(b ?? kw.bins).map(num);
      const labels = kw.labels ? names(kw.labels) : e.slice(1).map((x, i) => `(${e[i]}, ${x}]`);
      const right = flag(kw.right, true);
      return (s as Series).with((s as Series).data.map((x) => {
        const i = x === null ? -1 : e.findIndex((_, j) => j < e.length - 1 && (right ? (x as number) > e[j] && (x as number) <= e[j + 1] : (x as number) >= e[j] && (x as number) < e[j + 1]));
        return i < 0 ? null : labels[i];
      }), 'str');
    }),
  });
  const each = (v: V, f: (x: number) => number): V => (v instanceof Series ? v.with(v.data.map((x) => (x === null ? null : f(x as number))), 'float64') : F(f(num(v))));
  const seriesOf = (v: V) => (v instanceof Series ? v : Series.of(iterate(v)));
  const np = new PyModule('numpy', {
    nan: F(NaN), inf: F(Infinity), pi: F(Math.PI),
    where: fn('where', ([c, a, b]) => {
      const s = c as Series;
      const at = (v: V, i: number) => (v instanceof Series ? v.py(i) : v instanceof PyList ? v.a[i] : v);
      return L(s.data.map((x, i) => (x ? at(a, i) : at(b, i))));
    }),
    ...Object.fromEntries((['mean', 'median', 'sum', 'min', 'max', 'std'] as Stat[]).map((k) => [k, fn(k, ([v]) => {
      const s = seriesOf(v);
      if (k !== 'std') return toPy(...stat(k, s.data, s.dtype));
      const n = s.data.filter((x) => x !== null).length;
      return F((stat('std', s.data, s.dtype)[0] as number) * Math.sqrt((n - 1) / n));
    })])),
    sqrt: fn('sqrt', ([v]) => each(v, Math.sqrt)), log: fn('log', ([v]) => each(v, Math.log)), round: fn('round', ([v, p]) => each(v, (x) => npRound(x, num(p ?? 0)))),
    percentile: fn('percentile', ([v, q]) => F(quantile(seriesOf(v).data as number[], num(q) / 100)!)),
  });
  const when = (y: V, m: V, d: V) => new Timestamp(Date.UTC(num(y), num(m) - 1, num(d)));
  const datetime = new PyModule('datetime', {
    date: fn('date', ([y, m, d]) => when(y, m, d)),
    datetime: new PyModule('datetime.datetime', { strptime: fn('strptime', ([s]) => new Timestamp(parseDate(str(s)) ?? 0)) }),
    timedelta: fn('timedelta', ([d], kw) => new Timedelta(num(d ?? kw.days ?? 0) * DAY)),
  });
  void PySet;
  return { pandas: pd, numpy: np, datetime };
}

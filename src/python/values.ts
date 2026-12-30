// Python values. Whole numbers are plain JS numbers; decimals are wrapped in PyFloat, so that 4 and 4.0 stay different.

export class PyError extends Error {
  line?: number;
  constructor(public kind: string, message: string) {
    super(message);
  }
}
export class PyFloat {
  constructor(public v: number) {}
}
export class PyList {
  constructor(public a: V[]) {}
}
export class PyTuple {
  constructor(public a: V[]) {}
}
export class PyDict {
  m = new Map<string, [V, V]>();
  get(k: V) {
    return this.m.get(hash(k))?.[1];
  }
  set(k: V, v: V) {
    const h = hash(k);
    const old = this.m.get(h);
    if (old) old[1] = v;
    else this.m.set(h, [k, v]);
  }
  has(k: V) {
    return this.m.has(hash(k));
  }
  del(k: V) {
    return this.m.delete(hash(k));
  }
  entries() {
    return [...this.m.values()];
  }
}
export class PySet {
  m = new Map<string, V>();
  constructor(a: V[] = []) {
    a.forEach((x) => this.add(x));
  }
  add(x: V) {
    const h = hash(x);
    if (!this.m.has(h)) this.m.set(h, x);
  }
  has(x: V) {
    return this.m.has(hash(x));
  }
}
export type Kw = Record<string, V>;
export class PyFn {
  constructor(public name: string, public fn: (args: V[], kw: Kw) => V) {}
}
/** Anything with its own behavior: modules, Series, DataFrames. */
export abstract class PyObj {
  abstract type: string;
  attr(name: string): V | undefined {
    void name;
    return undefined;
  }
  setattr(name: string, v: V) {
    void v;
    throw new PyError('AttributeError', `can't set attribute '${name}'`);
  }
  getitem(k: V): V {
    void k;
    throw new PyError('TypeError', `'${this.type}' object is not subscriptable`);
  }
  setitem(k: V, v: V) {
    void k;
    void v;
    throw new PyError('TypeError', `'${this.type}' object does not support item assignment`);
  }
  binop(op: string, other: V, swapped: boolean): V | undefined {
    void op;
    void other;
    void swapped;
    return undefined;
  }
  unary(op: string): V | undefined {
    void op;
    return undefined;
  }
  iter(): V[] {
    throw new PyError('TypeError', `'${this.type}' object is not iterable`);
  }
  has(x: V): boolean {
    return this.iter().some((y) => eq(x, y));
  }
  len(): number {
    throw new PyError('TypeError', `object of type '${this.type}' has no len()`);
  }
  truth(): boolean {
    return true;
  }
  abstract repr(): string;
}
export class PyModule extends PyObj {
  type = 'module';
  constructor(public name: string, public members: Record<string, V>) {
    super();
  }
  attr(n: string) {
    return this.members[n];
  }
  repr() {
    return `<module '${this.name}'>`;
  }
}
export class PySlice {
  constructor(public a: V, public b: V, public c: V) {}
}
export type V = number | string | boolean | null | PyFloat | PyList | PyTuple | PyDict | PySet | PyFn | PyObj | PySlice;

export const isNum = (v: V): v is number | PyFloat | boolean => typeof v === 'number' || typeof v === 'boolean' || v instanceof PyFloat;
export const num = (v: V): number => {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v instanceof PyFloat) return v.v;
  throw new PyError('TypeError', `a number is required, not ${typeName(v)}`);
};
export const F = (v: number) => new PyFloat(v);
export const L = (a: V[]) => new PyList(a);
export const fn = (name: string, f: (args: V[], kw: Kw) => V) => new PyFn(name, f);

export function typeName(v: V): string {
  if (v === null) return 'NoneType';
  if (typeof v === 'number') return 'int';
  if (typeof v === 'string') return 'str';
  if (typeof v === 'boolean') return 'bool';
  if (v instanceof PyFloat) return 'float';
  if (v instanceof PyList) return 'list';
  if (v instanceof PyTuple) return 'tuple';
  if (v instanceof PyDict) return 'dict';
  if (v instanceof PySet) return 'set';
  if (v instanceof PyFn) return 'function';
  if (v instanceof PySlice) return 'slice';
  return v.type;
}
export function hash(v: V): string {
  if (typeof v === 'string') return 's' + v;
  if (isNum(v)) return 'n' + num(v);
  if (v === null) return 'N';
  if (v instanceof PyTuple) return 't(' + v.a.map(hash).join('\u0001') + ')';
  if (v instanceof PyList || v instanceof PyDict || v instanceof PySet) throw new PyError('TypeError', `unhashable type: '${typeName(v)}'`);
  return 'o' + (v instanceof PyFn ? v.name : str(v));
}
export function truth(v: V): boolean {
  if (v === null) return false;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v.length > 0;
  if (v instanceof PyFloat) return v.v !== 0;
  if (v instanceof PyList || v instanceof PyTuple) return v.a.length > 0;
  if (v instanceof PyDict || v instanceof PySet) return v.m.size > 0;
  if (v instanceof PyObj) return v.truth();
  return true;
}
export function eq(a: V, b: V): boolean {
  if (isNum(a) && isNum(b)) return num(a) === num(b);
  if (a instanceof PyList && b instanceof PyList) return a.a.length === b.a.length && a.a.every((x, i) => eq(x, b.a[i]));
  if (a instanceof PyTuple && b instanceof PyTuple) return a.a.length === b.a.length && a.a.every((x, i) => eq(x, b.a[i]));
  if (a instanceof PyDict && b instanceof PyDict) return a.m.size === b.m.size && a.entries().every(([k, v]) => b.has(k) && eq(v, b.get(k)!));
  if (a instanceof PySet && b instanceof PySet) return a.m.size === b.m.size && [...a.m.keys()].every((k) => b.m.has(k));
  return a === b;
}
/** -1, 0 or 1; mixing text and numbers is an error, as in Python. */
export function cmp(a: V, b: V, op = '<'): number {
  if (isNum(a) && isNum(b)) return num(a) < num(b) ? -1 : num(a) > num(b) ? 1 : num(a) === num(b) ? 0 : NaN;
  if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
  if ((a instanceof PyTuple && b instanceof PyTuple) || (a instanceof PyList && b instanceof PyList)) {
    for (let i = 0; i < Math.min(a.a.length, b.a.length); i++) {
      if (!eq(a.a[i], b.a[i])) return cmp(a.a[i], b.a[i], op);
    }
    return Math.sign(a.a.length - b.a.length);
  }
  throw new PyError('TypeError', `'${op}' not supported between instances of '${typeName(a)}' and '${typeName(b)}'`);
}

// ---------- text ----------
export function floatRepr(x: number): string {
  if (Number.isNaN(x)) return 'nan';
  if (!Number.isFinite(x)) return x > 0 ? 'inf' : '-inf';
  if (Object.is(x, -0)) return '-0.0';
  const a = Math.abs(x);
  if (a !== 0 && (a >= 1e16 || a < 1e-4)) {
    const [m, e] = x.toExponential().split('e');
    return `${m}e${e[0]}${e.slice(1).padStart(2, '0')}`;
  }
  const s = String(x);
  return s.includes('.') ? s : s + '.0';
}
export function strRepr(s: string) {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'";
  return q + s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t').split(q).join('\\' + q) + q;
}
export function repr(v: V): string {
  if (typeof v === 'string') return strRepr(v);
  if (v instanceof PyList) return '[' + v.a.map(repr).join(', ') + ']';
  if (v instanceof PyTuple) return '(' + v.a.map(repr).join(', ') + (v.a.length === 1 ? ',' : '') + ')';
  if (v instanceof PyDict) return '{' + v.entries().map(([k, x]) => `${repr(k)}: ${repr(x)}`).join(', ') + '}';
  if (v instanceof PySet) return v.m.size ? '{' + [...v.m.values()].map(repr).join(', ') + '}' : 'set()';
  return str(v);
}
export function str(v: V): string {
  if (typeof v === 'string') return v;
  if (v === null) return 'None';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'number') return String(v);
  if (v instanceof PyFloat) return floatRepr(v.v);
  if (v instanceof PyFn) return `<function ${v.name}>`;
  if (v instanceof PySlice) return 'slice';
  if (v instanceof PyObj) return v.repr();
  return repr(v);
}

/** Rounds the exact value of a decimal, ties to even, like Python. */
export function fixed(x: number, p: number): string {
  if (!Number.isFinite(x)) return floatRepr(x);
  const long = Math.abs(x).toFixed(Math.min(100, p + 40));
  const dot = long.indexOf('.');
  const digits = long.slice(0, dot) + long.slice(dot + 1, dot + 1 + p);
  const rest = long.slice(dot + 1 + p);
  let n = BigInt(digits);
  const half = rest[0] === '5' && /^50*$/.test(rest);
  if (half ? n % 2n === 1n : rest[0] >= '5') n += 1n;
  const s = n.toString().padStart(p + 1, '0');
  const out = p ? `${s.slice(0, -p)}.${s.slice(-p)}` : s;
  return (x < 0 || Object.is(x, -0) ? '-' : '') + out;
}
const commas = (s: string) => {
  const [a, b] = s.split('.');
  return a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (b !== undefined ? '.' + b : '');
};
/** format(value, spec): what comes after the colon in an f-string. */
export function format(v: V, spec: string): string {
  if (!spec) return str(v);
  const m = /^(?:(.)?([<>^=]))?([+\- ])?(0)?(\d+)?([,_])?(?:\.(\d+))?([a-zA-Z%])?$/.exec(spec);
  if (!m) throw new PyError('ValueError', `Invalid format specifier '${spec}'`);
  let [, fill, align, sign, zero, width, comma, prec, type] = m;
  let s: string;
  if (isNum(v)) {
    const x = num(v);
    const whole = !(v instanceof PyFloat);
    if (type === 'f' || type === 'F') s = fixed(x, prec ? +prec : 6);
    else if (type === '%') s = fixed(x * 100, prec ? +prec : 6) + '%';
    else if (type === 'e') s = x.toExponential(prec ? +prec : 6).replace(/e([+-])(\d)$/, 'e$10$2');
    else if (type === 'd' || (!type && whole && !prec)) {
      if (!whole) throw new PyError('ValueError', `Unknown format code 'd' for object of type 'float'`);
      s = String(x);
    } else if (type === 's') throw new PyError('ValueError', `Unknown format code 's' for object of type '${typeName(v)}'`);
    else if (prec || type === 'g') s = String(Number(x.toPrecision(prec ? Math.max(1, +prec) : 6)));
    else s = floatRepr(x);
    if (comma) s = commas(s).replace(/,/g, comma);
    if (sign && sign !== '-' && !s.startsWith('-')) s = sign + s;
    align = align ?? '>';
    if (zero && !fill) {
      fill = '0';
      align = '=';
    }
  } else {
    if (type && type !== 's') throw new PyError('ValueError', `Unknown format code '${type}' for object of type '${typeName(v)}'`);
    s = str(v);
    if (prec) s = s.slice(0, +prec);
    align = align ?? '<';
  }
  const w = width ? +width : 0;
  const gap = w - [...s].length;
  if (gap <= 0) return s;
  const f = fill || ' ';
  if (align === '<') return s + f.repeat(gap);
  if (align === '^') return f.repeat(Math.floor(gap / 2)) + s + f.repeat(Math.ceil(gap / 2));
  if (align === '=' && /^[+-]/.test(s)) return s[0] + f.repeat(gap) + s.slice(1);
  return f.repeat(gap) + s;
}
export function iterate(v: V): V[] {
  if (v instanceof PyList || v instanceof PyTuple) return v.a;
  if (typeof v === 'string') return [...v];
  if (v instanceof PyDict) return v.entries().map(([k]) => k);
  if (v instanceof PySet) return [...v.m.values()];
  if (v instanceof PyObj) return v.iter();
  throw new PyError('TypeError', `'${typeName(v)}' object is not iterable`);
}

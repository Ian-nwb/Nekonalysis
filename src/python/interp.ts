import { Node, parse, syntax } from './parse';
import { pandasModules } from './pandas';
import {
  cmp, eq, F, fixed, fn, format, isNum, iterate, Kw, L, num, PyDict, PyError, PyFloat, PyFn, PyList, PyModule, PyObj, PySet, PySlice, PyTuple, repr, str, truth, typeName, V,
} from './values';

// Runs the tree. Every run starts fresh, stops after a while (so an endless loop can't freeze the phone) and
// collects what the program prints.

class Env {
  vars = new Map<string, V>();
  globals = new Set<string>();
  constructor(public parent: Env | null) {}
  find(name: string): Env | null {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    let e: Env | null = this;
    while (e && !e.vars.has(name)) e = e.parent;
    return e;
  }
  top(): Env {
    return this.parent ? this.parent.top() : this;
  }
}
class Break {}
class Continue {}
class Return {
  constructor(public v: V) {}
}
class PyType extends PyObj {
  type = 'type';
  constructor(public name: string, public make: (a: V[], kw: Kw) => V) {
    super();
  }
  repr() {
    return `<class '${this.name}'>`;
  }
}
class PyExc extends PyObj {
  type: string;
  constructor(public kind: string, public msg: string) {
    super();
    this.type = kind;
  }
  repr() {
    return this.msg;
  }
}

const MAX_STEPS = 400_000;
const MAX_LINES = 400;

export const intOf = (v: V, what = 'an integer'): number => {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  throw new PyError('TypeError', `${what} is needed here, not ${typeName(v)}`);
};
const index = (i: number, n: number, what: string) => {
  const k = i < 0 ? i + n : i;
  if (k < 0 || k >= n) throw new PyError('IndexError', `${what} index out of range`);
  return k;
};
export function sliceIdx(s: PySlice, n: number): number[] {
  const step = s.c === null ? 1 : intOf(s.c);
  if (step === 0) throw new PyError('ValueError', 'slice step cannot be zero');
  const fix = (v: V, d: number) => {
    if (v === null) return d;
    const i = intOf(v);
    const k = i < 0 ? i + n : i;
    return step > 0 ? Math.max(0, Math.min(n, k)) : Math.max(-1, Math.min(n - 1, k));
  };
  const out: number[] = [];
  if (step > 0) for (let i = fix(s.a, 0), b = fix(s.b, n); i < b; i += step) out.push(i);
  else for (let i = fix(s.a, n - 1), b = fix(s.b, -1); i > b; i += step) out.push(i);
  return out;
}

export function binop(op: string, a: V, b: V): V {
  if (a instanceof PyObj) {
    const r = a.binop(op, b, false);
    if (r !== undefined) return r;
  }
  if (b instanceof PyObj) {
    const r = b.binop(op, a, true);
    if (r !== undefined) return r;
  }
  if (isNum(a) && isNum(b)) {
    const x = num(a);
    const y = num(b);
    const float = a instanceof PyFloat || b instanceof PyFloat;
    const R = (v: number) => (float ? F(v) : v);
    switch (op) {
      case '+': return R(x + y);
      case '-': return R(x - y);
      case '*': return R(x * y);
      case '/':
        if (y === 0) throw new PyError('ZeroDivisionError', 'division by zero');
        return F(x / y);
      case '//':
        if (y === 0) throw new PyError('ZeroDivisionError', 'integer division or modulo by zero');
        return R(Math.floor(x / y));
      case '%': {
        if (y === 0) throw new PyError('ZeroDivisionError', 'integer modulo by zero');
        const m = x % y;
        return R(m !== 0 && m < 0 !== y < 0 ? m + y : m);
      }
      case '**': return !float && y >= 0 ? x ** y : F(x ** y);
      case '&': if (typeof a === 'boolean' && typeof b === 'boolean') return a && b; if (!float) return x & y; break;
      case '|': if (typeof a === 'boolean' && typeof b === 'boolean') return a || b; if (!float) return x | y; break;
      case '^': if (!float) return typeof a === 'boolean' && typeof b === 'boolean' ? a !== b : x ^ y; break;
    }
  }
  if (op === '+') {
    if (typeof a === 'string' && typeof b === 'string') return a + b;
    if (a instanceof PyList && b instanceof PyList) return L([...a.a, ...b.a]);
    if (a instanceof PyTuple && b instanceof PyTuple) return new PyTuple([...a.a, ...b.a]);
    if (typeof a === 'string') throw new PyError('TypeError', `can only concatenate str (not "${typeName(b)}") to str`);
  }
  if (op === '*') {
    const [s, n] = typeof b === 'number' ? [a, b] : [b, a];
    if (typeof n === 'number') {
      if (typeof s === 'string') return s.repeat(Math.max(0, n));
      if (s instanceof PyList) return L(Array.from({ length: Math.max(0, n) }, () => s.a).flat());
    }
  }
  if (a instanceof PySet && b instanceof PySet) {
    const x = [...a.m.values()];
    if (op === '&') return new PySet(x.filter((v) => b.has(v)));
    if (op === '-') return new PySet(x.filter((v) => !b.has(v)));
    if (op === '|') return new PySet([...x, ...b.m.values()]);
    if (op === '^') return new PySet([...x.filter((v) => !b.has(v)), ...[...b.m.values()].filter((v) => !a.has(v))]);
  }
  throw new PyError('TypeError', `unsupported operand type(s) for ${op}: '${typeName(a)}' and '${typeName(b)}'`);
}
function contains(x: V, box: V): boolean {
  if (typeof box === 'string') {
    if (typeof x !== 'string') throw new PyError('TypeError', `'in <string>' requires string as left operand, not ${typeName(x)}`);
    return box.includes(x);
  }
  if (box instanceof PyDict || box instanceof PySet) return box.has(x);
  if (box instanceof PyObj) return box.has(x);
  return iterate(box).some((y) => eq(x, y));
}
export function compare(op: string, a: V, b: V): V {
  if (op === 'in') return contains(a, b);
  if (op === 'not in') return !contains(a, b);
  if (op === 'is') return a === b || (a instanceof PyFloat && a === b);
  if (op === 'is not') return a !== b;
  if (a instanceof PyObj) {
    const r = a.binop(op, b, false);
    if (r !== undefined) return r;
  }
  if (b instanceof PyObj) {
    const flip: Record<string, string> = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
    const r = b.binop(flip[op] ?? op, a, false);
    if (r !== undefined) return r;
  }
  if (op === '==') return eq(a, b);
  if (op === '!=') return !eq(a, b);
  if (a instanceof PySet && b instanceof PySet) {
    const sub = (p: PySet, q: PySet) => [...p.m.values()].every((v) => q.has(v));
    return op === '<=' ? sub(a, b) : op === '>=' ? sub(b, a) : op === '<' ? sub(a, b) && a.m.size < b.m.size : sub(b, a) && b.m.size < a.m.size;
  }
  const c = cmp(a, b, op);
  return op === '<' ? c < 0 : op === '>' ? c > 0 : op === '<=' ? c <= 0 : c >= 0;
}
export function getitem(o: V, k: V): V {
  if (o instanceof PyObj) return o.getitem(k);
  if (o instanceof PyDict) {
    const v = o.get(k);
    if (v === undefined) throw new PyError('KeyError', repr(k));
    return v;
  }
  if (typeof o === 'string') {
    const c = [...o];
    if (k instanceof PySlice) return sliceIdx(k, c.length).map((i) => c[i]).join('');
    return c[index(intOf(k, 'a whole number'), c.length, 'string')];
  }
  if (o instanceof PyList || o instanceof PyTuple) {
    if (k instanceof PySlice) {
      const a = sliceIdx(k, o.a.length).map((i) => o.a[i]);
      return o instanceof PyList ? L(a) : new PyTuple(a);
    }
    if (typeof k !== 'number' && typeof k !== 'boolean') throw new PyError('TypeError', `${typeName(o)} indices must be integers or slices, not ${typeName(k)}`);
    return o.a[index(intOf(k), o.a.length, typeName(o))];
  }
  throw new PyError('TypeError', `'${typeName(o)}' object is not subscriptable`);
}

/** Sorted copy; key and reverse as in Python (stable both ways). */
function sorted(a: V[], kw: Kw, call: (f: V, args: V[]) => V): V[] {
  const keyed = a.map((v) => [kw.key ? call(kw.key, [v]) : v, v] as [V, V]);
  const rev = kw.reverse !== undefined && truth(kw.reverse);
  keyed.sort((p, q) => (rev ? cmp(q[0], p[0]) : cmp(p[0], q[0])));
  return keyed.map((x) => x[1]);
}
const roundTo = (v: V, d: V | undefined): V => {
  if (!isNum(v)) {
    if (v instanceof PyObj) {
      const m = v.attr('round');
      if (m instanceof PyFn) return m.fn(d === undefined ? [] : [d], {});
    }
    throw new PyError('TypeError', `type ${typeName(v)} doesn't define __round__ method`);
  }
  if (d === undefined || d === null) return Number(fixed(num(v), 0));
  if (!(v instanceof PyFloat)) return num(v);
  const p = intOf(d);
  return F(p >= 0 ? Number(fixed(v.v, p)) : Math.round(v.v / 10 ** -p) * 10 ** -p);
};
/** Python adds decimals with a correction, so 0.1 ten times is 1.0. */
export function sumOf(a: V[], start: V = 0): V {
  if (a.every(isNum) && isNum(start)) {
    if (!a.some((x) => x instanceof PyFloat) && !(start instanceof PyFloat)) return a.reduce<number>((s, x) => s + num(x), num(start));
    let s = num(start);
    let c = 0;
    for (const x of a) {
      const v = num(x);
      const t = s + v;
      c += Math.abs(s) >= Math.abs(v) ? s - t + v : v - t + s;
      s = t;
    }
    return F(s + c);
  }
  return a.reduce((s, x) => binop('+', s, x), start);
}

const TIPS: [RegExp, string][] = [
  [/^NameError: name '(\w+)'/, 'Check the spelling, and that the line that makes it comes first. Text needs quotes.'],
  [/^KeyError/, 'That key or column does not exist. Capital letters and spaces count.'],
  [/can only concatenate str/, 'Text and numbers do not add up. Use an f-string, or int() / float() first.'],
  [/^IndentationError/, 'Lines that belong together start with the same number of spaces.'],
  [/^ModuleNotFoundError/, 'Here you can use pandas, numpy, math, statistics, collections and datetime.'],
  [/truth value of a Series is ambiguous/, 'Use & and | between conditions, with brackets around each one.'],
  [/^ZeroDivisionError/, 'Check that the number below the line is not 0 before you divide.'],
];

export type RunOut = { out: string; error: string | null; line?: number; tip?: string };

export class Interp {
  steps = 0;
  depth = 0;
  out: string[] = [];
  lines = 0;
  line = 0;
  global = new Env(null);
  modules: Record<string, PyModule>;

  constructor() {
    this.builtins();
    const call = (f: V, a: V[]) => this.call(f, a, {});
    const F1 = (name: string, f: (x: number) => number, whole = false) => fn(name, ([x]) => (whole ? f(num(x)) : F(f(num(x)))));
    const nums = (v: V) => iterate(v).map(num);
    const back = (v: number, src: V) => (iterate(src).some((x) => x instanceof PyFloat) || !Number.isInteger(v) ? F(v) : v);
    const mean = (a: number[]) => {
      if (!a.length) throw new PyError('StatisticsError', 'mean requires at least one data point');
      return a.reduce((s, x) => s + x, 0) / a.length;
    };
    const variance = (a: number[]) => {
      const m = mean(a);
      return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1);
    };
    this.modules = {
      math: new PyModule('math', {
        sqrt: F1('sqrt', (x) => {
          if (x < 0) throw new PyError('ValueError', 'expected a nonnegative input');
          return Math.sqrt(x);
        }),
        floor: F1('floor', Math.floor, true), ceil: F1('ceil', Math.ceil, true), log: fn('log', ([x, b]) => F(b === undefined ? Math.log(num(x)) : Math.log(num(x)) / Math.log(num(b)))), log10: F1('log10', Math.log10), exp: F1('exp', Math.exp), pow: fn('pow', ([a, b]) => F(num(a) ** num(b))),
        isnan: fn('isnan', ([x]) => Number.isNaN(num(x))), pi: F(Math.PI), e: F(Math.E), inf: F(Infinity), nan: F(NaN),
      }),
      statistics: new PyModule('statistics', {
        mean: fn('mean', ([a]) => back(mean(nums(a)), a)),
        median: fn('median', ([a]) => {
          const s = nums(a).sort((x, y) => x - y);
          if (!s.length) throw new PyError('StatisticsError', 'no median for empty data');
          const h = s.length >> 1;
          return s.length % 2 ? back(s[h], a) : F((s[h - 1] + s[h]) / 2);
        }),
        mode: fn('mode', ([a]) => {
          const d = new PyDict();
          iterate(a).forEach((x) => d.set(x, num(d.get(x) ?? 0) + 1));
          return d.entries().reduce((b, x) => (num(x[1]) > num(b[1]) ? x : b))[0];
        }),
        stdev: fn('stdev', ([a]) => F(Math.sqrt(variance(nums(a))))), variance: fn('variance', ([a]) => F(variance(nums(a)))),
      }),
      collections: new PyModule('collections', {
        Counter: fn('Counter', ([a]) => {
          const d = new Counter();
          if (a !== undefined) iterate(a).forEach((x) => d.set(x, num(d.get(x) ?? 0) + 1));
          return d;
        }),
        defaultdict: fn('defaultdict', ([f]) => {
          const d = new DefaultDict();
          d.make = () => call(f, []);
          return d;
        }),
      }),
      ...pandasModules(call),
    };
  }

  builtins() {
    const call = (f: V, a: V[]) => this.call(f, a, {});
    const G = this.global.vars;
    const def = (name: string, f: (a: V[], kw: Kw) => V) => G.set(name, fn(name, f));
    const type = (name: string, f: (a: V[], kw: Kw) => V) => G.set(name, new PyType(name, f));
    def('print', (a, kw) => {
      const text = a.map(str).join(kw.sep === undefined || kw.sep === null ? ' ' : str(kw.sep)) + (kw.end === undefined || kw.end === null ? '\n' : str(kw.end));
      this.lines += text.split('\n').length - 1;
      if (this.lines > MAX_LINES) throw new PyError('TooMuchOutput', `that is more than ${MAX_LINES} lines. Try head() or a smaller loop`);
      this.out.push(text);
      return null;
    });
    def('len', ([v]) => {
      if (typeof v === 'string') return [...v].length;
      if (v instanceof PyList || v instanceof PyTuple) return v.a.length;
      if (v instanceof PyDict || v instanceof PySet) return v.m.size;
      if (v instanceof PyObj) return v.len();
      throw new PyError('TypeError', `object of type '${typeName(v)}' has no len()`);
    });
    def('sum', ([a, s], kw) => sumOf(iterate(a), s ?? kw.start ?? 0));
    const extreme = (name: string, sign: number) =>
      def(name, (a, kw) => {
        const items = a.length === 1 ? iterate(a[0]) : a;
        if (!items.length) {
          if (kw.default !== undefined) return kw.default;
          throw new PyError('ValueError', `${name}() iterable argument is empty`);
        }
        let best = items[0];
        let bk = kw.key ? call(kw.key, [best]) : best;
        for (const x of items.slice(1)) {
          const k = kw.key ? call(kw.key, [x]) : x;
          if (cmp(k, bk) * sign > 0) [best, bk] = [x, k];
        }
        return best;
      });
    extreme('min', -1);
    extreme('max', 1);
    def('sorted', ([a], kw) => L(sorted(iterate(a), kw, call)));
    def('reversed', ([a]) => L([...iterate(a)].reverse()));
    def('range', (a) => {
      const [x, y, z] = a.map((v) => intOf(v, 'a whole number'));
      const [from, to, step] = a.length === 1 ? [0, x, 1] : [x, y, z ?? 1];
      if (step === 0) throw new PyError('ValueError', 'range() arg 3 must not be zero');
      const n = Math.max(0, Math.ceil((to - from) / step));
      if (n > MAX_STEPS) throw new PyError('TooManySteps', 'that range is too big for this playground');
      return L(Array.from({ length: n }, (_, i) => from + i * step));
    });
    def('enumerate', ([a, s], kw) => L(iterate(a).map((v, i) => new PyTuple([i + intOf(s ?? kw.start ?? 0), v]))));
    def('zip', (a) => {
      const xs = a.map(iterate);
      return L(Array.from({ length: xs.length ? Math.min(...xs.map((x) => x.length)) : 0 }, (_, i) => new PyTuple(xs.map((x) => x[i]))));
    });
    def('map', ([f, ...a]) => {
      const xs = a.map(iterate);
      return L(Array.from({ length: Math.min(...xs.map((x) => x.length)) }, (_, i) => this.call(f, xs.map((x) => x[i]), {})));
    });
    def('filter', ([f, a]) => L(iterate(a).filter((x) => truth(f === null ? x : call(f, [x])))));
    def('any', ([a]) => iterate(a).some(truth));
    def('all', ([a]) => iterate(a).every(truth));
    def('abs', ([v]) => {
      if (v instanceof PyObj) return (v.attr('abs') as PyFn).fn([], {});
      return v instanceof PyFloat ? F(Math.abs(v.v)) : Math.abs(num(v));
    });
    def('round', ([v, d], kw) => roundTo(v, d ?? kw.ndigits));
    def('repr', ([v]) => repr(v));
    def('isinstance', ([v, t]) => {
      const names = (t instanceof PyTuple ? t.a : [t]).map((x) => (x as PyType).name);
      return names.includes(typeName(v)) || (typeof v === 'boolean' && names.includes('int'));
    });
    def('type', ([v]) => {
      const t = typeName(v);
      const g = G.get(t);
      return g instanceof PyType ? g : new PyType(t, () => null);
    });
    def('input', () => {
      throw new PyError('RuntimeError', 'input() does not work here. Put the value into a variable instead');
    });
    type('int', ([v]) => {
      if (v === undefined) return 0;
      if (typeof v === 'string') {
        if (!/^\s*[+-]?\d[\d_]*\s*$/.test(v)) throw new PyError('ValueError', `invalid literal for int() with base 10: ${repr(v)}`);
        return Number(v.replace(/_/g, ''));
      }
      if (!isNum(v)) throw new PyError('TypeError', `int() argument must be a string or a number, not '${typeName(v)}'`);
      if (!Number.isFinite(num(v))) throw new PyError('ValueError', 'cannot convert float NaN to integer');
      return Math.trunc(num(v));
    });
    type('float', ([v]) => {
      if (v === undefined) return F(0);
      if (typeof v === 'string') {
        const t = v.trim().toLowerCase();
        if (t === 'nan') return F(NaN);
        if (!/^[+-]?(\d[\d_]*\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(t)) throw new PyError('ValueError', `could not convert string to float: ${repr(v)}`);
        return F(Number(t.replace(/_/g, '')));
      }
      if (!isNum(v)) throw new PyError('TypeError', `float() argument must be a string or a real number, not '${typeName(v)}'`);
      return F(num(v));
    });
    type('str', ([v]) => (v === undefined ? '' : str(v)));
    type('bool', ([v]) => (v === undefined ? false : truth(v)));
    type('list', ([v]) => L(v === undefined ? [] : [...iterate(v)]));
    type('tuple', ([v]) => new PyTuple(v === undefined ? [] : [...iterate(v)]));
    type('set', ([v]) => new PySet(v === undefined ? [] : iterate(v)));
    type('dict', ([v], kw) => {
      const d = new PyDict();
      if (v instanceof PyDict) v.entries().forEach(([k, x]) => d.set(k, x));
      else if (v !== undefined) iterate(v).forEach((p) => d.set(iterate(p)[0], iterate(p)[1]));
      Object.entries(kw).forEach(([k, x]) => d.set(k, x));
      return d;
    });
    for (const e of ['Exception', 'ValueError', 'TypeError', 'KeyError', 'IndexError', 'ZeroDivisionError', 'NameError', 'AttributeError', 'FileNotFoundError', 'RuntimeError', 'AssertionError'])
      type(e, ([m]) => new PyExc(e, m === undefined ? '' : e === 'KeyError' ? repr(m) : str(m)));
  }

  call(f: V, args: V[], kw: Kw): V {
    if (f instanceof PyFn) return f.fn(args, kw);
    if (f instanceof PyType) return f.make(args, kw);
    throw new PyError('TypeError', `'${typeName(f)}' object is not callable`);
  }
  makeFn(name: string, params: { name: string; def?: Node }[], env: Env, run: (e: Env) => V): PyFn {
    const defaults = params.map((p) => (p.def ? this.eval(p.def, env) : undefined));
    return fn(name, (args, kw) => {
      if (args.length > params.length) throw new PyError('TypeError', `${name}() takes ${params.length} positional argument${params.length === 1 ? '' : 's'} but ${args.length} ${args.length === 1 ? 'was' : 'were'} given`);
      const e = new Env(env);
      params.forEach((p, i) => {
        const v = i < args.length ? args[i] : p.name in kw ? kw[p.name] : defaults[i];
        if (v === undefined) throw new PyError('TypeError', `${name}() missing 1 required positional argument: '${p.name}'`);
        e.vars.set(p.name, v);
      });
      const odd = Object.keys(kw).find((k) => !params.some((p) => p.name === k));
      if (odd) throw new PyError('TypeError', `${name}() got an unexpected keyword argument '${odd}'`);
      if (++this.depth > 150) throw new PyError('RecursionError', 'maximum recursion depth exceeded');
      try {
        return run(e);
      } finally {
        this.depth--;
      }
    });
  }

  run(body: Node[], env: Env) {
    for (const s of body) this.exec(s, env);
  }
  exec(s: Node, env: Env): void {
    this.line = s.line;
    if (++this.steps > MAX_STEPS) throw new PyError('TooManySteps', 'the program runs for too long. Is there a loop that never ends?');
    switch (s.k) {
      case 'expr':
        this.eval(s.v, env);
        return;
      case 'assign': {
        const v = this.eval(s.v, env);
        for (const t of s.targets) this.assign(t, v, env);
        return;
      }
      case 'aug': {
        const old = this.eval(s.target, env);
        const add = this.eval(s.v, env);
        if (s.op === '+' && old instanceof PyList) {
          old.a.push(...iterate(add));
          return;
        }
        this.assign(s.target, binop(s.op, old, add), env);
        return;
      }
      case 'if':
        if (truth(this.eval(s.test, env))) this.run(s.body, env);
        else this.run(s.orelse, env);
        return;
      case 'while':
        while (truth(this.eval(s.test, env))) {
          if (++this.steps > MAX_STEPS) throw new PyError('TooManySteps', 'the program runs for too long. Is there a loop that never ends?');
          try {
            this.run(s.body, env);
          } catch (e) {
            if (e instanceof Break) return;
            if (!(e instanceof Continue)) throw e;
          }
        }
        return;
      case 'for': {
        for (const v of [...iterate(this.eval(s.it, env))]) {
          this.assign(s.target, v, env);
          try {
            this.run(s.body, env);
          } catch (e) {
            if (e instanceof Break) return;
            if (!(e instanceof Continue)) throw e;
          }
        }
        if (s.orelse) this.run(s.orelse, env);
        return;
      }
      case 'def':
        env.vars.set(
          s.name,
          this.makeFn(s.name, s.params, env, (e) => {
            try {
              this.run(s.body, e);
            } catch (r) {
              if (r instanceof Return) return r.v;
              throw r;
            }
            return null;
          }),
        );
        return;
      case 'return':
        throw new Return(s.v ? this.eval(s.v, env) : null);
      case 'break':
        throw new Break();
      case 'continue':
        throw new Continue();
      case 'pass':
        return;
      case 'global':
        s.names.forEach((n: string) => env.globals.add(n));
        return;
      case 'import':
        for (const m of s.mods) env.vars.set(m.as ?? m.mod.split('.')[0], this.module(m.mod));
        return;
      case 'from': {
        const m = this.module(s.mod);
        for (const n of s.names) {
          const v = m.attr(n.name);
          if (v === undefined) throw new PyError('ImportError', `cannot import name '${n.name}' from '${s.mod}'`);
          env.vars.set(n.as, v);
        }
        return;
      }
      case 'try': {
        try {
          try {
            this.run(s.body, env);
          } catch (e) {
            if (!(e instanceof PyError) || /^Too/.test(e.kind)) throw e;
            const h = s.handlers.find((x: { type: Node | null }) => {
              if (!x.type) return true;
              const t = this.eval(x.type, env);
              const kinds = (t instanceof PyTuple ? t.a : [t]).map((k) => (k as PyType).name);
              return kinds.includes('Exception') || kinds.includes(e.kind);
            });
            if (!h) throw e;
            if (h.name) env.vars.set(h.name, new PyExc(e.kind, e.message));
            this.run(h.body, env);
            return;
          }
          this.run(s.orelse, env);
        } finally {
          this.run(s.final, env);
        }
        return;
      }
      case 'raise': {
        let v = s.v ? this.eval(s.v, env) : new PyExc('RuntimeError', 'No active exception to reraise');
        if (v instanceof PyType) v = v.make([], {});
        if (!(v instanceof PyExc)) throw new PyError('TypeError', 'exceptions must derive from BaseException');
        throw new PyError(v.kind, v.msg);
      }
      case 'assert':
        if (!truth(this.eval(s.v, env))) throw new PyError('AssertionError', s.msg ? str(this.eval(s.msg, env)) : '');
        return;
      case 'del':
        for (const t of s.v.k === 'tuple' ? s.v.a : [s.v]) {
          if (t.k === 'name') env.vars.delete(t.v);
          else if (t.k === 'sub') {
            const o = this.eval(t.o, env);
            const k = this.eval(t.i, env);
            if (o instanceof PyDict) {
              if (!o.del(k)) throw new PyError('KeyError', repr(k));
            } else if (o instanceof PyList) o.a.splice(index(intOf(k), o.a.length, 'list'), 1);
            else throw new PyError('TypeError', `'${typeName(o)}' object doesn't support item deletion`);
          }
        }
        return;
    }
    throw syntax('this playground does not know that yet', s.line);
  }
  module(name: string): PyModule {
    const m = this.modules[name];
    if (!m) throw new PyError('ModuleNotFoundError', `No module named '${name}'`);
    return m;
  }
  assign(t: Node, v: V, env: Env) {
    switch (t.k) {
      case 'name':
        (env.globals.has(t.v) ? env.top() : env).vars.set(t.v, v);
        return;
      case 'tuple':
      case 'list': {
        const a = iterate(v);
        if (a.length !== t.a.length) throw new PyError('ValueError', a.length > t.a.length ? `too many values to unpack (expected ${t.a.length}, got ${a.length})` : `not enough values to unpack (expected ${t.a.length}, got ${a.length})`);
        t.a.forEach((x: Node, i: number) => this.assign(x, a[i], env));
        return;
      }
      case 'attr': {
        const o = this.eval(t.o, env);
        if (o instanceof PyObj) return o.setattr(t.name, v);
        throw new PyError('AttributeError', `'${typeName(o)}' object has no attribute '${t.name}'`);
      }
      case 'sub': {
        const o = this.eval(t.o, env);
        const k = this.eval(t.i, env);
        if (o instanceof PyDict) o.set(k, v);
        else if (o instanceof PyList) o.a[index(intOf(k), o.a.length, 'list assignment')] = v;
        else if (o instanceof PyObj) o.setitem(k, v);
        else throw new PyError('TypeError', `'${typeName(o)}' object does not support item assignment`);
        return;
      }
    }
    throw syntax('cannot assign to that', t.line);
  }

  eval(n: Node, env: Env): V {
    switch (n.k) {
      case 'num':
        return n.float ? F(n.v) : n.v;
      case 'str':
      case 'bool':
        return n.v;
      case 'none':
        return null;
      case 'fstr':
        return n.parts.map((p: string | Node) => (typeof p === 'string' ? p : str(this.eval(p, env)))).join('');
      case 'fmt': {
        const v = this.eval(n.e, env);
        const spec = n.spec.map((p: string | Node) => (typeof p === 'string' ? p : str(this.eval(p, env)))).join('');
        return n.repr ? repr(v) : format(v, spec);
      }
      case 'name': {
        const e = env.find(n.v);
        if (!e) {
          this.line = n.line;
          throw new PyError('NameError', `name '${n.v}' is not defined`);
        }
        return e.vars.get(n.v)!;
      }
      case 'list':
        return L(n.a.map((x: Node) => this.eval(x, env)));
      case 'tuple':
        return new PyTuple(n.a.map((x: Node) => this.eval(x, env)));
      case 'set':
        return new PySet(n.a.map((x: Node) => this.eval(x, env)));
      case 'dict': {
        const d = new PyDict();
        n.a.forEach(([k, v]: [Node, Node]) => d.set(this.eval(k, env), this.eval(v, env)));
        return d;
      }
      case 'slice':
        return new PySlice(n.a ? this.eval(n.a, env) : null, n.b ? this.eval(n.b, env) : null, n.c ? this.eval(n.c, env) : null);
      case 'lambda':
        return this.makeFn('<lambda>', n.params, env, (e) => this.eval(n.body, e));
      case 'ifexp':
        return truth(this.eval(n.test, env)) ? this.eval(n.a, env) : this.eval(n.b, env);
      case 'or': {
        const a = this.eval(n.a, env);
        return truth(a) ? a : this.eval(n.b, env);
      }
      case 'and': {
        const a = this.eval(n.a, env);
        return truth(a) ? this.eval(n.b, env) : a;
      }
      case 'not':
        return !truth(this.eval(n.v, env));
      case 'un': {
        const v = this.eval(n.v, env);
        if (v instanceof PyObj) {
          const r = v.unary(n.op);
          if (r !== undefined) return r;
        }
        if (n.op === '~') return ~intOf(v);
        if (!isNum(v)) throw new PyError('TypeError', `bad operand type for unary ${n.op}: '${typeName(v)}'`);
        const x = n.op === '-' ? -num(v) : num(v);
        return v instanceof PyFloat ? F(x) : x === 0 ? 0 : x;
      }
      case 'bin': {
        const a = this.eval(n.a, env);
        const b = this.eval(n.b, env);
        this.line = n.line;
        return binop(n.op, a, b);
      }
      case 'cmp': {
        let a = this.eval(n.first, env);
        let r: V = true;
        for (let i = 0; i < n.ops.length; i++) {
          const b = this.eval(n.rest[i], env);
          r = compare(n.ops[i], a, b);
          if (n.ops.length > 1 && !truth(r)) return r;
          a = b;
        }
        return r;
      }
      case 'attr':
        return this.attr(this.eval(n.o, env), n.name);
      case 'sub': {
        const o = this.eval(n.o, env);
        const k = this.eval(n.i, env);
        this.line = n.line;
        return o instanceof DefaultDict && !o.has(k) ? (o.set(k, o.make()), o.get(k)!) : getitem(o, k);
      }
      case 'call': {
        if (++this.steps > MAX_STEPS) throw new PyError('TooManySteps', 'the program runs for too long. Is there a loop that never ends?');
        const f = this.eval(n.f, env);
        const args: V[] = [];
        for (const a of n.args) {
          if (a.k === 'star') args.push(...iterate(this.eval(a.v, env)));
          else args.push(this.eval(a, env));
        }
        const kw: Kw = {};
        for (const k of n.kw) {
          const v = this.eval(k.v, env);
          if (k.name === '**') (v as PyDict).entries().forEach(([a, b]) => (kw[str(a)] = b));
          else kw[k.name] = v;
        }
        this.line = n.line;
        const line = n.line;
        const v = this.call(f, args, kw);
        this.line = line;
        return v;
      }
      case 'comp': {
        const out: V[] = [];
        const dict = new PyDict();
        const e = new Env(env);
        const go = (i: number) => {
          if (i === n.gens.length) {
            if (n.kind === 'dict') dict.set(this.eval(n.e, e), this.eval(n.val, e));
            else out.push(this.eval(n.e, e));
            return;
          }
          const g = n.gens[i];
          for (const v of iterate(this.eval(g.it, e))) {
            if (++this.steps > MAX_STEPS) throw new PyError('TooManySteps', 'the program runs for too long.');
            this.assign(g.target, v, e);
            if (g.ifs.every((c: Node) => truth(this.eval(c, e)))) go(i + 1);
          }
        };
        go(0);
        return n.kind === 'dict' ? dict : n.kind === 'set' ? new PySet(out) : L(out);
      }
      case 'star':
        throw syntax('a * is not possible here', n.line);
    }
    throw syntax('this playground does not know that yet', n.line);
  }

  attr(o: V, name: string): V {
    if (o instanceof PyObj) {
      const v = o.attr(name);
      if (v !== undefined) return v;
    } else {
      const m = this.method(o, name);
      if (m) return fn(name, m);
    }
    const what = o instanceof PyModule ? `module '${o.name}'` : `'${typeName(o)}' object`;
    throw new PyError('AttributeError', `${what} has no attribute '${name}'`);
  }

  method(o: V, name: string): ((a: V[], kw: Kw) => V) | undefined {
    const call = (f: V, a: V[]) => this.call(f, a, {});
    if (typeof o === 'string') return strMethod(o, name);
    if (o instanceof PyList) {
      const a = o.a;
      const M: Record<string, (x: V[], kw: Kw) => V> = {
        append: ([v]) => (a.push(v), null),
        extend: ([v]) => (a.push(...iterate(v)), null),
        insert: ([i, v]) => (a.splice(intOf(i), 0, v), null),
        pop: ([i]) => {
          if (!a.length) throw new PyError('IndexError', 'pop from empty list');
          return a.splice(index(i === undefined ? -1 : intOf(i), a.length, 'pop'), 1)[0];
        },
        remove: ([v]) => {
          const i = a.findIndex((x) => eq(x, v));
          if (i < 0) throw new PyError('ValueError', 'list.remove(x): x not in list');
          a.splice(i, 1);
          return null;
        },
        sort: (_, kw) => {
          const s = sorted(a, kw, call);
          a.splice(0, a.length, ...s);
          return null;
        },
        reverse: () => (a.reverse(), null),
        index: ([v]) => {
          const i = a.findIndex((x) => eq(x, v));
          if (i < 0) throw new PyError('ValueError', `${repr(v)} is not in list`);
          return i;
        },
        count: ([v]) => a.filter((x) => eq(x, v)).length,
        copy: () => L([...a]),
        clear: () => (a.splice(0, a.length), null),
      };
      return M[name];
    }
    if (o instanceof PyTuple) {
      if (name === 'count') return ([v]) => o.a.filter((x) => eq(x, v)).length;
      if (name === 'index') return ([v]) => o.a.findIndex((x) => eq(x, v));
    }
    if (o instanceof PyDict) {
      const M: Record<string, (x: V[], kw: Kw) => V> = {
        get: ([k, d]) => o.get(k) ?? d ?? null,
        keys: () => L(iterate(o)),
        values: () => L(o.entries().map((e) => e[1])),
        items: () => L(o.entries().map((e) => new PyTuple([...e]))),
        pop: ([k, d]) => {
          const v = o.get(k);
          if (v === undefined) {
            if (d !== undefined) return d;
            throw new PyError('KeyError', repr(k));
          }
          o.del(k);
          return v;
        },
        update: ([d], kw) => {
          if (d instanceof PyDict) d.entries().forEach(([k, v]) => o.set(k, v));
          Object.entries(kw).forEach(([k, v]) => o.set(k, v));
          return null;
        },
        setdefault: ([k, d]) => {
          if (!o.has(k)) o.set(k, d ?? null);
          return o.get(k)!;
        },
        copy: () => {
          const c = new PyDict();
          o.entries().forEach(([k, v]) => c.set(k, v));
          return c;
        },
        clear: () => (o.m.clear(), null),
      };
      if (o instanceof Counter && name === 'most_common') return ([n]) => L([...o.entries()].sort((p, q) => num(q[1]) - num(p[1])).slice(0, n === undefined ? undefined : intOf(n)).map((e) => new PyTuple([...e])));
      return M[name];
    }
    if (o instanceof PySet) {
      const other = (v: V) => (v instanceof PySet ? v : new PySet(iterate(v)));
      const M: Record<string, (x: V[]) => V> = {
        add: ([v]) => (o.add(v), null),
        remove: ([v]) => {
          if (!o.has(v)) throw new PyError('KeyError', repr(v));
          [...o.m].forEach(([h, x]) => eq(x, v) && o.m.delete(h));
          return null;
        },
        discard: ([v]) => ([...o.m].forEach(([h, x]) => eq(x, v) && o.m.delete(h)), null),
        union: ([v]) => binop('|', o, other(v)),
        intersection: ([v]) => binop('&', o, other(v)),
        difference: ([v]) => binop('-', o, other(v)),
        issubset: ([v]) => compare('<=', o, other(v)),
      };
      return M[name];
    }
    if (o instanceof PyFloat && name === 'is_integer') return () => Number.isInteger(o.v);
    return undefined;
  }
}

class Counter extends PyDict {}
class DefaultDict extends PyDict {
  make: () => V = () => null;
}

function strMethod(s: string, name: string): ((a: V[], kw: Kw) => V) | undefined {
  const S = (v: V, d = '') => (v === undefined || v === null ? d : typeof v === 'string' ? v : (() => { throw new PyError('TypeError', `a text is needed here, not ${typeName(v)}`); })());
  const strip = (l: boolean, r: boolean) => ([c]: V[]) => {
    const set = c === undefined || c === null ? null : [...S(c)];
    const hit = (x: string) => (set ? set.includes(x) : /\s/.test(x));
    let i = 0;
    let j = s.length;
    if (l) while (i < j && hit(s[i])) i++;
    if (r) while (j > i && hit(s[j - 1])) j--;
    return s.slice(i, j);
  };
  const M: Record<string, (a: V[], kw: Kw) => V> = {
    upper: () => s.toUpperCase(),
    lower: () => s.toLowerCase(),
    title: () => s.toLowerCase().replace(/[a-z\u00c0-\uffff]+/g, (w) => w[0].toUpperCase() + w.slice(1)),
    capitalize: () => s.slice(0, 1).toUpperCase() + s.slice(1).toLowerCase(),
    strip: strip(true, true), lstrip: strip(true, false), rstrip: strip(false, true),
    replace: ([a, b, n]) => {
      if (n === undefined) return s.split(S(a)).join(S(b));
      let out = s;
      for (let i = 0; i < intOf(n); i++) out = out.replace(S(a), () => S(b));
      return out;
    },
    split: ([sep, n], kw) => {
      const max = n ?? kw.maxsplit;
      if (sep === undefined || sep === null) return L(s.trim() ? s.trim().split(/\s+/) : []);
      const p = s.split(S(sep));
      return L(max === undefined || p.length <= intOf(max) + 1 ? p : [...p.slice(0, intOf(max)), p.slice(intOf(max)).join(S(sep))]);
    },
    join: ([a]) =>
      iterate(a).map((x, i) => {
        if (typeof x !== 'string') throw new PyError('TypeError', `sequence item ${i}: expected str instance, ${typeName(x)} found`);
        return x;
      }).join(s),
    startswith: ([a]) => (a instanceof PyTuple ? a.a.some((x) => s.startsWith(S(x))) : s.startsWith(S(a))),
    endswith: ([a]) => (a instanceof PyTuple ? a.a.some((x) => s.endsWith(S(x))) : s.endsWith(S(a))),
    find: ([a]) => s.indexOf(S(a)),
    count: ([a]) => s.split(S(a)).length - 1,
    isdigit: () => /^\d+$/.test(s),
    isalpha: () => /^[A-Za-z\u00c0-\uffff]+$/.test(s),
    isupper: () => s !== s.toLowerCase() && s === s.toUpperCase(),
    islower: () => s !== s.toUpperCase() && s === s.toLowerCase(),
    zfill: ([n]) => s.padStart(intOf(n), '0'),
    ljust: ([n, c]) => s.padEnd(intOf(n), S(c, ' ')),
    rjust: ([n, c]) => s.padStart(intOf(n), S(c, ' ')),
    center: ([n, c]) => format(s, `${S(c, ' ')}^${intOf(n)}`),
    splitlines: () => L(s.split('\n')),
  };
  return M[name];
}
export const textMethod = strMethod;

/** Runs a program and gives back what it printed, or the error in plain words. */
export function runPython(src: string): RunOut {
  let it: Interp | null = null;
  try {
    const tree = parse(src);
    if (!tree.length) return { out: '', error: 'Write some code first.' };
    it = new Interp();
    const env = new Env(it.global);
    env.top = () => env;
    it.run(tree, env);
    return { out: it.out.join(''), error: null };
  } catch (e) {
    const out = it?.out.join('') ?? '';
    if (e instanceof Return) return { out, error: "SyntaxError: 'return' outside function" };
    if (e instanceof Break || e instanceof Continue) return { out, error: "SyntaxError: 'break' outside loop" };
    if (e instanceof PyError) {
      const kind = /^Too/.test(e.kind) ? 'Stopped' : e.kind;
      const error = e.message ? `${kind}: ${e.message}` : kind;
      return { out, error, line: e.line ?? it?.line, tip: TIPS.find(([r]) => r.test(error))?.[1] };
    }
    return { out, error: 'Something went wrong with that program. Try a smaller step.', line: it?.line };
  }
}
/** Prints compared line by line: spaces at the end of a line and empty lines at the end don't count. */
export const tidy = (s: string) => s.split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').trimEnd();

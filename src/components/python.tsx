import React, { useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import type { Step } from '../content/types';
import { csvFile, fileInfo, FILE_NAMES } from '../python/files';
import { runPython, tidy } from '../python/interp';
import { useApp } from '../state';
import { radius, space, type } from '../theme';
import { stopSpeaking } from '../voice';
import { Chip } from './sql';
import { BigButton, Card, Feedback, Kicker, ListenButton, Mono, Txt, useAutoRead } from './ui';

// Python that runs on the phone, without internet: a code box, buttons for the pieces that are hard to find on a phone
// keyboard, and the output as real pandas prints it.

const SYMBOLS = ['print(', '(', ')', '[', ']', '{', '}', '"', "'", ':', ',', '.', '=', '==', '+', '-', '*', '/', '>', '<', '>=', '!=', '_', '#'];
const WORDS = ['for ', ' in ', 'if ', 'else:', 'def ', 'return ', 'and ', 'or ', 'not ', 'len(', 'sum(', 'round(', 'range(', 'f"{', '.append(', '.items()', 'lambda x: ', 'import pandas as pd', 'import numpy as np'];
const PANDAS = ['pd.read_csv("', '.head()', '.shape', '.groupby("', '.sum()', '.mean()', '.agg(', '.sort_values("', 'ascending=False', '.value_counts()', '.reset_index()', '.merge(', 'on="', 'how="left"', '.isna()', '.fillna(', '.dropna()', '.str.strip()', '.str.lower()', '.astype(int)', 'pd.to_datetime(', '.dt.month', '.pivot_table(', '.loc[', '.unique()', '.nunique()', '.drop_duplicates()', '.round(1)', '&', '|', '~'];

/** Enter keeps the line's spaces, and adds four after a colon: nobody should count spaces on a phone. */
function withIndent(old: string, next: string): { text: string; at: number } | null {
  if (next.length !== old.length + 1) return null;
  let i = 0;
  while (i < old.length && old[i] === next[i]) i++;
  if (next[i] !== '\n') return null;
  const line = next.slice(next.lastIndexOf('\n', i - 1) + 1, i);
  const pad = /^ */.exec(line)![0] + (/:\s*(#.*)?$/.test(line) ? '    ' : '');
  return pad ? { text: next.slice(0, i + 1) + pad + next.slice(i + 1), at: i + 1 + pad.length } : null;
}
/** Phones like to make curly quotes; Python wants straight ones. */
const straight = (s: string) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\u00a0/g, ' ');

function CodeBox({ code, setCode, onRun, starter = '', names = [], pandas, below }: { /** what the run gave: right under the button, so nobody has to look for it */ below?: React.ReactNode; code: string; setCode: (c: string) => void; onRun: () => void; starter?: string; names?: string[]; pandas: boolean }) {
  const { colors, state } = useApp();
  const [sel, setSel] = useState({ start: code.length, end: code.length });
  const [more, setMore] = useState(false);
  const size = Math.round(type.small * state.settings.textScale);
  const insert = (w: string) => {
    const next = code.slice(0, sel.start) + w + code.slice(sel.end);
    setCode(next);
    setSel({ start: sel.start + w.length, end: sel.start + w.length });
  };
  const row = (a: string[]) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {a.map((k) => (
        <Chip key={k} label={k.trim()} onPress={() => insert(k)} />
      ))}
    </View>
  );
  return (
    <View style={{ gap: space.sm }}>
      <TextInput
        value={code}
        onChangeText={(t) => {
          const s = straight(t);
          const fix = withIndent(code, s);
          setCode(fix ? fix.text : s);
          if (fix) setTimeout(() => setSel({ start: fix.at, end: fix.at }), 0);
        }}
        selection={sel}
        onSelectionChange={(e) => setSel(e.nativeEvent.selection)}
        multiline
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        placeholder="Type or tap below…"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Python code"
        style={{
          minHeight: 170,
          fontSize: size,
          lineHeight: Math.round(size * 1.5),
          fontFamily: 'monospace',
          color: colors.text,
          backgroundColor: colors.surface,
          borderColor: colors.accent,
          borderWidth: 2,
          borderRadius: radius,
          padding: 14,
          textAlignVertical: 'top',
        }}
      />
      <BigButton label="Run code" icon="play" variant="primary" onPress={onRun} />
      {below}
      <Txt v="small" color={colors.textMuted}>Tap to add</Txt>
      {names.length ? row(names) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Chip label="4 spaces" onPress={() => insert('    ')} />
        <Chip label="new line" onPress={() => insert('\n')} />
        {SYMBOLS.map((k) => (
          <Chip key={k} label={k} onPress={() => insert(k)} />
        ))}
      </View>
      {pandas ? row(PANDAS) : null}
      {more ? row(pandas ? WORDS : [...WORDS, ...PANDAS]) : null}
      <BigButton label={more ? 'Fewer words' : 'More words'} icon={more ? 'minus' : 'plus'} a11y={more ? 'Show fewer Python words' : 'Show more Python words'} onPress={() => setMore(!more)} />
      <BigButton
        label={starter ? 'Start over' : 'Clear'}
        icon="x"
        onPress={() => {
          setCode(starter);
          setSel({ start: starter.length, end: starter.length });
        }}
      />
    </View>
  );
}

/** What is in a CSV file: its columns and first rows. */
export function FileCard({ name }: { name: string }) {
  const { colors } = useApp();
  const [open, setOpen] = useState(false);
  const info = useMemo(() => fileInfo(name), [name]);
  const top = useMemo(() => (open ? csvFile(name)!.split('\n').slice(0, 5).join('\n') : ''), [open, name]);
  return (
    <Card tone="inset">
      <Kicker icon="sheet">File: {name}</Kicker>
      <Txt v="small">{info.about}</Txt>
      <Txt v="small" color={colors.textMuted}>{info.rows.toLocaleString()} rows. Columns: {info.columns.join(', ')}</Txt>
      <BigButton label={open ? 'Hide the peek' : `Peek at ${name}`} icon="eye" onPress={() => setOpen(!open)} />
      {open ? <Mono text={top} /> : null}
    </Card>
  );
}

type Result = ReturnType<typeof runPython>;
function Output({ r }: { r: Result }) {
  const { colors } = useApp();
  return (
    <>
      {r.out ? (
        <Card style={{ backgroundColor: colors.surfaceHi }}>
          <Kicker icon="next">Your code prints</Kicker>
          <Mono text={tidy(r.out)} />
        </Card>
      ) : null}
      {r.error ? (
        <Card style={{ borderColor: colors.bad, borderWidth: 3 }}>
          <Txt bold color={colors.bad}>{r.line ? `Line ${r.line} stopped the program` : 'The program stopped'}</Txt>
          <Txt>{r.error}</Txt>
          {r.tip ? <Txt color={colors.textMuted}>{r.tip}</Txt> : null}
        </Card>
      ) : null}
      {!r.out && !r.error ? (
        <Card>
          <Txt>It ran, but it printed nothing. Put the thing you want to see inside print( ).</Txt>
        </Card>
      ) : null}
    </>
  );
}

const filesIn = (code: string) => FILE_NAMES.filter((f) => code.includes(f));
/** the names she gave to things in a program, to tap instead of type */
const namesIn = (code: string) => Array.from(new Set([...code.matchAll(/^\s*([a-z_]\w*)\s*=/gim)].map((m) => m[1]))).slice(0, 8);
/** Same words and numbers in the same lines: an extra space never makes an answer wrong. */
const same = (a: string, b: string) => {
  const n = (s: string) => tidy(s).split('\n').map((l) => l.trim().replace(/\s+/g, ' ')).join('\n');
  return n(a) === n(b);
};

type Status = 'idle' | 'wrong' | 'right' | 'revealed';
export function PythonStep({ step, onAnswer, onContinue }: { step: Extract<Step, { kind: 'python' }>; onAnswer: (ok: boolean) => void; onContinue: () => void }) {
  const { colors } = useApp();
  const starter = step.starter ? step.starter + '\n' : '';
  const goal = useMemo(() => runPython(step.answer).out, [step]);
  const files = useMemo(() => filesIn(step.answer), [step]);
  const [code, setCode] = useState(starter);
  const [res, setRes] = useState<Result | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [missing, setMissing] = useState('');
  const [hint, setHint] = useState(false);
  useAutoRead(step.prompt);
  const done = status === 'right' || status === 'revealed';

  const run = (c = code, reveal = false) => {
    stopSpeaking();
    const r = runPython(c);
    setRes(r);
    setMissing('');
    if (done) return;
    if (reveal) {
      setStatus('revealed');
      onAnswer(false);
      return;
    }
    if (r.error || !same(r.out, goal)) return setStatus('wrong');
    const gone = (step.mustUse ?? []).filter((w) => !c.replace(/#.*$/gm, '').includes(w));
    if (gone.length) {
      setMissing(gone.join(' and '));
      return setStatus('wrong');
    }
    setStatus('right');
    onAnswer(true);
  };

  const below = (
    <>
      {res ? <Output r={res} /> : null}
      {status === 'wrong' && res && !res.error ? (
        <Card style={{ borderColor: colors.bad, borderWidth: 3 }}>
          <Txt bold color={colors.bad}>{missing ? 'The output is right. One more thing' : 'It ran, but that is not quite the goal'}</Txt>
          <Txt>{missing ? `Try it with ${missing}. That is what this step practices.` : 'Compare your output with the goal, line by line, and run it again.'}</Txt>
        </Card>
      ) : null}
    </>
  );
  return (
    <View style={{ gap: space.md }}>
      <Txt v="h2">{step.prompt}</Txt>
      <ListenButton text={step.prompt} />
      {files.map((f) => (
        <FileCard key={f} name={f} />
      ))}
      <Card tone="inset">
        <Kicker icon="next">It should print</Kicker>
        <Mono text={tidy(goal)} />
      </Card>
      <CodeBox code={code} setCode={setCode} onRun={() => run()} starter={starter} names={namesIn(step.starter ?? '')} pandas={step.answer.includes('pandas')} below={below} />
      {!done ? (
        <>
          {!hint ? <BigButton label="Hint" icon="bulb" onPress={() => setHint(true)} /> : null}
          {status === 'wrong' ? (
            <BigButton
              label="Show me the answer"
              icon="eye"
              onPress={() => {
                setCode(step.answer);
                run(step.answer, true);
              }}
            />
          ) : null}
        </>
      ) : null}
      {hint && !done ? (
        <Card>
          <Kicker icon="bulb">Hint</Kicker>
          <Txt>{step.hint}</Txt>
        </Card>
      ) : null}
      {done ? <Feedback correct={status === 'right'} detail={status === 'right' ? step.why : `One way to write it is in the code box now. ${step.why}`} onContinue={onContinue} /> : null}
    </View>
  );
}

const SAMPLES: { name: string; code: string }[] = [
  { name: 'Say hello', code: 'name = "Meng"\ncups = 3\nprint(f"{name} sold {cups} cups")' },
  { name: 'Loop over a list', code: 'sales = [120, 90, 150, 200]\ntotal = 0\nfor s in sales:\n    total += s\nprint("Total:", total)\nprint("Average:", total / len(sales))' },
  { name: 'Open a table', code: 'import pandas as pd\n\ndf = pd.read_csv("coffee.csv")\nprint(df.head())\nprint(df.shape)' },
  { name: 'Group and sort', code: 'import pandas as pd\n\ndf = pd.read_csv("coffee.csv")\ndf["revenue"] = df["cups"] * df["price"]\nby_drink = df.groupby("drink")["revenue"].sum()\nprint(by_drink.sort_values(ascending=False))' },
  { name: 'Join two files', code: 'import pandas as pd\n\norders = pd.read_csv("orders.csv")\ncustomers = pd.read_csv("customers.csv")\ndf = orders.merge(customers, on="customer", how="left")\nprint(df[["customer", "plan", "amount"]])' },
  { name: 'Clean messy text', code: 'import pandas as pd\n\ndf = pd.read_csv("signups.csv")\ndf["name"] = df["name"].str.strip().str.title()\ndf["city"] = df["city"].str.strip().str.title()\nprint(df)' },
];

/** Free Python: any program, on any of the files. */
export function PythonPlayground() {
  const { colors } = useApp();
  const [code, setCode] = useState(SAMPLES[2].code);
  const [res, setRes] = useState<Result | null>(null);
  const [files, setFiles] = useState(false);
  return (
    <View style={{ gap: space.md }}>
      <Txt color={colors.textMuted}>Python and pandas, right on your phone. It works offline, and you can't break anything.</Txt>
      <CodeBox code={code} setCode={setCode} onRun={() => setRes(runPython(code))} names={namesIn(code)} pandas below={res ? <Output r={res} /> : null} />
      <Kicker icon="bulb">Start from an example</Kicker>
      {SAMPLES.map((s) => (
        <BigButton
          key={s.name}
          label={s.name}
          icon="code"
          onPress={() => {
            setCode(s.code);
            setRes(runPython(s.code));
          }}
        />
      ))}
      <Kicker icon="sheet">Files you can open</Kicker>
      <Txt v="small" color={colors.textMuted}>{FILE_NAMES.length} files. Open one with pd.read_csv("name.csv").</Txt>
      <BigButton label={files ? 'Hide the files' : 'Show the files'} icon={files ? 'minus' : 'plus'} onPress={() => setFiles(!files)} />
      {files ? FILE_NAMES.map((f) => <FileCard key={f} name={f} />) : null}
      <Txt v="small" color={colors.textMuted}>This is a small Python made for learning. It knows the parts analysts use every day: lists, dictionaries, loops, functions, and pandas tables. Charts and other libraries are not in it.</Txt>
    </View>
  );
}

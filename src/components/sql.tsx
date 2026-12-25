import { stopSpeaking } from '../voice';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Step } from '../content/types';
import { DATASETS, DatasetId } from '../sql/datasets';
import { Row, runQuery, sameResult } from '../sql/db';
import { layoutSql, shortNames } from '../sql/layout';
import { RoomContext, useApp } from '../state';
import { radius, space, type } from '../theme';
import { BigButton, Card, Feedback, ListenButton, Txt, useAutoRead } from './ui';

const KEYWORDS = [
  'SELECT', '*', 'FROM', 'WHERE', '=', '>', '<', ',', "'", 'AND', 'OR',
  'ORDER BY', 'DESC', 'LIMIT', 'COUNT(*)', 'SUM(', 'AVG(', 'MAX(', 'MIN(', ')',
  'GROUP BY', 'HAVING', 'AS', 'JOIN', 'ON', 'DISTINCT',
];
/** For the later SQL lessons; tucked behind a button so the first ones stay simple. */
const MORE_KEYWORDS = [
  'LEFT JOIN', 'IN (', 'BETWEEN', 'LIKE', '%', 'IS NULL', 'IS NOT NULL', 'CASE WHEN', 'THEN', 'ELSE', 'END',
  'WITH', 'AS (', 'OVER (', 'PARTITION BY', 'ROW_NUMBER()', 'RANK()', 'LAG(', 'ROWS BETWEEN', 'PRECEDING AND CURRENT ROW', 'NOT IN (', 'ROUND(', 'COALESCE(', 'NULLIF(',
  'CAST(', 'AS INTEGER)', 'TRIM(', 'LOWER(', 'REPLACE(', 'SUBSTR(', "strftime('%Y-%m',", '100.0 *', '/', '+', '-', '>=', '<=', '<>',
];

export function Chip({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useApp();
  // a piece of code stays whole: in big text the longest ones get a little smaller
  const longest = Math.max(...label.split(' ').map((w) => w.length));
  const cap = Math.max(1, (useContext(RoomContext) - 36) / (longest * 0.602 * type.body));
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Insert ${label}`}
      style={({ pressed }) => ({
        minHeight: 52,
        minWidth: 52,
        maxWidth: '100%', // a long piece of code wraps instead of running off the page
        paddingHorizontal: 14,
        paddingVertical: 4,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 12,
        borderWidth: 2,
        borderColor: colors.border,
        backgroundColor: pressed ? colors.surfaceHi : colors.surface,
      })}
    >
      <Txt bold cap={cap} style={{ fontFamily: 'monospace' }}>{label}</Txt>
    </Pressable>
  );
}

const fmt = (v: Row[string]) =>
  v === null ? '(empty)' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v);

/** Results shown one row at a time as big cards (no wide tables). */
export function ResultsView({ rows }: { rows: Row[] }) {
  const { colors } = useApp();
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [rows]);
  if (rows.length === 0) return <Card><Txt>No rows matched.</Txt></Card>;
  const row = rows[Math.min(i, rows.length - 1)];
  const speech = Object.entries(row).map(([k, v]) => `${k}: ${fmt(v)}`).join('. ');
  return (
    <Card style={{ backgroundColor: colors.surfaceHi }}>
      <Txt bold color={colors.accent}>
        {rows.length} {rows.length === 1 ? 'row' : 'rows'}{rows.length > 1 ? `, showing row ${i + 1}` : ''}
      </Txt>
      {Object.entries(row).map(([k, v]) => (
        <View key={k} accessible accessibilityLabel={`${k}: ${v}`}>
          <Txt v="small" color={colors.textMuted}>{k}</Txt>
          <Txt bold>{fmt(v)}</Txt>
        </View>
      ))}
      {rows.length > 1 ? (
        <View style={{ gap: space.sm }}>
          <BigButton label="Next row" icon="↓" disabled={i >= rows.length - 1} onPress={() => setI(i + 1)} />
          <BigButton label="Previous row" icon="↑" disabled={i === 0} onPress={() => setI(i - 1)} />
        </View>
      ) : null}
      <ListenButton text={speech} />
    </Card>
  );
}

/** The tables of a dataset: size, columns, handy values, and a peek at the first rows. */
export function TablesCard({ dataset }: { dataset: DatasetId }) {
  const { colors } = useApp();
  const d = DATASETS[dataset];
  const [peek, setPeek] = useState<{ table: string; rows: Row[] } | null>(null);
  useEffect(() => setPeek(null), [dataset]);
  const show = async (table: string) => {
    if (peek?.table === table) return setPeek(null);
    const res = await runQuery(`SELECT * FROM ${table} LIMIT 3`, dataset);
    if (res.ok) setPeek({ table, rows: res.rows });
  };
  return (
    <Card>
      <Txt v="small" color={colors.textMuted}>{d.title}</Txt>
      {d.tables.map((t) => (
        <View key={t.name} style={{ gap: space.xs }}>
          <Txt bold color={colors.accent}>Table: {t.name} ({t.rows.toLocaleString()} rows)</Txt>
          <Txt>Columns: {t.columns.join(', ')}</Txt>
          {t.note ? <Txt v="small" color={colors.textMuted}>{t.note}</Txt> : null}
          <BigButton
            label={peek?.table === t.name ? 'Hide the peek' : `Peek at ${t.name}`}
            icon="database"
            a11y={peek?.table === t.name ? `Hide the first rows of ${t.name}` : `Show the first 3 rows of ${t.name}`}
            onPress={() => show(t.name)}
          />
          {peek?.table === t.name ? <ResultsView rows={peek.rows} /> : null}
        </View>
      ))}
    </Card>
  );
}

/** Big query box + tap-to-insert keywords, table and column names. */
export function SqlEditor({
  dataset,
  query,
  setQuery,
  onRun,
  extraButtons,
  starter = '',
  short = [],
}: {
  dataset: DatasetId;
  query: string;
  setQuery: (q: string) => void;
  onRun: () => void;
  extraButtons?: React.ReactNode;
  /** The given start of the query, if there is one: "Start over" goes back to it. */
  starter?: string;
  /** Short table names like "p.", to tap in front of a column. */
  short?: string[];
}) {
  const { colors, state } = useApp();
  const [sel, setSel] = useState({ start: query.length, end: query.length });
  const [more, setMore] = useState(false);
  const names = DATASETS[dataset].tables.flatMap((t) => [t.name, ...t.columns]);
  const uniqueNames = names.filter((n, i) => names.indexOf(n) === i);

  const insert = (word: string) => {
    const before = query.slice(0, sel.start);
    const after = query.slice(sel.end);
    const glue = before && !/[\s(.]$/.test(before) && !/^[,)]/.test(word) ? ' ' : '';
    const text = glue + word + (/[('.]$/.test(word) ? '' : ' ');
    const next = before + text + after;
    const pos = before.length + text.length;
    setQuery(next);
    setSel({ start: pos, end: pos });
  };
  const deleteWord = () => {
    const trimmed = query.replace(/\s*\S+\s*$/, '');
    setQuery(trimmed ? trimmed + ' ' : '');
    setSel({ start: trimmed.length + 1, end: trimmed.length + 1 });
  };

  const size = type.body * state.settings.textScale;
  return (
    <View style={{ gap: space.sm }}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        selection={sel}
        onSelectionChange={(e) => setSel(e.nativeEvent.selection)}
        multiline
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        placeholder="Type or tap below…"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="SQL query"
        style={{
          minHeight: 120,
          fontSize: size,
          lineHeight: Math.round(size * 1.4),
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
      <BigButton label="Run query" icon="▶" variant="primary" onPress={onRun} />
      {extraButtons}
      <Txt v="small" color={colors.textMuted}>Tap to add</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {short.map((n) => (
          <Chip key={'s' + n} label={n} onPress={() => insert(n)} />
        ))}
        {uniqueNames.map((n) => (
          <Chip key={'n' + n} label={n} onPress={() => insert(n)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {[...KEYWORDS, ...(more ? MORE_KEYWORDS : [])].map((k) => (
          <Chip key={k} label={k} onPress={() => insert(k)} />
        ))}
      </View>
      <BigButton label={more ? 'Fewer words' : 'More words'} icon={more ? 'minus' : 'plus'} onPress={() => setMore(!more)} a11y={more ? 'Show fewer SQL words' : 'Show more SQL words, like LEFT JOIN, CASE and OVER'} />
      <View style={{ gap: space.sm }}>
        <BigButton label="Delete last word" icon="⌫" onPress={deleteWord} />
        <BigButton label={starter ? 'Start over' : 'Clear'} icon="✕" onPress={() => { setQuery(starter); setSel({ start: starter.length, end: starter.length }); }} />
      </View>
    </View>
  );
}

type Status = 'idle' | 'wrong' | 'right' | 'revealed';

export function SqlStep({
  step,
  onAnswer,
  onContinue,
}: {
  step: Extract<Step, { kind: 'sql' }>;
  onAnswer: (ok: boolean) => void;
  onContinue: () => void;
}) {
  const { colors } = useApp();
  const starter = useMemo(() => (step.starter ? layoutSql(step.starter) : ''), [step]);
  const answer = useMemo(() => layoutSql(step.answer), [step]);
  const [query, setQuery] = useState(starter);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [showHint, setShowHint] = useState(false);
  useAutoRead(step.prompt);

  const run = async (q = query, reveal = false) => {
    stopSpeaking();
    const res = await runQuery(q, step.dataset);
    if (!res.ok) {
      setError(res.error);
      setRows(null);
      return;
    }
    setError(null);
    setRows(res.rows);
    if (status === 'right' || status === 'revealed') return;
    if (reveal) {
      setStatus('revealed');
      onAnswer(false);
      return;
    }
    const exp = await runQuery(step.answer, step.dataset);
    if (exp.ok && sameResult(res.rows, exp.rows, /order\s+by/i.test(step.answer))) {
      setStatus('right');
      onAnswer(true);
    } else setStatus('wrong');
  };

  const done = status === 'right' || status === 'revealed';
  return (
    <View style={{ gap: space.md }}>
      <Txt v="h2">{step.prompt}</Txt>
      <ListenButton text={step.prompt} />
      <TablesCard dataset={step.dataset} />
      <SqlEditor
        dataset={step.dataset}
        query={query}
        setQuery={setQuery}
        onRun={() => run()}
        starter={starter}
        short={shortNames(step.answer)}
        extraButtons={
          !done ? (
            <View style={{ gap: space.sm }}>
              {!showHint ? <BigButton label="Hint" icon="💡" onPress={() => setShowHint(true)} /> : null}
              {status === 'wrong' ? (
                <BigButton
                  label="Show me the answer"
                  icon="👀"
                  onPress={() => {
                    setQuery(answer);
                    run(answer, true);
                  }}
                />
              ) : null}
            </View>
          ) : null
        }
      />
      {showHint ? (
        <Card>
          <Txt bold color={colors.accent}>💡 Hint</Txt>
          <Txt>{step.hint}</Txt>
        </Card>
      ) : null}
      {error ? (
        <Card style={{ borderColor: colors.bad, borderWidth: 3 }}>
          <Txt bold color={colors.bad}>✗ Error</Txt>
          <Txt>{error}</Txt>
        </Card>
      ) : null}
      {status === 'wrong' && rows ? (
        <Card style={{ borderColor: colors.bad, borderWidth: 3 }}>
          <Txt bold color={colors.bad}>✗ It ran, but that's not quite the answer</Txt>
          <Txt>Look at your results below, tweak the query, and run it again.</Txt>
        </Card>
      ) : null}
      {rows ? <ResultsView rows={rows} /> : null}
      {done ? (
        <Feedback
          correct={status === 'right'}
          detail={status === 'right' ? step.why : `One way to write it is in the query box now. ${step.why}`}
          onContinue={onContinue}
        />
      ) : null}
    </View>
  );
}

/** Free-play SQL on any dataset, no right or wrong answers. */
export function SqlPlayground() {
  const [dataset, setDataset] = useState<DatasetId>('coffee');
  const [query, setQuery] = useState('SELECT * FROM sales');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { colors } = useApp();
  const run = async () => {
    const res = await runQuery(query, dataset);
    if (res.ok) {
      setRows(res.rows);
      setError(null);
    } else {
      setError(res.error);
      setRows(null);
    }
  };
  return (
    <View style={{ gap: space.md }}>
      <Txt bold>Pick a dataset</Txt>
      {(Object.keys(DATASETS) as DatasetId[]).map((id) => (
        <BigButton
          key={id}
          label={DATASETS[id].title}
          icon={id === dataset ? '●' : '○'}
          state={id === dataset ? 'selected' : 'normal'}
          onPress={() => {
            setDataset(id);
            setQuery(`SELECT * FROM ${DATASETS[id].tables[0].name}`);
            setRows(null);
            setError(null);
          }}
        />
      ))}
      <TablesCard dataset={dataset} />
      <SqlEditor dataset={dataset} query={query} setQuery={setQuery} onRun={run} />
      {error ? (
        <Card style={{ borderColor: colors.bad, borderWidth: 3 }}>
          <Txt bold color={colors.bad}>✗ Error</Txt>
          <Txt>{error}</Txt>
        </Card>
      ) : null}
      {rows ? <ResultsView rows={rows} /> : null}
    </View>
  );
}

import React, { useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Icon, IconName } from '../components/Icon';
import { TINTS, Tile } from '../components/kit';
import { MascotSays } from '../components/Mascot';
import { SheetTable } from '../components/sheet';
import { Chip, SqlPlayground } from '../components/sql';
import { BigButton, Card, Kicker, Screen, TopBar, Txt } from '../components/ui';
import { lessonById } from '../content';
import { isQuestion, ReviewItem, shuffle } from '../engine';
import { Go } from '../nav';
import { columnLetter, evalFormula, FormulaError, formatValue, gridFrom, Scalar } from '../sheet/formula';
import { useApp } from '../state';
import { radius, space, type } from '../theme';

type LabTab = 'hub' | 'sheet' | 'sql' | TrackId;
type TrackId = 'excel' | 'sqlTrack' | 'python' | 'bi' | 'stats' | 'cases';

type Track = {
  id: TrackId;
  title: string;
  sub: string;
  icon: IconName;
  tint: string;
  blurb: string;
  lessonIds: string[];
};

const TRACKS: Track[] = [
  {
    id: 'excel',
    title: 'Excel & Sheets Lab',
    sub: 'Pivots, XLOOKUP, INDEX/MATCH, Cohorts',
    icon: 'sheet',
    tint: TINTS.mint,
    blurb: 'Master Pivot Tables, weighted averages, XLOOKUP, two-way INDEX + MATCH, SUMIFS, and cohort retention matrices.',
    lessonIds: ['da01', 'da02', 'da05', 'da06', 'da07', 'da08'],
  },
  {
    id: 'sqlTrack',
    title: 'SQL & Interviews',
    sub: 'Joins, CTEs, Windows, dbt quality',
    icon: 'database',
    tint: TINTS.sky,
    blurb: 'Write real SQLite queries: LEFT JOIN anti-joins, CASE WHEN pivots, multi-step CTEs, ROW_NUMBER / RANK / LAG windows, and live interview screens.',
    lessonIds: ['da12', 'da13', 'da14', 'da15', 'da23', 'da24', 'da33', 'da34'],
  },
  {
    id: 'python',
    title: 'Python, pandas & Polars',
    sub: 'DataFrames, merges, cleaning, lazy mode',
    icon: 'code',
    tint: TINTS.lavender,
    blurb: 'Build and debug pandas & Polars pipelines: boolean masks, .loc, named .agg(), fan-out safe merges, string/date cleaning, and scan_csv.',
    lessonIds: ['da18', 'da19', 'da20', 'da21', 'da22'],
  },
  {
    id: 'bi',
    title: 'Power BI, Tableau & Charts',
    sub: 'Star Schema, DAX, Power Query, LODs',
    icon: 'chart',
    tint: TINTS.butter,
    blurb: 'Design Star Schemas, unpivot wide spreadsheets in Power Query, write DAX measures (CALCULATE, DIVIDE, ALL, SUMX), build Tableau FIXED LODs, and fix misleading charts.',
    lessonIds: ['da16', 'da17', 'da25', 'da26', 'da27', 'da28', 'da29'],
  },
  {
    id: 'stats',
    title: 'Stats & A/B Testing',
    sub: 'IQR, Z-scores, p-values, 95% CIs, SRM',
    icon: 'flask',
    tint: TINTS.pink,
    blurb: 'Tackle skewed distributions, Z-score anomaly detection, Simpson\'s paradox, live 1,580-row SQL A/B test readouts, confidence intervals, and Sample Ratio Mismatch.',
    lessonIds: ['da09', 'da10', 'da11', 'da31', 'da32'],
  },
  {
    id: 'cases',
    title: 'Business Cases & Strategy',
    sub: 'KPI trees, metric drops, Diff-in-Diff, NRR',
    icon: 'bulb',
    tint: TINTS.peach,
    blurb: 'Practice real analyst case interviews, funnel root-cause diagnostics, auditing AI-generated queries, Difference-in-Differences, and Net Revenue Retention.',
    lessonIds: ['da03', 'da04', 'da30', 'da35', 'da36', 'da37'],
  },
];

const SANDBOX_SHEETS: {
  id: string;
  title: string;
  table: (string | number)[][];
  examples: [string, string][];
}[] = [
  {
    id: 'cafe',
    title: 'Café Branch Sales',
    table: [
      ['SKU', 'Drink', 'Branch', 'Cups', 'UnitCost', 'UnitPrice'],
      ['D01', 'Iced Latte', 'Taguig', 120, 48, 145],
      ['D02', 'Matcha', 'Taguig', 85, 62, 175],
      ['D03', 'Cold Brew', 'Cubao', 95, 45, 160],
      ['D04', 'Iced Latte', 'Cubao', 140, 48, 145],
      ['D05', 'Mocha', 'Malabon', 70, 55, 165],
    ],
    examples: [
      ['Total revenue', '=SUMPRODUCT(D2:D6,F2:F6)'],
      ['Taguig cups', '=SUMIFS(D2:D6,C2:C6,"Taguig")'],
      ['Lookup D03 price', '=XLOOKUP("D03",A2:A6,F2:F6)'],
      ['Median cups', '=MEDIAN(D2:D6)'],
    ],
  },
  {
    id: 'ecom',
    title: 'E-Commerce Funnel',
    table: [
      ['Channel', 'Spend', 'Visitors', 'Orders', 'Revenue'],
      ['Search', 18000, 4200, 294, 88200],
      ['Instagram', 24000, 6000, 240, 62400],
      ['Email', 3000, 1500, 180, 57600],
      ['Referral', 5000, 1100, 132, 42240],
    ],
    examples: [
      ['Overall conv rate', '=ROUND(SUM(D2:D5)/SUM(C2:C5),4)'],
      ['Search ROAS', '=E2/B2'],
      ['Weighted AOV', '=ROUND(SUM(E2:E5)/SUM(D2:D5),2)'],
      ['Spend vs Orders r', '=ROUND(CORREL(B2:B5,D2:D5),2)'],
    ],
  },
  {
    id: 'saas',
    title: 'SaaS Cohort MRR',
    table: [
      ['Month', 'StartMRR', 'Expansion', 'Contraction', 'Churn'],
      ['Jan', 100000, 14000, 3000, 5000],
      ['Feb', 106000, 18000, 4000, 5300],
      ['Mar', 114700, 21000, 3500, 4800],
    ],
    examples: [
      ['Mar Ending MRR', '=B4+C4-D4-E4'],
      ['Mar NRR ratio', '=ROUND((B4+C4-D4-E4)/B4,3)'],
      ['Q1 Total Expansion', '=SUM(C2:C4)'],
      ['Avg monthly churn', '=ROUND(AVERAGE(E2:E4),0)'],
    ],
  },
];

const QUICK_FUNCS = ['SUM(', 'SUMIFS(', 'COUNTIFS(', 'AVERAGE(', 'MEDIAN(', 'XLOOKUP(', 'INDEX(', 'MATCH(', 'SUMPRODUCT(', 'ROUND(', 'IF(', 'STDEV(', 'CORREL('];
const QUICK_SYMS = ['=', '(', ')', ',', ':', '"', '*', '/', '+', '-'];

function SpreadsheetSandbox() {
  const { colors, state } = useApp();
  const [sheetIdx, setSheetIdx] = useState(0);
  const active = SANDBOX_SHEETS[sheetIdx];
  const [f, setF] = useState(active.examples[0][1]);
  const grid = useMemo(() => gridFrom(active.table), [active]);

  const rows = active.table.length;
  const cols = active.table[0].length;
  const ranges = Array.from({ length: cols }, (_, c) => `${columnLetter(c)}2:${columnLetter(c)}${rows}`);

  let evaluated: { ok: true; val: Scalar } | { ok: false; err: string };
  try {
    evaluated = { ok: true, val: evalFormula(f, grid) };
  } catch (e) {
    evaluated = { ok: false, err: e instanceof FormulaError ? `${e.code} ${e.message}` : 'Check formula syntax.' };
  }

  const size = type.h2 * state.settings.textScale;

  return (
    <View style={{ gap: space.md }}>
      <MascotSays mood="happy" size={105}>
        <Txt>Pick a business sheet, tap a sample formula or type your own, and test real Excel & Google Sheets functions live!</Txt>
      </MascotSays>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {SANDBOX_SHEETS.map((s, idx) => (
          <BigButton
            key={s.id}
            label={s.title}
            state={idx === sheetIdx ? 'selected' : 'normal'}
            icon={idx === sheetIdx ? 'check' : 'sheet'}
            onPress={() => {
              setSheetIdx(idx);
              setF(s.examples[0][1]);
            }}
          />
        ))}
      </View>

      <SheetTable table={active.table} />

      <Card tone="hero">
        <Kicker icon="next">Live formula output</Kicker>
        {evaluated.ok ? (
          <Txt v="h1" color={colors.good} style={{ fontFamily: 'monospace' }}>
            {formatValue(evaluated.val)}
          </Txt>
        ) : (
          <Txt bold color={colors.bad}>
            {evaluated.err}
          </Txt>
        )}
      </Card>

      <TextInput
        value={f}
        onChangeText={(t) => setF(t.startsWith('=') ? t : '=' + t)}
        autoCapitalize="characters"
        autoCorrect={false}
        spellCheck={false}
        accessibilityLabel="Sandbox spreadsheet formula"
        style={{
          minHeight: 68,
          fontSize: size,
          fontFamily: 'monospace',
          color: colors.text,
          backgroundColor: colors.surface,
          borderColor: colors.accent,
          borderWidth: 3,
          borderRadius: radius,
          padding: 14,
        }}
      />

      <Card tone="inset">
        <Kicker icon="sparkle">Try an analyst formula</Kicker>
        <View style={{ gap: 8 }}>
          {active.examples.map(([label, expr]) => (
            <Pressable
              key={label}
              onPress={() => setF(expr)}
              accessibilityRole="button"
              accessibilityLabel={`${label}: ${expr}`}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 12,
                borderRadius: 12,
                backgroundColor: f === expr ? colors.brandSoft : colors.surface,
                borderWidth: 1.5,
                borderColor: f === expr ? colors.brand : colors.border,
              }}
            >
              <Txt v="small" bold color={colors.accent}>
                {label}
              </Txt>
              <Txt v="small" style={{ fontFamily: 'monospace' }}>
                {expr}
              </Txt>
            </Pressable>
          ))}
        </View>
      </Card>

      <Txt v="small" color={colors.textMuted}>Tap to append to formula</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {QUICK_FUNCS.map((fn) => (
          <Chip key={fn} label={fn} onPress={() => setF((cur) => cur + fn)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {ranges.map((r) => (
          <Chip key={r} label={r} onPress={() => setF((cur) => cur + r)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {QUICK_SYMS.map((sym) => (
          <Chip key={sym} label={sym} onPress={() => setF((cur) => (sym === '=' ? '=' : cur + sym))} />
        ))}
      </View>
      <BigButton label="Clear to =" icon="erase" onPress={() => setF('=')} />
    </View>
  );
}

function buildDrillItems(lessonIds: string[], count = 5): ReviewItem[] {
  const pool: ReviewItem[] = [];
  for (const id of lessonIds) {
    const l = lessonById(id);
    if (!l) continue;
    l.steps.forEach((step, idx) => {
      if (isQuestion(step)) pool.push({ kind: 'step', key: `lab-${id}-${idx}`, step });
    });
  }
  return shuffle(pool).slice(0, count);
}

export function AnalystLabScreen({ go }: { go: Go }) {
  const { state, colors } = useApp();
  const [tab, setTab] = useState<LabTab>('hub');

  const activeTrack = TRACKS.find((t) => t.id === tab);

  if (tab === 'sheet') {
    return (
      <Screen>
        <TopBar onBack={() => setTab('hub')} backLabel="Analyst Lab" />
        <Txt v="h1">Spreadsheet Sandbox</Txt>
        <SpreadsheetSandbox />
      </Screen>
    );
  }

  if (tab === 'sql') {
    return (
      <Screen>
        <TopBar onBack={() => setTab('hub')} backLabel="Analyst Lab" />
        <Txt v="h1">SQL Playground</Txt>
        <SqlPlayground />
      </Screen>
    );
  }

  if (activeTrack) {
    const lessons = activeTrack.lessonIds.map((id) => lessonById(id)).filter((l): l is NonNullable<typeof l> => !!l);
    const doneInTrack = lessons.filter((l) => state.completed.includes(l.id)).length;
    return (
      <Screen>
        <TopBar onBack={() => setTab('hub')} backLabel="Analyst Lab" />
        <Card tone="hero">
          <Kicker icon={activeTrack.icon}>Skill Track · {doneInTrack} of {lessons.length} mastered</Kicker>
          <Txt v="h1">{activeTrack.title}</Txt>
          <Txt>{activeTrack.blurb}</Txt>
          <BigButton
            label="Quick 5-question hands-on drill"
            icon="bolt"
            variant="primary"
            onPress={() => {
              const items = buildDrillItems(activeTrack.lessonIds, 5);
              if (items.length) go({ name: 'review', items, then: null, mode: 'practice' });
            }}
          />
        </Card>
        <Kicker icon="book">Hands-on labs in this track (open anytime)</Kicker>
        {lessons.map((l) => {
          const done = state.completed.includes(l.id);
          return (
            <BigButton
              key={l.id}
              label={l.title}
              sub={`${l.minutes} min${done ? ' · Completed ✓' : ' · Ready to play'}`}
              icon={done ? 'check' : activeTrack.icon}
              state={done ? 'correct' : 'normal'}
              onPress={() => go({ name: 'lesson', id: l.id, xpSoFar: 0 })}
            />
          );
        })}
      </Screen>
    );
  }

  const allLabIds = TRACKS.flatMap((t) => t.lessonIds);
  const doneLabs = allLabIds.filter((id) => state.completed.includes(id)).length;

  return (
    <Screen>
      <TopBar onBack={() => go({ name: 'home' })} backLabel="Home" />
      <Txt v="h1">Analyst Lab</Txt>
      <Txt color={colors.textMuted}>
        Hands-on tool sandboxes, technical interview drills, and job-ready Data Analyst labs—all unlocked anytime ({doneLabs} of {allLabIds.length} labs completed).
      </Txt>

      <Card tone="hero">
        <Kicker icon="bolt">Mixed Analyst Interview Drill</Kicker>
        <Txt bold>5 random hands-on challenges across Excel, SQL, pandas, Power BI, Tableau & Stats</Txt>
        <BigButton
          label="Start mixed analyst drill"
          icon="play"
          variant="primary"
          onPress={() => {
            const items = buildDrillItems(allLabIds, 5);
            if (items.length) go({ name: 'review', items, then: null, mode: 'practice' });
          }}
        />
      </Card>

      <Kicker icon="flask">Live Sandboxes</Kicker>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        <Tile
          icon="sheet"
          title="Spreadsheet Sandbox"
          sub="Test XLOOKUP, SUMIFS & formulas"
          tint={TINTS.mint}
          onPress={() => setTab('sheet')}
        />
        <Tile
          icon="database"
          title="SQL Playground"
          sub="Query 8 real SQLite databases"
          tint={TINTS.sky}
          onPress={() => setTab('sql')}
        />
      </View>

      <Kicker icon="star">Job-Ready Analyst Skill Tracks</Kicker>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {TRACKS.map((tr) => {
          const done = tr.lessonIds.filter((id) => state.completed.includes(id)).length;
          return (
            <Tile
              key={tr.id}
              icon={tr.icon}
              title={tr.title}
              sub={`${tr.sub} · ${done}/${tr.lessonIds.length}`}
              tint={tr.tint}
              onPress={() => setTab(tr.id)}
            />
          );
        })}
      </View>
    </Screen>
  );
}

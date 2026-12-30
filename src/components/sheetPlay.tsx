import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { columnLetter, evalFormula, FormulaError, formatValue, Grid, Scalar, SUPPORTED_FUNCTIONS } from '../sheet/formula';
import { useApp } from '../state';
import { fonts, radius, space, type } from '../theme';
import { Chip } from './sql';
import { BigButton, Card, Kicker, realScale, Txt } from './ui';

// A small spreadsheet of her own: tap a cell, type a value or a formula, and everything that depends on it changes.

const COLS = 7;
const ROWS = 14;
type Cells = Record<string, string>;
const sample = (rows: (string | number)[][]): Cells => {
  const c: Cells = {};
  rows.forEach((r, y) => r.forEach((v, x) => v !== '' && (c[columnLetter(x) + (y + 1)] = String(v))));
  return c;
};
const SAMPLES: { name: string; try: string; cells: Cells }[] = [
  {
    name: 'Coffee week',
    try: 'Column D multiplies cups by price. Change a number in column B and watch the total move. Then try =SUMIF(A2:A8,"Latte",D2:D8) in an empty cell.',
    cells: sample([['Drink', 'Cups', 'Price', 'Revenue'], ['Latte', 12, 120, '=B2*C2'], ['Mocha', 7, 145, '=B3*C3'], ['Tea', 5, 80, '=B4*C4'], ['Latte', 9, 120, '=B5*C5'], ['Espresso', 14, 90, '=B6*C6'], ['Tea', 8, 80, '=B7*C7'], ['Mocha', 6, 145, '=B8*C8'], ['', '', 'Total', '=SUM(D2:D8)']]),
  },
  {
    name: 'Monthly budget',
    try: 'Column D shows what is left. Try =IF(D2<0,"Over","OK") in E2, or find the biggest expense with =MAX(C2:C7).',
    cells: sample([['Item', 'Plan', 'Spent', 'Left'], ['Rent', 9000, 9000, '=B2-C2'], ['Food', 6000, 6850, '=B3-C3'], ['Transport', 2500, 1900, '=B4-C4'], ['Phone', 800, 799, '=B5-C5'], ['Cat food', 1200, 1430, '=B6-C6'], ['Fun', 2000, 1600, '=B7-C7'], ['Total', '=SUM(B2:B7)', '=SUM(C2:C7)', '=SUM(D2:D7)']]),
  },
  {
    name: 'Look up a price',
    try: 'F2 finds the price of the product in E2. Type another product in E2. Then try the same with =INDEX(B2:B6,MATCH(E2,A2:A6,0)).',
    cells: sample([['Product', 'Price', 'Stock', '', 'Find', 'Price'], ['Yarn', 45, 30, '', 'Bell', '=XLOOKUP(E2,A2:A6,B2:B6,"Not found")'], ['Bell', 25, 12], ['Bowl', 120, 8], ['Brush', 95, 15], ['Bed', 850, 3]]),
  },
  {
    name: 'Messy names',
    try: 'Column C cleans the text in column A. Try =COUNTIF(D2:D6,"taguig") and =LEN(A2)-LEN(TRIM(A2)) to count the extra spaces.',
    cells: sample([['Name', 'City', 'Clean name', 'Clean city'], ['  ana cruz ', 'Taguig ', '=PROPER(TRIM(A2))', '=LOWER(TRIM(B2))'], ['BEN REYES', 'taguig', '=PROPER(TRIM(A3))', '=LOWER(TRIM(B3))'], ['cleo  tan', 'MAKATI', '=PROPER(TRIM(A4))', '=LOWER(TRIM(B4))'], ['Dev lim ', 'Manila', '=PROPER(TRIM(A5))', '=LOWER(TRIM(B5))'], [' ella go', 'Taguig', '=PROPER(TRIM(A6))', '=LOWER(TRIM(B6))']]),
  },
  { name: 'Empty sheet', try: 'Tap A1 and start typing. A formula starts with =.', cells: {} },
];

type Out = { v: Scalar | null; error?: string };
/** Works out every cell. A formula waits until the cells it needs are ready; a circle never is. */
export function calc(cells: Cells): Record<string, Out> {
  const out: Record<string, Out> = {};
  const grid: Grid = {};
  const waiting: [string, string, string[]][] = [];
  for (const [k, raw] of Object.entries(cells)) {
    if (raw.startsWith('=') && raw.length > 1) {
      const body = raw.replace(/"[^"]*"/g, '').toUpperCase();
      const need = new Set<string>();
      for (const m of body.matchAll(/\$?([A-Z]{1,2})\$?(\d+)(?::\$?([A-Z]{1,2})\$?(\d+))?/g)) {
        const n = (s: string) => [...s].reduce((t, ch) => t * 26 + ch.charCodeAt(0) - 64, 0);
        const [x0, x1] = [n(m[1]), n(m[3] ?? m[1])].sort((a, b) => a - b);
        const [y0, y1] = [+m[2], +(m[4] ?? m[2])].sort((a, b) => a - b);
        for (let x = x0; x <= Math.min(x1, 60); x++) for (let y = y0; y <= Math.min(y1, 400); y++) need.add(columnLetter(x - 1) + y);
      }
      waiting.push([k, raw, [...need]]);
    } else {
      const t = raw.trim();
      const v: Scalar = t !== '' && !Number.isNaN(Number(t)) ? Number(t) : raw;
      grid[k] = v;
      out[k] = { v };
    }
  }
  const pending = new Map(waiting.map((w) => [w[0], w]));
  let moved = true;
  while (moved && pending.size) {
    moved = false;
    for (const [k, [, raw, need]] of pending) {
      if (need.some((n) => pending.has(n))) continue;
      const broken = need.find((n) => out[n]?.error);
      try {
        if (broken) throw new FormulaError('#REF!', `${broken} has a problem. Fix that one first.`);
        const v = evalFormula(raw, grid);
        grid[k] = v;
        out[k] = { v };
      } catch (e) {
        out[k] = { v: null, error: e instanceof FormulaError ? `${e.code} ${e.message}` : 'Something is wrong with this formula.' };
      }
      pending.delete(k);
      moved = true;
    }
  }
  for (const k of pending.keys()) out[k] = { v: null, error: '#CIRCULAR This formula needs its own answer. Point it at other cells.' };
  return out;
}

const FUNCS = ['SUM(', 'AVERAGE(', 'COUNTIF(', 'SUMIF(', 'IF(', 'XLOOKUP(', 'MAX(', 'MIN(', 'ROUND(', 'TRIM('];
const SIGNS = ['=', '(', ')', ',', ':', '"', '$', '+', '-', '*', '/', '&', '>', '<'];

export function SheetPlayground() {
  const { colors, state } = useApp();
  const [which, setWhich] = useState(0);
  const [cells, setCells] = useState<Cells>(SAMPLES[0].cells);
  const [at, setAt] = useState('D2');
  const [draft, setDraft] = useState(SAMPLES[0].cells.D2 ?? '');
  const [sel, setSel] = useState({ start: draft.length, end: draft.length });
  const [all, setAll] = useState(false);
  const out = useMemo(() => calc(cells), [cells]);
  const k = realScale(state.settings.textScale);
  const [cw, ch] = [Math.round(104 * Math.min(1.7, k)), Math.round(50 * Math.min(1.6, k))];
  const size = type.h2 * state.settings.textScale * 0.9;

  const put = (key: string, text: string) =>
    setCells((c) => {
      const n = { ...c };
      if (text === '') delete n[key];
      else n[key] = text;
      return n;
    });
  const pick = (key: string) => {
    // while she writes a formula, a tap on another cell adds that cell, like in a real spreadsheet
    if (draft.startsWith('=') && draft !== (cells[at] ?? '') && /[=(,:+\-*/&<>]$/.test(draft.slice(0, sel.start)) && key !== at) return insert(key);
    if (draft !== (cells[at] ?? '')) put(at, draft);
    setAt(key);
    const t = cells[key] ?? '';
    setDraft(t);
    setSel({ start: t.length, end: t.length });
  };
  const insert = (w: string) => {
    const t = draft.slice(0, sel.start) + w + draft.slice(sel.end);
    setDraft(t);
    setSel({ start: sel.start + w.length, end: sel.start + w.length });
  };
  const load = (i: number) => {
    setWhich(i);
    setCells(SAMPLES[i].cells);
    const a = i === 4 ? 'A1' : 'D2';
    const t = SAMPLES[i].cells[a] ?? '';
    setAt(a);
    setDraft(t);
    setSel({ start: t.length, end: t.length });
  };
  const shown = (key: string) => {
    const o = out[key];
    return !o ? '' : o.error ? o.error.split(' ')[0] : formatValue(o.v!);
  };
  const now = out[at];
  const box = { width: cw, height: ch, borderRightWidth: 1, borderBottomWidth: 1, borderColor: colors.border, justifyContent: 'center' as const, paddingHorizontal: 8 };
  return (
    <View style={{ gap: space.md }}>
      <Txt color={colors.textMuted}>Your own little spreadsheet. Tap a cell, change it, press Enter.</Txt>
      <Card tone="inset">
        <Kicker icon="bulb">Try this</Kicker>
        <Txt>{SAMPLES[which].try}</Txt>
      </Card>
      <Txt bold>Cell {at}{now && !now.error && cells[at]?.startsWith('=') ? ` gives ${formatValue(now.v!)}` : ''}</Txt>
      <TextInput
        value={draft}
        onChangeText={(t) => setDraft(t.replace(/[“”]/g, '"'))}
        selection={sel}
        onSelectionChange={(e) => setSel(e.nativeEvent.selection)}
        onSubmitEditing={() => put(at, draft)}
        submitBehavior="submit"
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        placeholder="A value, or a formula like =SUM(B2:B8)"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={`Cell ${at}`}
        style={{ minHeight: 66, fontSize: size, fontFamily: 'monospace', color: colors.text, backgroundColor: colors.surface, borderColor: colors.accent, borderWidth: 3, borderRadius: radius, padding: 12 }}
      />
      <BigButton label={`Enter it in ${at}`} icon="check" variant="primary" onPress={() => put(at, draft)} />
      {now?.error && draft === (cells[at] ?? '') ? (
        <Card style={{ borderColor: colors.bad, borderWidth: 3 }}>
          <Txt bold color={colors.bad}>{now.error}</Txt>
        </Card>
      ) : null}
      <View style={{ borderWidth: 2, borderColor: colors.border, borderRadius: 14, overflow: 'hidden', backgroundColor: colors.surface }}>
        <ScrollView horizontal nestedScrollEnabled>
          <View>
            <View style={{ flexDirection: 'row', backgroundColor: colors.brandSoft }}>
              <View style={{ ...box, width: 44 }} />
              {Array.from({ length: COLS }, (_, x) => (
                <View key={x} style={box}>
                  <Txt v="small" bold center>{columnLetter(x)}</Txt>
                </View>
              ))}
            </View>
            {Array.from({ length: ROWS }, (_, y) => (
              <View key={y} style={{ flexDirection: 'row' }}>
                <View style={{ ...box, width: 44, backgroundColor: colors.brandSoft }}>
                  <Txt v="small" bold center>{y + 1}</Txt>
                </View>
                {Array.from({ length: COLS }, (_, x) => {
                  const key = columnLetter(x) + (y + 1);
                  const on = key === at;
                  const o = out[key];
                  const num = typeof o?.v === 'number';
                  return (
                    <Pressable
                      key={x}
                      onPress={() => pick(key)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      accessibilityLabel={`${key}: ${shown(key) || 'empty'}`}
                      style={{ ...box, borderColor: on ? colors.accent : colors.border, borderWidth: on ? 3 : 0, borderRightWidth: on ? 3 : 1, borderBottomWidth: on ? 3 : 1, backgroundColor: on ? colors.surfaceHi : cells[key]?.startsWith('=') ? colors.brandSoft : colors.surface }}
                    >
                      <Text numberOfLines={1} style={{ fontSize: type.small * state.settings.textScale, color: o?.error ? colors.bad : colors.text, textAlign: num ? 'right' : 'left', fontFamily: y === 0 ? fonts.bold : fonts.body }}>{shown(key)}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
      <Txt v="small" color={colors.textMuted}>Tinted cells hold a formula. While you write one, tap a cell to add it.</Txt>
      <Txt v="small" color={colors.textMuted}>Tap to add</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {SIGNS.map((x) => (
          <Chip key={x} label={x} onPress={() => insert(x)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(all ? [...SUPPORTED_FUNCTIONS].sort().map((f) => `${f}(`) : FUNCS).map((x) => (
          <Chip key={x} label={x} onPress={() => insert(x)} />
        ))}
      </View>
      <BigButton label={all ? 'Fewer functions' : `All ${SUPPORTED_FUNCTIONS.length} functions`} icon={all ? 'minus' : 'plus'} onPress={() => setAll(!all)} />
      <Kicker icon="sheet">Pick a sheet</Kicker>
      {SAMPLES.map((s, i) => (
        <BigButton key={s.name} label={s.name} icon={i === which ? 'check' : 'sheet'} state={i === which ? 'selected' : 'normal'} onPress={() => load(i)} />
      ))}
    </View>
  );
}

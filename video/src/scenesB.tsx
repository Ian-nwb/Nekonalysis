import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { Outfit } from '../../src/art/Cat';
import { MovieCat } from './MovieCat';
import { Big, BODY, Burst, C, Chip, HEAD, Paws, Phone, pop, ramp, Sign, track, useT } from './kit';

// The second part: real tools, and help when it gets hard.

const QUERY: [string, boolean][] = [['SELECT', true], [' drink,\n  ', false], ['SUM', true], ['(price) ', false], ['AS', true], [' total\n', false], ['FROM', true], [' sales\n', false], ['GROUP BY', true], [' drink', false]];
/** what the app's database really answers */
const ROWS: [string, string][] = [['Latte', '18.50'], ['Iced Latte', '16.00'], ['Cold Brew', '13.75'], ['Mocha', '11.00']];

// ---------- 4. SQL ----------
export function Sql() {
  const t = useT();
  let left = Math.floor(ramp(t, 4, 44, 0, 66, (x) => x));
  const ran = 54;
  return (
    <AbsoluteFill>
      <Paws from="#3B3C97" to="#1B1546" />
      <div style={{ position: 'absolute', left: 130, top: track(t, [[-10, 900], [9, 40], [48, 24], [60, -40], [100, -60]]), transform: `rotate(${ramp(t, 0, 100, -2.4, -1)}deg)` }}>
        <Phone clip="sql" w={560} time={Math.max(0, t * 0.0425 + 0.12)} />
      </div>
      <div style={{ position: 'absolute', left: 830, top: 60, width: 1010 }}>
        <Big at={2} size={146} style={{ width: 760 }}>Write real SQL</Big>
        <div style={{ marginTop: 28, background: '#130C30', border: `5px solid ${C.line}`, borderRadius: 40, padding: '30px 44px 34px', minHeight: 318, boxSizing: 'border-box', fontFamily: 'DejaVu Sans Mono, monospace', fontWeight: 700, fontSize: 54, lineHeight: 1.28, color: C.text, whiteSpace: 'pre', opacity: Math.min(1, pop(t, 1) * 2), transform: `translateY(${(1 - pop(t, 1)) * 80}px)` }}>
          {QUERY.map(([w, key], i) => {
            const show = w.slice(0, Math.max(0, left));
            left -= w.length;
            return <span key={i} style={{ color: key ? C.pink : undefined }}>{show}</span>;
          })}
          <span style={{ background: t % 16 < 9 && t < ran ? C.pink : 'transparent', color: 'transparent' }}>_</span>
        </div>
        <div style={{ marginTop: 30, display: 'flex', flexWrap: 'wrap', gap: 22 }}>
          {ROWS.map(([a, b], i) => {
            const p = pop(t, ran + 3 + i * 4);
            return (
              <div key={a} style={{ width: 494, boxSizing: 'border-box', display: 'flex', justifyContent: 'space-between', background: i ? C.card : C.mint, color: i ? C.text : C.ink, borderRadius: 28, padding: '24px 30px 30px', whiteSpace: 'nowrap', fontFamily: HEAD, fontWeight: 900, fontSize: 50, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 60}px) scale(${0.7 + 0.3 * p})` }}>
                <span>{a}</span>
                <span>{b}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 1545, top: 92, transform: `translateY(${(1 - pop(t, 10)) * -500}px)` }}>
        <MovieCat id="tuxedo" size={316} pose={t > ran + 4 ? 'wave' : 'sit'} mouth={t > ran + 4 ? 'laugh' : 'smile'} eyes={t > ran + 4 ? 'smile' : 'open'} gaze={[-6, -4]} seed={2} />
      </div>
    </AbsoluteFill>
  );
}

// ---------- 5. formulas, charts, case files ----------
const TOPICS = ['Spreadsheets', 'Statistics', 'SQL', 'Python', 'Charts', 'Clean data', 'Dashboards', 'A/B tests', 'dbt', 'Interviews'];
export function Tools() {
  const t = useT();
  const items: [string, string, number, (t: number) => number][] = [
    ['Formulas', 'sheet', 0, (t) => 0.5 + t * 0.036],
    ['Charts', 'chart', 25, (t) => 0.35 + t * 0.036],
    ['Case files', 'case', 50, (t) => 0.2 + t * 0.02],
  ];
  return (
    <AbsoluteFill>
      <Paws from="#5A3A9E" to="#2A1754" />
      {items.map(([label, clip, at, time], i) => {
        const p = pop(t, at, 14, 140);
        return (
          <div key={clip} style={{ position: 'absolute', left: 116 + i * 584, top: 214 + (1 - p) * 900 - ramp(t, at, 100) * 26, transform: `rotate(${[-2.6, 0, 2.6][i] * (0.4 + 0.6 * p)}deg)` }}>
            <Phone clip={clip} w={488} time={Math.max(0, time(Math.max(0, t - at)))} />
            <div style={{ position: 'absolute', left: -60, right: -60, top: -158, textAlign: 'center' }}>{t >= at ? <Chip at={at + 2} size={80} bg={[C.pink, C.peach, C.mint][i]}>{label}</Chip> : null}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 142, background: C.night, borderTop: `6px solid ${C.pink}`, transform: `translateY(${(1 - pop(t, 6)) * 160}px)`, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 60 - t * 9.4, top: 26, whiteSpace: 'nowrap', fontFamily: HEAD, fontWeight: 900, fontSize: 68, lineHeight: 1.2, color: C.text }}>
          {TOPICS.map((w, i) => (
            <span key={w}>
              {w}
              <span style={{ color: [C.hot, C.peach, C.mint][i % 3], margin: '0 30px' }}>●</span>
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ---------- real Python ----------
const CODE: [string, boolean][] = [['import', true], [' pandas ', false], ['as', true], [' pd\n\n', false], ['df.groupby(', false], ["'city'", true], [')\n  [', false], ["'amount'", true], ['].sum()', false]];
export function Python() {
  const t = useT();
  let left = Math.floor(ramp(t, 2, 46, 0, 62, (x) => x));
  return (
    <AbsoluteFill>
      <Paws from="#8C4F9E" to="#341440" />
      <div style={{ position: 'absolute', left: 1230, top: track(t, [[-10, 1100], [9, 30], [100, -50]]), transform: `rotate(${ramp(t, 0, 100, 2.4, 1)}deg)` }}><Phone clip="v-python" w={545} time={0.9 + Math.max(0, t) / 30} /></div>
      <div style={{ position: 'absolute', left: 110, top: 90, width: 1080 }}>
        <Big at={2} size={164}>Run real Python</Big>
        <div style={{ marginTop: 26, width: 800, background: '#130C30', border: `5px solid ${C.line}`, borderRadius: 40, padding: '30px 44px 34px', minHeight: 360, boxSizing: 'border-box', fontFamily: 'DejaVu Sans Mono, monospace', fontWeight: 700, fontSize: 54, lineHeight: 1.28, color: C.text, whiteSpace: 'pre', transform: `translateY(${(1 - pop(t, 1)) * 80}px)` }}>
          {CODE.map(([w, key], i) => {
            const show = w.slice(0, Math.max(0, left));
            left -= w.length;
            return <span key={i} style={{ color: key ? C.peach : undefined }}>{show}</span>;
          })}
        </div>
        <div style={{ marginTop: 40 }}><Chip at={30} size={66} bg={C.mint}>With pandas, offline</Chip></div>
      </div>
      <div style={{ position: 'absolute', left: 850, top: 640 + (1 - pop(t, 6)) * 500 }}><MovieCat id="muning" size={420} pose={t > 60 ? 'reach' : 'sit'} eyes={t > 60 ? 'smile' : 'open'} mouth={t > 60 ? 'laugh' : 'smile'} gaze={[5, -3]} /></div>
    </AbsoluteFill>
  );
}

// ---------- the whole path ----------
export const STAGES = ['Data Foundations', 'Thinking in Data', 'Google Sheets & Excel', 'Statistics', 'SQL', 'Charts & Stories', 'Python', 'Cleaning Data', 'Exploring Data', 'Modern Data Stack', 'Dashboards & BI', 'AI-Assisted Analytics', 'Business Analytics', 'A/B Tests', 'Industry Workflows', 'Industry Packs', 'Real-World Projects', 'Career', 'Advanced Analytics', 'Sheets Lab', 'SQL Lab', 'Python Lab', 'Analyst at Work', 'Real Data, Real Mess', 'Answer a Real Question', 'Build the Report', 'On the Job', 'Go Deeper'];
export const TINTS = [C.peach, C.pink, C.mint, C.sky, '#FFFFFF'];
export function Stages() {
  const t = useT();
  return (
    <AbsoluteFill>
      <Paws from="#54409E" to="#1F1642" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center' }}><Big at={1} size={140}>28 stages on one path</Big></div>
      <div style={{ position: 'absolute', left: 50, right: 50, top: 240, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '13px 14px' }}>
        {STAGES.map((n, i) => {
          const p = pop(t, 3 + i * 1.7, 13, 190);
          return <span key={n} style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 45, lineHeight: 1.2, background: TINTS[(i * 2) % 5], color: C.ink, borderRadius: 50, padding: '6px 26px 11px', whiteSpace: 'nowrap', transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>{n}</span>;
        })}
      </div>
      <div style={{ position: 'absolute', left: -380 + Math.max(0, t) * 21, top: 815 }}><MovieCat id="meng" size={265} walk flip mouth="laugh" wear="grad" /></div>
    </AbsoluteFill>
  );
}

// ---------- 6. help: one phone, a new page on every beat ----------
const HELP: { words: string; clip: string; time: (t: number) => number; wear: Outfit | null; bg: [string, string] }[] = [
  { words: 'Listen to it', clip: 'listen', time: (t) => 0.42 + t * 0.034, wear: 'headphones', bg: ['#45368C', '#1F1642'] },
  { words: 'Look it up', clip: 'cheat', time: (t) => 0.5 + t * 0.06, wear: null, bg: ['#2F6A8C', '#152747'] },
  { words: 'Squash the bugs', clip: 'bugs', time: (t) => t * 0.03, wear: 'star', bg: ['#8C3F7E', '#341440'] },
  { words: 'Learn the shortcuts', clip: 'keys', time: (t) => 0.86 + t * 0.034, wear: 'crown', bg: ['#6A48B8', '#2A1760'] },
];
export function Help() {
  const t = useT();
  const i = Math.max(0, Math.min(3, Math.floor(t / 25)));
  const H = HELP[i];
  const d = t - i * 25;
  const flick = 1 - pop(d, 0, 12, 260);
  return (
    <AbsoluteFill>
      <Paws from={H.bg[0]} to={H.bg[1]} />
      <div style={{ position: 'absolute', left: 130, top: 150, width: 1080 }}>
        <Big key={i} at={i * 25} size={i > 1 ? 168 : 200} gap={1.5}>{H.words}</Big>
      </div>
      <div style={{ position: 'absolute', left: 390, top: 560, transform: `scale(${1 + flick * 0.12}, ${1 - flick * 0.16})`, transformOrigin: '50% 95%' }}>
        <MovieCat id="meng" size={520} wear={H.wear} pose={i === 3 ? 'reach' : 'sit'} eyes={i === 0 ? 'smile' : 'open'} mouth={i === 3 ? 'laugh' : i === 2 ? 'wow' : 'smile'} gaze={[6, 0]} />
      </div>
      <div style={{ position: 'absolute', left: 1254, top: track(t, [[-10, 900], [6, 40], [100, -40]]), transform: `rotate(${1.4 + flick * 3}deg) translateX(${flick * 90}px)` }}>
        <Phone clip={H.clip} w={545} time={Math.max(0, H.time(Math.max(0, d)))} screen={H.clip === 'cheat' ? 800 / 393 : 852 / 393} />
      </div>
    </AbsoluteFill>
  );
}
void Sign; void BODY; void Burst;

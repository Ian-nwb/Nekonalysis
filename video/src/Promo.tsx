import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { loadFont as loadNunito } from '@remotion/google-fonts/Nunito';
import { loadFont as loadAtkinson } from '@remotion/google-fonts/AtkinsonHyperlegible';

// Tori promo: real app footage in a phone, big friendly titles, the cats and the app's own music.
const { fontFamily: HEAD } = loadNunito('normal', { weights: ['800', '900'] });
const { fontFamily: BODY } = loadAtkinson('normal', { weights: ['400', '700'] });

// Light sunset palette (background = assets/android-icon-background.png): dark plum text for contrast.
const C = { bg: '#F6D3C2', surface: 'rgba(255, 255, 255, 0.72)', text: '#2A1530', muted: '#4A2F55', brand: '#7A2E8C', warm: '#A8531C', onBrand: '#FFFFFF' };
const CODE = { text: '#FBF6FF', key: '#E5A2F2' };
const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);

// [name, start (s), length (s)]
// [scene, length in seconds]; start times are added up in order
const ORDER: [string, number][] = [
  ['intro', 4.5],
  ['dose', 5.5],
  ['sql', 6.5],
  ['games', 5.5],
  ['shortcuts', 5],
  ['story', 6],
  ['battle', 6],
  ['party', 5.5],
  ['meng', 7.5],
  ['brothers', 6],
  ['newcats', 6],
  ['cats', 6],
  ['listen', 5.5],
  ['badges', 5],
  ['stats', 4.5],
  ['outro', 5],
];
const SCENES: [string, number, number][] = ORDER.reduce<[string, number, number][]>((acc, [n, d]) => {
  const start = acc.length ? acc[acc.length - 1][1] + acc[acc.length - 1][2] : 0;
  return [...acc, [n, start, d]];
}, []);
export const PROMO_FRAMES = s(ORDER.reduce((n, [, d]) => n + d, 0));

const ease = Easing.bezier(0.22, 1, 0.36, 1);
/** 0→1 over the first `inF` frames, 1→0 over the last `outF` frames of a scene. */
function useFade(len: number, inF = 12, outF = 10) {
  const f = useCurrentFrame();
  return interpolate(f, [0, inF, len - outF, len], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
}
function useRise(delay = 0, dist = 40) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 18, stiffness: 120 } });
  return { opacity: interpolate(f - delay, [0, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), transform: `translateY(${(1 - p) * dist}px)` };
}

const Bg = () => (
  <AbsoluteFill>
    <Img src={staticFile('sunset-bg.png')} style={{ width: '100%', height: '100%', objectFit: 'fill' }} />
  </AbsoluteFill>
);

function Kicker({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return <div style={{ ...useRise(delay, 20), fontFamily: HEAD, fontWeight: 800, fontSize: 34, color: C.brand, marginBottom: 14 }}>{children}</div>;
}
function Title({ children, delay = 4, size = 92 }: { children: React.ReactNode; delay?: number; size?: number }) {
  return <div style={{ ...useRise(delay), fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 1.05, color: C.text, letterSpacing: -1 }}>{children}</div>;
}
function Line({ children, delay = 12 }: { children: React.ReactNode; delay?: number }) {
  return <div style={{ ...useRise(delay, 24), fontFamily: BODY, fontSize: 38, lineHeight: 1.4, color: C.muted, marginTop: 22, maxWidth: 820 }}>{children}</div>;
}

/** A phone with real app footage (a screenshot or a clip). */
function Phone({ src, video, delay = 0, tilt = -4 }: { src?: string; video?: string; delay?: number; tilt?: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 16, stiffness: 90 } });
  const drift = interpolate(f, [0, 300], [0, -18]);
  const W = 470;
  const H = W * (1280 / 720);
  return (
    <div
      style={{
        width: W + 28,
        height: H + 28,
        borderRadius: 64,
        background: '#0E0A12',
        padding: 14,
        boxShadow: `0 40px 120px #4A1A5855, 0 0 0 3px ${C.brand}55`,
        transform: `translateY(${(1 - p) * 160 + drift}px) rotate(${tilt * (1 - p) + tilt * 0.25}deg)`,
        opacity: interpolate(f - delay, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
      }}
    >
      <div style={{ width: W, height: H, borderRadius: 50, overflow: 'hidden', background: C.bg }}>
        {video ? (
          <OffthreadVideo src={staticFile(video)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : src ? (
          <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : null}
      </div>
    </div>
  );
}

function Split({ len, left, phone }: { len: number; left: React.ReactNode; phone: React.ReactNode }) {
  const o = useFade(len);
  return (
    <AbsoluteFill style={{ opacity: o, flexDirection: 'row', alignItems: 'center', padding: '0 150px', gap: 90 }}>
      <div style={{ flex: 1 }}>{left}</div>
      <div style={{ width: 520, display: 'flex', justifyContent: 'center' }}>{phone}</div>
    </AbsoluteFill>
  );
}

const CATS = ['meng', 'lori', 'tuxedo', 'orangina', 'renji', 'whitey', 'dost', 'expen', 'chubbs', 'sushi', 'tilapia', 'intra', 'bella', 'daro', 'lily', 'muning', 'marble', 'dyno', 'secret', 'secret2'];
const CAT_NAMES: Record<string, string> = { meng: 'Meng', lori: 'Lori', tuxedo: 'Tuxedo', orangina: 'Orangina', renji: 'Renji', whitey: 'Whitey', dost: 'Dost', expen: 'Expen', chubbs: 'Chubbs', sushi: 'Sushi', tilapia: 'Tilapia', intra: 'Intra', bella: 'Bella', daro: 'Daro', lily: 'Lily', muning: 'Muning', marble: 'Marble', dyno: 'Dyno', secret: '???', secret2: '???' };

// ---------- scenes ----------
function Intro({ len }: { len: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useFade(len, 6, 12);
  const pop = spring({ frame: f, fps, config: { damping: 12, stiffness: 110 } });
  return (
    <AbsoluteFill style={{ opacity: o, alignItems: 'center', justifyContent: 'center' }}>
      <Img src={staticFile('icon.png')} style={{ width: 230, height: 230, borderRadius: 54, transform: `scale(${pop})`, boxShadow: '0 30px 90px #4A1A5855' }} />
      <div style={{ ...useRise(10), fontFamily: HEAD, fontWeight: 900, fontSize: 140, color: C.text, marginTop: 30, letterSpacing: -2 }}>ToriKit</div>
      <div style={{ ...useRise(18, 24), fontFamily: HEAD, fontWeight: 800, fontSize: 54, color: C.brand }}>Learn data analysis, one cozy lesson a day</div>
      <div style={{ position: 'absolute', bottom: -30, display: 'flex' }}>
        {CATS.slice(0, 9).map((c, i) => {
          const p = spring({ frame: f - 26 - i * 3, fps, config: { damping: 14, stiffness: 130 } });
          return <Img key={c} src={staticFile(`cats/${c}.svg`)} style={{ width: 150, height: 150, margin: '0 -4px', transform: `translateY(${(1 - p) * 180}px)` }} />;
        })}
      </div>
    </AbsoluteFill>
  );
}

function Dose({ len }: { len: number }) {
  return (
    <Split
      len={len}
      left={
        <>
          <Kicker>Your daily dose</Kicker>
          <Title>Five calm minutes,<br />every day</Title>
          <Line>A quick warm-up, one new idea, and treats for showing up. No timers, no pressure, no lost progress.</Line>
        </>
      }
      phone={<Phone src="shots/home.png" delay={6} />}
    />
  );
}

function Typed({ text, start, cps = 26 }: { text: string; start: number; cps?: number }) {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor(((f - start) / FPS) * cps));
  const shown = text.slice(0, n);
  const KW = /\b(SELECT|FROM|GROUP BY|ORDER BY|SUM|DESC|AS)\b/g;
  const parts = shown.split(KW);
  return (
    <div style={{ fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: 40, lineHeight: 1.5, color: CODE.text, background: '#1B1420', borderRadius: 26, padding: '26px 32px', marginTop: 34, whiteSpace: 'pre-wrap', minHeight: 200, maxWidth: 820 }}>
      {parts.map((p, i) => (/^(SELECT|FROM|GROUP BY|ORDER BY|SUM|DESC|AS)$/.test(p) ? <span key={i} style={{ color: CODE.key, fontWeight: 700 }}>{p}</span> : <span key={i}>{p}</span>))}
      <span style={{ opacity: Math.floor(f / 15) % 2 ? 1 : 0, color: CODE.key }}>▍</span>
    </div>
  );
}

function Sql({ len }: { len: number }) {
  return (
    <Split
      len={len}
      left={
        <>
          <Kicker>Real SQL sandbox</Kicker>
          <Title>Write real queries<br />on real data</Title>
          <Typed start={20} text={'SELECT drink, SUM(price) AS revenue\nFROM sales\nGROUP BY drink\nORDER BY revenue DESC'} />
        </>
      }
      phone={<Phone src="shots/sql.png" delay={6} tilt={4} />}
    />
  );
}

function Games({ len }: { len: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chips = ['Match pairs', 'Build from tiles', 'True or false', 'Sort it', 'Find the bug', 'Odd one out', 'Tap the chart'];
  return (
    <Split
      len={len}
      left={
        <>
          <Kicker>Learning that feels like play</Kicker>
          <Title>Games in<br />every lesson</Title>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 34, maxWidth: 860 }}>
            {chips.map((c, i) => {
              const p = spring({ frame: f - 16 - i * 4, fps, config: { damping: 13, stiffness: 160 } });
              return (
                <div key={c} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 34, padding: '14px 26px', borderRadius: 999, background: i % 2 ? C.surface : C.brand, color: i % 2 ? C.text : C.onBrand, transform: `scale(${p})` }}>
                  {c}
                </div>
              );
            })}
          </div>
        </>
      }
      phone={<Phone src="shots/game.png" delay={6} />}
    />
  );
}

function Meng({ len }: { len: number }) {
  const f = useCurrentFrame();
  const items = ['yarn', 'feather', 'butterfly', 'teddy', 'tuna', 'salmon', 'shrimp', 'mouse'];
  return (
    <Split
      len={len}
      left={
        <>
          <Kicker>Meng's home</Kicker>
          <Title>A cat to<br />come home to</Title>
          <Line>Spend the treats you earn on snacks and toys. Fling the yarn, wave the feather, chase the butterfly.</Line>
          <div style={{ display: 'flex', gap: 18, marginTop: 30 }}>
            {items.map((it, i) => (
              <Img
                key={it}
                src={staticFile(`items/${it}.png`)}
                style={{ width: 88, height: 88, transform: `translateY(${Math.sin((f + i * 9) / 11) * 8}px)`, opacity: interpolate(f - 20 - i * 3, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}
              />
            ))}
          </div>
        </>
      }
      phone={<Phone video="clips/meng.mp4" delay={4} tilt={4} />}
    />
  );
}

function Cats({ len }: { len: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useFade(len);
  return (
    <AbsoluteFill style={{ opacity: o, alignItems: 'center', paddingTop: 90 }}>
      <Kicker>New friends as you learn</Kicker>
      <Title size={96}>Twenty cats to unlock</Title>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', width: 1640, marginTop: 20, gap: '0px 6px' }}>
        {CATS.map((c, i) => {
          const p = spring({ frame: f - 18 - i * 4, fps, config: { damping: 11, stiffness: 150 } });
          return (
            <div key={c} style={{ textAlign: 'center', transform: `scale(${p})` }}>
              <Img src={staticFile(`cats/${c}.svg`)} style={{ width: 160, height: 160 }} />
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 32, color: C.text, marginTop: -6 }}>{CAT_NAMES[c]}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

function Listen({ len }: { len: number }) {
  return (
    <Split
      len={len}
      left={
        <>
          <Kicker>Learn your way</Kicker>
          <Title>Listen, review,<br />and look it up</Title>
          <Line>Every page can be read aloud, missed questions come back in the Bug Book, and finished lessons turn into notes and cheat sheets.</Line>
        </>
      }
      phone={<Phone src="shots/learn.png" delay={6} />}
    />
  );
}

function Shortcuts({ len }: { len: number }) {
  const f = useCurrentFrame();
  const keys = ['Ctrl', 'Shift', 'L'];
  return (
    <Split
      len={len}
      left={
        <>
          <Kicker>Shortcuts trainer</Kicker>
          <Title>Work faster in<br />Sheets and Excel</Title>
          <Line>Quick rounds of real tasks: pick the shortcut or the menu path, just like on the job.</Line>
          <div style={{ display: 'flex', gap: 16, marginTop: 30, alignItems: 'center' }}>
            {keys.map((k, i) => (
              <React.Fragment key={k}>
                {i ? <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 44, color: C.muted }}>+</div> : null}
                <div
                  style={{
                    fontFamily: HEAD, fontWeight: 900, fontSize: 44, color: C.onBrand, background: C.brand, borderRadius: 18, padding: '14px 28px',
                    boxShadow: '0 8px 0 #4A1A58',
                    transform: `translateY(${interpolate(f - 20 - i * 6, [0, 4, 10], [0, 8, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}px)`,
                  }}
                >
                  {k}
                </div>
              </React.Fragment>
            ))}
          </div>
        </>
      }
      phone={<Phone src="shots/shortcuts.png" delay={6} tilt={4} />}
    />
  );
}

function StoryScene({ len }: { len: number }) {
  return (
    <Split
      len={len}
      left={
        <>
          <Kicker>New: Story Mode</Kicker>
          <Title>The Great<br />Cat Census</Title>
          <Line>Chubbs posted bad data all over Metro Manila. Travel the map, take apart each page with real data questions, and meet the cats along the way.</Line>
        </>
      }
      phone={<Phone src="shots/story-world.png" delay={6} tilt={4} />}
    />
  );
}

function Battle({ len }: { len: number }) {
  return (
    <Split
      len={len}
      left={
        <>
          <Kicker>Battles without the stress</Kicker>
          <Title>3 hearts.<br />10 questions.<br />No timers.</Title>
          <Line>A right answer bonks Chubbs' crew. A wrong one costs a heart, and running out just means Meng takes a nap.</Line>
        </>
      }
      phone={<Phone src="shots/story-battle.png" delay={6} />}
    />
  );
}

function Party({ len }: { len: number }) {
  return (
    <Split
      len={len}
      left={
        <>
          <Kicker>Party powers</Kicker>
          <Title>Every cat<br />brings a power</Title>
          <Line>Tuxedo politely asks for a hint, Orangina eats a wrong answer, and Lily pulls you out when you're down to zero.</Line>
        </>
      }
      phone={<Phone src="shots/story-hint.png" delay={6} tilt={4} />}
    />
  );
}

function NewCats({ len }: { len: number }) {
  return (
    <Split
      len={len}
      left={
        <>
          <Kicker>Meet Marble and Dyno</Kicker>
          <Title>Two new cats,<br />two new toys</Title>
          <Line>Marble, the sleepy PUP cat, bites paper and won't leave your bag. Dyno runs the craft shop. Hide in the paper bag, nibble the old notes.</Line>
          <div style={{ display: 'flex', gap: 10, marginTop: 26 }}>
            <Img src={staticFile('cats/marble.svg')} style={{ width: 170, height: 170, ...useRise(18) }} />
            <Img src={staticFile('cats/dyno.svg')} style={{ width: 170, height: 170, ...useRise(24) }} />
          </div>
        </>
      }
      phone={<Phone src="shots/story-bag.png" delay={6} />}
    />
  );
}

function Brothers({ len }: { len: number }) {
  return (
    <Split
      len={len}
      left={
        <>
          <Kicker>Visiting cats</Kicker>
          <Title>Friends drop by<br />to play</Title>
          <Line>Your other cats visit the living room. Renji and his brother Daro always play together.</Line>
        </>
      }
      phone={<Phone video="clips/brothers.mp4" delay={4} />}
    />
  );
}

function Badges({ len }: { len: number }) {
  return (
    <Split
      len={len}
      left={
        <>
          <Kicker>Achievements</Kicker>
          <Title>Badges for<br />showing up</Title>
          <Line>Earn badges for lessons, streaks, boss levels, cats and snacks, plus a few secret ones to discover.</Line>
        </>
      }
      phone={<Phone src="shots/achievements.png" delay={6} tilt={4} />}
    />
  );
}

function Count({ to, delay, label, color }: { to: number; delay: number; label: string; color: string }) {
  const f = useCurrentFrame();
  const v = interpolate(f - delay, [0, 36], [0, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  return (
    <div style={{ ...useRise(delay), textAlign: 'center', background: C.surface, borderRadius: 40, padding: '40px 30px', width: 330 }}>
      <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 120, color, lineHeight: 1 }}>{Math.round(v)}</div>
      <div style={{ fontFamily: BODY, fontSize: 34, color: C.muted, marginTop: 14 }}>{label}</div>
    </div>
  );
}

function Stats({ len }: { len: number }) {
  const o = useFade(len);
  return (
    <AbsoluteFill style={{ opacity: o, alignItems: 'center', justifyContent: 'center' }}>
      <Title size={88}>From zero to job-ready</Title>
      <div style={{ display: 'flex', gap: 34, marginTop: 60 }}>
        <Count to={385} delay={8} label="bite-size lessons" color={C.brand} />
        <Count to={15} delay={14} label="stages" color={C.brand} />
        <Count to={97} delay={20} label="SQL challenges" color={C.brand} />
        <Count to={20} delay={26} label="cats" color={C.warm} />
      </div>
    </AbsoluteFill>
  );
}

function Outro({ len }: { len: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useFade(len, 12, 1);
  const pop = spring({ frame: f, fps, config: { damping: 12, stiffness: 110 } });
  return (
    <AbsoluteFill style={{ opacity: o, alignItems: 'center', justifyContent: 'center' }}>
      <Img src={staticFile('icon.png')} style={{ width: 200, height: 200, borderRadius: 48, transform: `scale(${pop})` }} />
      <div style={{ ...useRise(8), fontFamily: HEAD, fontWeight: 900, fontSize: 100, color: C.text, marginTop: 30 }}>Get ToriKit</div>
      <div style={{ ...useRise(16, 20), marginTop: 26, fontFamily: HEAD, fontWeight: 900, fontSize: 48, background: C.brand, color: C.onBrand, padding: '22px 56px', borderRadius: 999 }}>Free for Android</div>
      <div style={{ ...useRise(24, 20), fontFamily: BODY, fontSize: 36, color: C.muted, marginTop: 34 }}>No account, no ads, works offline</div>
    </AbsoluteFill>
  );
}

const SCENE_COMPONENTS: Record<string, (p: { len: number }) => React.ReactElement> = { intro: Intro, dose: Dose, sql: Sql, games: Games, shortcuts: Shortcuts, meng: Meng, brothers: Brothers, story: StoryScene, battle: Battle, party: Party, newcats: NewCats, cats: Cats, listen: Listen, badges: Badges, stats: Stats, outro: Outro };

export const Promo = () => {
  const f = useCurrentFrame();
  const vol = interpolate(f, [0, 20, PROMO_FRAMES - 45, PROMO_FRAMES], [0, 0.55, 0.55, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Bg />
      <Audio src={staticFile('cozy.mp3')} loop volume={vol} />
      {SCENES.map(([name, start, dur]) => {
        const Comp = SCENE_COMPONENTS[name];
        return (
          <Sequence key={name} from={s(start)} durationInFrames={s(dur)}>
            <Comp len={s(dur)} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

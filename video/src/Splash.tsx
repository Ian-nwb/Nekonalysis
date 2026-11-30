import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';

// Splash art for sharing: the whole cat gang on the sunset background.
const HEAD = 'Nunito, system-ui, sans-serif';
const INK = '#2A1530';
const PLUM = '#7A2E8C';

type Cat = [id: string, mood: 'happy' | 'wave' | 'cheer' | 'love'];
const BACK: Cat[] = [['expen', 'happy'], ['dost', 'happy'], ['lily', 'happy'], ['bella', 'happy'], ['daro', 'happy'], ['chubbs', 'happy']];
const MIDDLE: Cat[] = [['tuxedo', 'wave'], ['whitey', 'love'], ['sushi', 'happy'], ['intra', 'cheer'], ['tilapia', 'happy']];
const FRONT_L: Cat[] = [['orangina', 'wave'], ['lori', 'cheer'], ['dyno', 'happy']];
const FRONT_R: Cat[] = [['marble', 'happy'], ['renji', 'cheer'], ['muning', 'wave']];

const CatImg = ({ c, size, overlap = 0.22 }: { c: Cat; size: number; overlap?: number }) => (
  <Img src={staticFile(`splash/${c[1]}/${c[0]}.svg`)} style={{ width: size, height: size, margin: `0 ${-size * overlap * 0.5}px`, filter: 'drop-shadow(0 10px 14px rgba(74,26,88,0.25))' }} />
);
const Row = ({ cats, size, overlap }: { cats: Cat[]; size: number; overlap?: number }) => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
    {cats.map((c, i) => (
      <CatImg key={c[0] + i} c={c} size={size} overlap={overlap} />
    ))}
  </div>
);

function Gang({ scale = 1 }: { scale?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Row cats={BACK} size={168 * scale} />
      <div style={{ marginTop: -78 * scale }}>
        <Row cats={MIDDLE} size={186 * scale} />
      </div>
      <div style={{ marginTop: -84 * scale, display: 'flex', alignItems: 'flex-end' }}>
        <Row cats={FRONT_L} size={190 * scale} />
        <Img src={staticFile('splash/wave/meng.svg')} style={{ width: 270 * scale, height: 270 * scale, margin: `0 ${-22 * scale}px`, position: 'relative', zIndex: 2, filter: 'drop-shadow(0 14px 18px rgba(74,26,88,0.3))' }} />
        <Row cats={FRONT_R} size={190 * scale} />
      </div>
    </div>
  );
}

const Title = ({ size, sub }: { size: number; sub: number }) => (
  <div style={{ textAlign: 'center' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: size * 0.22 }}>
      <Img src={staticFile('icon.png')} style={{ width: size * 0.95, height: size * 0.95, borderRadius: size * 0.24, boxShadow: '0 12px 30px rgba(74,26,88,0.3)' }} />
      <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, color: INK, letterSpacing: -1.5 }}>Nekonalysis</div>
    </div>
    <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: sub, color: PLUM, marginTop: sub * 0.35 }}>Learn data analysis, one cozy lesson a day</div>
  </div>
);

const Footer = ({ size }: { size: number }) => (
  <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: size, color: '#FFFFFF', background: PLUM, borderRadius: 999, padding: `${size * 0.5}px ${size * 1.3}px`, boxShadow: '0 8px 0 #4A1A58' }}>
    Free for Android: ian-nwb.github.io/Nekonalysis
  </div>
);

const Bg = () => <Img src={staticFile('sunset-bg.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'fill', zIndex: 0 }} />;
/** keeps the content above the background image */
const Layer = ({ children }: { children: React.ReactNode }) => <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>;

/** 1200 x 1200: the square LinkedIn feed image. */
export const Splash = () => (
  <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'space-between', padding: '70px 0 64px' }}>
    <Bg />
    <Layer><Title size={92} sub={36} /></Layer>
    <Layer><Gang scale={0.94} /></Layer>
    <Layer><Footer size={30} /></Layer>
  </AbsoluteFill>
);

/** 1200 x 627: the wide link and banner size. */
export const SplashWide = () => (
  <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'space-between', padding: '34px 0 30px' }}>
    <Bg />
    <Layer><Title size={56} sub={23} /></Layer>
    <Layer><Gang scale={0.5} /></Layer>
    <Layer><Footer size={19} /></Layer>
  </AbsoluteFill>
);

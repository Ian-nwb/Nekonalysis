import React from 'react';
import { AbsoluteFill, Easing, Img, staticFile } from 'remotion';
import { PlaceScene, rimOf } from '../../src/art/Places';
import type { LocationId } from '../../src/content/storyWorld';
import { MovieCat } from './MovieCat';
import { Big, Burst, C, Chip, HEAD, Phone, pop, ramp, Sign, track, useT } from './kit';

// The fourth part: Story Mode ("The Great Date Chase").
// Trisha and Ian went on a date; Meng and Orangina chase them across 24 Metro Manila date spots.

// ---------- the date chase begins ----------
export function Villain() {
  const t = useT();
  const near = 1 + ramp(t, -10, 72, 0, 0.12, Easing.linear);
  return (
    <AbsoluteFill style={{ background: '#1A0E32' }}>
      <AbsoluteFill style={{ transform: `scale(${near})`, transformOrigin: '70% 62%' }}>
        <PlaceScene id="trisha" g="normal" uid="datechase" width={1920} height={1080} />
        <AbsoluteFill style={{ background: 'radial-gradient(48% 64% at 72% 60%, rgba(120, 50, 140, .06), rgba(22, 8, 48, .88))' }} />
        <div style={{ position: 'absolute', left: 930, top: 240 }}>
          <MovieCat id="meng" size={760} eyes={t > 36 ? 'open' : 'half'} mouth={t > 36 ? 'meow' : 'flat'} gaze={[-5, 0]} />
        </div>
        <div style={{ position: 'absolute', left: 1370, top: 430 }}>
          <MovieCat id="orangina" size={500} pose="wave" eyes="smile" mouth="laugh" gaze={[-4, 0]} seed={2} />
        </div>
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 110, top: 180, width: 920 }}>
        <Big at={1} size={126} edge={C.night} gap={2}>Trisha &amp; Ian went on a date…</Big>
        <div style={{ height: 26 }} />
        <Big at={34} size={146} edge={C.night} color={C.peach} gap={3}>Meng is tracking them down!</Big>
      </div>
    </AbsoluteFill>
  );
}

// ---------- the map ----------
export function Map() {
  const t = useT();
  const W = 1500;
  const H = 2300;
  const full = (W * 11862) / 1059;
  const y = ramp(t, -8, 70, 60, full - H - 30, Easing.bezier(0.5, 0, 0.25, 1));
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #6CC0F8 0%, #CDEBFF 40%, #A5DDAF 41%, #A5DDAF 100%)' }}>
      <AbsoluteFill style={{ perspective: 1150, perspectiveOrigin: '50% 12%', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 960 - W / 2, bottom: -330, width: W, height: H, overflow: 'hidden', transform: 'rotateX(46deg)', transformOrigin: '50% 100%', borderRadius: 40 }}>
          <Img src={staticFile('world.jpg')} style={{ position: 'absolute', left: 0, top: -y, width: W }} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(205, 235, 255, .98) 0%, rgba(205, 235, 255, .55) 15%, rgba(205, 235, 255, 0) 34%)' }} />
      <Sign at={0} y={104} center size={98} sub="Trisha's House · Lakeshore · SM Bicutan · One Ayala…">24 date spots in Metro Manila</Sign>
      <div style={{ position: 'absolute', left: 60, top: 650 }}>
        <MovieCat id="meng" size={400} walk flip mouth="laugh" />
      </div>
    </AbsoluteFill>
  );
}

// ---------- the walk: the date spot changes, the party grows ----------
const STOPS: { id: LocationId; name: string; len: number; joins: string[] }[] = [
  { id: 'lakeshore', name: 'Lakeshore', len: 36, joins: ['meng', 'orangina'] },
  { id: 'bicutan', name: 'SM Bicutan', len: 24, joins: ['siopao'] },
  { id: 'oneayala', name: 'One Ayala', len: 24, joins: ['muning'] },
  { id: 'cubao', name: 'Gateway Mall Cubao', len: 20, joins: ['whitey'] },
  { id: 'museum', name: 'National Museum', len: 22, joins: ['tori', 'motmot'] },
  { id: 'ian', name: "Ian's House", len: 18, joins: ['chubbs'] },
];
export function Walk() {
  const t = useT();
  let start = 0;
  let i = 0;
  while (i < STOPS.length - 1 && t >= start + STOPS[i].len) start += STOPS[i++].len;
  const S = STOPS[i];
  const d = t - start;
  const line = STOPS.slice(0, i + 1).flatMap((s, k) => s.joins.map((id) => ({ id, at: STOPS.slice(0, k).reduce((n, q) => n + q.len, 0) })));
  const size = 290;
  const gap = 220;
  const lead = 960 + ((line.length - 1) * gap) / 2;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: -60 - (t + 10) * 1.0 - d * 7, top: 0, width: 2500, height: 1080 }}>
        <PlaceScene key={S.id} id={S.id} g="normal" uid={`walk${S.id}`} width={2500} height={1080} />
      </div>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(24, 12, 60, .5) 0%, rgba(24, 12, 60, 0) 34%)' }} />
      {line.map((c, k) => {
        const p = c.at === 0 ? 1 : pop(t, c.at, 13, 170);
        const x = lead - k * gap - size / 2;
        return (
          <div key={c.id} style={{ position: 'absolute', left: x - (1 - p) * 420, top: 1040 - size * 0.96 + (k % 2) * 16, zIndex: k % 2 }}>
            <MovieCat id={c.id} size={size} walk flip mouth={k % 3 === 0 ? 'laugh' : 'smile'} seed={k * 0.4} rim={rimOf(S.id)} />
          </div>
        );
      })}
      <Sign at={2} y={104} center size={90}>Beat the boss, unlock the cat</Sign>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 292, textAlign: 'center' }}>
        <Chip key={S.id} at={start} size={62} bg="#FFFFFF">{S.name}</Chip>
      </div>
    </AbsoluteFill>
  );
}

// ---------- a battle ----------
const TEAM = ['orangina', 'tuxedo', 'siopao', 'whitey', 'panda'];
const CREW = ['muning', 'yellow', 'scout', 'bridge', 'intra'];
export function Battle() {
  const t = useT();
  const vs = 43;
  const out = ramp(t, vs - 6, vs + 5, 0, 1, Easing.in(Easing.cubic));
  const hit = vs + 47;
  const d = t - hit;
  const slam = pop(t, 9, 9, 230);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(90% 100% at 50% 45%, #6A48B8, #2A1254)' }}>
      {t >= vs - 6 ? (
        <>
          <div style={{ position: 'absolute', left: 676, top: track(t, [[vs - 6, 1100], [vs + 9, 36], [171, 0]]) }}>
            <Phone clip="battle" w={536} time={Math.max(0, 0.3 + (t - vs) * 0.0315)} pan={track(t, [[vs + 6, 0], [vs + 19, 500], [hit + 3, 500], [hit + 17, 96]])} />
          </div>
          {[TEAM, CREW].map((side, s) =>
            side.map((id, k) => {
              const p = pop(t, vs + 6 + k * 3, 12, 170);
              const cheer = d > 0 && s === 0;
              const hop = cheer ? Math.abs(Math.sin((t + k * 5) / 5)) * 60 : 0;
              const x = s === 0 ? 40 + (k % 3) * 200 + (k > 2 ? 100 : 0) : 1280 + (k % 3) * 200 + (k > 2 ? 100 : 0);
              return (
                <div key={id} style={{ position: 'absolute', left: x, top: (k > 2 ? 560 : 780) - hop + (1 - p) * 500, zIndex: k > 2 ? 0 : 1 }}>
                  <MovieCat id={id} size={k > 2 ? 250 : 290} pose={cheer ? 'reach' : 'sit'} eyes={cheer ? 'smile' : s === 1 ? (d > 0 ? 'dizzy' : 'grumpy') : 'open'} mouth={cheer ? 'laugh' : s === 1 ? 'flat' : 'smile'} gaze={[s ? -5 : 5, -3]} flip={s === 1} seed={k} />
                </div>
              );
            }),
          )}
          <div style={{ position: 'absolute', left: 70, top: 120, width: 600 }}>
            <Big at={vs + 6} out={hit + 6} size={156}>Answer right…</Big>
            <Big at={hit + 14} size={144} color={C.mint}>Unlock the cat!</Big>
          </div>
          <div style={{ position: 'absolute', left: 1300, top: 124, width: 600 }}>
            <Big at={vs + 22} size={116}>3 hearts. No clock.</Big>
          </div>
          <Burst at={hit + 3} x={350} y={690} n={12} kind="star" k={1.2} colors={[C.peach, C.mint, C.pink]} />
        </>
      ) : null}
      {out < 1 ? (
        <>
          <div style={{ position: 'absolute', inset: 0, clipPath: 'polygon(0 0, 58% 0, 42% 100%, 0 100%)', transform: `translateX(${-out * 1200 - (1 - pop(t, 0, 16, 150)) * 1100}px)` }}>
            <PlaceScene id="trisha" g="normal" uid="vsa" width={1920} height={1080} />
            <AbsoluteFill style={{ background: 'linear-gradient(120deg, rgba(255, 158, 196, .55), rgba(255, 158, 196, .15))' }} />
            <div style={{ position: 'absolute', left: 60, top: 250 }}><MovieCat id="meng" size={820} flip gaze={[-4, 0]} /></div>
          </div>
          <div style={{ position: 'absolute', inset: 0, clipPath: 'polygon(58% 0, 100% 0, 100% 100%, 42% 100%)', transform: `translateX(${out * 1200 + (1 - pop(t, 4, 16, 150)) * 1100}px)` }}>
            <PlaceScene id="lakeshore" g="normal" uid="vsb" width={1920} height={1080} />
            <AbsoluteFill style={{ background: 'linear-gradient(240deg, rgba(60, 14, 90, .72), rgba(60, 14, 90, .4))' }} />
            <div style={{ position: 'absolute', left: 1040, top: 210 }}><MovieCat id="siopao" size={860} eyes="grumpy" mouth="flat" gaze={[-5, 0]} seed={4} /></div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: t >= 9 ? 1 - out : 0, transform: `scale(${2.6 - slam * 1.6}) rotate(-7deg)` }}>
            <span style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 330, color: C.peach, WebkitTextStroke: `46px ${C.ink}`, paintOrder: 'stroke fill' }}>VS</span>
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
}

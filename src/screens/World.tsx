import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, View } from 'react-native';
import { Circle, G, Path, Rect } from 'react-native-svg';
import { MapArt, MapDeco, MapRange, MapStop, Tall } from '../art/MapArt';
import { Icon } from '../components/Icon';
import { Mascot } from '../components/Mascot';
import { PartySheet, PawStars, StoryCat } from '../components/story';
import { BigButton, Card, Kicker, ProgressBar, realScale, Screen, TopBar, Txt } from '../components/ui';
import { catById } from '../cats';
import { CHAPTERS, DISTRICTS, District, LOCATIONS, Location, chapterOf, rescueOf } from '../content/storyWorld';
import { playScene } from '../music';
import { Go } from '../nav';
import { useApp } from '../state';
import { RESCUE_TOTAL, cluesFound, loc, locationOpen, lockReason, nextStop, partyOf, rescuedCount, story } from '../storyMode';
import { edge, fade, radii, space } from '../theme';

// The map's own colors (mid-tones, like the place pictures, so they work in both themes).
const MAP = {
  land: '#7FA874',
  landAlt: '#8AB27C',
  water: '#4F97BD',
  waterEdge: '#86C1DD',
  road: '#F3E9D2',
  roadEdge: '#5E4A3E',
  tree: '#3E7D4E',
  trunk: '#6B4A32',
  building: '#6F6A8A',
  window: '#FFE9A8',
  roof: '#C66B7A',
};
/** How wide Manila Bay is on the left edge in each part of the road (share of the map width). */
const BAY: Record<District, number> = { taguig: 0, pasay: 0.24, makati: 0.08, ortigas: 0, qc: 0, manila: 0.14, malabon: 0.26, lakeside: 0.24 };
/** What grows or stands in the empty corners of each district. */
const DECOR: Record<District, 'houses' | 'towers' | 'trees' | 'boats'> = {
  taguig: 'houses', pasay: 'boats', makati: 'towers', ortigas: 'towers', qc: 'trees', manila: 'houses', malabon: 'boats', lakeside: 'trees',
};

const PIN = 66;
type Box = { y: number; h: number };

/** Story Mode world: a drawn map of Metro Manila with the road from stop to stop, or the same places as a list. */
export function WorldScreen({ go }: { go: Go }) {
  const { state, setState, colors } = useApp();
  const skin = colors.skin;
  const [party, setParty] = useState(false);
  const [W, setW] = useState(0);
  const [H, setH] = useState(0);
  const [boxes, setBoxes] = useState<Record<string, Box>>({});
  const view = state.settings.storyView ?? (state.settings.textScale >= 1.5 ? 'list' : 'map');
  const members = partyOf(state);
  const count = rescuedCount(state);
  const next = nextStop(state);
  const clues = cluesFound(state);
  const started = story(state).started;
  const okRewritten = () => setState((s) => ({ ...s, storyMode: { ...story(s), rewritten: false } }));
  useEffect(() => playScene('adventure'), []);
  const setView = (v: 'map' | 'list') => setState((s) => ({ ...s, settings: { ...s.settings, storyView: v } }));
  const measure = (key: string) => (e: LayoutChangeEvent) => {
    const { y, height } = e.nativeEvent.layout;
    setBoxes((b) => (b[key]?.y === y && b[key]?.h === height ? b : { ...b, [key]: { y, h: height } }));
  };

  const status = (l: Location) => {
    const st = loc(state, l.id);
    const open = locationOpen(state, l.id);
    const names = l.meets.map((c) => catById(c).name).join(' & ');
    const label = !open
      ? 'Locked'
      : l.id === 'ian'
        ? st.cleared ? 'Found Trisha & Ian!' : 'The final stop'
        : st.cleared
          ? `${names} joined`
          : `Challenge ${names}`;
    return { st, open, label, current: open && !st.cleared };
  };
  const face = (l: Location, size: number, open: boolean, cleared: boolean) => {
    if (!open) return <Icon name="lock" size={size * 0.5} color={colors.textMuted} />;
    const cat = rescueOf(l);
    if (cleared && cat) return <Mascot cat={cat} mood="happy" size={size} tapToMeow={false} paws={false} />;
    if (!cleared) return <Mascot cat="meng" mood="think" size={size} tapToMeow={false} paws={false} />;
    return <StoryCat npc={l.boss.kind === 'npc' ? l.boss.name : undefined} mood="happy" size={size} />;
  };

  // ---------- list ----------
  const card = (l: Location) => {
    const { st, open, label } = status(l);
    const cat = rescueOf(l);
    return (
      <Card key={l.id} tone={open && !st.cleared ? 'hero' : 'plain'} style={{ alignItems: 'center', gap: space.sm }}>
        <View style={{ opacity: open ? 1 : 0.5 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {open ? cat ? <Mascot cat={cat} mood={st.cleared ? 'happy' : 'think'} size={110} tapToMeow={false} paws={false} /> : face(l, 110, open, st.cleared) : <Icon name="lock" size={64} color={colors.textMuted} />}
        </View>
        <Txt v="h2" center>{l.name}</Txt>
        <Txt center color={colors.textMuted}>{DISTRICTS[l.district]}</Txt>
        <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Icon name={!open ? 'lock' : st.cleared ? 'check' : 'sparkle'} size={24} color={st.cleared ? colors.good : colors.accent} />
          <Txt bold>{label}</Txt>
          {st.cleared ? <PawStars n={st.best} /> : null}
        </View>
        {open ? (
          <BigButton label={st.cleared ? 'Visit again' : 'Go'} sub={l.theme} icon="map" variant={st.cleared ? 'secondary' : 'primary'} onPress={() => go({ name: 'location', id: l.id })} />
        ) : (
          <Txt center color={colors.textMuted}>{lockReason(l.id)}</Txt>
        )}
      </Card>
    );
  };

  // ---------- map ----------
  // rows in road order, with a district name wherever the road enters a new part of the city
  const rows: ({ kind: 'district'; d: District } | { kind: 'stop'; l: Location; i: number })[] = [];
  LOCATIONS.forEach((l, i) => {
    if (i === 0 || LOCATIONS[i - 1].district !== l.district) rows.push({ kind: 'district', d: l.district });
    rows.push({ kind: 'stop', l, i });
  });
  const left = (i: number) => i % 2 === 0;
  const pad = space.md;
  const pinX = (i: number) => (left(i) ? pad + PIN / 2 : W - pad - PIN / 2);
  const pinY = (id: string) => (boxes[id] ? boxes[id].y + boxes[id].h / 2 : undefined);

  const stop = (l: Location, i: number) => {
    const { st, open, label, current } = status(l);
    const pin = (
      <View
        style={{
          width: PIN,
          height: PIN,
          borderRadius: PIN / 2,
          borderWidth: current ? 4 : 3,
          borderColor: current ? colors.brand : st.cleared ? colors.good : MAP.roadEdge,
          backgroundColor: open ? colors.surface : colors.surfaceHi,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          ...(skin ? { borderWidth: 4, borderColor: current ? '#FF7BA6' : '#FFFFFF', backgroundColor: !open ? '#8E7CB8' : current ? '#FFE3EF' : skin.dark ? '#7E5FC0' : '#E9D3FB' } : null),
        }}
      >
        {skin && !open ? <Icon name="lock" size={28} color="#FFFFFF" /> : face(l, PIN - 8, open, st.cleared)}
      </View>
    );
    const tag = (
      <View
        style={{
          flexShrink: 1,
          maxWidth: '66%',
          backgroundColor: colors.surface,
          borderRadius: radii.chip,
          borderWidth: 2,
          borderColor: current ? colors.brand : colors.border,
          paddingHorizontal: space.sm,
          paddingVertical: 6,
          gap: 2,
          ...(skin ? { ...fade(current ? skin.hero : skin.card), ...edge(skin.edge, 4), borderRadius: 22, borderWidth: current ? 3 : 2, borderColor: current ? skin.heroLine : colors.border, paddingHorizontal: 14, paddingVertical: 8 } : null),
        }}
      >
        <Txt bold fit={Math.min((W - pad * 2) * 0.66, W - pad * 2 - PIN - space.sm) - 34}>{l.name}</Txt>
        <Txt v="small" color={current ? colors.accent : colors.textMuted}>{label}</Txt>
        {st.cleared ? <PawStars n={st.best} /> : null}
      </View>
    );
    return (
      <Pressable
        key={l.id}
        onLayout={measure(l.id)}
        onPress={() => go({ name: 'location', id: l.id })}
        accessibilityRole="button"
        accessibilityLabel={`Stop ${i + 1}: ${l.name}, ${DISTRICTS[l.district]}. ${label}.${!open ? ` ${lockReason(l.id)}.` : ''}`}
        style={({ pressed }) => ({
          flexDirection: left(i) ? 'row' : 'row-reverse',
          alignItems: 'center',
          gap: space.sm,
          paddingHorizontal: pad,
          paddingVertical: space.md,
          minHeight: PIN + space.md * 2,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        {pin}
        {tag}
      </Pressable>
    );
  };
  const districtRow = (d: District) => (
    <View key={`d-${d}`} onLayout={measure(`d-${d}`)} style={{ alignItems: 'center', paddingTop: space.md, paddingBottom: 2 }} accessible accessibilityRole="header" accessibilityLabel={`${chapterOf(d).label}: ${DISTRICTS[d]}`}>
      <View style={{ backgroundColor: skin ? '#3A2870' : '#1B1420D9', borderRadius: skin ? 22 : radii.chip, borderWidth: skin ? 3 : 0, borderColor: '#FFFFFF', paddingHorizontal: skin ? 18 : 14, paddingVertical: skin ? 8 : 6, flexDirection: 'row', gap: 6, alignItems: 'center' }}>
        <Icon name="map" size={20} color="#FFF6FB" />
        <Txt bold color="#FFF6FB" style={{ flexShrink: 1 }}>{chapterOf(d).label}: {DISTRICTS[d]}</Txt>
      </View>
    </View>
  );

  // the drawing behind the rows: land, districts, the bay, the river, decorations and the road
  const drawing = () => {
    if (!W || !H) return null;
    const districts = rows.filter((r) => r.kind === 'district').map((r) => (r as { d: District }).d);
    const tops = districts.map((d) => boxes[`d-${d}`]?.y);
    if (tops.some((t) => t === undefined)) return null;
    const ranges = districts.map((d, k) => ({ d, y0: k === 0 ? 0 : (tops[k] as number), y1: k + 1 < districts.length ? (tops[k + 1] as number) : H }));
    if (skin) {
      const lands: MapRange[] = ranges.map((r) => ({ ...r, bay: BAY[r.d] }));
      const all = LOCATIONS.map((l, i) => ({ x: pinX(i), y: pinY(l.id), cleared: loc(state, l.id).cleared }));
      if (all.some((p) => p.y === undefined)) return null;
      const decos: MapDeco[] = LOCATIONS.map((l, i) => ({ i, kind: DECOR[l.district] === 'boats' && left(i) ? 'houses' : DECOR[l.district], x: left(i) ? W - pad - 38 : Math.max(BAY[l.district] * W + (DECOR[l.district] === 'boats' ? -44 : 34), pad + 30), y: all[i].y as number }));
      return <MapArt g={skin.look} W={W} H={H} ranges={lands} stops={all as MapStop[]} decos={decos} river={ranges.find((r) => r.d === 'ortigas')?.y0} />;
    }

    // the bay: a wavy coastline on the left, wider where the road runs by the water
    const pts = ranges.flatMap((r) => [
      [BAY[r.d] * W, r.y0 + 30],
      [BAY[r.d] * W, r.y1 - 30],
    ]);
    let coast = `M0 0 L${pts[0][0]} 0`;
    pts.forEach(([x, y], k) => {
      const wob = x > 0 ? (k % 2 ? 6 : -6) : 0;
      coast += ` L${Math.max(0, x + wob)} ${y}`;
    });
    coast += ` L${pts[pts.length - 1][0]} ${H} L0 ${H} Z`;

    // the Pasig river: from the east edge into the bay, where the road leaves Makati
    const ort = ranges.find((r) => r.d === 'ortigas');
    const ry = ort ? ort.y0 + 6 : undefined;
    const river =
      ry !== undefined ? `M${W + 10} ${ry - 10} C${W * 0.7} ${ry + 18} ${W * 0.4} ${ry - 18} ${BAY.makati * W - 4} ${ry + 4}` : '';

    // the road through every stop
    const stops = LOCATIONS.map((l, i) => ({ x: pinX(i), y: pinY(l.id), cleared: loc(state, l.id).cleared })).filter((p) => p.y !== undefined) as { x: number; y: number; cleared: boolean }[];
    const seg = (a: { x: number; y: number }, b: { x: number; y: number }) => {
      const m = (a.y + b.y) / 2;
      return `M${a.x} ${a.y} C${a.x} ${m} ${b.x} ${m} ${b.x} ${b.y}`;
    };
    const road = stops.slice(1).map((b, k) => seg(stops[k], b)).join(' ');
    const done = stops.slice(1).map((b, k) => (stops[k].cleared ? seg(stops[k], b) : '')).join(' ');

    // decorations in the empty side of each stop row
    const deco: React.ReactNode[] = [];
    LOCATIONS.forEach((l, i) => {
      const b = boxes[l.id];
      if (!b) return;
      const x = left(i) ? W - pad - 34 : Math.max(BAY[l.district] * W + 30, pad + 34);
      const y = b.y + b.h / 2;
      const k = l.id;
      const kind = DECOR[l.district];
      if (kind === 'trees')
        deco.push(
          <G key={k}>
            <Rect x={x - 2} y={y - 4} width={4} height={16} fill={MAP.trunk} />
            <Circle cx={x} cy={y - 10} r={13} fill={MAP.tree} />
            <Rect x={x + 18} y={y + 2} width={3} height={12} fill={MAP.trunk} />
            <Circle cx={x + 19} cy={y - 2} r={9} fill={MAP.tree} />
          </G>,
        );
      else if (kind === 'towers')
        deco.push(
          <G key={k}>
            <Rect x={x - 16} y={y - 30} width={16} height={42} rx={2} fill={MAP.building} />
            <Rect x={x + 2} y={y - 18} width={14} height={30} rx={2} fill={MAP.building} />
            {[0, 1, 2].map((r) => (
              <Rect key={r} x={x - 12} y={y - 24 + r * 11} width={8} height={5} fill={MAP.window} />
            ))}
          </G>,
        );
      else if (kind === 'houses')
        deco.push(
          <G key={k}>
            <Rect x={x - 14} y={y - 6} width={24} height={18} fill="#EFE2CF" />
            <Path d={`M${x - 18} ${y - 4} L${x - 2} ${y - 18} L${x + 14} ${y - 4}Z`} fill={MAP.roof} />
            <Rect x={x - 5} y={y + 2} width={6} height={10} fill="#5A3A4A" />
          </G>,
        );
      else
        deco.push(
          <G key={k}>
            <Path d={`M${x - 16} ${y} L${x + 16} ${y} L${x + 10} ${y + 10} L${x - 10} ${y + 10}Z`} fill="#F3E9D2" />
            <Path d={`M${x} ${y} L${x} ${y - 22} L${x + 13} ${y - 2}Z`} fill="#FFFDF9" />
          </G>,
        );
    });

    return (
      <Tall w={W} h={H}>
        {ranges.map((r, k) => (
          <Rect key={r.d} x={0} y={r.y0} width={W} height={r.y1 - r.y0} fill={k % 2 ? MAP.landAlt : MAP.land} />
        ))}
        {ranges.slice(1).map((r) => (
          <Path key={`b-${r.d}`} d={`M0 ${r.y0} L${W} ${r.y0}`} stroke="#00000022" strokeWidth={2} strokeDasharray="6 6" />
        ))}
        <Path d={coast} fill={MAP.water} stroke={MAP.waterEdge} strokeWidth={4} />
        {river ? <Path d={river} stroke={MAP.water} strokeWidth={22} fill="none" strokeLinecap="round" /> : null}
        {river ? <Path d={river} stroke={MAP.waterEdge} strokeWidth={3} fill="none" strokeDasharray="10 12" /> : null}
        {deco}
        <Path d={road} stroke={MAP.roadEdge} strokeWidth={18} fill="none" strokeLinecap="round" />
        <Path d={road} stroke={MAP.road} strokeWidth={12} fill="none" strokeLinecap="round" />
        <Path d={road} stroke={MAP.roadEdge} strokeWidth={2} strokeDasharray="8 10" fill="none" />
        {done ? <Path d={done} stroke={colors.brand} strokeWidth={8} fill="none" strokeLinecap="round" /> : null}
      </Tall>
    );
  };

  const map = () => (
    <View
      onLayout={(e) => {
        setW(e.nativeEvent.layout.width);
        setH(e.nativeEvent.layout.height);
      }}
      style={{ borderRadius: radii.hero, overflow: 'hidden', backgroundColor: MAP.land, paddingBottom: space.md, ...(skin ? { borderRadius: 36, borderWidth: 3, borderColor: colors.border } : null) }}
    >
      {drawing()}
      {rows.map((r) => (r.kind === 'district' ? districtRow(r.d) : stop(r.l, r.i)))}
    </View>
  );

  return (
    <Screen>
      <TopBar onBack={() => go({ name: 'home' })} />
      <Kicker icon="map">Story Mode</Kicker>
      <Txt v="h1">The Great Date Chase</Txt>
      <ProgressBar cat value={count / RESCUE_TOTAL} label="Date chase progress" />
      <Txt center bold>{count} of {RESCUE_TOTAL} date spots cleared</Txt>
      {story(state).rewritten ? (
        <Card tone="hero" style={{ gap: space.sm }}>
          <Kicker icon="sparkle">The story is new</Kicker>
          <Txt>Trisha and Ian went on a date, and Meng is tracking them across Metro Manila! Everything you cleared stays cleared. Read what happened so far, or keep going.</Txt>
          <BigButton label="Read it from the start" icon="book" variant="primary" onPress={() => { okRewritten(); go({ name: 'notebook' }); }} />
          <BigButton label="Just go on" icon="next" onPress={okRewritten} />
        </Card>
      ) : null}
      {next ? (
        <Card tone="hero" style={{ gap: space.xs }}>
          <Kicker icon="map">{next.chapter.extra ? next.chapter.label : `${next.chapter.label} of ${CHAPTERS.filter((c) => !c.extra).length}`} · {DISTRICTS[next.chapter.district]}</Kicker>
          <Txt v="h2">{next.chapter.title}</Txt>
          <Txt>
            Next stop: {next.place.name}.{' '}
            {next.chapter.extra ? 'The chase is over. This one is a day out with Trisha and Ian.' : next.stopsLeft > 2 ? `${next.stopsLeft - 1} stops left to find Trisha and Ian.` : 'Final stop: Ian\'s House!'}
          </Txt>
          <BigButton label={started ? 'Go on' : 'Start the story'} sub={next.place.name} icon="play" variant="primary" onPress={() => go({ name: 'location', id: next.place.id })} />
        </Card>
      ) : (
        <Card tone="hero" style={{ gap: space.xs }}>
          <Kicker icon="heart">Found them!</Kicker>
          <Txt>Meng found Trisha and Ian, and went to Lakeshore with them! Read the whole story again in Meng's notebook, or visit any date spot.</Txt>
        </Card>
      )}
      <BigButton label="Meng's notebook" sub={clues ? `${clues} of ${LOCATIONS.length} clues, and the story so far` : 'Clues, and the story so far'} icon="book" onPress={() => go({ name: 'notebook' })} />
      {members.length ? (
        <Pressable
          onPress={() => setParty(true)}
          accessibilityRole="button"
          accessibilityLabel={`Your party: ${members.length} cats. Open to see their powers.`}
          style={({ pressed }) => ({ borderRadius: radii.card, backgroundColor: pressed ? colors.surfaceHi : colors.surface, padding: space.sm, alignItems: 'center', gap: 4 })}
        >
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
            {members.map((c) => (
              <Mascot key={c} cat={c} mood="happy" size={56} tapToMeow={false} paws={false} />
            ))}
          </View>
          <Txt bold color={colors.accent}>Your party ({members.length})</Txt>
        </Pressable>
      ) : (
        <Txt center color={colors.textMuted}>Start at Trisha's House. Orangina is coming with you!</Txt>
      )}
      <BigButton label="Meet the cats" sub="Every cat's story" icon="paw" onPress={() => go({ name: 'cats' })} />
      <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
        <BigButton label="Map" icon="map" variant={view === 'map' ? 'primary' : 'secondary'} onPress={() => setView('map')} style={{ flexGrow: 1, flexBasis: 140 * realScale(state.settings.textScale) }} a11y={`Map view${view === 'map' ? ', selected' : ''}`} />
        <BigButton label="List" icon="text" variant={view === 'list' ? 'primary' : 'secondary'} onPress={() => setView('list')} style={{ flexGrow: 1, flexBasis: 140 * realScale(state.settings.textScale) }} a11y={`List view${view === 'list' ? ', selected' : ''}`} />
      </View>
      {view === 'list' ? LOCATIONS.map(card) : map()}
      <PartySheet visible={party} onClose={() => setParty(false)} party={members} />
    </Screen>
  );
}

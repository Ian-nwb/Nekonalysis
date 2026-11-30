import React, { useEffect, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Icon } from '../components/Icon';
import { Mascot } from '../components/Mascot';
import { PartySheet, PawStars, StoryCat } from '../components/story';
import { BigButton, Card, Kicker, ProgressBar, Screen, TopBar, Txt } from '../components/ui';
import { LOCATIONS, Location } from '../content/storyWorld';
import { playScene } from '../music';
import { Go } from '../nav';
import { useApp } from '../state';
import { CENSUS_TOTAL, censusCount, loc, locationOpen, lockReason, partyOf } from '../storyMode';
import { maxWidth, radii, space } from '../theme';

/** Story Mode world: a tall stylized map of Metro Manila, or the same places as one column of cards. */
export function WorldScreen({ go }: { go: Go }) {
  const { state, setState, colors } = useApp();
  const { width } = useWindowDimensions();
  const [party, setParty] = useState(false);
  const view = state.settings.storyView ?? (state.settings.textScale >= 1.5 ? 'list' : 'map');
  const members = partyOf(state);
  // Ian's House only shows up once Tilapia tells them where Chubbs hides
  const places = LOCATIONS.filter((l) => l.id !== 'ian' || locationOpen(state, 'ian'));
  const count = censusCount(state);
  useEffect(() => playScene('adventure'), []);
  const setView = (v: 'map' | 'list') => setState((s) => ({ ...s, settings: { ...s.settings, storyView: v } }));

  const status = (l: Location) => {
    const st = loc(state, l.id);
    const open = locationOpen(state, l.id);
    return { st, open, label: !open ? 'Locked' : st.cleared ? 'Cleared' : st.plays ? 'In progress' : 'New' };
  };
  const face = (l: Location, size: number) =>
    l.boss.kind === 'cat' ? <Mascot cat={l.boss.id} mood="happy" size={size} tapToMeow={false} paws={false} /> : <StoryCat npc={l.boss.name} mood="happy" size={size} />;

  // ---------- list ----------
  const card = (l: Location) => {
    const { st, open, label } = status(l);
    return (
      <Card key={l.id} tone={open && !st.cleared ? 'hero' : 'plain'} style={{ alignItems: 'center', gap: space.sm }}>
        <View style={{ opacity: open ? 1 : 0.5 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {open ? face(l, 110) : <Icon name="lock" size={64} color={colors.textMuted} />}
        </View>
        <Txt v="h2" center>{l.name}</Txt>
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
  const W = Math.min(width, maxWidth) - space.lg * 2;
  const H = Math.round(1500 * Math.max(1, state.settings.textScale));
  const pin = (l: Location) => {
    const { st, open, label } = status(l);
    const cw = W * 0.46;
    return (
      <Pressable
        key={l.id}
        onPress={() => go({ name: 'location', id: l.id })}
        accessibilityRole="button"
        accessibilityLabel={`${l.name}. ${label}.${!open ? ` ${lockReason(l.id)}.` : ''}`}
        style={({ pressed }) => ({
          position: 'absolute',
          left: l.x * W - cw / 2,
          top: l.y * H,
          width: cw,
          minHeight: 96,
          alignItems: 'center',
          padding: space.xs,
          borderRadius: radii.card,
          borderWidth: 2,
          borderColor: open && !st.cleared ? colors.accent : colors.border,
          backgroundColor: pressed ? colors.surfaceHi : colors.surface,
          gap: 2,
        })}
      >
        <View style={{ opacity: open ? 1 : 0.5 }}>{open ? face(l, 64) : <Icon name="lock" size={40} color={colors.textMuted} />}</View>
        <Txt bold center>{l.name}</Txt>
        <Txt v="small" center color={colors.textMuted}>{label}</Txt>
        {st.cleared ? <PawStars n={st.best} /> : null}
      </Pressable>
    );
  };

  return (
    <Screen>
      <TopBar onBack={() => go({ name: 'home' })} />
      <Kicker icon="map">Story Mode</Kicker>
      <Txt v="h1">The Great Cat Census</Txt>
      <ProgressBar value={count / CENSUS_TOTAL} label="Census progress" />
      <Txt center bold>Census: {count} of {CENSUS_TOTAL} counted</Txt>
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
        <Txt center color={colors.textMuted}>Start at Trisha's House. Orangina and Tuxedo are coming too.</Txt>
      )}
      <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
        <BigButton label="Map" icon="map" variant={view === 'map' ? 'primary' : 'secondary'} onPress={() => setView('map')} style={{ flexGrow: 1, flexBasis: 140 }} a11y={`Map view${view === 'map' ? ', selected' : ''}`} />
        <BigButton label="List" icon="text" variant={view === 'list' ? 'primary' : 'secondary'} onPress={() => setView('list')} style={{ flexGrow: 1, flexBasis: 140 }} a11y={`List view${view === 'list' ? ', selected' : ''}`} />
      </View>
      {view === 'list' ? (
        places.map(card)
      ) : (
        <View style={{ width: W, height: H + 140 * state.settings.textScale, alignSelf: 'center' }}>
          <Svg width={W} height={H + 140 * state.settings.textScale} style={{ position: 'absolute' }}>
            <Rect x={0} y={0} width={W} height={H + 140 * state.settings.textScale} rx={radii.hero} fill={colors.surfaceHi} />
            {/* Manila Bay, on the west */}
            <Path d={`M0 ${H * 0.36} Q${W * 0.1} ${H * 0.55} 0 ${H * 0.78}Z`} fill={colors.brandSoft} />
            {/* the Pasig river, west to east */}
            <Path d={`M0 ${H * 0.4} C${W * 0.3} ${H * 0.36} ${W * 0.45} ${H * 0.46} ${W * 0.6} ${H * 0.42} S${W * 0.9} ${H * 0.5} ${W} ${H * 0.47}`} stroke={colors.brand} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />
            {/* EDSA, north to south */}
            <Path d={`M${W * 0.5} 0 C${W * 0.62} ${H * 0.25} ${W * 0.58} ${H * 0.55} ${W * 0.5} ${H}`} stroke={colors.border} strokeWidth={6} fill="none" strokeDasharray="14 10" />
          </Svg>
          {places.map(pin)}
        </View>
      )}
      <PartySheet visible={party} onClose={() => setParty(false)} party={members} />
    </Screen>
  );
}

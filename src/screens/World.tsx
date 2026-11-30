import React, { useEffect, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { AreaBanner, AreaKind } from '../components/Backdrop';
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

// The trail, top to bottom: the start, then each area of Metro Manila, then the finale.
const AREAS: { name: string; kind: AreaKind; ids: string[] }[] = [
  { name: 'Start: Taguig', kind: 'home', ids: ['trisha'] },
  { name: 'South: Bicutan and Makati', kind: 'south', ids: ['bicutan', 'oneayala'] },
  { name: 'North: Quezon City', kind: 'north', ids: ['smnorth', 'cubao'] },
  { name: 'Manila', kind: 'manila', ids: ['nu', 'pup', 'arroceros', 'robinsons'] },
  { name: 'Ortigas', kind: 'ortigas', ids: ['galleria', 'megamall'] },
  { name: 'The bay: Pasay', kind: 'bay', ids: ['moa'] },
  { name: 'Finale: Malabon', kind: 'finale', ids: ['ian'] },
];

/** Story Mode world: a tall stylized map of Metro Manila, or the same places as one column of cards. */
export function WorldScreen({ go }: { go: Go }) {
  const { state, setState, colors } = useApp();
  const { width } = useWindowDimensions();
  const [party, setParty] = useState(false);
  const view = state.settings.storyView ?? (state.settings.textScale >= 1.5 ? 'list' : 'map');
  const members = partyOf(state);
  // every place shows, Ian's House last (locked until the census is done)
  const places = LOCATIONS;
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

  // ---------- map: a winding trail, top to bottom, grouped by area ----------
  const W = Math.min(width, maxWidth) - space.lg * 2;
  const stop = (l: Location, i: number) => {
    const { st, open, label } = status(l);
    const right = i % 2 === 1;
    return (
      <Pressable
        key={l.id}
        onPress={() => go({ name: 'location', id: l.id })}
        accessibilityRole="button"
        accessibilityLabel={`${l.name}. ${label}.${!open ? ` ${lockReason(l.id)}.` : ''}`}
        style={({ pressed }) => ({
          alignSelf: right ? 'flex-end' : 'flex-start',
          width: '64%',
          minHeight: 96,
          alignItems: 'center',
          padding: space.sm,
          borderRadius: radii.card,
          borderWidth: 2,
          borderColor: open && !st.cleared ? colors.accent : colors.border,
          backgroundColor: pressed ? colors.surfaceHi : colors.surface,
          gap: 2,
        })}
      >
        <View style={{ opacity: open ? 1 : 0.5 }}>{open ? face(l, 72) : <Icon name="lock" size={44} color={colors.textMuted} />}</View>
        <Txt bold center>{l.name}</Txt>
        <Txt v="small" center color={colors.textMuted}>{label}</Txt>
        {st.cleared ? <PawStars n={st.best} /> : null}
      </Pressable>
    );
  };
  // the dashed trail between two stops, from one side to the other
  const trail = (i: number) => {
    const inner = W - space.md * 2;
    const a = inner * 0.32;
    const b = inner * 0.68;
    const [x1, x2] = i % 2 === 0 ? [a, b] : [b, a];
    return (
      <Svg key={`t${i}`} width={inner} height={40} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Path d={`M${x1} 0 C${x1} 22 ${x2} 18 ${x2} 40`} stroke={colors.brand} strokeWidth={5} strokeDasharray="10 8" fill="none" strokeLinecap="round" />
      </Svg>
    );
  };
  const trailMap = () => {
    const out: React.ReactNode[] = [];
    let n = 0;
    for (const g of AREAS) {
      const ls = g.ids.map((id) => places.find((p) => p.id === id)).filter(Boolean) as Location[];
      if (!ls.length) continue;
      out.push(
        <View key={g.name} style={{ marginTop: n ? space.sm : 0, marginBottom: space.xs }} accessible accessibilityRole="header" accessibilityLabel={g.name}>
          <AreaBanner
            kind={g.kind}
            label={
              <View style={{ alignSelf: 'center', backgroundColor: '#1B1420E6', borderRadius: radii.chip, paddingHorizontal: 14, paddingVertical: 6 }}>
                <Txt v="small" bold center color="#FFF6FB">{g.name}</Txt>
              </View>
            }
          />
        </View>,
      );
      ls.forEach((l, k) => {
        if (k > 0) out.push(trail(n - 1));
        out.push(stop(l, n));
        n++;
      });
    }
    return out;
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
        <View style={{ backgroundColor: colors.surfaceHi, borderRadius: radii.hero, padding: space.md, gap: 4 }}>{trailMap()}</View>
      )}
      <PartySheet visible={party} onClose={() => setParty(false)} party={members} />
    </Screen>
  );
}

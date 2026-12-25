import React from 'react';
import { Image, Pressable, View } from 'react-native';
import { friendPoints, friendship, GameId, GAMES, knows, PRACTICE, Trick, TRICKS, tries } from '../../catroom';
import { catById, CatId, currentCat, unlockedCats } from '../../cats';
import { ITEM_ART } from '../../itemArt';
import { PET_ITEMS } from '../../pet';
import { useApp } from '../../state';
import { fade, space } from '../../theme';
import { Icon } from '../Icon';
import { Sheet, Tile, TINTS } from '../kit';
import { Mascot } from '../Mascot';
import { BigButton, Card, Kicker, Txt } from '../ui';
import { FriendHearts } from './RoomParts';

// What slides up in the cat's home: things to play, tricks to teach, friends to invite.

const TINT: Record<GameId, string> = { laser: TINTS.pink, catch: TINTS.peach, hide: TINTS.mint, copy: TINTS.lavender };
const scoreOf = (g: GameId, n: number) => ({ laser: `Best: ${n} pounces`, catch: `Best: ${n} of 5`, hide: `Best: ${n} of 3 at first look`, copy: `Best: ${n} paws` })[g];

export function PlaySheet({ visible, onClose, onGame, onToy, onTricks, onFriends, onShop, guest }: { visible: boolean; onClose: () => void; onGame: (g: GameId) => void; onToy: (id: string) => void; onTricks: () => void; onFriends: () => void; onShop: () => void; guest: string | null }) {
  const { state, colors } = useApp();
  const me = currentCat(state);
  const toys = PET_ITEMS.filter((x) => x.kind === 'toy' && (state.pet.toys ?? []).includes(x.id));
  const learned = TRICKS.filter((t) => knows(state, t.id)).length;
  return (
    <Sheet visible={visible} title={`Play with ${me.name}`} onClose={onClose}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {GAMES.map((g) => (
          <Tile key={g.id} icon={g.icon} art={g.art} title={g.name} sub={state.pet.best?.[g.id] ? scoreOf(g.id, state.pet.best[g.id]) : g.sub} tint={TINT[g.id]} onPress={() => onGame(g.id)} />
        ))}
        <Tile icon="sparkle" art="trick" title="Tricks" sub={`${learned} of ${TRICKS.length} learned`} tint={TINTS.butter} onPress={onTricks} />
        <Tile icon="heart" art="friends" title={guest ? `${catById(guest).name} is here` : 'Invite a friend'} sub={guest ? 'Play, or say goodbye' : 'Another cat comes over'} tint={TINTS.sky} onPress={onFriends} />
      </View>
      <Kicker icon="box">Toys</Kicker>
      {toys.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {toys.map((t) => (
            <ToyChip key={t.id} name={t.name} img={t.id} onPress={() => onToy(t.id)} />
          ))}
        </View>
      ) : (
        <Txt color={colors.textMuted}>No toys yet. The shop has yarn, a mouse and a lot more.</Txt>
      )}
      <BigButton label={toys.length ? 'More toys in the shop' : 'Go to the shop'} icon="sparkle" onPress={onShop} />
    </Sheet>
  );
}
function ToyChip({ name, img, onPress }: { name: string; img: string; onPress: () => void }) {
  const { colors } = useApp();
  const skin = colors.skin;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Play with the ${name.toLowerCase()}`}
      style={({ pressed }) => ({
        flexGrow: 1,
        flexBasis: 104,
        maxWidth: 200,
        minHeight: 112,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        padding: 8,
        borderRadius: skin ? 26 : 18,
        borderWidth: 2.5,
        borderColor: colors.border,
        opacity: pressed ? 0.8 : 1,
        ...(skin ? fade(skin.card) : { backgroundColor: colors.surface }),
      })}
    >
      <Image source={ITEM_ART[img]} style={{ width: 58, height: 58 }} resizeMode="contain" />
      <Txt v="small" bold center>{name}</Txt>
    </Pressable>
  );
}

/** a row of paws: how often she has practiced */
export function PracticePaws({ n }: { n: number }) {
  const { colors } = useApp();
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {Array.from({ length: PRACTICE }, (_, i) => (
        <Icon key={i} name="paw" size={22} color={i < n ? colors.accent : colors.textMuted} filled={i < n} />
      ))}
    </View>
  );
}
export function TrickSheet({ visible, onClose, onTrick }: { visible: boolean; onClose: () => void; onTrick: (t: Trick) => void }) {
  const { state, colors } = useApp();
  const me = currentCat(state);
  return (
    <Sheet visible={visible} title={`${me.name}'s tricks`} onClose={onClose}>
      <Txt color={colors.textMuted}>Every trick takes three tries to learn. After that, {me.name} knows it forever.</Txt>
      {TRICKS.map((t) => {
        const n = tries(state, t.id);
        const ok = n >= PRACTICE;
        return (
          <RowButton key={t.id} onPress={() => onTrick(t.id)} a11y={`${t.name}. ${ok ? 'Learned. Show it' : `Practiced ${n} of ${PRACTICE} times`}`}>
            <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
              <Txt bold>{t.name}</Txt>
              <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <PracticePaws n={n} />
                <Txt v="small" color={colors.textMuted}>{ok ? 'Learned! Tap to see it' : n ? `${n} of ${PRACTICE} tries` : 'New trick'}</Txt>
              </View>
            </View>
            <Icon name={ok ? 'play' : 'next'} size={26} color={colors.accent} />
          </RowButton>
        );
      })}
    </Sheet>
  );
}

export function FriendSheet({ visible, onClose, guest, onInvite, onPlay, onBye }: { visible: boolean; onClose: () => void; guest: string | null; onInvite: (id: string) => void; onPlay: () => void; onBye: () => void }) {
  const { state, colors } = useApp();
  const me = currentCat(state);
  const others = unlockedCats(state).filter((id) => id !== me.id && id !== guest);
  return (
    <Sheet visible={visible} title="Invite a friend" onClose={onClose}>
      {guest ? (
        <Card tone="hero" style={{ alignItems: 'center' }}>
          <Mascot cat={guest as CatId} mood="wave" size={130} tapToMeow={false} />
          <Txt bold center>{catById(guest).name} is over</Txt>
          <Level cat={guest} center />
          <BigButton label="Play together" icon="paw" variant="primary" onPress={onPlay} style={{ alignSelf: 'stretch' }} />
          <BigButton label={`Send ${catById(guest).name} home`} icon="home" onPress={onBye} style={{ alignSelf: 'stretch' }} />
        </Card>
      ) : (
        <Txt color={colors.textMuted}>{others.length ? `Pick a cat to visit ${me.name}. The more you play together, the better friends you are.` : 'Unlock another cat by learning, and it can come over to play.'}</Txt>
      )}
      {others.map((id) => {
        const c = catById(id);
        return (
          <RowButton key={id} onPress={() => onInvite(id)} a11y={`Invite ${c.name}. ${friendship(friendPoints(state, id)).name}`}>
            <Mascot cat={id as CatId} mood="happy" size={70} face tapToMeow={false} />
            <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
              <Txt bold>{c.name}</Txt>
              <Level cat={id} />
            </View>
            <Icon name="next" size={26} color={colors.accent} />
          </RowButton>
        );
      })}
    </Sheet>
  );
}
/** hearts, the level's name, and how far the next one is */
export function Level({ cat, center }: { cat: string; center?: boolean }) {
  const { state, colors } = useApp();
  const f = friendship(friendPoints(state, cat));
  return (
    <View style={{ gap: 2, alignItems: center ? 'center' : 'flex-start' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: center ? 'center' : 'flex-start', flexWrap: 'wrap', columnGap: 8 }}>
        <FriendHearts level={f.level} />
        <Txt v="small" bold>{f.name}</Txt>
      </View>
      {f.more ? (
        <Txt v="small" center={center} color={colors.textMuted}>
          {f.more === 1 ? 'Play once more' : `Play ${f.more} more times`} for the next heart
        </Txt>
      ) : null}
    </View>
  );
}

/** A big row to tap, in the style of the look. */
function RowButton({ children, onPress, a11y }: { children: React.ReactNode; onPress: () => void; a11y: string }) {
  const { colors } = useApp();
  const skin = colors.skin;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={({ pressed }) => ({
        minHeight: 84,
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.sm,
        paddingHorizontal: space.md,
        paddingVertical: 10,
        borderRadius: skin ? 30 : 22,
        borderWidth: skin ? 2.5 : 2,
        borderColor: colors.border,
        ...(skin ? { ...fade(skin.card), boxShadow: `0px ${pressed ? 2 : 5}px 0px 0px ${skin.edge}`, marginBottom: 4, transform: [{ translateY: pressed ? 3 : 0 }] } : { backgroundColor: pressed ? colors.surfaceHi : colors.surface }),
      })}
    >
      {children}
    </Pressable>
  );
}

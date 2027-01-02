import React, { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { timeOfDay } from '../art/bits';
import { HomeSky, skyTone } from '../art/Sky';
import { Icon, IconName } from '../components/Icon';
import { GroupTitle, PeekCard, TINTS, Tile } from '../components/kit';
import { BigButton, Card, Kicker, ProgressBar, realScale, Screen, Stagger, Txt } from '../components/ui';
import { LESSONS, lessonsInStage, STAGES } from '../content';
import {
  addDays,
  arcadeItems,
  bonusLessons,
  shortcutItems,
  canStartNew,
  currentStreak,
  dayStr,
  doneToday,
  focusItems,
  levelFor,
  liteItems,
  nextLesson,
  practiceItems,
  sheetOpen,
  warmupItems,
  weakLessons,
  weekStart,
} from '../engine';
import { CATS, currentCat, unlockedCats } from '../cats';
import { ACHIEVEMENTS, earnedIds } from '../achievements';
import { Sticker, StickerName } from '../art/Sticker';
import { Go } from '../nav';
import { useApp, withName } from '../state';
import { RESCUE_TOTAL, rescuedCount, storiesOn, story } from '../storyMode';
import { edge, fade, radii, space } from '../theme';

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function StatChip({ icon, value, label, children, warm, short }: { icon: IconName; value: string; label: string; children?: React.ReactNode; warm?: boolean; /** Normal and Realistic: the number and one word */ short: [string, string] }) {
  const { colors } = useApp();
  const skin = colors.skin;
  if (skin)
    return (
      <View
        accessible
        accessibilityLabel={`${value} ${label}`}
        style={{ flexGrow: 1, flexBasis: 100, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 6, minHeight: 100, paddingHorizontal: 4, paddingVertical: 12, borderRadius: 30, borderWidth: 2.5, borderColor: colors.border, ...fade(skin.card), ...edge(skin.edge, 6), marginBottom: 5 }}
      >
        <Sticker name={icon as StickerName} size={40} face={skin.look === 'normal'} />
        <View>
          <Txt v="h2">{short[0]}</Txt>
          <Txt v="small" color={colors.textMuted}>{short[1]}</Txt>
        </View>
      </View>
    );
  return (
    <View
      accessible
      accessibilityLabel={`${value} ${label}`}
      style={{ flexGrow: 1, flexBasis: 100, backgroundColor: colors.surface, borderRadius: radii.chip, borderWidth: 1, borderColor: colors.border, padding: space.sm, gap: 4, alignItems: 'center' }}
    >
      <Icon name={icon} size={28} color={warm ? colors.warm : colors.brand} />
      <Txt bold center>{value}</Txt>
      <Txt v="small" center color={colors.textMuted}>{label}</Txt>
      {children}
    </View>
  );
}

/** What the cat on the card says. */
function Bubble({ text, say }: { text: string; say: string }) {
  return (
    <View accessible accessibilityLabel={say} style={{ alignSelf: 'flex-end', borderRadius: 24, backgroundColor: '#FFF3FA', paddingHorizontal: 14, paddingVertical: 13 }}>
      <Txt v="small" bold center color="#2A1840">{text}</Txt>
      <Svg width={24} height={20} viewBox="0 0 24 20" style={{ position: 'absolute', left: 12, bottom: -14 }}>
        <Path d="M4 0H24Q14 6 2 18Q6 8 4 0Z" fill="#FFF3FA" />
      </Svg>
    </View>
  );
}
/** A small rounded fact on the card. */
function Pill({ icon, text, say }: { icon: IconName; text: string; say: string }) {
  const { colors, state } = useApp();
  return (
    <View accessible accessibilityLabel={say} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.skin?.chip, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 7 }}>
      <Icon name={icon} size={Math.round(21 * state.settings.textScale)} color={colors.accent} />
      <Txt v="small" bold>{text}</Txt>
    </View>
  );
}

export function HomeScreen({ go }: { go: Go }) {
  const { state, colors } = useApp();
  const streak = currentStreak(state);
  const lvl = levelFor(state.xp);
  const next = nextLesson(state);
  const today = doneToday(state);
  const capped = !!next && today && !canStartNew(state);
  const mon = weekStart(dayStr());
  const week = DAY_LETTERS.map((_, i) => addDays(mon, i));
  const bugCount = Object.keys(state.bugs).length;
  const sheets = STAGES.filter((s) => sheetOpen(state, s.n)).length;
  const stage = next ? STAGES.find((s) => s.n === next.stage) : undefined;
  const stageLessons = next ? lessonsInStage(next.stage) : [];
  const stageDone = stageLessons.filter((l) => state.completed.includes(l.id)).length;
  const hasReviews = Object.keys(state.reviews).length > 0;
  const weak = weakLessons(state, 1)[0];
  const bonus = bonusLessons(state);
  const now = new Date();
  const dateLabel = `${WEEKDAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;

  const start = () => {
    if (!next || capped) {
      go({ name: 'review', items: practiceItems(state), then: null, mode: 'practice' });
      return;
    }
    const items = today ? [] : warmupItems(state);
    if (items.length) go({ name: 'review', items, then: next.id, mode: 'warmup' });
    else go({ name: 'lesson', id: next.id, xpSoFar: 0 });
  };

  const mood = today ? (capped ? 'sleep' : 'cheer') : 'wave';
  const message = today
    ? capped
      ? "Great work today! Your next lesson unlocks tomorrow. I'll be here."
      : 'Daily dose done! Want to keep going?'
    : streak > 0
      ? `Day ${streak + 1} of your streak is waiting. Let's do this!`
      : "Ready for today's dose? Just a few minutes.";
  const progress = lvl.next ? (state.xp - lvl.base) / (lvl.next - lvl.base) : 1;

  // Normal and Realistic: her cat lies on today's card under the sky, and says it in a few words
  const skin = colors.skin;
  const insets = useSafeAreaInsets();
  const [time] = useState(() => timeOfDay());
  const { width } = useWindowDimensions();
  const [headH, setHeadH] = useState(72);
  const skyH = insets.top + headH + 316;
  const unit = 412 / Math.max(320, width);
  const bubble = today ? (capped ? 'See you tomorrow!' : 'One more?') : streak > 0 ? `Day ${streak + 1}, let's go!` : `Just ${next?.minutes ?? 5} minutes!`;
  const roomy = realScale(state.settings.textScale) <= 1.15; // the bubble fits beside her head
  const hangs = !!skin;
  const sky = skin ? skyTone(skin.look, skin.dark, time) : null;

  return (
    <Screen backdrop={skin ? <HomeSky g={skin.look} time={time} dark={skin.dark} bg={colors.bg} height={skyH} h={Math.round(skyH * unit)} top={Math.round((insets.top + 20) * unit)} /> : undefined}>
      <Stagger>
        {/* greeting */}
        {sky ? (
          <View style={{ gap: 2, maxWidth: 292 }} onLayout={(e) => setHeadH(e.nativeEvent.layout.height)}>
            <Txt v="small" color={sky.ink}>{dateLabel}</Txt>
            <Txt v="h1" color={sky.ink}>
              {withName(greeting(), state.settings.name)}!
            </Txt>
            {roomy && hangs ? null : <Txt color={sky.ink}>{message}</Txt>}
          </View>
        ) : (
          <View style={{ gap: 4 }}>
            <Txt v="small" color={colors.textMuted}>{dateLabel}</Txt>
            <Txt v="h1">
              {withName(greeting(), state.settings.name)}!
            </Txt>
            <Txt color={colors.textMuted}>{message}</Txt>
          </View>
        )}

        {/* today's dose */}
        <PeekCard mood={mood} bubble={roomy && hangs ? <Bubble text={bubble} say={message} /> : null}>
          <Kicker icon={today ? 'check' : 'coffee'}>{today ? "Today's dose is done" : "Today's dose"}</Kicker>
          {stage && !capped && !skin ? <Txt v="small" color={colors.textMuted}>Stage {stage.n}: {stage.title}</Txt> : null}
          <Txt v="h1">{capped || !next ? 'Practice round' : next.title}</Txt>
          {stage && !capped && skin ? <Txt v="small" color={colors.textMuted}>Stage {stage.n}: {stage.title}</Txt> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {capped ? (
              <Txt color={colors.textMuted}>"{next!.title}" unlocks tomorrow.</Txt>
            ) : next && skin ? (
              <>
                <Pill icon="clock" text={`${next.minutes} min`} say={`About ${next.minutes} minutes`} />
                <Pill icon="book" text={`${LESSONS.indexOf(next) + 1} of ${LESSONS.length}`} say={`Lesson ${LESSONS.indexOf(next) + 1} of ${LESSONS.length}`} />
              </>
            ) : next ? (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}>
                  <Icon name="clock" size={20} color={colors.accent} />
                  <Txt v="small" bold>About {next.minutes} min</Txt>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, maxWidth: '100%' }}>
                  <Icon name="book" size={20} color={colors.accent} />
                  <Txt v="small" bold style={{ flexShrink: 1 }}>Lesson {LESSONS.indexOf(next) + 1} of {LESSONS.length}</Txt>
                </View>
              </>
            ) : (
              <Txt color={colors.textMuted}>You finished every lesson!</Txt>
            )}
          </View>
          {stage && !capped ? (
            <>
              <ProgressBar cat value={stageLessons.length ? stageDone / stageLessons.length : 0} height={skin ? 16 : 12} label={`${stage.title} progress`} />
              <Txt v="small" color={colors.textMuted}>{stageDone} of {stageLessons.length} lessons in this stage</Txt>
            </>
          ) : null}
          <BigButton label={today ? (capped || !next ? 'Practice' : 'Keep going') : 'Start'} icon={skin ? 'paw' : 'play'} variant="primary" onPress={start} />
        </PeekCard>

        {/* stats */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          <StatChip icon="flame" value={`${streak}`} label="day streak" warm short={[`${streak}`, streak === 1 ? 'day' : 'days']} />
          <StatChip icon="star" value={`Level ${lvl.level}`} label={lvl.title} short={[`${lvl.level}`, 'level']}>
            <View style={{ alignSelf: 'stretch' }}>
              <ProgressBar value={progress} height={8} label="Level progress" />
            </View>
          </StatChip>
          <StatChip warm icon="fish" value={`${state.pet.treats}`} label={`treats for ${currentCat(state).name}`} short={[`${state.pet.treats}`, 'treats']} />
        </View>

        {/* this week */}
        <Card>
          <Kicker icon="clock">This week</Kicker>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' }}>
            {week.map((d, i) => {
              const done = state.daysDone.includes(d);
              const isToday = d === dayStr();
              return (
                <View
                  key={d}
                  accessible
                  accessibilityLabel={`${DAY_NAMES[i]}${done ? ', done' : ''}${isToday ? ', today' : ''}`}
                  style={{ alignItems: 'center', gap: 4, minWidth: 40 }}
                >
                  <Txt v="small" bold color={isToday ? colors.accent : colors.textMuted}>{DAY_LETTERS[i]}</Txt>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: done ? colors.brand : colors.surfaceHi,
                      borderWidth: isToday ? 3 : 0,
                      borderColor: colors.accent,
                    }}
                  >
                    {done ? <Icon name="check" size={22} color={colors.onBrand} /> : null}
                  </View>
                </View>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="snow" size={22} color={colors.accent} />
            <Txt v="small" color={colors.textMuted} style={{ flexShrink: 1 }}>
              {state.freezes > 0 ? 'Streak freeze ready: one missed day this week is okay.' : 'Streak freeze used this week.'}
            </Txt>
          </View>
        </Card>

        {weak ? (
          <Card>
            <Kicker icon="bulb">Focus topic</Kicker>
            <Txt bold>{weak.title}</Txt>
            <Txt v="small" color={colors.textMuted}>This one's been a little tricky. A quick focus round makes it click!</Txt>
            <BigButton label="Practice this topic" icon="refresh" onPress={() => go({ name: 'review', items: focusItems(state, weak.id), then: null, mode: 'focus' })} />
          </Card>
        ) : null}

        {bonus.length && next && !bonus.includes(next) ? (
          <Card>
            <Kicker icon="sparkle">New in stages you finished</Kicker>
            <Txt bold>{bonus[0].title}</Txt>
            <Txt v="small" color={colors.textMuted}>
              {bonus.length} new {bonus.length === 1 ? 'lesson is' : 'lessons are'} waiting on your path. Play them whenever you like: your next lesson stays where it is.
            </Txt>
            <BigButton label="Play a new one" icon="play" onPress={() => go({ name: 'lesson', id: bonus[0].id, xpSoFar: 0 })} />
          </Card>
        ) : null}

        {/* more ways to practice */}
        <GroupTitle>More ways to play and practice</GroupTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          <Tile wide icon="flask" title="Analyst Lab" sub="Excel, SQL, Python, Power BI, Tableau & Case Drills" tint={TINTS.mint} onPress={() => go({ name: 'lab' })} />
          {!today && hasReviews ? (
            <Tile icon="bolt" title="Lite day" sub="2 minutes, streak stays safe" tint={TINTS.mint} onPress={() => go({ name: 'review', items: liteItems(state), then: null, mode: 'lite' })} />
          ) : null}
          <Tile icon="star" title="Game arcade" sub="Quick games from your lessons" tint={TINTS.lavender} onPress={() => go({ name: 'review', items: arcadeItems(state), then: null, mode: 'arcade' })} />
          <Tile icon="bug" title="Bug Book" sub={bugCount ? `${bugCount} to squash` : 'Nothing to squash'} tint={TINTS.peach} onPress={() => go({ name: 'bugbook' })} />
          <Tile icon="paw" title="Cats" sub={`${unlockedCats(state).length} of ${CATS.length} unlocked`} tint={TINTS.pink} onPress={() => go({ name: 'cats' })} />
          {storiesOn(state) ? (
            <Tile icon="map" title="Story Mode" sub={story(state).started ? `${rescuedCount(state)} of ${RESCUE_TOTAL} date spots cleared` : "New: start at Trisha's House"} tint={TINTS.lavender} onPress={() => go({ name: 'world' })} />
          ) : null}
          <Tile icon="bolt" title="Shortcuts trainer" art="keys" sub="Sheets and Excel speed tricks" tint={TINTS.sky} onPress={() => go({ name: 'review', items: shortcutItems(), then: null, mode: 'shortcuts' })} />
          <Tile wide icon="trophy" title="Achievements" sub={`${earnedIds(state).length} of ${ACHIEVEMENTS.length} earned`} tint={TINTS.butter} onPress={() => go({ name: 'achievements' })} />
          <Tile icon="crown" title="Certificate" sub="Your cute graduation certificate" tint={TINTS.pink} onPress={() => go({ name: 'certificate' })} />
          <Tile icon="sheet" title="Cheat sheets" sub={`${sheets} of ${STAGES.length} unlocked`} tint={TINTS.butter} onPress={() => go({ name: 'vault' })} />
          <Tile icon="flask" title="Playground" sub="Sheets, SQL and Python to try things in" tint={TINTS.sky} onPress={() => go({ name: 'playground' })} />
        </View>
      </Stagger>
    </Screen>
  );
}

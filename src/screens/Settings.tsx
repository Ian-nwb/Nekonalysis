import { clearAll, undoClearAll } from '../cheats';
import Constants from 'expo-constants';
import React, { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, Share, TextInput, View } from 'react-native';
import { Icon, IconName } from '../components/Icon';
import { GroupTitle, NavRow, RowGroup, Sheet, ToggleRow } from '../components/kit';
import { LookPicker, lookName } from '../components/LookPicker';
import { Mascot } from '../components/Mascot';
import { BigButton, Card, Kicker, ProgressBar, realScale, Screen, Txt } from '../components/ui';
import { levelFor } from '../engine';
import { catById, CATS, currentCat, unlockedCats } from '../cats';
import { ACHIEVEMENTS, earnedIds } from '../achievements';

const REPO_URL = 'https://github.com/Ian-nwb/Nekonalysis';
import { GUIDES } from '../guides';
import { PET_ITEMS } from '../pet';
import { Go } from '../nav';
import { TRACKS } from '../music';
import { REMINDER_TIMES, testNotification } from '../reminders';
import { AppState, defaultState, Settings, useApp } from '../state';
import { radius, space, TEXT_SCALES, type } from '../theme';
import { VoiceList } from '../components/voices';
import { voiceName } from '../voice';

const fmtTime = (h: number, m: number) => `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function useSetting() {
  const { setState } = useApp();
  return <K extends keyof Settings>(k: K, v: Settings[K]) => setState((s) => ({ ...s, settings: { ...s.settings, [k]: v } }));
}

function Section({ icon, title, children }: { icon: IconName; title: string; children: React.ReactNode }) {
  const { colors } = useApp();
  return (
    <View style={{ gap: space.sm, marginTop: space.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 2, borderBottomColor: colors.brand, paddingBottom: 6 }}>
        <Kicker icon={icon}>{title}</Kicker>
      </View>
      {children}
    </View>
  );
}

/** A group of big choice buttons for one setting. */
function Choice<K extends keyof Settings>({
  title,
  icon,
  k,
  options,
  note,
}: {
  title: string;
  icon: IconName;
  k: K;
  options: { label: string; value: Settings[K]; sub?: string }[];
  note?: string;
}) {
  const { state } = useApp();
  const set = useSetting();
  return (
    <Card>
      <Kicker icon={icon}>{title}</Kicker>
      {note ? <Txt v="small">{note}</Txt> : null}
      {options.map((o) => {
        const on = JSON.stringify(state.settings[k]) === JSON.stringify(o.value);
        return (
          <BigButton
            key={o.label}
            label={o.label}
            sub={o.sub}
            icon={on ? 'check' : undefined}
            state={on ? 'selected' : 'normal'}
            a11y={`${o.label}${on ? ', selected' : ''}`}
            onPress={() => set(k, o.value)}
          />
        );
      })}
    </Card>
  );
}

const onOff = (on: string, off: string) => [
  { label: on, value: true },
  { label: off, value: false },
];

export function TextSizePicker() {
  const { state, colors } = useApp();
  const set = useSetting();
  const idx = Math.max(0, TEXT_SCALES.indexOf(state.settings.textScale));
  const to = (i: number) => set('textScale', TEXT_SCALES[Math.max(0, Math.min(TEXT_SCALES.length - 1, i))]);
  return (
    <Card>
      <Kicker icon="text">Text size</Kicker>
      <Txt color={colors.textMuted}>This is how lessons will look.</Txt>
      <BigButton label="Bigger" icon="plus" disabled={idx >= TEXT_SCALES.length - 1} onPress={() => to(idx + 1)} />
      <BigButton label="Smaller" icon="minus" disabled={idx <= 0} onPress={() => to(idx - 1)} />
      <Txt v="small" color={colors.textMuted}>Size {idx + 1} of {TEXT_SCALES.length}</Txt>
    </Card>
  );
}

/** Any time of day: big presets plus hour / 15-minute steps. */
/** two buttons side by side, or one under the other when the words are bigger */
const halfRow = (textScale: number) => ({ flexGrow: 1, flexBasis: 160 * realScale(textScale) });

export function ReminderPicker() {
  const { state, setState, colors } = useApp();
  const { reminderHour: h, reminderMinute: m } = state.settings;
  const half = halfRow(state.settings.textScale);
  const setTime = (hour: number, minute: number) =>
    setState((s) => ({ ...s, settings: { ...s.settings, reminderHour: (hour + 24) % 24, reminderMinute: minute } }));
  const stepMin = (d: number) => {
    const total = (h * 60 + m + d + 1440) % 1440;
    setTime(Math.floor(total / 60), total % 60);
  };
  return (
    <Card>
      <Kicker icon="bell">Daily reminder from Meng</Kicker>
      <Txt v="h1" center color={colors.accent}>{fmtTime(h, m)}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        <BigButton label="Earlier" icon="minus" style={half} a11y="15 minutes earlier" onPress={() => stepMin(-15)} />
        <BigButton label="Later" icon="plus" style={half} a11y="15 minutes later" onPress={() => stepMin(15)} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        <BigButton label="−1 hour" style={half} onPress={() => stepMin(-60)} />
        <BigButton label="+1 hour" style={half} onPress={() => stepMin(60)} />
      </View>
      <Txt v="small" color={colors.textMuted}>Quick picks</Txt>
      {REMINDER_TIMES.map((t) => {
        const on = t.hour === h && t.minute === m;
        return (
          <BigButton key={t.label} label={t.label} icon={on ? 'check' : 'clock'} state={on ? 'selected' : 'normal'} onPress={() => setTime(t.hour, t.minute)} />
        );
      })}
    </Card>
  );
}

/** Music volume in 10% steps, with a level bar and a quick mute. */
function MusicVolume() {
  const { state, setState, colors } = useApp();
  const half = halfRow(state.settings.textScale);
  const v = Math.round(state.settings.musicVolume * 100);
  const set = (pct: number) => {
    const p = Math.max(0, Math.min(100, pct));
    setState((s) => ({ ...s, settings: { ...s.settings, musicVolume: p / 100, music: p > 0 ? true : s.settings.music } }));
  };
  const word = v === 0 ? 'Muted' : v <= 15 ? 'Whisper' : v <= 35 ? 'Soft' : v <= 60 ? 'Medium' : 'Loud';
  return (
    <Card>
      <Kicker icon="music">Music volume</Kicker>
      <Txt v="h1" center color={colors.accent}>{v}%</Txt>
      <Txt center color={colors.textMuted}>{word}</Txt>
      <ProgressBar value={v / 100} height={16} label={`Music volume ${v} percent`} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        <BigButton label="Quieter" icon="minus" style={half} disabled={v <= 0} a11y={`Quieter, music volume ${v} percent`} onPress={() => set(v - 10)} />
        <BigButton label="Louder" icon="plus" style={half} disabled={v >= 100} a11y={`Louder, music volume ${v} percent`} onPress={() => set(v + 10)} />
      </View>
      <BigButton label={v === 0 ? 'Unmute (back to Soft)' : 'Mute music'} icon={v === 0 ? 'music' : 'x'} onPress={() => set(v === 0 ? 30 : 0)} />
    </Card>
  );
}

function DaysOff() {
  const { state, colors } = useApp();
  const set = useSetting();
  const off = state.settings.daysOff;
  return (
    <Card>
      <Kicker icon="moon">Days off</Kicker>
      <Txt v="small" color={colors.textMuted}>Meng stays quiet on these days.</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {DAYS.map((d, i) => {
          const on = off.includes(i);
          return (
            <Pressable
              key={d}
              onPress={() => set('daysOff', on ? off.filter((x) => x !== i) : [...off, i])}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${d}${on ? ', day off' : ''}`}
              style={{
                minWidth: 64,
                minHeight: 56,
                paddingHorizontal: 12,
                borderRadius: 16,
                borderWidth: on ? 3 : 2,
                borderColor: on ? colors.accent : colors.border,
                backgroundColor: on ? colors.brandSoft : colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Txt bold={on}>{d.slice(0, 3)}</Txt>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const WHATS_NEW = [
  '2.3: The Open World has a toy box you can scroll: laser dot, ball, wind-up mouse, cardboard box and a robot vacuum the cats ride on. What the cats say is under the room now, so nothing covers them.',
  '2.3: Twelve new things to wear, from glasses to a salakot, and you can dress up any cat in the Open World.',
  '2.3: The living room moves: a toy train, a butterfly, twinkling lights and a busy window. Cats you cannot see keep walking and visiting each other.',
  '2.3: Your path scrolls to the lesson you tap, and the tour asks for your name.',
  '2.3: A new app icon, and wallpapers with all 30 cats on the download page.',
  '2.2: New in Settings, Display: Vision assisted mode. Listen never covers words, tab names grow with your text size, answers and progress bars stand out, and nothing floats behind words.',
  '2.2: Cats turn around for real: you see their side, their front and their back. They wash, sniff the floor, tilt their heads, nod off and walk with smoother steps. Somersaults are rare now.',
  '2.1.1: Livelier cats. They wash, yawn, sneeze, roll over, chase their tails and sing by themselves. In the Open World they march in a parade, get the zoomies and do a wave.',
  '2.1.1: The Open World room is big again. Wand and Bubbles are small buttons at the top.',
  '2.1: Go Deeper, a new stage of 16 longer lessons on running totals, ranking, moving averages and the traps in a total.',
  '2.1: New play in the Open World: a feather wand the cats chase and bubbles to pop. The cats flip, spin, stretch and pounce.',
  '2.0: 62 new lessons in four new Path stages. Clean a messy library export, find out why delivery orders fell, build a grocery dashboard and live through a work week.',
  '2.0: Everything moves. Cats breathe, bounce and hop when you tap them, cards and buttons spring in, the Path sparkles and a finished lesson rains stars.',
  'Nekonalysis 1.8: Analyst Lab hub on Home & Learn with a live Spreadsheet Sandbox, SQL Playground, and 37 new hands-on Data Analyst mastery labs covering Excel Pivot Tables, XLOOKUP/INDEX-MATCH, SQL Window Functions & Interviews, Python/pandas/Polars, Power BI (Star Schema, Power Query & DAX), Tableau LODs, Statistics & A/B Testing, and Business Cases',
  'New per-question animations: celebratory star/paw bursts and mascot hop on right answers, gentle shake on wrong choices, smooth step-to-step transitions, and reliable auto-scroll to Continue',
  'New Settings choice under Learning → After a right answer: choose between Auto-scroll to Continue or Auto-advance to the next question',
  'Nekonalysis 1.7: 86 new lessons in four new stages. Sheets Lab, SQL Lab and Python Lab are all practice, and Analyst at Work gives you twenty real tasks',
  'The Playground: a spreadsheet of your own, every SQL dataset, and real Python with pandas. It all works offline',
  'Story Mode: Lakeshore is an extra map now, after Ian\'s House. It is a day out with Trisha and Ian, and Tori and Motmot join you there together',
  'Four new looks for the cats: Mochi (round and squishy), Pixel, Origami and Storybook. Find them under Graphics',
  'The Open World is the cozy living room now, and the cats have a life there. They visit each other, chat, nap, chase and dance. Call a friend, throw yarn, start a dance party or call for a nap',
  'Bought another place for the Open World before? Your treats are back',
  'Ten cat voices. Tap the little cat on top of the Listen button to choose one',
  'Six new study tracks: quiet piano, Lakeshore, starry night, jazz café, bossa cat and music box',
  'SUMPRODUCT with a condition now counts every row, not only the first one',
  'Nekonalysis 1.6.2: the Open World is a room of its own now, next to the garden, and every cat you have walks around in it at the same time. Drag to see everybody',
  'Pet, Play and Snack work right away in the Open World, and a walking cat always notices your tap',
  'Nekonalysis 1.6.1: the Open World is rebuilt. The cats come in small groups, so each one is bigger and has room to walk. Tap one and it stops to say hi',
  'Tori has a new story: a beautiful cat from Taguig who wants to be a data analyst. You find her at Lakeshore now, and Siopao is at the National Museum',
  'The pictures in Tori and Motmot\'s stories show what the words say: her bench and notebook, his place next to the laptop',
  'Nekonalysis 1.6: The Great Date Chase. Meng follows Trisha and Ian across Metro Manila, with a new stop at Lakeshore, a new cat called Siopao, Stage 18 and a certificate',
  'Nekonalysis 1.5.2: one secret cat has a new drawing in all three looks. You will want to count his legs',
  'Dost and Daro switched ears: Dost has the tall ones now',
  'Nekonalysis 1.5: MengV1 is drawn in the new looks too, with her pointy ears, narrow eyes and big lilac collar',
  'Expen and Bella are real long-haired cats again: a big brushed ruff and a tail like a feather',
  'There is a new secret cat. He likes places where versions are written down',
  'Nekonalysis 1.4.1: the button in Change cat that grew taller than the screen has its normal size again, and a few long words fit better on phones',
  'Nekonalysis 1.4: a new look, three ways! Normal is soft and cute, Realistic has slimmer cats with more light and detail, and Classic is the look you know. Switch any time in Me, under Graphics',
  'The cats, the rooms, all 23 Story Mode places and the map are drawn again for the new looks. The cats walk, stretch, curl up and wave. Motmot has long, wild hair now',
  "The cat's home has two new rooms: a bathroom, with a real bath in four steps, and a garden, where a flower grows for every day you learned this week",
  'Four new games to play with your cat, with no clock and no way to lose: Laser dot, Treat catch, Hide and seek, and Copy the paws',
  'Teach six tricks, invite any cat you unlocked, and watch your friendship grow, heart by heart',
  'A dressing corner with ten things to wear, plus new walls, rugs, corners and string lights for the rooms. Trying things on is free',
  'Five new badges, and idle moves for the eight newest cats',
  'Big text fits better: words stay whole, buttons move under each other when they need the space, and charts write 40 cups instead of cups40',
  'Nekonalysis 1.3: 191 new lessons, 600 in total. Three new stages: Cleaning Data, Exploring Data, and Experiments & A/B Tests, plus 20 case files that go from a problem to a recommendation',
  'Bigger data to play with: a grocery with 450 receipts, a bike share with its weather, a messy sign-up list for a cat fair, and two A/B tests. Peek at the first rows of any table before you write a query',
  'More practice in the lessons you know: every lesson now has at least three questions, and long SQL queries come with a start',
  "New lessons in stages you finished wait on your path with a New sign. Your next lesson stays where it is",
  "Story Mode has a new story on the same road: seven days, 23 places, one question. Why does Chubbs want every cat in the city? Meng collects the clues in her notebook",
  'Every cat has a new background story, and after the last chapter each one goes on a little',
  "Nekonalysis 1.2: Story Mode is now the Great Cat Rescue. Meng sets out with Orangina and Tuxedo to rescue a cat at every stop, from Taguig to Malabon",
  'Ten new places: Bridgetowne, Ayala Triangle, Quezon Memorial Circle, the Ninoy Aquino wildlife center, SM Fairview, TriNoma, Fusion Alley in España, Luneta Park, the National Museum and SM Manila, each with its own questions',
  'Meet Panda, Pastilan, Yellow, Scout, Mendiola and Bridge, six new cats to rescue, each with a power. Plus Motmot, the fluffiest cat ever, and at the very end: Tori, the final cat to unlock',
  'The Story Mode map is now a real map of the road, with the bay, the river and every stop. Tap any cat in Cats to read their story',
  'Nekonalysis 1.1: 9 new Apps Script lessons in Sheets & Excel: if and loops, onEdit timestamps, finding bugs, working across tabs, dates, pulling web data, safe scripts and a weekly summary project',
  'Nekonalysis 1.0: 15 new lessons (400 in total): percentage points, Simpson\'s paradox, cohort retention, SQL practice sets, pandas merge and more',
  'The tour now shows Story Mode, and the battle music is calmer and softer for long play',
  'ToriKit is now Nekonalysis! Same app, same cats, all your progress kept',
  "Nekonalysis 5.1: Story Mode is now one road, from Taguig to Malabon. Each place opens the next, and the story leads you from stop to stop",
  'Meet Muning, the dark tabby of the SM Bicutan food court who sees everything. Daro has a new look with tall ears',
  'The Story Mode map now has a little skyline for every part of the city',
  'Nekonalysis 5.0.2: small fixes',
  "Nekonalysis 5.0.1: the Story Mode map is a clear trail from Trisha's House in Taguig down to Ian's House in Malabon, the final stop",
  'Every place has its own picture behind the battle, leaving a battle asks in the game\'s own style, and the music no longer overlaps',
  "Expen is now the silent stray who turns up by Trisha's gate, and Marble speaks plain English",
  "Nekonalysis 5.0: Story Mode! The Great Cat Census: travel Metro Manila, battle Chubbs' crew with data questions, and build a party of cats with their own powers",
  'Meet Marble, the sleepy PUP cat who bites paper, and Dyno, the round craft-shop cat from Robinsons Galleria',
  'New toys: Old notes and a Paper bag. Cats now scratch or nap on the cardboard box',
  'Cats can also move into Meng\'s home by clearing places in Story Mode.',
  'Renji is now the loudest little brother, always stealing Daro\'s snacks. New adventure and battle music',
  'Visiting cats are full size and play with your cat when you tap them, cats get a little grumpy if petted too much, the Today tab is now Home, and the item bar no longer overlaps',
  'Nekonalysis 4.0: cat stories! Meng\'s story with Trisha in 8 chapters, plus a tale for every cat. Turn them off in Me if you just want to learn',
  'Meet Lily, a Siamese escape artist, and every cat now talks in their own personality when you pet them',
  '17 new lessons (385 in total): regression, sampling, SQL dates, Pareto, pandas plots and more',
  "Nekonalysis 3.0.3: meet Daro, Renji's brother: a black cat with a big grin and a chipped front tooth",
  'Visiting cats: your other cats drop by the living room to say hi, and Renji and Daro play together as brothers',
  'Shortcuts trainer on Today: quick rounds of real Sheets and Excel shortcuts and menu paths',
  'Tori is now ToriKit! Same app, same cats, all your progress kept',
  'Tori 3.0.2: match-the-pairs and true-or-false games stack their buttons when words would not fit, so words never break in the middle',
  'Tori 3.0.1: the Listen button is now a round button on the side. Drag it wherever you like, and it stays clear of the phone\'s buttons',
  'Tori 3.0: ten new cats: Expen the Maine Coon, Lori, Chubbs, Renji, Sushi, Tilapia, Intra the tortoiseshell, Bella, and two secret friends',
  'Achievements: badges for lessons, streaks, boss levels, cats and snacks, with a few secrets to discover',
  'Real pictures for every snack and toy, plus new ones: egg, shrimp, beef, a bouncy ball, ribbon, fish on a stick, butterfly and a teddy bear',
  'Choose a male or female voice, change the voice tone, and use the big Listen button that floats at the bottom of every page',
  'No daily limit: keep learning as long as you like, with a gentle nudge when you are close to your goal',
  '59 new lessons (368 in total), every lesson double-checked, and new free certificate links in Learn',
  'Real cat paws on the Today card and a new app icon with all the cats',
  'A cozier look: your cat peeks over Today\'s dose, warm apricot for treats and streaks, calmer labels',
  'Tori 2.0: all the cats got a cuter makeover, with big shiny eyes, blushing cheeks, toe-bean paws and soft shading',
  'A matching new app icon and splash screen',
  'A new app icon: all five cats together',
  'Cats: tap the paw in the cat corner to unlock Tuxedo, Orangina, Whitey and Dost as you learn, and pick who keeps you company',
  'A fresh Today screen: your daily dose up top, quick stats, and colorful practice tiles',
  'A fresh Me & settings page: profile, tidy groups and on/off switches',
  'A new Learn hub: search everything, pick up where you left off, colorful sections',
  "Real toy play in Meng's home: fling the yarn ball, wave the feather, chase the mouse, scratch the box",
  'Meng comes alive: her tail swishes, ears twitch, she kneads when purring, chases butterflies, dozes off and dances after a big meal',
  'New games: Sort into groups, Find the bug, Odd one out and Tap the chart, plus a Game arcade on Today',
  '24 new lessons (309 in total) and 11 new glossary terms',
  "A cleaner Meng's home: one status band on top, no overlapping buttons",
  'New games in lessons: Match the pairs, Build it from word tiles, and True or false',
  'A term-matching game in warm-ups, practice and Learn → Glossary',
  'New stage: Real-World Projects (5 case studies), plus 15 new skill lessons',
  "Meng's home: a Living room, Kitchen and Bedroom with everything on one screen",
  'Meng watches your snack, opens her mouth for food, squishes when poked, yawns, stretches, gets dizzy and giggles',
  "Meng's corner is now a real little pet: rub her to pet her, drag snacks and toys onto her",
  'Meng blinks, breathes, purrs, chews and shows hearts',
  'Softer Rainy café music',
  'Notes from Meng, with smart reminders, a streak saver and days off',
  'A winding path with practice stars, boss crowns and cheat-sheet chests',
  'Bottom tabs: Today, Path, Library, Meng and Me',
  'The Library: re-read finished lessons and look up 200 analyst terms',
  'A cozy loading screen',
  'Background music: three original study tracks',
  'Learn tab: study guides, quick reference, glossary and free resources',
  'Lots of new settings: name, daily goal, any reminder time, sounds, outlines and more',
];

function ProfileHeader({ onEdit }: { onEdit: () => void }) {
  const { state, colors } = useApp();
  const lvl = levelFor(state.xp);
  const stats: [IconName, string, string][] = [
    ['book', `${state.completed.length}`, state.completed.length === 1 ? 'lesson' : 'lessons'],
    ['star', `Level ${lvl.level}`, `${state.xp} XP`],
    ['flame', `${state.bestStreak}`, 'best streak'],
    ['fish', `${state.pet.treats}`, 'treats'],
  ];
  return (
    <Card tone="hero">
      <View style={{ alignItems: 'center' }}>
        <Mascot mood="wave" size={120} />
      </View>
      <Txt v="h1" center>{state.settings.name.trim() || 'My profile'}</Txt>
      <Txt center color={colors.textMuted}>{lvl.title}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {stats.map(([icon, v, l]) => (
          <View
            key={l + v}
            accessible
            accessibilityLabel={`${v} ${l}`}
            style={{ flexGrow: 1, flexBasis: 120, backgroundColor: colors.surface, borderRadius: 16, padding: space.sm, alignItems: 'center', gap: 2 }}
          >
            <Icon name={icon} size={26} color={colors.accent} />
            <Txt bold center>{v}</Txt>
            <Txt v="small" center color={colors.textMuted}>{l}</Txt>
          </View>
        ))}
      </View>
      <BigButton label={state.settings.name.trim() ? 'Edit my name' : 'Add my name'} icon="pencil" variant="ghost" onPress={onEdit} />
    </Card>
  );
}

function NamePanel() {
  const { state, colors } = useApp();
  const set = useSetting();
  const size = type.body * state.settings.textScale;
  return (
    <>
      <Txt color={colors.textMuted}>Meng uses this name in greetings and notes.</Txt>
      <TextInput
        value={state.settings.name}
        onChangeText={(t) => set('name', t.slice(0, 24))}
        placeholder="Your name"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Your name"
        style={{ fontSize: size, color: colors.text, backgroundColor: colors.surface, borderColor: colors.brand, borderWidth: 2, borderRadius: radius, padding: 14 }}
      />
    </>
  );
}

function RemindersPanel() {
  const { state, colors } = useApp();
  const set = useSetting();
  const [sent, setSent] = useState(false);
  const st = state.settings;
  return (
    <>
      <ReminderPicker />
      <RowGroup>
        <ToggleRow title="Second reminder" sub={`A gentle extra nudge at ${fmtTime(st.secondHour, 0)}`} value={st.secondReminder} onChange={(v) => set('secondReminder', v)} />
        <ToggleRow title="Evening streak saver" sub="A note at 8:30 PM if today is not done yet" value={st.streakSaver} onChange={(v) => set('streakSaver', v)} />
      </RowGroup>
      {st.secondReminder ? (
        <Choice title="Second reminder time" icon="clock" k="secondHour" options={[9, 12, 15, 17].map((x) => ({ label: fmtTime(x, 0), value: x }))} />
      ) : null}
      <DaysOff />
      <BigButton
        label={sent ? 'Sent! It arrives in a few seconds' : 'Send a test notification'}
        icon="bell"
        onPress={() => testNotification(st.name).then((ok) => setSent(ok))}
      />
      {sent ? <Txt v="small" color={colors.textMuted}>Check your notification shade.</Txt> : null}
    </>
  );
}

const PREFIX = 'TORI-BACKUP:';

// The secret code: everything opens (cats, lessons, cheat sheets, stories, places, toys). Entering it again locks it back.
const SECRET = '08112026';
function SecretCode() {
  const { state, setState, colors } = useApp();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const size = type.body * state.settings.textScale;
  const on = !!state.unlockAll;
  const submit = () => {
    if (code.trim() !== SECRET) return setMsg("That code doesn't match. Try again.");
    setState((s) => ({
      ...s,
      unlockAll: !s.unlockAll,
      // the toys stay yours either way
      pet: s.unlockAll ? s.pet : { ...s.pet, toys: PET_ITEMS.filter((x) => x.kind === 'toy').map((x) => x.id) },
    }));
    setCode('');
    setMsg(on ? 'Locked again. Everything is back to normal.' : 'Everything is unlocked! Every cat, lesson, cheat sheet, story and place is open. 💜');
  };
  return (
    <Card tone="hero" style={{ gap: space.sm }}>
      <Kicker icon="sparkle">Secret code</Kicker>
      <Txt>{on ? 'Everything is unlocked. Enter the code again to lock it back.' : 'Have a secret code? Enter it here.'}</Txt>
      <TextInput
        value={code}
        onChangeText={setCode}
        placeholder="Code"
        placeholderTextColor={colors.textMuted}
        keyboardType="number-pad"
        secureTextEntry
        accessibilityLabel="Secret code"
        onSubmitEditing={submit}
        style={{ minHeight: 56, fontSize: size, color: colors.text, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 2, borderRadius: radius, padding: 12 }}
      />
      <BigButton label={on ? 'Lock again' : 'Unlock'} icon={on ? 'lock' : 'sparkle'} variant="primary" onPress={submit} disabled={!code.trim()} />
      {on || state.beforeClear ? <ClearAll /> : null}
      {msg ? <Txt bold>{msg}</Txt> : null}
    </Card>
  );
}

/** Cheat mode: clear everything at once. Asks first, and can be undone. */
function ClearAll() {
  const { state, setState, colors } = useApp();
  const [sure, setSure] = useState(false);
  if (state.beforeClear)
    return (
      <View style={{ gap: space.xs }}>
        <Txt bold color={colors.accent}>Everything is cleared.</Txt>
        <BigButton label="Undo clear all" sub="Back to your real progress" icon="refresh" onPress={() => setState(undoClearAll)} />
      </View>
    );
  if (!sure) return <BigButton label="Clear all" sub="Every lesson, boss and place" icon="check" onPress={() => setSure(true)} />;
  return (
    <View style={{ gap: space.xs }}>
      <Txt>This marks every lesson, boss and Story Mode place as cleared. You can undo it here.</Txt>
      <BigButton label="Yes, clear all" icon="check" variant="primary" onPress={() => { setSure(false); setState(clearAll); }} />
      <BigButton label="Not now" icon="x" onPress={() => setSure(false)} />
    </View>
  );
}

function BackupPanel() {
  const { state, setState, colors } = useApp();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const size = type.body * state.settings.textScale;
  const restore = () => {
    const raw = code.trim();
    if (!raw.startsWith(PREFIX)) return setMsg("That doesn't look like a Nekonalysis backup code. It should start with TORI-BACKUP:");
    let saved: AppState;
    try {
      saved = JSON.parse(raw.slice(PREFIX.length));
    } catch {
      return setMsg('That backup code seems incomplete. Try copying all of it again.');
    }
    Alert.alert('Restore this backup?', 'Your current progress on this phone will be replaced.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Restore',
        onPress: () => {
          setState(() => ({ ...defaultState, ...saved, pet: { ...defaultState.pet, ...saved.pet }, settings: { ...defaultState.settings, ...saved.settings } }));
          setCode('');
          setMsg('Progress restored!');
        },
      },
    ]);
  };
  return (
    <>
      <Txt color={colors.textMuted}>Save a backup code somewhere safe (Google Drive, or an email to yourself). On a new phone, paste it below.</Txt>
      <BigButton label="Save a backup" icon="save" variant="primary" onPress={() => Share.share({ message: PREFIX + JSON.stringify(state), title: 'Nekonalysis backup' }).catch(() => {})} />
      <TextInput
        value={code}
        onChangeText={setCode}
        placeholder="Paste a backup code to restore"
        placeholderTextColor={colors.textMuted}
        multiline
        accessibilityLabel="Backup code"
        style={{ minHeight: 90, fontSize: size, color: colors.text, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 2, borderRadius: radius, padding: 12, textAlignVertical: 'top' }}
      />
      <BigButton label="Restore from code" icon="refresh" onPress={restore} disabled={!code.trim()} />
      {msg ? <Txt bold>{msg}</Txt> : null}
    </>
  );
}

type Panel = 'name' | 'goal' | 'mastery' | 'afterRight' | 'reminders' | 'track' | 'volume' | 'voice' | 'pitch' | 'speed' | 'text' | 'graphics' | 'theme' | 'backup' | 'guides' | 'news';
const PANEL_TITLES: Record<Panel, string> = {
  name: 'Your name',
  goal: 'Daily goal',
  mastery: 'Practice before moving on',
  afterRight: 'After a right answer',
  reminders: 'Reminders',
  track: 'Music track',
  volume: 'Music volume',
  voice: 'Voice',
  speed: 'Reading speed',
  pitch: 'Voice tone',
  text: 'Text size',
  graphics: 'Graphics',
  theme: 'Theme',
  backup: 'Back up or restore',
  guides: 'How-to guides',
  news: "What's new",
};

export function SettingsScreen({ go }: { go: Go }) {
  const { state, setState, colors } = useApp();
  const set = useSetting();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [met, setMet] = useState(false); // Gitcat just showed up
  const st = state.settings;
  const version = Constants.expoConfig?.version ?? '';
  const [taps, setTaps] = useState(0);
  const track = TRACKS.find((t) => t.id === st.musicTrack)?.name ?? TRACKS[0].name;
  const sizeIdx = Math.max(0, TEXT_SCALES.indexOf(st.textScale));
  const themeName = st.theme === 'dark' ? 'Cozy dark' : st.theme === 'light' ? 'Warm light' : 'Follows my phone';
  const speedName = st.speechRate <= 0.85 ? 'Relaxed' : st.speechRate >= 1.1 ? 'Quick' : 'Normal';

  const exportReflections = () => {
    const entries = Object.entries(state.reflections);
    const text = entries.length
      ? 'My boss-level summaries (Nekonalysis)\n\n' + entries.map(([q, a]) => `Q: ${q}\nA: ${a}`).join('\n\n')
      : 'No summaries yet. They appear after boss levels.';
    Share.share({ message: text, title: 'My Nekonalysis summaries' }).catch(() => {});
  };
  const resetBugs = () =>
    Alert.alert('Clear the Bug Book?', 'All saved mistakes will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => setState((s) => ({ ...s, bugs: {} })) },
    ]);
  const resetAll = () =>
    Alert.alert('Reset all progress?', 'Lessons, XP, streaks, Bug Book and treats will start over. Settings stay.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Continue',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Are you completely sure?', 'This cannot be undone. Maybe save a backup first?', [
            { text: 'Keep my progress', style: 'cancel' },
            { text: 'Reset everything', style: 'destructive', onPress: () => setState((s) => ({ ...defaultState, onboarded: true, settings: s.settings })) },
          ]),
      },
    ]);

  return (
    <Screen>
      <ProfileHeader onEdit={() => setPanel('name')} />

      <GroupTitle>Your cat</GroupTitle>
      <RowGroup>
        <NavRow icon="paw" title="Cats" value={`${currentCat(state).name}, ${unlockedCats(state).length} of ${CATS.length} unlocked`} onPress={() => go({ name: 'cats' })} />
        {st.stories ?? true ? <NavRow icon="map" title="Story Mode" value="The Great Date Chase" onPress={() => go({ name: 'world' })} /> : null}
        <ToggleRow title="Show Story Mode" sub="Turn off to keep Nekonalysis just for learning" value={st.stories ?? true} onChange={(v) => set('stories', v)} />
        {st.stories ?? true ? (
          <ToggleRow title="Story Mode map" sub={(st.storyView ?? (st.textScale >= 1.5 ? 'list' : 'map')) === 'map' ? 'Showing the map. Off shows a list' : 'Showing a list. On shows the map'} value={(st.storyView ?? (st.textScale >= 1.5 ? 'list' : 'map')) === 'map'} onChange={(v) => set('storyView', v ? 'map' : 'list')} />
        ) : null}
        <NavRow icon="trophy" title="Achievements" value={`${earnedIds(state).length} of ${ACHIEVEMENTS.length} earned`} onPress={() => go({ name: 'achievements' })} />
      </RowGroup>

      <GroupTitle>Learning</GroupTitle>
      <RowGroup>
        <NavRow icon="star" title="Daily goal" value={`${st.dailyGoal} new ${st.dailyGoal === 1 ? 'lesson' : 'lessons'} a day`} onPress={() => setPanel('goal')} />
        <NavRow icon="refresh" title="Practice before moving on" value={st.mastery === 'gentle' ? 'Gentle' : 'Standard'} onPress={() => setPanel('mastery')} />
        <NavRow
          icon="next"
          title="After a right answer"
          value={(st.afterRightAnswer ?? 'scroll') === 'advance' ? 'Auto-advance to next' : 'Auto-scroll to Continue'}
          onPress={() => setPanel('afterRight')}
        />
      </RowGroup>

      <GroupTitle>Notifications</GroupTitle>
      <RowGroup>
        <ToggleRow title="Notes from Meng" sub="Daily reminders in her voice" value={st.notifications} onChange={(v) => set('notifications', v)} />
        {st.notifications ? (
          <NavRow
            icon="bell"
            title="Reminder times and days off"
            value={`${fmtTime(st.reminderHour, st.reminderMinute)}${st.secondReminder ? ` and ${fmtTime(st.secondHour, 0)}` : ''}${st.daysOff.length ? `, ${st.daysOff.length} ${st.daysOff.length === 1 ? 'day' : 'days'} off` : ''}`}
            onPress={() => setPanel('reminders')}
          />
        ) : null}
      </RowGroup>

      <GroupTitle>Music and sound</GroupTitle>
      <RowGroup>
        <ToggleRow title="Background music" sub={st.music ? `Playing: ${track}` : 'Off'} value={st.music} onChange={(v) => set('music', v)} />
        <NavRow icon="music" title="Track" value={track} onPress={() => setPanel('track')} />
        <NavRow icon="speaker" title="Music volume" value={`${Math.round(st.musicVolume * 100)}%`} onPress={() => setPanel('volume')} />
        <ToggleRow title="Adventure and battle music" sub="Story Mode's own tunes. Off keeps your study track playing" value={st.storyMusic ?? true} onChange={(v) => set('storyMusic', v)} />
        <ToggleRow title="Sound effects" value={st.sounds} onChange={(v) => set('sounds', v)} />
        <ToggleRow title="Meng's meows and purrs" value={st.meows} onChange={(v) => set('meows', v)} />
        <ToggleRow title="Vibration" value={st.haptics} onChange={(v) => set('haptics', v)} />
      </RowGroup>

      <GroupTitle>Reading and voice</GroupTitle>
      <RowGroup>
        <NavRow icon="speaker" title="Voice" value={voiceName(st.voiceId)} onPress={() => setPanel('voice')} />
        <NavRow icon="music" title="Voice tone" value={(st.speechPitch ?? 1) < 0.95 ? 'Lower' : (st.speechPitch ?? 1) > 1.05 ? 'Higher' : 'Normal'} onPress={() => setPanel('pitch')} />
        <ToggleRow title="Floating Listen button" sub="A round Listen button on every page. Drag it to move it, tap the little cat on top to change the voice" value={st.floatingListen ?? true} onChange={(v) => set('floatingListen', v)} />
        <NavRow icon="clock" title="Reading speed" value={speedName} onPress={() => setPanel('speed')} />
        <ToggleRow title="Read lessons aloud automatically" value={st.autoRead} onChange={(v) => set('autoRead', v)} />

      </RowGroup>

      <GroupTitle>Display</GroupTitle>
      <RowGroup>
        <ToggleRow title="Vision assisted mode" sub="Clearer pages: nothing covers the words, bigger tab names, stronger contrast" value={st.visionAssist ?? false} onChange={(v) => set('visionAssist', v)} />
        <NavRow icon="text" title="Text size" value={`Size ${sizeIdx + 1} of ${TEXT_SCALES.length}`} onPress={() => setPanel('text')} />
        <NavRow icon="sparkle" title="Graphics" value={lookName(st.graphics)} onPress={() => setPanel('graphics')} />
        <NavRow icon="palette" title="Theme" value={themeName} onPress={() => setPanel('theme')} />
        <ToggleRow title="Bolder outlines" value={st.boldOutlines} onChange={(v) => set('boldOutlines', v)} />
        <ToggleRow title="Animations" value={st.animations} onChange={(v) => set('animations', v)} />
      </RowGroup>

      <GroupTitle>Your data</GroupTitle>
      <RowGroup>
        <NavRow icon="shield" title="Back up or restore" value="Save a code to Drive or email" onPress={() => setPanel('backup')} />
        <NavRow icon="sheet" title="Export my summaries" value="Your boss-level answers" onPress={exportReflections} />
        <NavRow icon="bug" title="Clear the Bug Book" onPress={resetBugs} />
        <NavRow icon="refresh" title="Reset all progress" value="Asks twice first" danger onPress={resetAll} />
      </RowGroup>

      <GroupTitle>Help and about</GroupTitle>
      <RowGroup>
        <NavRow icon="play" title="Replay the tour" value="Meng shows you around again" onPress={() => go({ name: 'tour' })} />
        <NavRow icon="help" title="How-to guides" value={`${GUIDES.length} topics`} onPress={() => setPanel('guides')} />
        <NavRow
          icon="sparkle"
          title="What's new"
          value={`Version ${version}`}
          onPress={() => {
            setMet(!state.readNews);
            setState((s) => (s.readNews ? s : { ...s, readNews: true }));
            setPanel('news');
          }}
        />
        <NavRow
          icon="code"
          title="Visit Nekonalysis on GitHub"
          value="See where the app is built"
          onPress={() => {
            setState((s) => ({ ...s, visitedRepo: true }));
            Linking.openURL(REPO_URL).catch(() => {});
          }}
        />
      </RowGroup>
      {state.visitedRepo ? (
        <Card tone="hero" style={{ alignItems: 'center', gap: space.sm }}>
          <Mascot cat="octocat" mood="wave" size={130} />
          <Txt bold center>A secret friend found you: {catById('octocat').name}!</Txt>
          <BigButton label="Meet the cats" icon="paw" onPress={() => go({ name: 'cats' })} />
        </Card>
      ) : null}

      <View style={{ alignItems: 'center', gap: 2, paddingVertical: space.md }}>
        {/* tap the version line 5 times to show the secret code box */}
        <Pressable onPress={() => setTaps((n) => n + 1)} accessibilityRole="text" style={{ minHeight: 48, justifyContent: 'center' }}>
          <Txt bold center>Nekonalysis, version {version}</Txt>
        </Pressable>
        <Txt v="small" center color={colors.textMuted}>Made with love for Tori 💜🐾</Txt>
        <Txt v="small" center color={colors.textMuted}>Works offline. Your progress stays on this phone.</Txt>
      </View>

      {taps >= 5 || state.unlockAll || state.beforeClear ? <SecretCode /> : null}

      <Sheet visible={panel !== null} title={panel ? PANEL_TITLES[panel] : ''} onClose={() => setPanel(null)}>
        {panel === 'name' ? <NamePanel /> : null}
        {panel === 'goal' ? (
          <Choice
            title="Daily goal (no limit, keep going anytime)"
            icon="star"
            k="dailyGoal"
            options={[
              { label: '1 new lesson a day', value: 1, sub: 'Relaxed' },
              { label: '2 new lessons a day', value: 2, sub: 'Steady (recommended)' },
              { label: '3 new lessons a day', value: 3, sub: 'Ambitious' },
            ]}
          />
        ) : null}
        {panel === 'mastery' ? (
          <Choice
            title="When to practice a lesson again"
            icon="refresh"
            k="mastery"
            options={[
              { label: 'Standard', value: 'standard', sub: 'Retry if more than 30% were missed' },
              { label: 'Gentle', value: 'gentle', sub: 'Retry if more than 45% were missed' },
            ]}
          />
        ) : null}
        {panel === 'afterRight' ? (
          <Choice
            title="What happens after you click the right answer"
            icon="next"
            k="afterRightAnswer"
            options={[
              { label: 'Auto-scroll to Continue', value: 'scroll', sub: 'Smoothly scrolls to the explanation so you can read and tap Continue' },
              { label: 'Auto-advance to next', value: 'advance', sub: 'Plays the celebration and moves to the next question automatically (tap explanation anytime to pause)' },
            ]}
          />
        ) : null}
        {panel === 'reminders' ? <RemindersPanel /> : null}
        {panel === 'track' ? <Choice title="Pick a track" icon="music" k="musicTrack" options={TRACKS.map((t) => ({ label: t.name, value: t.id, sub: t.sub }))} /> : null}
        {panel === 'volume' ? <MusicVolume /> : null}
        {panel === 'voice' ? <VoiceList /> : null}
        {panel === 'pitch' ? <Choice title="How the voice sounds" icon="music" k="speechPitch" options={[{ label: 'Lower', value: 0.85 }, { label: 'Normal', value: 1 }, { label: 'Higher', value: 1.15 }]} /> : null}
        {panel === 'speed' ? <Choice title="How fast Listen reads" icon="clock" k="speechRate" options={[{ label: 'Relaxed', value: 0.8 }, { label: 'Normal', value: 0.95 }, { label: 'Quick', value: 1.15 }]} /> : null}
        {panel === 'text' ? <TextSizePicker /> : null}
        {panel === 'graphics' ? (
          <>
            <Txt>Switch any time. Your cats and your progress stay the same.</Txt>
            <LookPicker />
          </>
        ) : null}
        {panel === 'theme' ? (
          <Choice title="Theme" icon="palette" k="theme" options={[{ label: 'Cozy dark', value: 'dark' }, { label: 'Warm light', value: 'light' }, { label: 'Follow my phone', value: 'system' }]} />
        ) : null}
        {panel === 'backup' ? <BackupPanel /> : null}
        {panel === 'guides'
          ? GUIDES.map((g) => (
              <BigButton
                key={g.id}
                label={g.title}
                icon={g.icon}
                onPress={() => {
                  setPanel(null);
                  go({ name: 'guide', id: g.id });
                }}
              />
            ))
          : null}
        {panel === 'news' && met ? (
          // the first time, Gitcat comes out from between the versions
          <Card tone="hero" style={{ alignItems: 'center', gap: space.sm }}>
            <Mascot cat="gitcat" mood="wave" size={130} />
            <Txt bold center>A secret friend was sitting between the versions: Gitcat!</Txt>
          </Card>
        ) : null}
        {panel === 'news' ? (
          <Card>
            <Kicker icon="sparkle">New in Nekonalysis</Kicker>
            {WHATS_NEW.map((x) => (
              <Txt key={x}>• {x}</Txt>
            ))}
          </Card>
        ) : null}
      </Sheet>
    </Screen>
  );
}

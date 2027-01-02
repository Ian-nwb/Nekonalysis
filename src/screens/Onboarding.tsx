import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Icon, IconName } from '../components/Icon';
import { Mascot, MascotSays, MASCOT_NAME, Mood } from '../components/Mascot';
import { LookPicker } from '../components/LookPicker';
import { ChoiceQuestion } from '../components/questions';
import { BigButton, Card, ListenButton, ProgressBar, Screen, Txt } from '../components/ui';
import { STAGES } from '../content';
import { useApp } from '../state';
import { radius, space, type } from '../theme';
import { ToggleRow } from '../components/kit';
import { ReminderPicker, TextSizePicker } from './Settings';

const TOUR: { icon: IconName; title: string; text: string }[] = [
  { icon: 'home', title: 'Five tabs', text: 'At the bottom: Home (your daily dose), Path (your journey), Learn (notes, study guides, a glossary and free resources), my own corner with a paw, and Me (settings and help).' },
  { icon: 'coffee', title: "Today's dose", text: 'Each day: a quick warm-up, then one new lesson. About 5 minutes. Tap Start on Home.' },
  { icon: 'map', title: 'Your path', text: `${STAGES.length} stages, from your very first spreadsheet to real analyst work, with practice stars, boss crowns and treasure chests. Tap a stop and it opens right there. Finished lessons can be replayed any time.` },
  { icon: 'sheet', title: 'Real practice', text: 'You type real formulas, real SQL and real Python. Tap the buttons to build them, then press Check. In Learn, the Analyst Lab has playgrounds where you can try anything.' },
  { icon: 'flame', title: 'Your streak', text: 'Come back every day to grow your flame. Busy or tired? A 2-minute review keeps it alive, and a weekly streak freeze has your back.' },
  { icon: 'bug', title: 'Bug Book', text: "Mistakes aren't failures, they're bugs to squash! They come back a week later so they really stick." },
  { icon: 'star', title: 'Cheat sheets and games', text: "Beat a stage's boss level to unlock a one-page cheat sheet you can save as a PDF. The Game arcade on Home has matching, sorting and bug hunts from lessons you have finished." },
  { icon: 'heart', title: "Meng's home", text: 'Every lesson earns treats. Spend them in my home: snacks, toys, clothes, even new walls. Play games with me, teach me tricks, or give me a bath. I like baths. Do not tell anyone.' },
  { icon: 'paw', title: 'Open World', text: 'One room further, every cat you have unlocked lives in the same living room. Tap one to say hi, drag to look around, and scroll the buttons under the room: toys, parties, clothes and new colors.' },
  { icon: 'map', title: 'Story Mode', text: "Want a break from lessons? Tap Story Mode on Home. Help me free every cat in Metro Manila, fix Chubbs' bad data with quick questions, and find out why he does it. Three hearts, no timers, and nothing is ever lost." },
  { icon: 'speaker', title: 'Listen anytime', text: 'The speaker button reads any page to you, charts too. Tap the little cat on it to pick another voice.' },
  { icon: 'eye', title: 'Make it yours', text: 'In Me you can change the text size, the drawing style and the music, and turn on Vision assisted mode for clearer pages.' },
];

export function OnboardingScreen({ first = false, onDone }: { first?: boolean; onDone: () => void }) {
  const { state, setState, colors } = useApp();
  const [page, setPage] = useState(0);
  const [answered, setAnswered] = useState(false);

  // intro, journey, try-it, reward, tour..., [text size, look, reminder], finale
  const tourStart = 4;
  const setupStart = tourStart + TOUR.length;
  const finale = first ? setupStart + 3 : setupStart;
  const total = finale + 1;
  const next = () => setPage((p) => p + 1);
  const name = state.settings.name.trim();
  const setName = (t: string) => setState((s) => ({ ...s, settings: { ...s.settings, name: t.slice(0, 24) } }));

  const shell = (mood: Mood, body: React.ReactNode, actions: React.ReactNode, listen?: string) => (
    <Screen key={page}>
      <ProgressBar value={page / (total - 1)} label={`Step ${page + 1} of ${total}`} height={10} />
      <MascotSays mood={mood} size={150}>
        {body}
      </MascotSays>
      {listen ? <ListenButton text={listen} /> : null}
      <View style={{ gap: space.sm }}>
        {actions}
        {page > 0 && page !== 2 ? <BigButton label="Back" icon="back" variant="ghost" onPress={() => setPage((p) => p - 1)} /> : null}
      </View>
    </Screen>
  );

  if (page === 0) {
    const t = `Hi! I'm ${MASCOT_NAME}, your data buddy. I'll be with you every step of the way, from your very first spreadsheet to your first analyst job. What should I call you?`;
    return shell(
      'wave',
      <>
        <Txt v="h1">{name ? `Hi, ${name}!` : 'Hi there!'}</Txt>
        <Txt>I'm <Txt bold>{MASCOT_NAME}</Txt>, your data buddy. I'll be with you every step of the way, from your very first spreadsheet to your first analyst job.</Txt>
        <Txt bold>What should I call you?</Txt>
        <TextInput
          value={state.settings.name}
          onChangeText={setName}
          onSubmitEditing={() => name && next()}
          placeholder="Your name"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Your name"
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="done"
          style={{ minHeight: 58, fontSize: type.body * state.settings.textScale, color: colors.text, backgroundColor: colors.bg, borderColor: colors.brand, borderWidth: 2.5, borderRadius: radius, paddingHorizontal: 16, paddingVertical: 12 }}
        />
        <Txt v="small" color={colors.textMuted}>It stays on this phone. You can change it any time in Me.</Txt>
      </>,
      <BigButton label={name ? (first ? 'Nice to meet you!' : 'Start the tour') : 'Skip for now'} icon="next" variant={name ? 'primary' : 'secondary'} onPress={next} />,
      t,
    );
  }

  if (page === 1) {
    return shell(
      'think',
      <>
        <Txt v="h2">{name ? `${name}'s journey` : 'Your journey'}</Txt>
        <Txt>{STAGES.length} stages, a few minutes a day:</Txt>
        {STAGES.map((s) => (
          <View key={s.n} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' }}>
              <Txt v="small" bold color={colors.onBrand}>{s.n}</Txt>
            </View>
            <Txt style={{ flexShrink: 1 }}>{s.title}</Txt>
          </View>
        ))}
      </>,
      <BigButton label="Let's try one!" icon="play" variant="primary" onPress={next} />,
      `Your journey: ${STAGES.map((s) => s.title).join(', ')}.`,
    );
  }

  if (page === 2) {
    return (
      <Screen key="try">
        <ProgressBar value={page / (total - 1)} label="Tour progress" height={10} />
        <Card tone="hero">
          <Txt v="small" bold color={colors.accent}>Practice question</Txt>
          <Txt>Here's how questions work. Pick an answer!</Txt>
        </Card>
        <ChoiceQuestion
          prompt="What does a data analyst mostly do?"
          options={['Turn data into answers that help people decide', 'Fix broken printers', 'Design logos']}
          answer={0}
          why="Analysts are question-answerers. That's going to be you!"
          onAnswer={() => setAnswered(true)}
          onContinue={next}
        />
        {!answered ? <Txt v="small" color={colors.textMuted}>Tip: there's no penalty here, so just try.</Txt> : null}
      </Screen>
    );
  }

  if (page === 3) {
    return shell(
      'cheer',
      <>
        <Txt v="h1">That's it!</Txt>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Icon name="sparkle" size={30} color={colors.brand} />
          <Txt bold style={{ flexShrink: 1 }}>Every right answer earns XP.</Txt>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Icon name="flame" size={30} color={colors.brand} />
          <Txt bold style={{ flexShrink: 1 }}>Every day you learn grows your streak.</Txt>
        </View>
        <Txt>Now let me show you around.</Txt>
      </>,
      <BigButton label="Show me around" icon="next" variant="primary" onPress={next} />,
    );
  }

  if (page < setupStart) {
    const t = TOUR[page - tourStart];
    return shell(
      'happy',
      <>
        <View style={{ alignItems: 'center', gap: space.sm }}>
          <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: colors.brandSoft, borderWidth: 2, borderColor: colors.brand, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={t.icon} size={40} color={colors.accent} />
          </View>
          <Txt v="h2" center>{t.title}</Txt>
        </View>
        <Txt>{t.text}</Txt>
        <Txt v="small" color={colors.textMuted} center>{page - tourStart + 1} of {TOUR.length}</Txt>
      </>,
      <>
        <BigButton label="Next" icon="next" variant="primary" onPress={next} />
        <BigButton label="Skip the tour" variant="ghost" onPress={() => setPage(setupStart)} />
      </>,
      `${t.title}. ${t.text}`,
    );
  }

  if (first && page === setupStart) {
    return (
      <Screen key="size">
        <ProgressBar value={page / (total - 1)} label="Setup progress" height={10} />
        <Txt v="h1">Make it comfy</Txt>
        <TextSizePicker />
        <Card>
          <ToggleRow title="Vision assisted mode" sub="Clearer pages: nothing covers the words, bigger tab names, stronger contrast" value={state.settings.visionAssist ?? false} onChange={(v) => setState((s) => ({ ...s, settings: { ...s.settings, visionAssist: v } }))} />
        </Card>
        <BigButton label="Next" icon="next" variant="primary" onPress={next} />
      </Screen>
    );
  }
  if (first && page === setupStart + 1) {
    return (
      <Screen key="look">
        <ProgressBar value={page / (total - 1)} label="Setup progress" height={10} />
        <Txt v="h1">Pick a look</Txt>
        <Txt>Which one do you like best? You can switch any time in Me, under Graphics.</Txt>
        <LookPicker />
        <BigButton label="Next" icon="next" variant="primary" onPress={next} />
      </Screen>
    );
  }
  if (first && page === setupStart + 2) {
    return (
      <Screen key="time">
        <ProgressBar value={page / (total - 1)} label="Setup progress" height={10} />
        <Txt v="h1">Pick your time</Txt>
        <ReminderPicker />
        <BigButton label="Next" icon="next" variant="primary" onPress={next} />
      </Screen>
    );
  }

  return shell(
    'cheer',
    <>
      <Txt v="h1" center>{first ? (name ? `Your adventure begins, ${name}!` : 'Your adventure begins!') : "That's the tour!"}</Txt>
      <Txt center>{first ? "Your first lesson is waiting on your path. I'm so excited for you!" : 'You can replay it any time from Settings.'}</Txt>
      <Card style={{ alignItems: 'center', gap: 6 }}>
        <Mascot cat="mengv1" mood="purr" size={120} />
        <Txt bold center>Psst… a secret friend joined you!</Txt>
        <Txt center>The very first Meng is now in Cats. Thanks for taking the tour.</Txt>
      </Card>
    </>,
    <BigButton
      label={first ? "Let's go!" : 'Done'}
      icon="play"
      variant="primary"
      onPress={() => {
        if (first) {
          setState((s) => ({ ...s, onboarded: true, pickedLook: true }));
        }
        onDone();
      }}
    />,
  );
}

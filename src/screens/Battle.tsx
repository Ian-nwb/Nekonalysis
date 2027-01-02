import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { PlaceBackdrop } from '../components/Backdrop';
import { Sheet } from '../components/kit';
import { Icon } from '../components/Icon';
import { Mascot, Mood } from '../components/Mascot';
import { StepView } from '../components/questions';
import { Hearts, HpPaws, PartySheet, PawStars, PowerState } from '../components/story';
import { BigButton, Card, Kicker, ListenButton, Screen, StepTransition, TopBar, Txt } from '../components/ui';
import { CatId, catById, unlockedCats } from '../cats';
import type { Step } from '../content/types';
import { LocationId, locationById } from '../content/storyWorld';
import { buzz } from '../haptics';
import { playScene, playSting } from '../music';
import { Go } from '../nav';
import { playSfx } from '../sfx';
import { AppState, useApp } from '../state';
import { BasePowerId, EMPTY_LOC, MAX_HEARTS, Power, PowerId, Visit, citiesCleared, drawQuestions, loc, partyOf, story, swapQuestion, visitTreats } from '../storyMode';
import { npcLine, rng } from '../storyNpcs';
import { space } from '../theme';

type Phase = 'tips' | 'bossIntro' | 'q' | 'won' | 'lost';

/** Options with some wrong ones eaten (Snack Inspector, Night Shift). The right answer moves with its index. */
function trimmed(step: Step, removed: number[]): Step {
  if (!removed.length) return step;
  if (step.kind === 'choice' || step.kind === 'blank') {
    const keep = step.options.map((_, i) => i).filter((i) => !removed.includes(i));
    return { ...step, options: keep.map((i) => step.options[i]), answer: keep.indexOf(step.answer) };
  }
  if (step.kind === 'odd') {
    const keep = step.items.map((_, i) => i).filter((i) => !removed.includes(i));
    return { ...step, items: keep.map((i) => step.items[i]), answer: keep.indexOf(step.answer) };
  }
  return step;
}
const wrongIdx = (step: Step, removed: number[]) => {
  const n = step.kind === 'choice' || step.kind === 'blank' ? step.options.length : step.kind === 'odd' ? step.items.length : 0;
  const ans = step.kind === 'choice' || step.kind === 'blank' || step.kind === 'odd' ? step.answer : -1;
  return Array.from({ length: n }, (_, i) => i).filter((i) => i !== ans && !removed.includes(i));
};

/** One visit: 3 crew duels of 3 questions, then the boss. 3 hearts, no timers, nothing lost on a loss. */
export function BattleScreen({ id, go }: { id: LocationId; go: Go }) {
  const { state, setState, colors } = useApp();
  const place = locationById(id)!;
  const before = useRef({ cats: unlockedCats(state), party: partyOf({ ...state, storyMode: { ...story(state), started: true } }), cities: citiesCleared(state), first: !loc(state, id).cleared });
  const [visit, setVisit] = useState<Visit>(() => drawQuestions(state, id));
  const party = useMemo(() => partyOf({ ...state, storyMode: { ...story(state), started: true } }), [state]);
  const tutorial = id === 'trisha' && loc(state, id).plays === 0;
  const [phase, setPhase] = useState<Phase>(tutorial ? 'tips' : 'q');
  const [round, setRound] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [nonce, setNonce] = useState(0); // remounts the question (retry, swap, eaten options)
  const [removed, setRemoved] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  const [used, setUsed] = useState<PowerId[]>([]);
  const [roll, setRoll] = useState(false);
  const [lucky, setLucky] = useState(false); // Muning: the next right answer heals a heart
  const [lilyUsed, setLilyUsed] = useState(false);
  const [lilySaves, setLilySaves] = useState(0);
  const [powerCount, setPowerCount] = useState(0);
  const [line, setLine] = useState('');
  const [paws, setPaws] = useState(() => visit.opponents.map((_, i) => visit.rounds.filter((r) => r.opp === i).length));
  const [roared, setRoared] = useState<number[]>([]);
  const [sheet, setSheet] = useState(false);
  const [askLeave, setAskLeave] = useState(false);
  const snap = useRef({ hearts: MAX_HEARTS, roll: false, lily: false });
  const result = useRef<{ treats: number; newHome: CatId[]; newParty: CatId[]; first: boolean; best: number }>(null);

  const r = visit.rounds[round];
  const opp = visit.opponents[r.opp];
  const total = visit.rounds.filter((x) => x.opp === r.opp).length;
  const step = useMemo(() => trimmed(r.q.step, removed), [r.q.step, removed]);
  const finale = id === 'ian';

  // music: battle for duels, boss for the boss, party at Ian's
  useEffect(() => {
    if (phase === 'won' || phase === 'lost') return playScene('adventure');
    playScene(finale && !opp.boss ? 'party' : opp.boss ? 'boss' : 'battle');
  }, [phase, opp.boss, finale]);

  // the crew cat's opening line when a new duel starts
  useEffect(() => {
    const first = visit.rounds.findIndex((x) => x.opp === r.opp) === round;
    if (!first || answered !== null) return;
    const prev = r.opp > 0 ? visit.opponents[r.opp - 1] : null;
    const parts: string[] = [];
    if (prev && !prev.boss) parts.push(`${prev.name}: "${npcLine('beaten', id)}"`);
    if (!opp.boss) parts.push(`${opp.name}: "${npcLine('intro', id, rng(visit.seed + r.opp))}"`);
    setLine(parts.join('\n'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  // back button: ask first (nothing else is lost)
  const leave = () => {
    if (phase === 'won' || phase === 'lost') return go({ name: 'location', id });
    setAskLeave(true);
  };
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (askLeave) setAskLeave(false);
      else if (sheet) setSheet(false);
      else leave();
      return true;
    });
    return () => sub.remove();
  });

  const save = (won: boolean, heartsLeft: number) => {
    const first = won && before.current.first;
    const treats = visitTreats(won, first, heartsLeft);
    const seen = visit.rounds.map((x) => x.q.id);
    const update = (s: AppState): AppState => {
      const sm = story(s);
      const l = { ...EMPTY_LOC, ...(sm.locations[id] ?? {}) };
      const now = new Date().toISOString();
      const nl = {
        ...l,
        plays: l.plays + 1,
        wins: l.wins + (won ? 1 : 0),
        losses: l.losses + (won ? 0 : 1),
        cleared: l.cleared || won,
        clearedAt: l.clearedAt ?? (won ? now : undefined),
        best: (won ? Math.max(l.best, Math.min(3, heartsLeft)) : l.best) as 0 | 1 | 2 | 3,
        recent: [...l.recent.filter((q) => !seen.includes(q)), ...seen].slice(-10),
      };
      return {
        ...s,
        pet: { ...s.pet, treats: s.pet.treats + treats },
        storyMode: { ...sm, started: true, locations: { ...sm.locations, [id]: nl }, powersUsed: sm.powersUsed + powerCount, lilySaves: sm.lilySaves + lilySaves },
      };
    };
    setState(update);
    const after = update(state);
    const cats = unlockedCats(after);
    const party2 = partyOf(after);
    result.current = {
      treats,
      first,
      best: heartsLeft,
      newHome: cats.filter((c) => !before.current.cats.includes(c)),
      newParty: party2.filter((c) => !before.current.party.includes(c)),
    };
  };

  // ---------- answering ----------
  const onAnswer = (correct: boolean) => {
    if (answered !== null) return;
    snap.current = { hearts, roll, lily: lilyUsed };
    setAnswered(correct);
    if (correct) {
      setPaws((p) => p.map((v, i) => (i === r.opp ? Math.max(0, v - 1) : v)));
      setLine('');
      playSfx('boing', 300);
      if (lucky) {
        setLucky(false);
        setHearts((h) => Math.min(MAX_HEARTS, h + 1));
        setLine('Muning: Lucky Paw! That right answer healed a heart.');
      }
      return;
    }
    setLine(opp.boss ? '' : `${opp.name}: "${npcLine('taunt', id)}"`);
    if (roll) {
      setRoll(false);
      setLine('Belly Roll! Whitey took that one. No heart lost.');
      return;
    }
    const h = hearts - 1;
    if (h <= 0 && party.includes('lily') && !lilyUsed) {
      setLilyUsed(true);
      setLilySaves((n) => n + 1);
      setHearts(1);
      setLine('Lily pulled you out! You keep 1 heart.');
      return;
    }
    setHearts(h);
  };

  const advance = (fromRound: number, h = hearts) => {
    if (h <= 0) {
      save(false, 0);
      playSting('nap');
      return setPhase('lost');
    }
    let n = fromRound + 1;
    while (n < visit.rounds.length && roared.includes(visit.rounds[n].opp)) n++;
    if (n >= visit.rounds.length) {
      save(true, h);
      playSting('win');
      buzz('success');
      return setPhase('won');
    }
    const nextOpp = visit.opponents[visit.rounds[n].opp];
    setRound(n);
    setAnswered(null);
    setRemoved([]);
    setHint(false);
    setNonce((x) => x + 1);
    if (nextOpp.boss && visit.rounds[n].opp !== r.opp) setPhase('bossIntro');
    else setPhase('q');
    if (visit.rounds[n].opp === r.opp) setLine('');
  };

  // ---------- powers ----------
  const choiceLike = step.kind === 'choice' || step.kind === 'blank' || step.kind === 'odd';
  const status = (p: Power, forMystery = false): PowerState => {
    if (phase !== 'q') return { ok: false, why: 'Works during a question' };
    const fresh = answered === null;
    switch ((p.like ?? p.id) as BasePowerId) {
      case 'snack':
        if (!choiceLike) return { ok: false, why: 'Only works on multiple choice' };
        return fresh && wrongIdx(r.q.step, removed).length >= 2 ? { ok: true } : { ok: false, why: fresh ? 'Not enough answers left to eat' : 'Use it before you answer' };
      case 'night':
        if (!choiceLike) return { ok: false, why: 'Only works on multiple choice' };
        return fresh && wrongIdx(r.q.step, removed).length >= 3 ? { ok: true } : { ok: false, why: fresh ? 'Needs three wrong answers to eat' : 'Use it before you answer' };
      case 'ask':
        return fresh && !hint ? { ok: true } : { ok: false, why: hint ? 'The hint is already showing' : 'Use it before you answer' };
      case 'roll':
        return roll ? { ok: false, why: 'Already on' } : { ok: true };
      case 'lucky':
        return lucky ? { ok: false, why: 'Already on' } : { ok: true };
      case 'combo':
        if (opp.boss) return { ok: false, why: "Doesn't work on bosses" };
        return fresh ? { ok: true } : { ok: false, why: 'Use it before you answer' };
      case 'roar':
        if (opp.boss) return { ok: false, why: "Doesn't work on bosses" };
        return fresh ? { ok: true } : { ok: false, why: 'Use it before you answer' };
      case 'tangle':
        if (!fresh) return { ok: false, why: 'Use it before you answer' };
        return swapQuestion(visit, round) ? { ok: true } : { ok: false, why: 'No new questions left here' };
      case 'lap':
      case 'catch':
        return hearts < MAX_HEARTS ? { ok: true } : { ok: false, why: 'Your hearts are already full' };
      case 'budge':
        return answered === false ? { ok: true } : { ok: false, why: 'Works right after a wrong answer' };
      case 'supply':
        return used.some((u) => u !== 'supply') ? { ok: true } : { ok: false, why: 'Use another power first' };
      case 'escape':
        return { ok: false, why: lilyUsed ? 'Lily already pulled you out this visit' : 'Always ready: works on its own' };
      case 'mystery':
        if (forMystery) return { ok: false };
        return mysteryPool().length ? { ok: true } : { ok: false, why: '…not now.' };
    }
  };
  const mysteryPool = () => POWER_IDS.filter((pid) => pid !== 'mystery' && pid !== 'supply' && pid !== 'escape' && status({ id: pid } as Power, true).ok);

  const apply = (pid: BasePowerId): string => {
    switch (pid) {
      case 'snack':
      case 'night': {
        const w = wrongIdx(r.q.step, removed);
        const eat = [...w].sort(() => Math.random() - 0.5).slice(0, pid === 'snack' ? 1 : 2);
        setRemoved([...removed, ...eat]);
        setNonce((x) => x + 1);
        return pid === 'snack' ? 'Inspected. Not a snack. Gone.' : 'Night patrol. Two gone.';
      }
      case 'ask':
        setHint(true);
        return 'Excuse me, may we have a hint?';
      case 'lucky':
        setLucky(true);
        return 'I saw how this ends. Your next right answer heals a heart.';
      case 'roll':
        setRoll(true);
        return 'Belly up. Your next wrong answer costs no heart.';
      case 'combo':
        setAnswered(true);
        setPaws((p) => p.map((v, i) => (i === r.opp ? Math.max(0, v - 1) : v)));
        setTimeout(() => advance(round), 0);
        return 'MEOW! (That means: we got this.)';
      case 'roar':
        setRoared((x) => [...x, r.opp]);
        setPaws((p) => p.map((v, i) => (i === r.opp ? 0 : v)));
        setTimeout(() => {
          let n = round;
          while (n + 1 < visit.rounds.length && visit.rounds[n + 1].opp === r.opp) n++;
          advance(n);
        }, 0);
        return 'ROAR. …Sorry. Habit.';
      case 'tangle': {
        const q = swapQuestion(visit, round);
        if (q) {
          setVisit((v) => ({ ...v, rounds: v.rounds.map((x, i) => (i === round ? { ...x, q } : x)) }));
          setRemoved([]);
          setHint(false);
          setNonce((x) => x + 1);
        }
        return 'Oops, all yarn. New question!';
      }
      case 'lap':
        setHearts((h) => Math.min(MAX_HEARTS, h + 1));
        return 'Sit here a second. Better? (+1 heart)';
      case 'catch':
        setHearts(MAX_HEARTS);
        return 'Fresh fish for everyone! Hearts full.';
      case 'budge':
        setHearts(snap.current.hearts);
        setRoll(snap.current.roll);
        setAnswered(null);
        setNonce((x) => x + 1);
        return 'Not moving. Heart back. Try again.';
      case 'supply': {
        const last = [...used].reverse().find((u) => u !== 'supply')!;
        setUsed((u) => {
          const i = u.lastIndexOf(last);
          return [...u.slice(0, i), ...u.slice(i + 1)];
        });
        return `Restocked. Don't waste it.`;
      }
      case 'mystery': {
        const pool = mysteryPool();
        const pick = pool[Math.floor(Math.random() * pool.length)];
        apply(pick);
        return `… (${POWER_NAMES[pick]})`;
      }
      default:
        return '';
    }
  };
  const use = (p: Power) => {
    setSheet(false);
    setUsed((u) => [...u, p.id]);
    setPowerCount((n) => n + 1);
    buzz('light');
    const said = apply(p.like ?? (p.id as BasePowerId));
    setLine(`${p.cats.filter((c) => party.includes(c)).map((c) => catById(c).name).join(' and ')}: ${p.like ? p.say : said}`);
  };

  // ---------- screens ----------
  const meMood: Mood = answered === true ? 'cheer' : answered === false ? 'think' : 'happy';
  const oppMood: Mood = answered === true ? 'dizzy' : answered === false ? 'cheer' : opp.boss ? 'angry' : 'happy';
  const vs = (big = 120) => (
    <PlaceBackdrop id={id} height={big + (colors.skin ? 96 : 70)}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: space.xs, paddingBottom: 6 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Mascot cat="meng" mood={meMood} size={big} tapToMeow={false} />
        <View style={{ backgroundColor: '#1B1420CC', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4, marginBottom: big * 0.3 }}>
          <Txt v="h2" color="#FFF6FB">vs</Txt>
        </View>
        {opp.cat ? <Mascot cat={opp.cat} mood={oppMood} size={big} tapToMeow={false} /> : <Mascot lookOverride={opp.look} name={opp.name} mood={oppMood} size={big} tapToMeow={false} />}
      </View>
    </PlaceBackdrop>
  );

  if (phase === 'won' || phase === 'lost') {
    const res = result.current;
    const won = phase === 'won';
    return (
      <Screen>
        <View style={{ alignItems: 'center' }}>
          <Mascot cat="meng" mood={won ? 'cheer' : 'sleep'} size={190} />
        </View>
        <Txt v="h1" center>{won ? (finale ? 'You beat Chubbs!' : `${place.meets[0] ? catById(place.meets[0]).name : 'Siopao'} ${place.meets[0] ? 'rescued' : 'beaten'}!`) : 'Meng needs a nap'}</Txt>
        {won ? (
          <>
            <PawStars n={Math.min(3, hearts)} />
            <Txt center>{hearts} {hearts === 1 ? 'heart' : 'hearts'} left. Real data beats a bad deal.</Txt>
          </>
        ) : (
          <Txt center>That was a lot of numbers. A quick nap, a snack, and she's ready again. Nothing is lost.</Txt>
        )}
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, justifyContent: 'center' }}>
          <Icon name="fish" size={30} color={colors.warm} />
          <Txt bold>+{res?.treats ?? 0} {res?.treats === 1 ? 'treat' : 'treats'} for Meng's home</Txt>
        </Card>
        {won
          ? (res?.newParty ?? []).map((c) => (
              <Card key={c} tone="hero" style={{ alignItems: 'center', gap: space.sm }}>
                <Mascot cat={c} mood="cheer" size={130} tapToMeow={false} />
                <Txt v="h2" center>
                  {res?.newHome.includes(c) ? `${catById(c).name} joined your party, and can visit Meng's home now!` : `${catById(c).name} joined your party!`}
                </Txt>
                {res?.newHome.includes(c) ? <BigButton label="Visit" icon="home" onPress={() => go({ name: 'meng' })} /> : null}
              </Card>
            ))
          : null}
        {won
          ? (res?.newHome ?? [])
              .filter((c) => !res?.newParty.includes(c))
              .map((c) => (
                <Card key={c} tone="hero" style={{ alignItems: 'center', gap: space.sm }}>
                  <Mascot cat={c} mood="cheer" size={130} tapToMeow={false} />
                  <Txt v="h2" center>{catById(c).name} can visit Meng's home now!</Txt>
                  <BigButton label="Visit" icon="home" onPress={() => go({ name: 'meng' })} />
                </Card>
              ))
          : null}
        {won ? (
          <BigButton label={res?.first ? 'Continue the story' : 'Back to the place'} icon="next" variant="primary" onPress={() => go(res?.first ? { name: 'location', id, after: 'outro' } : { name: 'location', id })} />
        ) : (
          <>
            <BigButton label="Try again" icon="refresh" variant="primary" onPress={() => go({ name: 'battle', id, nonce: Date.now() })} />
            <BigButton label="Back to map" icon="map" onPress={() => go({ name: 'world' })} />
          </>
        )}
      </Screen>
    );
  }

  return (
    <Screen key={phase === 'q' ? `q${round}` : phase}>
      <TopBar onBack={leave} backLabel="Leave" />
      <Txt bold center color={colors.textMuted}>
        Question {round + 1} of {visit.rounds.length}
      </Txt>
      {vs()}
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Txt bold center>
          Meng vs {opp.name}
          {opp.phase ? `, phase ${opp.phase} of 3` : opp.boss ? ' (boss)' : ''}
        </Txt>
        {!opp.boss ? <HpPaws left={paws[r.opp]} total={total} /> : null}
      </View>
      <Hearts n={hearts} />
      {lucky ? (
        <Txt v="small" bold center color={colors.textMuted}>
          Lucky Paw is on: your next right answer heals a heart
        </Txt>
      ) : null}
      {roll ? (
        <Txt v="small" bold center color={colors.textMuted}>
          Belly Roll is on: your next wrong answer is free
        </Txt>
      ) : null}
      {line ? (
        <Card tone="inset" style={{ gap: space.xs }}>
          <Txt>{line}</Txt>
          <ListenButton text={line} />
        </Card>
      ) : null}

      {phase === 'tips' ? (
        <Card tone="hero" style={{ gap: space.sm }}>
          <Kicker icon="help">How battles work</Kicker>
          <Txt>You have 3 hearts. A wrong answer costs one. Nothing is lost if you run out: Meng just takes a nap.</Txt>
          <Txt>Each street cat asks 3 questions, then the stage boss asks one.</Txt>
          <Txt>The Party button below shows your friends' powers. Each works once per visit.</Txt>
          <Txt>After each answer, tap Continue when you're ready. There's no timer.</Txt>
          <BigButton label="Let's go" icon="next" variant="primary" onPress={() => setPhase('q')} />
        </Card>
      ) : phase === 'bossIntro' ? (
        <Card tone="hero" style={{ alignItems: 'center', gap: space.sm }}>
          <Kicker icon="crown">{opp.phase ? `Chubbs, phase ${opp.phase}` : 'Boss'}</Kicker>
          <Txt v="h2" center>{opp.line ? `"${opp.line}"` : `${opp.name} steps up for the last question.`}</Txt>
          <ListenButton text={opp.line ?? `${opp.name} steps up for the last question.`} />
          <BigButton label="Ready" icon="next" variant="primary" onPress={() => setPhase('q')} />
        </Card>
      ) : (
        <>
          {hint ? (
            <Card tone="inset" style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
              <Icon name="bulb" size={28} color={colors.accent} />
              <Txt style={{ flex: 1 }}>Hint: {r.q.hint}</Txt>
            </Card>
          ) : null}
          <StepTransition key={`${r.q.id}-${nonce}`}>
            <StepView step={step} onAnswer={onAnswer} onContinue={() => advance(round)} />
          </StepTransition>
        </>
      )}
      <BigButton label="Party" sub={`${party.length} cats`} icon="paw" onPress={() => setSheet(true)} />
      <PartySheet visible={sheet} onClose={() => setSheet(false)} party={party} used={used} status={(p) => status(p)} onUse={use} />
      <Sheet visible={askLeave} title="Leave this visit?" onClose={() => setAskLeave(false)}>
        <View style={{ alignItems: 'center' }}>
          <Mascot cat="meng" mood="sleep" size={130} tapToMeow={false} />
        </View>
        <Txt center>This visit won't count, but nothing is lost. Your treats, cats and cleared places all stay safe.</Txt>
        <BigButton label="Keep playing" icon="play" variant="primary" onPress={() => setAskLeave(false)} />
        <BigButton label="Leave" icon="back" onPress={() => go({ name: 'location', id })} />
      </Sheet>
    </Screen>
  );
}

const POWER_IDS: BasePowerId[] = ['lucky', 'snack', 'ask', 'roll', 'combo', 'tangle', 'night', 'lap', 'budge', 'supply', 'escape', 'mystery', 'catch', 'roar'];
const POWER_NAMES: Record<BasePowerId, string> = {
  lucky: 'Lucky Paw',
  snack: 'Snack Inspector', ask: 'Polite Ask', roll: 'Belly Roll', combo: 'Brothers Combo', tangle: 'Yarn Tangle', night: 'Night Shift',
  lap: 'Warm Lap', budge: "Won't Budge", supply: 'Supply Run', escape: 'Great Escape', mystery: '???', catch: 'Big Catch', roar: 'Alpha Roar',
};

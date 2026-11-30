# ToriKit v5: Story Mode ("The Great Cat Census")

> **Decisions applied (2026-11-30):** 3 hearts only. Brothers Combo and Alpha Roar never work on bosses. Multi-part questions (true/false rounds, match, sort) use the component's own right/wrong result. Story Mode is the new story; the original chapters and tales are the **Story Draft** (Story Mode scenes replay inside Story Mode). Tilapia is a he. Renji is Daro's loud little brother who steals his food. Dyno is just fat (`chonk`), no tomcat head, no loaf, no free daily yarn. The box is a 50/50 scratch or nap; new Paper bag toy (the cat hides, only the paws show). Map or list view in Settings. Scenes track `scenesSeen`; scene pages can have conditions. Ian's House pin appears after the census.

Spec for Claude Code. Read this whole file before writing code. Run `npm run check` before you finish.

## 0. What this is

A new **open-world RPG game mode**. It is NOT Path and must not behave like Path:

| | Path (exists) | Story Mode (new) |
|---|---|---|
| Purpose | Learn lessons in order | Play: travel, battle, recruit cats |
| Content | `LESSONS` / `Step` with explain pages | Its own question pools, questions only |
| Progress | Linear | Open world, any order, replayable |
| Touches streak / daily limit / Bug Book / lesson stats / XP | Yes | **No.** Fully separate |
| Rewards | XP, cats, cheat sheets | Treats for Meng's home, party cats, story scenes, achievements |

Entry point: a **"Story Mode"** tile on Home, next to the Story Draft tile (the old "Stories", renamed: see §6b). Do not add a 6th tab.

Bump the version: `app.json` `expo.version` `4.0.0` → `5.0.0`, `android.versionCode` `15` → `16` (also folds in the unreleased 4.0.1 work, including the Renji rewrite).

---

## 1. Story

**Story Mode is the redux: the new, main version of Meng's story.** It replaces the original 8 chapters as the story of the app. The original 8 chapters and the cat tales move to the **Story Draft** (§6b), where they stay readable as the original lore. Don't edit or delete them in `src/content/stories.ts` (the only additions are the Marble and Dyno tales, §5b/§5c). In the redux, the cats are meeting for the first time.

**At the start, Meng only knows Orangina and Tuxedo**, who live with her at Trisha's house, and **Whitey**, a rare visitor who drops by on sunny days to steal the best sunbeam. **Every other cat is met during the adventure.** Chubbs is the villain the whole way through and the final boss.

**The Great Cat Census.** A flyer slides under Trisha's door: *THE ALPHA REPORT, by Chubbs*. It claims Chubbs owns 100% of Metro Manila's naps, snacks and sunbeams, and that every cat must report to him. Its charts are terrible. Meng can't stand bad data, so she sets out with Orangina and Tuxedo to count the real numbers.

Chubbs' crew has posted a page of the Alpha Report at every location, and **each page is a different data mistake** that the location's questions take apart (vanity metrics, a broken SUM, a mean ruined by an outlier, a bad query, a chart that doesn't start at zero, dropped rows, duplicates, a pointless dashboard, a straight-line forecast, a leaky pipeline, AI-invented numbers). At each location Meng meets new cats who join her. Once all eleven city pages are debunked, Tilapia reveals Chubbs' hideout: **Ian's house**, where his crew has been stockpiling fish treats. The final duel happens there. Chubbs admits he made it all up because being the boss was lonely and hungry, they make a truce over fish treats and he joins the pile.

Every location's scenes must make sense **in any order** (open world). Don't refer to "the last place we went"; Tilapia's hideout reveal (`tilapiaReveal`) plays right after the 11th city place is cleared, whichever it is.

Tone: cozy, funny, Meng grumpy-but-soft (match `src/content/stories.ts`). Short sentences, 1–3 per page. The full script is in §9. Use it as written; small wording fixes are fine.

---

## 2. Locations

Open world. **Trisha's House** is the start and tutorial. Clearing it opens all **eleven** city locations in any order. **Ian's House** opens once all eleven are cleared. Every cleared location can be replayed forever.

Starting party (no battle needed): **Orangina, Tuxedo**.

| # | id | Name | Cats met here (join on clear) | Boss (Q10) | Alpha Report page (the mistake to debunk) | Data theme of its question pool |
|---|---|---|---|---|---|---|
| 1 | `trisha` | Trisha's House | (none new: tutorial) | Siopao, Chubbs' messenger (fixed NPC) | The flyer: everything crammed in one cell, no units | Data foundations: rows, columns, file types, keys |
| 2 | `bicutan` | SM Bicutan | (none new: Tuxedo's chapter) | Bruno, Chubbs' crew captain (fixed NPC) | "5,000 likes!" (one cat pressing like over and over) | Thinking in data: good questions, metrics, vanity vs actionable |
| 3 | `oneayala` | One Ayala | Whitey (reunion) | Whitey | "Chubbs owns 300% of sunbeams" (SUM included the total row) | Spreadsheets: SUM, AVERAGE, IF, lookups, pivots |
| 4 | `cubao` | Gateway Mall Cubao | Renji + Daro | Daro | "Average cat naps 14 h a day" (one 40-hour napper) | Statistics: mean/median, outliers, spread, A/B tests |
| 5 | `robinsons` | Robinsons Manila | Sushi + Bella | Bella | "Crew owns 2,000 yarn balls" (the query counted each ball 10×) | SQL: SELECT, WHERE, ORDER BY, GROUP BY, JOIN |
| 6 | `arroceros` | Arroceros Forest Park | Dost + Intra (Chubbs' crew, they switch sides) | Intra | Love-Chubbs chart, 51 vs 49 on a y-axis starting at 48 | Charts: picking the right chart, honest charts |
| 7 | `nu` | National University Manila | Lori | Lori | "100% of NU cats agree" (the script dropped every "no" row) | Python / pandas: DataFrames, filter, dropna, groupby |
| 8 | `pup` | PUP Manila | Marble (new cat, §5b) | Marble | "40 votes for Chubbs" (Chubbs, chubbs, CHUBBS, "Chubbs ") | Cleaning data: duplicates, blanks, typos, formats |
| 9 | `smnorth` | SM North EDSA | Expen | Expen | The Alpha Dashboard: 30 charts, "Belly size +12%" | Dashboards and KPIs |
| 10 | `moa` | SM Mall of Asia | Tilapia | Tilapia | "Will own 1,000% of the bay next year" (straight-line forecast from 2 weeks) | Business analytics: funnels, churn, CAC/LTV, seasonality, forecasting |
| 11 | `megamall` | SM Megamall | Lily | Lily | The "Alpha Pipeline": 500 cats counted in, 120 out (rows lost, no data tests) | Modern data stack: ELT, pipelines, data tests, warehouses |
| 12 | `galleria` | Robinsons Galleria | Dyno (new cat, §5c) | Dyno (Kiko, the crew's laptop cat, is always the 3rd NPC) | "97.3% of cats love Chubbs (Source: Cat Times, 2019)": the AI made it up | AI-assisted analytics: prompting, checking AI output, hallucinations, data privacy |
| 13 | `ian` | Ian's House (finale) | Chubbs (after beating him) | Chubbs, 3 phases (Q8–Q10) | The whole Alpha Report | Mixed: draws from every pool |

**Question pools use the location's flavor and its Alpha Report page.** At least 3 questions per location directly debunk that page (e.g. at `oneayala`, "Why does the SUM give 300%?").
- **trisha:** Orangina's snack log, the pantry spreadsheet, Siopao's messy flyer.
- **bicutan:** food court table traffic, Tuxedo getting lost, the likes counter.
- **oneayala:** sunbeam minutes per floor of the glass atrium.
- **cubao:** arcade nap times, claw-machine wins, the brothers' A/B test (tuna vs chicken).
- **robinsons:** the yarn shop's `yarn` and `orders` tables, blanket rows.
- **arroceros:** bird sightings per day, Dost's night patrol log, the crew's charts.
- **nu:** lap visits per building, the survey DataFrame.
- **pup:** the messy vote list (with Marble's bite marks = missing values), her bag-nap log with blanks, typos and mixed date formats.
- **megamall:** the Alpha Pipeline's steps, row counts per step, the ice rink scoreboard, Lily's escape routes.
- **galleria:** Dyno's craft shop (yarn and pipe-cleaner stock, her yarn deliveries to Robinsons Manila), Kiko's AI prompts and outputs, checking AI numbers against the census, what never to paste into an AI.
- **smnorth:** foot traffic, the 30-KPI dashboard, picking the 3 KPIs that matter.
- **moa:** fish stall funnel (look → sniff → buy), repeat customers, rainy vs sunny weeks.
- **ian:** the full Alpha Report.

Each location has a **map position** for the map screen (x/y as 0–1 fractions, roughly north to south in two columns (west / east) so labels never overlap: SM North, NU, Arroceros, Robinsons Manila (Ermita, by Arroceros and the bay), MOA on the west; Cubao, PUP, Galleria and Megamall (Ortigas), One Ayala, Bicutan on the east). Trisha's and Ian's houses go wherever looks best; add a `// TODO(Ian): place` comment.

---

## 3. Battle rules (one visit = 10 questions)

- **3 hearts** per visit. A wrong answer costs 1 heart. Hearts reset every visit.
- A visit = **3 NPC duels × 3 questions** + **1 boss question** = 10 questions.
- **NPC cats are random every visit**: random name + random look (see §5). Each NPC shows 3 small "HP paws". A right answer is a bonk (Meng `cheer`, NPC `dizzy`) and the NPC loses a paw. A wrong answer is a taunt: the NPC does a silly line, Meng goes `think` and loses a heart. After 3 questions the NPC is beaten and runs off with a funny exit line, whatever the score.
- **Q10 is the location boss** (a named cat from the table). Show a short boss intro card first.
- **Win** = reach the end of Q10 with ≥ 1 heart.
- **Lose** = 0 hearts. Show a "Meng needs a nap" screen (Meng `sleep`) with a big **Try again** button (a fresh visit with new NPCs and questions) and a **Back to map** button. Nothing is lost. Never shame-y text.
- **Questions:** draw 10 at random from the location's pool (pool ≥ 15). No repeats within a visit. On replays, prefer questions not seen recently (keep the last 10 ids per location).
- **Trisha's House** (tutorial): the first visit shows one-time tips (hearts, Party button, Continue). Its boss is **Siopao**, a fixed named NPC (same look every time, seeded from his name).
- **SM Bicutan** has no new cat. Its boss is **Bruno**, another fixed named NPC.
- **Robinsons Galleria:** the 3rd NPC duel (Q7–Q9) is always **Kiko**, a fixed named NPC. The boss (Q10) is **Dyno**.
- **Ian's House finale** is structured differently: Q1–Q7 = Chubbs' crew (NPC duels of 3 + 3 + 1: Siopao first, Bruno second, then a random crew cat), then **Chubbs in 3 phases for Q8–Q10**, each with its own intro line and the `boss` music:
  - Phase 1 (Q8): "My charts are PERFECT!"
  - Phase 2 (Q9): "My numbers are HUGE!"
  - Phase 3 (Q10): "…My belly is huge. Okay. That one's true."
  Questions Q1–Q7 come from all city pools, and Q8–Q10 from the `chubbs` pool (≥ 6, so replays vary) in phase order.
- After each answer, show the `why` text (as Path does) with a big Continue button. **No timers anywhere.**
- **Result screen:** hearts left shown as 1–3 paw stars (saved as `best`), treats earned, the new cats who joined (first clear only), then the outro scene.

### Party powers
Every recruited cat gives a power. **Each power can be used once per visit.** A big **Party** button opens a bottom sheet (reuse `Sheet` from `components/kit.tsx`) of large power cards: cat portrait + name + one-line effect. Powers that don't apply to the current question are greyed out and say why ("Only works on multiple choice").

| Cat | Power | Effect |
|---|---|---|
| Orangina (start) | Snack Inspector | Eats one wrong option (choice / blank / odd) |
| Tuxedo (start) | Polite Ask | Shows the question's `hint` |
| Whitey | Belly Roll | The next wrong answer costs no heart |
| Renji + Daro | Brothers Combo | Skip the question; it counts as right. Not usable on bosses |
| Sushi + Bella | Yarn Tangle | Swap the question for a new one from the pool |
| Dost + Intra | Night Shift | Eats two wrong options (choice / blank / odd) |
| Lori | Warm Lap | Heal 1 heart (max 3) |
| Marble | Won't Budge | Undo the last wrong answer: heart back, retry that question ("Ayaw umalis.") |
| Dyno | Supply Run | Refills one party power already used this visit |
| Lily | Great Escape | Safety net, always armed: the first time hearts would hit 0 this visit, escape with 1 heart instead; show "Lily pulled you out!" |
| Expen | ??? | Random good effect from the list above. Says "…" |
| Tilapia | Big Catch | Heal to full (3 hearts; hearts never go above 3) |
| Chubbs | Alpha Roar | (replays only) Beats the current NPC instantly. Its remaining questions count as right. Not usable on bosses |

Meng herself has no power; she's the one battling.

### Joining the party
One simple rule: **the cats met at a location join the party the moment that location is cleared.** There are no lesson or streak requirements for the party.

| Cat | Joins the party when |
|---|---|
| Orangina, Tuxedo | Story Mode starts (Meng's housemates) |
| Whitey | One Ayala cleared |
| Renji + Daro | Gateway Mall Cubao cleared |
| Sushi + Bella | Robinsons Manila cleared |
| Dost + Intra | Arroceros Forest Park cleared |
| Lori | NU Manila cleared |
| Marble | PUP Manila cleared |
| Lily | SM Megamall cleared |
| Dyno | Robinsons Galleria cleared |
| Expen | SM North EDSA cleared |
| Tilapia | SM Mall of Asia cleared |
| Chubbs | Ian's House finale cleared |

- Keep this in data (`src/content/storyWorld.ts`: each location lists `meets: CatId[]`).
- The same clear also unlocks most of those cats in Meng's home (§3b), so **party and home stay in sync**: beat a location, and its cats are in the party and at home together. The Result screen shows one card per new cat: "Intra joined your party and moved into Meng's home!" (If the cat is already at home, or has no Story route home, like Lori, just say "joined your party".)
- The other way round is still separate: a cat unlocked at home through a v4 rule (for example 60 lessons for Intra) **doesn't** join the party until Meng meets it in the story. The Cats screen can say "Meet her in Story Mode at Arroceros Forest Park" for those.

### 3b. Story Mode unlocks cats in Meng's home (new rule)
Some v4 home unlocks take too long. Those cats now unlock in Meng's home by **either** their v4 rule **or** a Story Mode beat, whichever comes first. The v4 rules stay exactly as they are; this only adds a second route.

| Cat | v4 rule (unchanged) | OR Story Mode beat |
|---|---|---|
| Whitey | Beat 2 boss levels | Clear One Ayala |
| Renji | Finish 20 lessons | Clear Gateway Mall Cubao |
| Daro | Finish 75 lessons | Clear Gateway Mall Cubao |
| Dost | Finish 30 lessons | Clear Arroceros Forest Park |
| Intra | Finish 60 lessons | Clear Arroceros Forest Park |
| Sushi | Finish 40 lessons | Clear Robinsons Manila |
| Bella | Finish 50 lessons | Clear Robinsons Manila |
| Expen | Beat 3 boss levels | Clear SM North EDSA |
| Tilapia | Beat 4 boss levels | Clear SM Mall of Asia |
| Chubbs | Reach a 14-day streak | Beat Chubbs at Ian's House |
| Lily | Reach a 21-day streak | Clear SM Megamall |
| Marble (new) | Finish 35 lessons | Clear PUP Manila |
| Dyno (new) | Finish 45 lessons | Clear Robinsons Galleria |

Starters: Tuxedo and Orangina also unlock at home when Story Mode starts. No change: Meng, Lori, MengV1, Octocat (secret: visit the repo).

Implementation:
- `cats.ts`: add an optional `alt?: { label: string; done: (s: AppState) => boolean }` to `Cat`, and change `isUnlocked` to `!c.unlock || mainMet || (c.alt?.done(s) ?? false)`.
- To avoid an import cycle with `storyMode.ts`, write a tiny `storyCleared(s, locationId)` / `storyFlawless(s, locationId)` helper in `cats.ts` that reads `s.storyMode` directly.
- Every input only goes up (lessons, `bestStreak`, bosses, clears), so an unlocked cat never re-locks. Reset clears everything as before.
- **Cats screen:** show both routes on locked cats, e.g. "Finish 60 lessons (12 / 60)" and "or clear Arroceros Forest Park in Story Mode", each with its own progress or check. If Story Mode is hidden (`settings.stories` off), hide the alt line, though alt unlocks still count.
- **Announcements:** `App.tsx` already compares `unlockedCats` before and after a lesson (`catsBefore` / `newCat`). Do the same around a Story battle win: the Result screen shows "Intra moved into Meng's home!" with a **Visit** button → Meng tab, before the outro scene. One card per new cat.
- Side effect (intended): cat tales in the Story Draft open with the cat (`storyOpen` uses `isUnlocked`), so they open earlier too. The 8 main chapters still open by lessons only. Don't change that.
- `check-content.ts`: every `alt` points to a real location id.

---

## 4. Questions

New file `src/content/storyQuestions.ts`. Reuse the existing `Step` type from `content/types.ts` so `components/games.tsx` and the `Session.tsx` step renderers draw them unchanged.

```ts
import type { Step } from './types';
export type StoryQ = { id: string; step: QuestionStep; hint: string };
// Allowed kinds only:
type QuestionStep = Extract<Step, { kind: 'choice' | 'blank' | 'tf' | 'odd' | 'chartpick' | 'sort' | 'match' | 'order' | 'build' }>;
export const STORY_QUESTIONS: Record<LocationId, StoryQ[]> = { ... };
```

Rules:
- **≥ 15 questions per location** (12 pools: `trisha` + the 11 city locations) + a **`chubbs` pool of ≥ 6** (2 per phase: charts, numbers, the whole report). ~186 total. Write them all.
- Every question is real data analysis at that location's theme (table in §2). Beginner-friendly at `trisha`, harder later, but **no location requires Path progress**. Optionally show a soft "Pairs well with Stage N" chip on the location card. It never locks anything.
- Questions use the **cat-world data** of their location (snack logs, yarn tables, nap times, sunbeam minutes…), never generic "sales_2024".
- Mix kinds: per pool at least 6 `choice`/`blank`, 2 `chartpick`, 2 `sort` or `match`, 2 `tf`, 1 `odd`, 1 `order` or `build`.
- Charts: ≤ 6 bars, short labels, follow the existing `highlight`/★ convention.
- `why` is 1–2 sentences, kind, in Meng's voice where natural. `hint` nudges without giving the answer.
- No `sql`/`sheet` sandbox steps in v5 (keep battles quick). Leave a TODO for v5.1.
- Ids: `${locationId}-q01` … unique.

Examples (match this quality and voice):
```ts
// trisha
{ id: 'trisha-q01', hint: 'Think of one line in the log.', step: { kind: 'choice',
  prompt: "Orangina's snack log has columns Day, Snack and Grams. What is ONE row?",
  options: ['Every snack she ever ate', 'One snack on one day', 'The Grams column', 'The whole pantry'],
  answer: 1, why: 'A row is one record: here, one snack on one day. Orangina has many rows.' } },
// cubao
{ id: 'cubao-q04', hint: 'One nap is much longer than the rest.', step: { kind: 'choice',
  prompt: 'Nap hours this week: 2, 3, 2, 3, 14 (Daro). Which number best shows a typical nap?',
  options: ['Mean (4.8)', 'Median (3)', 'Max (14)', 'Sum (24)'],
  answer: 1, why: "Daro's 14-hour nap drags the mean up. The median ignores outliers." } },
// robinsons
{ id: 'robinsons-q07', hint: 'Filter first, then pick columns.', step: { kind: 'build',
  prompt: 'Get the colors of yarn with more than 5 balls left.',
  answer: ['SELECT', 'color', 'FROM', 'yarn', 'WHERE', 'balls', '>', '5'],
  extras: ['ORDER BY', 'COUNT', '<'], why: 'WHERE keeps only rows with balls > 5.' } },
```

---

## 5. NPC cats

New file `src/storyNpcs.ts`.
- **Fixed named NPC:** `Siopao`, Chubbs' round messenger (Trisha's House boss, first NPC at the finale, appears in scenes). His look is fixed: chunky orange-and-white, `tom: true`. He's not in the random pool.
- **Fixed named NPC:** `Kiko`, the crew's laptop cat (the fixed 3rd NPC at Robinsons Galleria; slim tuxedo-ish cat with tiny glasses drawn as two circles, carries a laptop. Appears in the finale holding the door open after switching sides). Not in the random pool.
- **Fixed named NPC:** `Bruno`, Chubbs' crew captain (SM Bicutan boss, second NPC at the finale). Big grey tabby, `tom: true`. Not in the random pool.
- **MengV1 is not in Story Mode** (no scenes, no party, no NPC look that copies her).
- Scene pages can show an NPC: add `npc?: string` (the NPC's name) to the scene page type. The renderer draws it with that NPC's look.
- **Name pool** (≥ 30, Filipino-cute): Mingming, Puspin, Kuting, Ube, Mochi, Turon, Biko, Taho, Bibingka, Kape, Tisoy, Lumpia, Pandesal, Calamansi, Champorado, Polvoron, Suman, Kutsinta, Leche, Yema, Pastillas, Sago, Gulaman, Adobo, Tinapay, Kalabasa, Chicharon, Pancit…
- **Random look**: build a `CatLook` from preset fur palettes + `patches` options (`'tabby' | 'tortie' | 'orange' | 'tuxedo' | 'none' | 'band'`) + random iris. Never generate low-contrast combos: keep `line` light on dark fur, as `cats.ts` already does.
- **Lines**: pools of intro ("This is OUR mall."), taunt-on-wrong ("Hehe. Wrong. I'm telling everyone."), beaten ("Fine! Our numbers are yours!"). Location-specific lines too ("Lost? This is SM Bicutan, not anywhere.").
- `Mascot` needs to render an NPC: add an optional `lookOverride?: CatLook` prop to `components/Mascot.tsx` that replaces `c.look` in `LookCtx`. Don't change existing call sites.
- Seed randomness per visit so the same NPC stays the same through its 3 questions.

## 5b. New cat: Marble
Reference photo: `docs/ref/marble.jpg`. Look at it before drawing her. Draw her in the same style as the other cats in `cats.ts` / `Mascot.tsx`.

- **id** `marble`, **name** Marble. Add `'marble'` to `CatId` and a `CATS` entry.
- **Blurb:** "A PUP campus cat who sleeps on bags, bites papers and refuses to leave. Ayaw umalis sa bag."
- **Personality:** loves two things, **sleeping** and **biting paper** (notes, receipts, lists, homework corners). Sleepy, stubborn, sweet.
- **Look** (from the photo):
  - Body and face mostly **soft white** (`#F4EFE9`, slightly warm), with a faint **grey-tabby wash** on her back and shoulders.
  - **Calico head:** orange-ginger patches around both ears and the top of the head, with **dark brown-black tabby stripes on the forehead** in an "M"/eyebrow shape, plus one small **black spot** on the crown.
  - **Big, tall ears** (taller than Meng's), orange-tinted with pale pink insides.
  - **Pink nose**, white muzzle and chin, white paws.
  - **Thin orange collar** (`#E0883A`).
  - Her eyes are closed in every photo, so she's a sleepy cat: default resting mood `sleep`. When her eyes are open, use a soft amber-green iris.
  - If `CatLook` can't draw the forehead stripes or the crown spot, add small optional fields (e.g. `brow?: string` for the forehead stripe color, `crownSpot?: string`) to `CatLook` + `Mascot.tsx`. Keep them optional so the other cats are unchanged.
- **She's a full home cat** in Meng's home (Living room, Kitchen, Bedroom) like the others: pettable, feedable, playable, selectable as the shown cat, and in the Cats screen.
- **Home unlock:** `unlock: { label: 'Finish 35 lessons', progress: (s) => [lessonsDone(s), 35] }` + `alt: { label: 'Clear PUP Manila in Story Mode', done: (s) => storyCleared(s, 'pup') }` (§3b).
- **Home quirks:**
  - She **sleeps more**: when idle, she drifts to `sleep` sooner than other cats, and tapping only half-wakes her (one eye open, then back to sleep).
  - New toy in `pet.ts`: `{ id: 'notes', name: 'Old notes', kind: 'toy', cost: 4, full: 0, happy: 35, icon: <paper icon>, play: 'nibble', line: 'Chomp. Chomp. Delicious homework.' }`. Add `'nibble'` to `PlayKind`: the cat holds the paper and bites the corner, and the paper gets small bite marks (`itemArt.ts`). Any cat can play it; **Marble gets +15 extra happiness** and her own line ("Paper. My favorite. Don't tell anyone.").
  - With the box or the bag/notes out, Marble naps on it and won't move ("Ayaw umalis.") until she's tapped three times.
  - Bedroom: she naps on the pile of notes instead of the bed.
- **Story Draft tale**, added to `stories.ts` (opens when she's unlocked):
  `{ id: 'tale-marble', kind: 'tale', cat: 'marble', title: 'Marble: Ayaw umalis sa bag', pages: [...] }` with 3 pages: she naps on students' bags at PUP; nobody can make her leave; she bites the corner off everyone's notes, and the students just write around the bite marks while she purrs through every class.
- `catLines.ts`: add Marble lines in the same voice as the others (sleepy, stubborn, sweet, paper-obsessed), e.g. "Five more minutes." / "Is that paper? Give." / "I'm not sleeping. I'm guarding the bag."

## 5c. New cat: Dyno
Reference photo: `docs/ref/dyno.jpg`. Look at it before drawing her.

- **id** `dyno`, **name** Dyno. Add `'dyno'` to `CatId` and a `CATS` entry. She's a **fat cat**.
- **Blurb:** "Runs the craft shop at Robinsons Galleria. Big, round, unimpressed, and the reason Sushi and Bella ever have yarn."
- **Look** (from the photo):
  - **White** body and face (`#F7F4F0`).
  - **Ginger-orange patches** on top of the head, around both ears and between them.
  - **Ears:** the viewer's-left ear is **grey tabby**, the right ear is pale ginger. Pink-white insides.
  - **Dark grey tabby "eyebrow" stripes** on the forehead, and a **grey-brown tabby mask down the bridge of the nose**, with little dark whisker-dots on the muzzle.
  - **Peachy-orange nose.** Amber-brown eyes, always **half-lidded** (grumpy-sleepy).
  - **Ginger tabby tail.** White paws, with **one small ginger spot on the left front paw**.
  - Thin dark collar (`#5A3A3A`).
  - **Fat build:** add an optional `chonk?: true` to `CatLook` and draw a wider, rounder body and fuller cheeks in `Mascot.tsx`, but with **normal ears and a female face** (not the `tom` head). Keep it optional so other cats don't change.
  - If needed, add small optional `CatLook` fields for the nose-bridge mask (`noseMask?: string`) and the paw spot (`pawSpot?: string`). Reuse Marble's `brow` field for the eyebrow stripes.
- **Lore:** Dyno is the **crochet supplier for Sushi and Bella**. Every yarn ball in the Robinsons Manila yarn shop came from her shop at Robinsons Galleria. She's grumpy, slow and never in a hurry, but she always remembers their favorite colors and quietly saves the best lilac yarn for them.
- **Story power:** **Supply Run**: refills one party power already used this visit ("Restocked. Don't waste it.").
- **Home cat**, like the others: pettable, feedable, playable, selectable as the shown cat, and on the Cats screen.
- **Home unlock:** `unlock: { label: 'Finish 45 lessons', progress: (s) => [lessonsDone(s), 45] }` + `alt: { label: 'Clear Robinsons Galleria in Story Mode', done: (s) => storyCleared(s, 'galleria') }`.
- **Home quirks:**
  - She **waddles**: walks slower than the other cats, with a little side-to-side sway (respect `settings.animations`).
  - She always wants snacks: food gives her normal fullness, but she asks again sooner ("…Is that all?").
  - She **sits on the yarn ball** instead of chasing it (`fling` toys): she plops on it and looks proud.
  - When Sushi or Bella is also unlocked, she sometimes "delivers" yarn: a yarn ball appears in the living room for free once a day (+0 treats, just a toy reappearing).
  - Loafs instead of curling when she sleeps.
- **Story Draft tale**, added to `stories.ts` (opens when she's unlocked):
  `{ id: 'tale-dyno', kind: 'tale', cat: 'dyno', title: 'Dyno: The yarn supplier', pages: [...] }`, 3–4 pages: her craft shop at Galleria; Sushi and Bella's weekly yarn order (always too much lilac); she grumbles about the delivery but walks it all the way to Robinsons Manila herself, very slowly; she never says she's proud of their blankets, but she keeps a tiny crocheted square they made her on her shelf.
- `catLines.ts`: Dyno lines (unimpressed, sleepy, secretly kind), e.g. "Hm." / "Buy something or move." / "Fine. One more snack." / "Tell Bella the lilac's in."

---

## 6. Screens and nav

Add to `src/nav.ts`:
```ts
| { name: 'world' }                       // the map
| { name: 'location'; id: LocationId }    // location card: intro scene / play / replay
| { name: 'battle'; id: LocationId }      // a visit
```
Wire them in `App.tsx` like `stories`/`story`.

**`screens/World.tsx` (map)**
- A tall, vertically scrollable stylized Metro Manila map drawn with `react-native-svg`: soft plum background, a lilac river line (Pasig), simple roads. No street-level detail.
- Each location is a **big pin card** (≥ 96dp tall) with its **name always visible** under it, a state badge (Locked / New / Cleared + paw stars) and the recruit's face once cleared. Locked pins show a lock and the reason ("Clear Trisha's House first").
- A **List** toggle at the top shows the same locations as one column of big cards (the default if `textScale` is large; remember the choice in settings).
- Header: party faces (tap → party sheet, read-only here) and "Census: N / 12 counted".

**`screens/StoryLocation.tsx`**
- First visit: plays the intro scene (story pages, the same page player as `Stories.tsx`; reuse it).
- Then a big **Battle** button, the hearts rule in one line, best paw stars, and "Replay intro".
- After the first clear, the outro scene plays once; after that it's available under "Replay outro".

**`screens/Battle.tsx`**
- Top: Meng (left) vs NPC/boss (right), big. Hearts as 3 large heart icons with a number ("2 of 3"). NPC HP paws. Question counter "4 / 10".
- Middle: the question, rendered by the existing step components.
- Bottom: big **Party** button.
- Feedback: `sfx.ts`, `haptics.ts`, `motion.ts` (bonk shake, respect `settings.animations`), meows when `settings.meows`.
- Every prompt, option, `why`, NPC line and scene page works with Listen mode (`voice.ts`), and auto-reads when `settings.autoRead`. Add proper `accessibilityLabel`s (hearts: "2 hearts left").
- Back button mid-battle: confirm "Leave? This visit won't count." No other penalty.

**Home tile**: "Story Mode", subtitle `Census N/12` or "New: start at Trisha's House". Respect `settings.stories`: if stories are off, hide the tile.

---

## 6b. The original story moves to the Story Draft
Story Mode (the redux) is now Meng's main story. The old Stories screen becomes the **Story Draft**, a reading room for the lore.
- Rename what she sees, everywhere: Home tile "Stories" → **"Story Draft"** (subtitle "The original story and lore", or "N new pages" when something is unread). Screen title → "Story Draft". `Reward.tsx`: "A new story opened!" → "A new archive page opened!", button "Read it". Settings toggle label → "Story Mode and Story Draft" (same `settings.stories` flag). README/achievement copy that says "stories" → "Story Draft".
- Keep the internal names (`stories` route, `STORIES`, `storiesRead`), so old saves keep working. Only change the visible text.
- Shelves on the Story Draft screen, in this order:
  1. **The Great Cat Census (Redux):** every Story Mode scene she has already seen (prologue, each location's intro/outro, `tilapiaReveal`, finale), in census order, using the same page player. Unseen ones are locked ("Play Story Mode to unlock").
  2. **The Original Story:** the 8 chapters, unchanged, still opening by lessons. Add a small line at the top of the shelf: "How it all began, the first time."
  3. **Cat Tales:** all tales, including the new Marble and Dyno tales.
- The Home tiles sit side by side: **Story Mode** (play the story) and **Story Draft** (read the lore).

## 7. State

In `state.tsx`, add an optional field (old saves must load; default when missing):
```ts
storyMode?: {
  started: boolean;
  locations: Partial<Record<LocationId, { cleared: boolean; clearedAt?: string; best: 0 | 1 | 2 | 3; wins: number; plays: number; introSeen: boolean; outroSeen: boolean; recent: string[] }>>;
};
```
- `partyOf(s)`: derived, not stored. `['orangina', 'tuxedo']` + the `meets` of every cleared location, ordered by `clearedAt`. It can never shrink.
- Include it in backup/export/import and reset.
- Unlock helpers in a new `src/storyMode.ts`: `locationOpen`, `censusCount`, `partyOf`, `drawQuestions`.
- Clearing a location adds its cats to the party (`partyOf`) and, through `cats.ts` `alt`, to Meng's home (§3b). A v4 home unlock never adds a party member.

## 8. Rewards and achievements
- Treats (`pet.treats`): first clear +15, replay win +5 + 1 per heart left. A loss gives +1 ("for trying").
- Add to `achievements.ts`: *First steps out* (clear Trisha's House), *Across the river* (5 locations), *Census complete* (Trisha's House + all 11 city locations), *Party at Ian's* (finale), *Flawless* (3 hearts at any location), *Perfect census* (3 hearts everywhere), *Full party* (all recruits).
- No XP, no streak, no Bug Book entries, no lesson `stats`.
- Add *Alpha Report shredded* (debunk all 11 city pages), *Paper shredder* (give Marble the Old notes 10 times).

## 8b. Music: adventure and battle
New original loops, generated the same way as the study tracks: add them to `scripts/make-music.py` (numpy + ffmpeg, seamless loops, 32 kHz) and output to `assets/music/`. Cozy and cute, never harsh or scary. Keep each file small (~1 min loops, mono is fine).

| id | Plays on | Feel |
|---|---|---|
| `adventure` | World map, location cards, scenes | Bright walking tune, ~100 BPM, plucked strings (rondalla/bandurria-ish pluck) + soft marimba, major pentatonic, light shaker. "Setting out on a sunny day." |
| `battle` | NPC duels | Playful and bouncy, ~126 BPM, chiptune-lite square lead, round bass, claps, short catchy 4-bar hook. Energetic but not stressful |
| `boss` | Q10 boss question + boss intro card | Same key as `battle`, moodier (minor turn), fuller drums, a "dun dun" intro. Still cute |
| `party` | Ian's House finale + ending scene | Festive, warm, a little brass-like synth, handclaps |
| `win` (sting, no loop, ~4 s) | Visit won | Rising fanfare, ends on a bright chord |
| `nap` (sting, no loop, ~3 s) | Visit lost | Sleepy descending lullaby with a little yawn |

`src/music.ts`:
- Add `STORY_TRACKS` separately from `TRACKS`, so they don't show in the study-music picker.
- Add `playScene(id: StoryTrackId | null)`: Story Mode screens call it on focus. `null` (leaving Story Mode) goes back to the chosen study track. Crossfade ~600 ms; skip the fade when `settings.animations` is off.
- `playSting(id)`: a one-shot player. Duck the loop while it plays, then restore.
- Duel → boss: switch `battle` → `boss` when the boss intro card shows. The result screen plays the sting, then `adventure`.
- Same rules as study music: follows `settings.music` and `musicVolume`, ducks while Listen mode reads (`duckMusic`), pauses in the background.
- New setting `storyMusic: boolean` (default `true`) in Settings → Sounds: "Adventure and battle music". Off = keep the study track playing in Story Mode. Add it to `defaultState` and the backup.
- Credit the new tracks wherever the README/Settings list the study tracks ("plus four original Story Mode tracks").

## 9. The script
Put it in `src/content/storyScenes.ts` as `{ intro: Page[]; outro: Page[] }` per location (plus `prologue`, `tilapiaReveal`, `ending`). Page = `StoryPage` from `content/stories.ts` + optional `npc`. The format below is `[cats | mood]` (or `[npc:Name | mood]`), then the text.

The **intro** plays on the first visit, before the first battle. The **outro** plays after the first clear.

### Prologue: Trisha's House (intro)
1. `[meng | sleep]` Trisha's house is the quietest house in Manila. Meng likes it that way.
2. `[orangina | eat]` Orangina is in the pantry, testing snacks "for quality." Again.
3. `[tuxedo | think]` Tuxedo is in the hallway, politely lost. In his own home. Again.
4. `[meng | think]` On very sunny days, Whitey visits. She takes the best sunbeam, gets her belly rubbed and leaves before Meng can complain. Today is cloudy. No Whitey.
5. `[chubbs | cheer]` Then a flyer slides under the door. On the cover is a huge cat with a notched ear and a famous belly: "THE ALPHA REPORT, by Chubbs."
6. `[meng | dizzy]` "Chubbs owns 100% of Metro Manila's naps, snacks and sunbeams. All cats must report to Chubbs." There's a chart. The chart is terrible. Meng's eye twitches.
7. `[npc:Siopao | happy]` A round cat is sitting at the gate. "I'm Siopao, the boss's messenger. Nobody leaves until you agree the report is right."
8. `[meng | think]` Meng stretches, one paw at a time. "Let's see your numbers."

### Trisha's House (outro)
1. `[npc:Siopao | dizzy]` Siopao rolls away and drops a crumpled map. Chubbs' crew has posted the Alpha Report all over the city: malls, parks and campuses.
2. `[meng | think]` "Bad data, all over my city," says Meng. "Somebody has to count the real numbers. Obviously, it's me."
3. `[orangina, tuxedo | cheer]` Orangina packs snacks. Tuxedo packs the map and holds it upside down. "I know exactly where we're going," he says. He doesn't.
4. `[meng, orangina, tuxedo | encourage]` And so the Great Cat Census begins.

### SM Bicutan
Intro:
1. `[tuxedo | happy]` "SM Bicutan," says Tuxedo proudly. "Exactly where I meant to go." He meant to go somewhere else.
2. `[meng | think]` On the food court wall hangs a page of the Alpha Report: "Chubbs is the best boss: 5,000 likes!" Meng frowns. "Likes from who? Likes for what?"
3. `[npc:Bruno | cheer]` A big grey tabby is guarding the likes counter. "Bruno. Captain of the boss's crew. Five thousand likes don't lie."
4. `[tuxedo | think]` Tuxedo raises a polite paw. "Excuse me. How many *different* cats pressed it?" Bruno goes very quiet.

Outro:
1. `[npc:Bruno | dizzy]` Bruno finally checks. All 5,000 likes came from one cat pressing the button over and over. It was Chubbs.
2. `[tuxedo | cheer]` "A like isn't a vote," says Tuxedo. "It isn't even a good morning." Meng stares at him. "That was actually smart." Tuxedo glows.
3. `[meng, tuxedo, orangina | happy]` Bruno runs off to report to the boss. Tuxedo leads the way out. It's the wrong way. Nobody minds.

### One Ayala
Intro:
1. `[meng | think]` One Ayala is all glass and sunlight. A perfect place for a sunbeam. And, it turns out, for a bad spreadsheet.
2. `[meng | dizzy]` The Alpha Report says: "Chubbs owns 300% of all sunbeams." Meng checks the sheet. The SUM added up the total row too. "Three hundred percent isn't even a thing," she mutters.
3. `[whitey | purr]` And in the brightest sunbeam in the whole atrium, belly up, is a very familiar fluffy white cat.
4. `[whitey, meng | love]` "Oh! Meng!" says Whitey. "Are you here to steal my sunbeam?" "It's MY sunbeam you steal," says Meng. "Only the best one," says Whitey. "Fix that sheet and I'll think about moving."

Outro:
1. `[whitey | happy]` Whitey stretches and rolls off the sunbeam. "You fixed the formula. Okay. I'll come."
2. `[whitey, orangina | cheer]` "On a trip? With us?" asks Orangina. "You never stay anywhere." "The sun is everywhere," says Whitey. "I can visit it on the way."
3. `[meng | encourage]` Meng doesn't say she's glad. But she lets Whitey walk on the sunny side of the street.

### Gateway Mall Cubao
Intro:
1. `[meng | think]` Gateway Mall is loud, bright and full of arcade music. Meng hates it immediately.
2. `[meng | think]` The Alpha Report: "Thanks to Chubbs, the average Cubao cat naps 14 hours a day!" Meng asks five cats. Four nap two or three hours. One naps about forty.
3. `[daro, renji | happy]` The forty-hour napper wakes up: all black, with a chipped front tooth. Next to him is a small orange cat hugging a claw-machine prize. "I'm Daro. This is my little brother Renji. We ran away together."
4. `[daro, renji | cheer]` "We don't trust strangers," says Daro. "Beat us at the arcade and maybe we'll talk." Renji nods very seriously.

Outro:
1. `[daro | dizzy]` "One giant nap shouldn't speak for everyone," says Meng. "That's why you use the median." Daro yawns. "So I'm the outlier? Cool."
2. `[renji, meng | love]` Renji gives Meng his claw-machine prize, a tiny plush fish. Meng says she doesn't want it. She keeps it.
3. `[daro, renji | encourage]` "As long as we stick together," says Daro, "we're fine." Now "together" just has a few more cats in it.

### Robinsons Manila
Intro:
1. `[sushi, bella | happy]` Robinsons Manila in Ermita has a yarn shop, and the yarn shop has two cats. Sushi wears a little black cap. Bella is fluffy, grey and covered in loose threads.
2. `[bella | think]` "Chubbs says his crew owns 2,000 balls of yarn," says Bella. "We only HAVE 200, and our supplier counts every ball. His query counted each one ten times."
3. `[sushi | think]` "We're crocheting a blanket," says Sushi. "We need that yarn. And someone who speaks SQL to prove it's ours."
4. `[meng | cheer]` Meng has never been more ready for anything in her life.

Outro:
1. `[bella | cheer]` "SELECT, FROM, WHERE," Bella repeats happily. "You filtered it perfectly!"
2. `[sushi, bella | love]` They decide to finish the blanket on the road and give it to whoever needs it most at the end. They pick lilac. Meng pretends not to notice it's her favorite color.
3. `[orangina | eat]` Orangina tries a yarn ball. It is not a snack. She tests it anyway, for quality.

### Arroceros Forest Park
Intro:
1. `[meng | think]` Arroceros Forest Park is green and quiet, full of trees and birds, a short walk from Robinsons Manila and the bay. It's also the hideout of Chubbs' crew.
2. `[dost, intra | think]` Two cats drop from a branch. Dost, sleek and black. Intra, half midnight and half marmalade. "Chubbs' crew," says Dost. "Night shift."
3. `[intra | cheer]` Intra unrolls a chart: "Cats who love Chubbs vs cats who don't." The first bar towers over the second. Meng squints. 51 vs 49. The y-axis starts at 48.
4. `[meng | dizzy]` "That chart is lying," says Meng. "Prove it," says Intra.

Outro:
1. `[intra | think]` Intra redraws the chart starting at zero. The two bars are almost the same height. "…Huh," she says.
2. `[dost | think]` "He told us everyone loved him," says Dost quietly. "We never checked."
3. `[dost, intra | encourage]` "We're not quitting the crew," says Intra. "We're just… coming with you. To check."
4. `[meng | happy]` Meng nods. Checking is the best reason there is.

### National University Manila
Intro:
1. `[meng | think]` National University Manila. Students everywhere, laptops everywhere and, somewhere, a lot of free laps.
2. `[lori | purr]` Asleep on a student's lap in the library is the softest cat Meng has ever seen. "I'm Lori," she yawns. "I go wherever the laps are."
3. `[lori | think]` Lori shows them a printout from the computer lab: Chubbs' survey of NU cats, "100% agree with Chubbs." The script dropped every row where a cat said "no."
4. `[lori | happy]` "I'd help you fix it," says Lori, "but this lap is very comfy. Convince me."

Outro:
1. `[lori | love]` "Fine," says Lori, stretching. "But I'm sitting on whoever's softest." (If One Ayala is cleared: "That turns out to be Whitey. Whitey doesn't mind." Otherwise: "That turns out to be Tuxedo. Tuxedo is too polite to say no.")
2. `[meng | think]` Meng puts every row back. Only 3 out of 40 cats agree with Chubbs, and one of them is Chubbs.
3. `[lori | sleep]` Lori falls asleep before they even leave campus.


### PUP Manila
Intro:
1. `[meng | think]` PUP Manila. Big steps, a tall obelisk and a long list taped to the wall: "Cats who voted for Chubbs: 40."
2. `[meng | dizzy]` Meng reads it. "Chubbs. chubbs. CHUBBS. Chubbs (with a space). C.H.U.B.B.S." The same cat, forty times.
3. `[marble | sleep]` Under the list, curled up on a student's black bag, is a calico with stripy eyebrows and an orange collar. She's asleep, with a corner of the list in her mouth.
4. `[marble | eat]` "I'm Marble," she mumbles, still chewing, eyes closed. "This bag is mine. This paper is mine. You want to clean the list? Beat me from right here."

Outro:
1. `[marble | eat]` Marble bites the duplicate names off the list, one by one. Chomp. Chomp. Thirty-nine chomps later, one name is left. "One vote," she yawns. "And he voted for himself."
2. `[marble, meng | think]` She looks at the bag. Then at Meng. "Okay. I'll come. But somebody carries the bag." Tuxedo volunteers.
3. `[tuxedo, marble | sleep]` Marble is asleep on the bag before Tuxedo takes a single step. He carries her the whole way, very carefully, in the wrong direction.

### SM North EDSA
Intro:
1. `[meng | think]` SM North EDSA is huge. In the middle stands a giant screen: the Alpha Dashboard. Thirty charts. Blinking numbers. "BELLY SIZE: UP 12%!"
2. `[meng | dizzy]` "What is this dashboard FOR?" asks Meng. Nobody knows. Not even the dashboard.
3. `[expen | think]` The crowd goes quiet. A huge, shaggy cat is sitting under the screen. He's been there the whole time. Nobody saw him arrive.
4. `[expen | think]` "…Expen," he says. That's all. He points at the dashboard, then at Meng, and waits.

Outro:
1. `[expen | happy]` Meng cuts the dashboard down to the three numbers that actually matter. Expen blinks slowly. That's a cat smile.
2. `[expen | think]` "…Followed you," says Expen. "Since your house." Everyone looks behind them, suddenly nervous.
3. `[expen | happy]` He joins the census. Nobody hears him walk. Sometimes he's in front, sometimes he's behind. That's Expen.

### SM Mall of Asia
Intro:
1. `[orangina | love]` SM Mall of Asia, by the bay. Wind, sunsets and the smell of fish. Orangina nearly faints with joy.
2. `[meng | think]` The Alpha Report: "Forecast: next year, Chubbs will own 1,000% of the bay." Someone took two good weeks and drew a straight line into the sky.
3. `[tilapia | happy]` A striped cat by the fish stalls is counting. "I'm Tilapia. I follow the fish. And the fish don't follow straight lines."
4. `[tilapia | cheer]` "Sales go up in summer and down in the rain. Everyone knows that. Except Chubbs." He grins. "Let's see if you know it."

Outro:
1. `[tilapia | happy]` "Seasons!" says Tilapia. "You get it. Most cats only look at last week."
2. `[tilapia, orangina | eat]` Tilapia shares his best fish with Orangina. Orangina declares him a best friend instantly.
3. `[tilapia | think]` (Only if fewer than 11 city locations are cleared:) "Finish the census," says Tilapia. "Then I'll tell you where Chubbs is hiding."

`tilapiaReveal` (plays when the 11th city location is cleared, whichever it is, right after that outro):
1. `[tilapia | think]` "The census is done," says Tilapia. "Every page of the Alpha Report is wrong. Now I'll tell you where he's hiding."
2. `[tilapia | happy]` "His crew keeps carrying fish treats to a house across town. It belongs to a human named Ian." `// TODO(Ian): adjust`
3. `[meng | think]` Meng looks at the map. A new pin appears: Ian's House.

### SM Megamall
Intro:
1. `[meng | think]` SM Megamall is so big it has its own weather. Somewhere inside, Chubbs' crew runs the "Alpha Pipeline": cat counts go in one end, and the Alpha Report comes out the other.
2. `[meng | dizzy]` Meng follows the pipe. 500 cats counted at the start. 120 at the end. Nobody tested a single step. The data just… escaped.
3. `[lily | cheer]` "Escaped? That's my thing," says a Siamese cat sitting on top of the ice rink scoreboard, which should be impossible. "I'm Lily. I escape boxes, fences and bad pipelines."
4. `[lily | happy]` "I know where your rows went," says Lily. "Catch me if you can." She vanishes, then waves from the other side of the rink.

Outro:
1. `[lily | cheer]` Meng adds a check to every step: count in, count out. The missing rows turn up in a step that only kept cats who agreed with Chubbs.
2. `[lily, meng | happy]` "I don't usually stay anywhere," says Lily. "But your group looks fun to escape with."
3. `[tuxedo, lily | think]` Tuxedo asks Lily for directions. She points every direction at once. Tuxedo thanks her warmly.

### Robinsons Galleria
Intro:
1. `[meng | think]` Robinsons Galleria. Cool air, quiet shops and a little craft store packed with baskets of yarn and bright pipe cleaners.
2. `[dyno | think]` Sitting in front of the baskets is a very round white cat with a ginger head and half-closed eyes. She looks at Meng the way you'd look at a puddle. "Dyno. My shop. Buy something or move."
3. `[npc:Kiko | cheer]` In the corner, a skinny cat is typing very fast on a laptop. "Kiko. I write the Alpha Report," he says proudly. "Well, the AI writes it. I just ask nicely."
4. `[meng | dizzy]` Meng reads the newest page: "97.3% of cats love Chubbs (Source: Cat Times, 2019)." There is no Cat Times. There was no survey. The AI made it all up.
5. `[dyno | think]` "He's been printing that nonsense in my shop all week," says Dyno. "Fix it, and maybe I'll stop sitting on you."

Outro:
1. `[npc:Kiko | think]` Kiko checks every number against the real census. Not one is real. "So I check what it gives me," he says slowly. "Against real data. And I never paste private stuff into it." Meng nods. "Now you're an analyst."
2. `[dyno | think]` Dyno heaves herself up. It takes a while. "I supply yarn to two crafters at Robinsons Manila," she says. "Sushi and Bella. Their blanket orders keep me in business. Always too much lilac."
3. Pick one, depending on whether Robinsons Manila is already cleared:
   - Cleared: `[sushi, bella | love]` "DYNO!" Sushi and Bella rush over. "Our supplier!" Dyno pretends to be annoyed. She hands Bella a ball of the best lilac yarn. She had saved it.
   - Not cleared: `[dyno | happy]` "If you're heading to Robinsons Manila, I'm coming. They're out of lilac. Again." She packs one ball of the best lilac yarn. She had been saving it.
4. `[dyno, orangina | eat]` Dyno joins the census. She walks very slowly. Orangina walks very slowly too, next to her, because Dyno has snacks.

### Ian's House: finale
Intro:
1. `[meng | think]` Ian's house. The windows glow. Inside, someone has stacked fish treats into a tower. Chubbs' headquarters.
2. `[npc:Siopao | dizzy]` The rest of Chubbs' crew blocks the door, Siopao and Bruno in front. "Nobody gets to the boss!" Then they see how big Meng's party is. "…Okay, MOST of you can't get to the boss." (If Galleria is cleared, Kiko is behind them, quietly holding the door open.)
3. `[meng, orangina, tuxedo | encourage]` Meng looks back at everyone she's met. Two old friends, a sunbeam thief and a whole city of new ones.
4. `[chubbs | cheer]` On top of the treat tower sits Chubbs: notched ear, famous belly. "The Alpha Report is PERFECT!" he booms. "I own EVERYTHING!"
5. `[meng | think]` Meng holds up the census. "You own one vote. Yours." The final duel begins.

`ending` (after beating Chubbs, then the credits/Result screen):
1. `[chubbs | dizzy]` Chubbs slides off the treat tower. Fish treats everywhere. The Alpha Report flutters to the floor in pieces.
2. `[chubbs | hungry]` "Fine," he mumbles. "I made it up. I just wanted everyone to come to me. Being the boss is lonely. And hungry."
3. `[meng, chubbs | think]` Meng stares at him for a whole minute. Nobody blinks. Then she nudges a fish treat toward him with one paw. "…Truce?"
4. `[chubbs | eat]` "Truce," says Chubbs, with his mouth full. Ian laughs and opens another bag. `// TODO(Ian): adjust`
5. `[sushi, bella | love]` Sushi and Bella finish the last row of the lilac blanket, made from Dyno's yarn. Bella looks around at everyone. "Whoever needs it most," she says, and drapes it over Chubbs.
6. `[meng, orangina, tuxedo | love]` When Trisha comes to take everyone home, she finds every cat piled together on Ian's couch. It's very heavy. It's very warm.
7. `[chubbs, meng | love]` "Is there room for one more?" asks Chubbs. "Absolutely not," says Meng. Then she scoots over. The census is complete. 💜

Show only cats in `cats` that the story has actually introduced. For pile pages, show the 3 cats listed; you may add a "+ N friends" chip.

---

## 10. Style rules (same as the rest of the app)
- One clear column, large text that follows `textScale`, big buttons (≥ 56dp), and bold outlines when `settings.boldOutlines`.
- Never put meaning in color alone: hearts have a number, correct/wrong get an icon + word, chart highlights use ★.
- Nothing small to hunt for, nothing that moves fast or disappears, no timers.
- Works in dark and light themes (`theme.ts` palettes). `#E5A2F2` + plum.
- Every new screen is fine at the largest text size without side-scrolling.

## 11. Checks and docs
- Extend `scripts/check-content.ts`: each of the 12 pools has ≥ 15 questions, Chubbs ≥ 3; ids unique; `answer` indexes valid; `sort` buckets valid; `chartpick.answer` exists in `data`; kinds are only the allowed ones; every boss is a `CatId` or a fixed NPC; every location has intro + outro scenes, plus `prologue`, `tilapiaReveal`, `ending`; every scene `npc` name is a known NPC; no `mengv1` or `octocat` anywhere in Story Mode content; `stories.ts` chapters/tales unchanged except the new Marble and Dyno tales; Marble and Dyno exist in `CATS` with their tales; the `chubbs` pool has ≥ 2 per phase; every `meets` cat is a real `CatId` and appears in only one location; every `STORY_TRACKS` file exists.
- `npm run check` passes (tsc + content).
- README: add a **Story Mode** section under Features → Habit & fun.
- PLAN.md: add "Where we are (v5)" at the top.

## 12. Build order
1. Types, `storyMode` state + migration, nav routes, the `cats.ts` `alt` unlocks (§3b).
2. Marble (`cats.ts`, look, tale, home quirks, Old notes toy) + Dyno + the Story Draft rename, then `World.tsx` with the list view first, then the map.
3. `Battle.tsx` with Trisha's House only (15 questions + prologue + scenes) → playable end to end.
4. Party powers + `partyOf` + the join/home-unlock cards on the Result screen.
5. NPC generator + `Mascot` `lookOverride`.
6. Music: generate the tracks, `playScene`/`playSting`, the setting.
7. Remaining 11 locations' questions and scenes, then the Ian's House finale.
8. Rewards, achievements, Home tile, checks, README/PLAN, version bump.

## Out of scope for v5 (leave TODOs)
SQL/sheet sandbox questions in battles; harder "Night mode" replays; daily "street cat of the day" visitor.

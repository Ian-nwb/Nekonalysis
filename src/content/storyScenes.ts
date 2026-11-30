import type { CatId } from '../cats';
import type { Mood } from '../components/Mascot';
import type { AppState } from '../state';
import type { LocationId } from './storyWorld';

// Story Mode script: "The Great Cat Census". One road, played in order (see LOCATIONS in storyWorld.ts):
// every outro points to the next place, and every intro picks up from the last one.
// A page shows up to 3 cats, or one crew NPC by name. `when` hides a page unless it's true.
export type ScenePage = { text: string; mood?: Mood; cats: CatId[]; npc?: string; when?: (s: AppState) => boolean };
export type SceneId = 'prologue' | 'tilapiaReveal' | 'ending' | `${LocationId}-intro` | `${LocationId}-outro`;

const p = (cats: CatId[] | string, mood: Mood, text: string, when?: ScenePage['when']): ScenePage =>
  typeof cats === 'string' ? { npc: cats, cats: [], mood, text, ...(when ? { when } : {}) } : { cats, mood, text, ...(when ? { when } : {}) };

export const SCENES: Record<SceneId, ScenePage[]> = {
  // ---------- 1. Trisha's House, Taguig ----------
  prologue: [
    p(['meng'], 'sleep', `Trisha's house is the quietest house in Taguig. Meng likes it that way.`),
    p(['orangina'], 'eat', `Orangina is in the pantry, testing snacks "for quality." Again.`),
    p(['tuxedo'], 'think', `Tuxedo is in the hallway, politely lost. In his own home. Again.`),
    p(['expen'], 'think', `Sometimes a huge, shaggy black cat sits by the gate. He never says a word, and he's gone before anyone can ask his name.`),
    p(['chubbs'], 'cheer', `Then a flyer slides under the door. On the cover is a huge cat with a notched ear and a famous belly: "THE ALPHA REPORT, by Chubbs."`),
    p(['meng'], 'dizzy', `"Chubbs owns 100% of Metro Manila's naps, snacks and sunbeams. All cats must report to Chubbs." There's a chart. The chart is terrible. Meng's eye twitches.`),
    p('Siopao', 'happy', `A round cat is sitting at the gate. "I'm Siopao, the boss's messenger. Nobody leaves until you agree the report is right."`),
    p(['meng'], 'think', `Meng stretches, one paw at a time. "Let's see your numbers."`),
  ],
  'trisha-intro': [],
  'trisha-outro': [
    p('Siopao', 'dizzy', `Siopao rolls away and drops a crumpled map. Chubbs' crew has posted a page of the Alpha Report at eleven places across the city, one after another, like a trail.`),
    p(['meng'], 'think', `"Bad data, all over my city," says Meng. "Somebody has to count the real numbers. Obviously, it's me." She calls it the Great Cat Census.`),
    p(['orangina', 'tuxedo'], 'cheer', `Orangina packs snacks. Tuxedo packs the map and holds it upside down. The first stop is close: SM Bicutan, just down the road.`),
    p(['meng', 'orangina', 'tuxedo'], 'encourage', `Meng doesn't look back at the gate. If she had, she'd have seen the big shaggy cat get up and quietly follow.`),
  ],

  // ---------- 2. SM Bicutan ----------
  'bicutan-intro': [
    p(['tuxedo'], 'happy', `"SM Bicutan," says Tuxedo proudly, "exactly where I meant to go." For once, it is.`),
    p(['meng'], 'think', `On the food court wall hangs the first page of the Alpha Report: "Chubbs is the best boss: 5,000 likes!" Meng frowns. "Likes from who? Likes for what?"`),
    p('Bruno', 'cheer', `A big grey tabby guards the likes counter. "Bruno. Captain of the boss's crew. Five thousand likes don't lie."`),
    p(['muning'], 'think', `Under a table, a dark tabby with amber eyes is watching. "I'm Muning. I live here. I see everything," she whispers. "Ask him how many different cats pressed it."`),
  ],
  'bicutan-outro': [
    p('Bruno', 'dizzy', `Bruno finally checks. All 5,000 likes came from one cat pressing the button over and over. It was Chubbs.`),
    p(['muning', 'meng'], 'happy', `"Told you," says Muning. "A like isn't a vote." Meng nods. "You count things carefully. Come with us." Muning is already walking.`),
    p(['chubbs'], 'think', `Far away, in a hideout nobody can find, Chubbs reads Bruno's message: "Page one is wrong." He eats a fish treat. He tells himself it's fine.`),
    p(['muning'], 'think', `"The next page is at One Ayala," says Muning. "Glass building, lots of sun. There's a white cat there who never leaves the brightest spot."`),
  ],

  // ---------- 3. One Ayala ----------
  'oneayala-intro': [
    p(['meng'], 'think', `One Ayala is all glass and sunlight. A perfect place for a sunbeam. And, it turns out, for a bad spreadsheet.`),
    p(['meng'], 'dizzy', `The second page says: "Chubbs owns 300% of all sunbeams." Meng checks the sheet. The SUM added up the total row too. "Three hundred percent isn't even a thing," she mutters.`),
    p(['whitey'], 'purr', `And in the brightest sunbeam in the whole atrium, belly up, is a very familiar fluffy white cat.`),
    p(['whitey', 'meng'], 'love', `"Oh! Meng!" says Whitey, who visits Trisha's house on sunny days. "Here to steal my sunbeam?" "It's MY sunbeam you steal," says Meng. "Fix the sheet and I'll think about moving," says Whitey.`),
  ],
  'oneayala-outro': [
    p(['whitey'], 'happy', `Whitey stretches and rolls off the sunbeam. "You fixed the formula. Okay. I'll come. The sun is everywhere anyway."`),
    p(['whitey', 'orangina'], 'cheer', `"Where to next?" asks Orangina. Whitey points north. "On the way here I saw a giant screen at SM North EDSA. Thirty charts. All about Chubbs."`),
    p(['meng'], 'encourage', `So the census heads north, the long way up EDSA. Meng lets Whitey walk on the sunny side of the street.`),
  ],

  // ---------- 4. SM North EDSA ----------
  'smnorth-intro': [
    p(['meng'], 'think', `SM North EDSA is huge. In the middle stands the Alpha Dashboard: thirty charts, blinking numbers and, in giant letters, "BELLY SIZE: UP 12%!"`),
    p(['meng'], 'dizzy', `"What is this dashboard FOR?" asks Meng. Nobody knows. Not even the dashboard.`),
    p(['expen'], 'think', `Under the screen sits a huge, shaggy black cat. Meng knows him: the silent cat from the gate at home.`),
    p(['expen'], 'think', `"…Expen," he says. That's all. He points at the dashboard, then at Meng, and waits.`),
  ],
  'smnorth-outro': [
    p(['expen'], 'happy', `Meng cuts the dashboard down to the three numbers that actually matter. Expen blinks slowly. That's a cat smile.`),
    p(['expen'], 'think', `"…Live near your house," says Expen. "Saw the flyer. Followed you." Everyone looks behind them, suddenly nervous.`),
    p(['chubbs'], 'dizzy', `In his hideout, Chubbs gets another message: "Pages one, two and three: wrong." He eats two fish treats this time.`),
    p(['expen'], 'happy', `Expen points down the road to Cubao. "…Arcade. Next page." Then he joins the census. Nobody hears him walk.`),
  ],

  // ---------- 5. Gateway Mall Cubao ----------
  'cubao-intro': [
    p(['meng'], 'think', `Gateway Mall in Cubao is loud, bright and full of arcade music. Meng hates it immediately.`),
    p(['meng'], 'think', `The next page: "Thanks to Chubbs, the average Cubao cat naps 14 hours a day!" Meng asks five cats. Four nap two or three hours. One naps about forty.`),
    p(['daro', 'renji'], 'happy', `The forty-hour napper wakes up: all black, with tall ears. Next to him, a small orange cat is hugging a claw-machine prize and loudly eating his snack. "I'm Daro," he yawns. "This is my little brother Renji. That was my snack."`),
    p(['renji'], 'cheer', `"MEOW!" says Renji, very loudly, with his mouth full. "That means: beat us at the arcade and maybe we'll talk," says Daro.`),
  ],
  'cubao-outro': [
    p(['daro'], 'dizzy', `"One giant nap shouldn't speak for everyone," says Meng. "That's why you use the median." Daro yawns. "So I'm the outlier? Cool."`),
    p(['renji', 'meng'], 'love', `Renji gives Meng his claw-machine prize, a tiny plush fish. Meng says she doesn't want it. She keeps it.`),
    p(['daro', 'renji'], 'encourage', `"We heard the crew talking," says Daro. "Their next page is in Manila, at the National University library." "MEOW," says Renji, which means "and we're coming."`),
  ],

  // ---------- 6. National University Manila ----------
  'nu-intro': [
    p(['meng'], 'think', `National University Manila. Students everywhere, laptops everywhere and, somewhere, a lot of free laps.`),
    p(['lori'], 'purr', `Asleep on a student's lap in the library is the softest cat Meng has ever seen. "I'm Lori," she yawns. "I go wherever the laps are."`),
    p(['lori'], 'think', `Lori shows them the next page, printed in the computer lab: Chubbs' survey of NU cats, "100% agree with Chubbs." The script dropped every row where a cat said "no."`),
    p(['lori'], 'happy', `"I'd help you fix it," says Lori, "but this lap is very comfy. Convince me."`),
  ],
  'nu-outro': [
    p(['lori', 'whitey'], 'love', `"Fine," says Lori, stretching. "But I'm sitting on whoever's softest." That turns out to be Whitey. Whitey doesn't mind.`),
    p(['meng'], 'think', `Meng puts every row back. Only 3 out of 40 cats agree with Chubbs, and one of them is Chubbs.`),
    p(['lori'], 'sleep', `"The crew posted a vote list at PUP," Lori mumbles, already half asleep. "Big steps. Tall obelisk. Wake me when we're there."`),
  ],

  // ---------- 7. PUP Manila ----------
  'pup-intro': [
    p(['meng'], 'think', `PUP Manila. Big steps, a tall obelisk and a long list taped to the wall: "Cats who voted for Chubbs: 40."`),
    p(['meng'], 'dizzy', `Meng reads it. "Chubbs. chubbs. CHUBBS. Chubbs (with a space). C.H.U.B.B.S." The same cat, forty times.`),
    p(['marble'], 'sleep', `Under the list, curled up on a student's black bag, is a calico with stripy eyebrows and an orange collar. She's asleep, with a corner of the list in her mouth.`),
    p(['marble'], 'eat', `"I'm Marble," she mumbles, still chewing, eyes closed. "This bag is mine. This paper is mine. You want to clean the list? Beat me from right here."`),
  ],
  'pup-outro': [
    p(['marble'], 'eat', `Marble bites the duplicate names off the list, one by one. Thirty-nine chomps later, one name is left. "One vote," she yawns. "And he voted for himself."`),
    p(['marble', 'meng'], 'drowsy', `She opens her eyes halfway. Looks at the bag. Then at Meng. "Okay. I'll come. But somebody carries the bag." Tuxedo volunteers.`),
    p(['chubbs'], 'dizzy', `In his hideout, Chubbs reads: "Six pages wrong. The census cats are coming." He stops eating. For almost a minute.`),
    p(['marble'], 'sleep', `"The crew makes their charts in the park," Marble says from the bag. "Arroceros. By the river." Then she's asleep, and Tuxedo carries her all the way, very carefully.`),
  ],

  // ---------- 8. Arroceros Forest Park ----------
  'arroceros-intro': [
    p(['meng'], 'think', `Arroceros Forest Park is green and quiet, full of trees and birds, right by the Pasig river. It's also where Chubbs' crew draws its charts.`),
    p(['dost', 'intra'], 'think', `Two cats drop from a branch. Dost, sleek and black. Intra, half midnight and half marmalade. "Chubbs' crew," says Dost. "Night shift."`),
    p(['intra'], 'cheer', `Intra unrolls the next page: "Cats who love Chubbs vs cats who don't." The first bar towers over the second. Meng squints. 51 vs 49. The y-axis starts at 48.`),
    p(['meng'], 'dizzy', `"That chart is lying," says Meng. "Prove it," says Intra.`),
  ],
  'arroceros-outro': [
    p(['intra'], 'think', `Intra redraws the chart starting at zero. The two bars are almost the same height. "…Huh," she says.`),
    p(['dost'], 'think', `"He told us everyone loved him," says Dost quietly. "We never checked."`),
    p(['dost', 'intra'], 'encourage', `"We're not quitting the crew," says Intra. "We're just… coming with you. To check." Dost points across the street. "The next page is at Robinsons Manila. The yarn shop."`),
  ],

  // ---------- 9. Robinsons Manila ----------
  'robinsons-intro': [
    p(['sushi', 'bella'], 'happy', `Robinsons Manila, a short walk from the park. Its yarn shop has two cats. Sushi wears a little black cap. Bella is fluffy, grey and covered in loose threads.`),
    p(['bella'], 'think', `"Chubbs says his crew owns 2,000 balls of yarn," says Bella. "We only HAVE 200, and our supplier counts every ball. His query counted each one ten times."`),
    p(['sushi'], 'think', `"We're crocheting a blanket," says Sushi. "We need that yarn. And someone who speaks SQL to prove it's ours."`),
    p(['meng'], 'cheer', `Meng has never been more ready for anything in her life.`),
  ],
  'robinsons-outro': [
    p(['bella'], 'cheer', `"SELECT, FROM, WHERE," Bella repeats happily. "You filtered it perfectly!"`),
    p(['sushi', 'bella'], 'love', `They decide to finish the blanket on the road and give it to whoever needs it most at the end. They pick lilac. Meng pretends not to notice it's her favorite color.`),
    p(['chubbs'], 'dizzy', `In his hideout, Chubbs gets the news: eight pages wrong. He looks at the fish treat in his paw. He puts it back.`),
    p(['bella', 'sushi'], 'think', `"Our yarn supplier, Dyno, says the crew has been printing pages in her shop," says Bella. "Robinsons Galleria, in Ortigas. Let's go see her."`),
  ],

  // ---------- 10. Robinsons Galleria ----------
  'galleria-intro': [
    p(['meng'], 'think', `Robinsons Galleria in Ortigas. Cool air, quiet shops and a little craft store packed with baskets of yarn and bright pipe cleaners.`),
    p(['dyno'], 'think', `Sitting in front of the baskets is a very round white cat with a ginger head. She looks at Meng the way you'd look at a puddle. Then she sees Sushi and Bella. "Oh. You. Out of lilac again?"`),
    p('Kiko', 'cheer', `In the corner, a skinny cat with tiny glasses is typing very fast on a laptop. "Kiko. I write the Alpha Report," he says proudly. "Well, the AI writes it. I just ask nicely."`),
    p(['meng'], 'dizzy', `Meng reads the newest page: "97.3% of cats love Chubbs (Source: Cat Times, 2019)." There is no Cat Times. There was no survey. The AI made it all up.`),
    p(['dyno'], 'think', `"He's been printing that nonsense in my shop all week," says Dyno. "Fix it, and maybe I'll stop sitting on you."`),
  ],
  'galleria-outro': [
    p('Kiko', 'think', `Kiko checks every number against the real census. Not one is real. "So I check what it gives me," he says slowly. "Against real data. And I never paste private stuff into it." Meng nods. "Now you're an analyst."`),
    p(['dyno', 'bella'], 'love', `Dyno hands Bella a ball of the best lilac yarn. She had been saving it. "For the blanket," she says. "Don't make it weird." Then she heaves herself up to join the census. It takes a while.`),
    p('Kiko', 'happy', `"The numbers in my pages come from the Alpha Pipeline," says Kiko. "It runs out of SM Megamall, right next door."`),
  ],

  // ---------- 11. SM Megamall ----------
  'megamall-intro': [
    p(['meng'], 'think', `SM Megamall is so big it has its own weather. Somewhere inside, the Alpha Pipeline runs: cat counts go in one end, and the Alpha Report comes out the other.`),
    p(['meng'], 'dizzy', `Meng follows the pipe. 500 cats counted at the start. 120 at the end. Nobody tested a single step. The data just… escaped.`),
    p(['lily'], 'cheer', `"Escaped? That's my thing," says a Siamese cat sitting on top of the ice rink scoreboard, which should be impossible. "I'm Lily. I escape boxes, fences and bad pipelines."`),
    p(['lily'], 'happy', `"I know where your rows went," says Lily. "Catch me if you can." She vanishes, then waves from the other side of the rink.`),
  ],
  'megamall-outro': [
    p(['lily'], 'cheer', `Meng adds a check to every step: count in, count out. The missing rows turn up in a step that only kept cats who agreed with Chubbs.`),
    p(['lily', 'meng'], 'happy', `"I don't usually stay anywhere," says Lily. "But your group looks fun to escape with."`),
    p(['chubbs'], 'hungry', `In his hideout, Chubbs reads the newest message twice. Ten pages wrong. Only one left. For the first time in his life, he isn't hungry.`),
    p(['lily'], 'think', `"The last page is the forecast," says Lily. "It's at SM Mall of Asia, by the bay. And there's a fish cat there who knows where Chubbs hides."`),
  ],

  // ---------- 12. SM Mall of Asia ----------
  'moa-intro': [
    p(['orangina'], 'love', `SM Mall of Asia, by the bay. Wind, sunsets and the smell of fish. Orangina nearly faints with joy.`),
    p(['meng'], 'think', `The last city page: "Forecast: next year, Chubbs will own 1,000% of the bay." Someone took two good weeks and drew a straight line into the sky.`),
    p(['tilapia'], 'happy', `A striped cat by the fish stalls is counting. "I'm Tilapia. I follow the fish. And the fish don't follow straight lines."`),
    p(['tilapia'], 'cheer', `"Sales go up in summer and down in the rain. Everyone knows that. Except Chubbs." He grins. "Show me you know it, and I'll tell you where he's hiding."`),
  ],
  'moa-outro': [
    p(['tilapia'], 'happy', `"Seasons!" says Tilapia. "You get it. Most cats only look at last week."`),
    p(['tilapia', 'orangina'], 'eat', `Tilapia shares his best fish with Orangina. Orangina declares him a best friend instantly.`),
  ],
  tilapiaReveal: [
    p(['tilapia'], 'think', `"That's every page," says Tilapia. "Eleven pages, eleven mistakes, all fixed. The census is done. Now, a deal is a deal."`),
    p(['tilapia'], 'happy', `"His crew keeps carrying fish treats to a house up north, in Malabon. It belongs to a human named Ian. That's where Chubbs is hiding."`), // TODO(Ian): adjust
    p(['meng'], 'think', `Meng looks at the map. There's one stop left on the road: Ian's House, in Malabon. "Let's go," she says. "Everyone."`),
  ],

  // ---------- 13. Ian's House, Malabon (finale) ----------
  'ian-intro': [
    p(['meng'], 'think', `Ian's house in Malabon. The windows glow. Inside, someone has stacked fish treats into a tower. Chubbs' headquarters.`),
    p('Siopao', 'dizzy', `The rest of Chubbs' crew blocks the door, Siopao and Bruno in front. "Nobody gets to the boss!" Then they see how big Meng's party is. "…Okay, MOST of you can't get to the boss."`),
    p('Kiko', 'happy', `Behind them, Kiko is quietly holding the door open.`),
    p(['meng', 'orangina', 'tuxedo'], 'encourage', `Meng looks back at everyone she's met on the road, from Taguig all the way to the bay. Two old friends, a sunbeam thief and a whole city of new ones.`),
    p(['chubbs'], 'cheer', `On top of the treat tower sits Chubbs: notched ear, famous belly. "The Alpha Report is PERFECT!" he booms. "I own EVERYTHING!"`),
    p(['meng'], 'think', `Meng holds up the census. "You own one vote. Yours." The final duel begins.`),
  ],
  'ian-outro': [],
  ending: [
    p(['chubbs'], 'dizzy', `Chubbs slides off the treat tower. Fish treats everywhere. The Alpha Report flutters to the floor in pieces.`),
    p(['chubbs'], 'hungry', `"Fine," he mumbles. "I made it up. I just wanted everyone to come to me. Being the boss is lonely. And hungry."`),
    p(['meng', 'chubbs'], 'think', `Meng stares at him for a whole minute. Nobody blinks. Then she nudges a fish treat toward him with one paw. "…Truce?"`),
    p(['chubbs'], 'eat', `"Truce," says Chubbs, with his mouth full. Ian laughs and opens another bag.`), // TODO(Ian): adjust
    p(['sushi', 'bella'], 'love', `Sushi and Bella finish the last row of the lilac blanket, made from Dyno's yarn. Bella looks around at everyone. "Whoever needs it most," she says, and drapes it over Chubbs.`),
    p(['meng', 'orangina', 'tuxedo'], 'love', `When Trisha comes to take everyone home, she finds every cat piled together on Ian's couch. It's very heavy. It's very warm.`),
    p(['chubbs', 'meng'], 'love', `"Is there room for one more?" asks Chubbs. "Absolutely not," says Meng. Then she scoots over. The census is complete. 💜`),
  ],
};

/** The pages that show for this save (conditions applied). */
export const scenePages = (id: SceneId, s: AppState) => SCENES[id].filter((pg) => !pg.when || pg.when(s));

/** Story order, for replays. */
export const SCENE_ORDER: { id: SceneId; title: string }[] = [
  { id: 'prologue', title: "Prologue: Trisha's House" },
  { id: 'trisha-outro', title: 'The census begins' },
  ...(
    [
      ['bicutan', 'SM Bicutan'], ['oneayala', 'One Ayala'], ['smnorth', 'SM North EDSA'], ['cubao', 'Gateway Mall Cubao'],
      ['nu', 'National University Manila'], ['pup', 'PUP Manila'], ['arroceros', 'Arroceros Forest Park'], ['robinsons', 'Robinsons Manila'],
      ['galleria', 'Robinsons Galleria'], ['megamall', 'SM Megamall'], ['moa', 'SM Mall of Asia'],
    ] as [LocationId, string][]
  ).flatMap(([id, name]) => [
    { id: `${id}-intro` as SceneId, title: `${name}: arrival` },
    { id: `${id}-outro` as SceneId, title: `${name}: cleared` },
  ]),
  { id: 'tilapiaReveal', title: "Tilapia's secret" },
  { id: 'ian-intro', title: "Ian's House" },
  { id: 'ending', title: 'The census is complete' },
];

import type { CatId } from '../cats';
import type { Mood } from '../components/Mascot';
import type { AppState } from '../state';
import type { LocationId } from './storyWorld';

// Story Mode script: "The Great Cat Census". Every scene makes sense in any order.
// A page shows up to 3 cats, or one NPC by name. `when` hides a page unless it's true.
export type ScenePage = { text: string; mood?: Mood; cats: CatId[]; npc?: string; when?: (s: AppState) => boolean };
export type SceneId = 'prologue' | 'tilapiaReveal' | 'ending' | `${LocationId}-intro` | `${LocationId}-outro`;

const cleared = (id: LocationId) => (s: AppState) => !!s.storyMode?.locations?.[id]?.cleared;
const not = (f: (s: AppState) => boolean) => (s: AppState) => !f(s);
const cityCount = (s: AppState) =>
  Object.entries(s.storyMode?.locations ?? {}).filter(([id, l]) => id !== 'trisha' && id !== 'ian' && l?.cleared).length;

const p = (cats: CatId[] | string, mood: Mood, text: string, when?: ScenePage['when']): ScenePage =>
  typeof cats === 'string' ? { npc: cats, cats: [], mood, text, ...(when ? { when } : {}) } : { cats, mood, text, ...(when ? { when } : {}) };

export const SCENES: Record<SceneId, ScenePage[]> = {
  prologue: [
    p(['meng'], 'sleep', "Trisha's house is the quietest house in Taguig. Meng likes it that way."),
    p(['orangina'], 'eat', 'Orangina is in the pantry, testing snacks "for quality." Again.'),
    p(['tuxedo'], 'think', 'Tuxedo is in the hallway, politely lost. In his own home. Again.'),
    p(['expen'], 'think', "And sometimes a huge, shaggy black cat appears by the gate. He never says a word, and he's gone before anyone can ask his name."),
    p(['meng'], 'think', 'On very sunny days, Whitey visits. She takes the best sunbeam, gets her belly rubbed and leaves before Meng can complain. Today is cloudy. No Whitey.'),
    p(['chubbs'], 'cheer', 'Then a flyer slides under the door. On the cover is a huge cat with a notched ear and a famous belly: "THE ALPHA REPORT, by Chubbs."'),
    p(['meng'], 'dizzy', '"Chubbs owns 100% of Metro Manila\'s naps, snacks and sunbeams. All cats must report to Chubbs." There\'s a chart. The chart is terrible. Meng\'s eye twitches.'),
    p('Siopao', 'happy', 'A round cat is sitting at the gate. "I\'m Siopao, the boss\'s messenger. Nobody leaves until you agree the report is right."'),
    p(['meng'], 'think', 'Meng stretches, one paw at a time. "Let\'s see your numbers."'),
  ],
  'trisha-intro': [],
  'trisha-outro': [
    p('Siopao', 'dizzy', "Siopao rolls away and drops a crumpled map. Chubbs' crew has posted the Alpha Report all over the city: malls, parks and campuses."),
    p(['meng'], 'think', '"Bad data, all over my city," says Meng. "Somebody has to count the real numbers. Obviously, it\'s me."'),
    p(['orangina', 'tuxedo'], 'cheer', 'Orangina packs snacks. Tuxedo packs the map and holds it upside down. "I know exactly where we\'re going," he says. He doesn\'t.'),
    p(['meng', 'orangina', 'tuxedo'], 'encourage', 'And so the Great Cat Census begins.'),
  ],

  'bicutan-intro': [
    p(['tuxedo'], 'happy', '"SM Bicutan," says Tuxedo proudly. "Exactly where I meant to go." He meant to go somewhere else.'),
    p(['meng'], 'think', 'On the food court wall hangs a page of the Alpha Report: "Chubbs is the best boss: 5,000 likes!" Meng frowns. "Likes from who? Likes for what?"'),
    p('Bruno', 'cheer', 'A big grey tabby is guarding the likes counter. "Bruno. Captain of the boss\'s crew. Five thousand likes don\'t lie."'),
    p(['tuxedo'], 'think', 'Tuxedo raises a polite paw. "Excuse me. How many different cats pressed it?" Bruno goes very quiet.'),
  ],
  'bicutan-outro': [
    p('Bruno', 'dizzy', 'Bruno finally checks. All 5,000 likes came from one cat pressing the button over and over. It was Chubbs.'),
    p(['tuxedo'], 'cheer', '"A like isn\'t a vote," says Tuxedo. "It isn\'t even a good morning." Meng stares at him. "That was actually smart." Tuxedo glows.'),
    p(['meng', 'tuxedo', 'orangina'], 'happy', "Bruno runs off to report to the boss. Tuxedo leads the way out. It's the wrong way. Nobody minds."),
  ],

  'oneayala-intro': [
    p(['meng'], 'think', 'One Ayala is all glass and sunlight. A perfect place for a sunbeam. And, it turns out, for a bad spreadsheet.'),
    p(['meng'], 'dizzy', 'The Alpha Report says: "Chubbs owns 300% of all sunbeams." Meng checks the sheet. The SUM added up the total row too. "Three hundred percent isn\'t even a thing," she mutters.'),
    p(['whitey'], 'purr', 'And in the brightest sunbeam in the whole atrium, belly up, is a very familiar fluffy white cat.'),
    p(['whitey', 'meng'], 'love', '"Oh! Meng!" says Whitey. "Are you here to steal my sunbeam?" "It\'s MY sunbeam you steal," says Meng. "Only the best one," says Whitey. "Fix that sheet and I\'ll think about moving."'),
  ],
  'oneayala-outro': [
    p(['whitey'], 'happy', 'Whitey stretches and rolls off the sunbeam. "You fixed the formula. Okay. I\'ll come."'),
    p(['whitey', 'orangina'], 'cheer', '"On a trip? With us?" asks Orangina. "You never stay anywhere." "The sun is everywhere," says Whitey. "I can visit it on the way."'),
    p(['meng'], 'encourage', "Meng doesn't say she's glad. But she lets Whitey walk on the sunny side of the street."),
  ],

  'cubao-intro': [
    p(['meng'], 'think', 'Gateway Mall Cubao is loud, bright and full of arcade music. Meng hates it immediately.'),
    p(['meng'], 'think', 'The Alpha Report: "Thanks to Chubbs, the average Cubao cat naps 14 hours a day!" Meng asks five cats. Four nap two or three hours. One naps about forty.'),
    p(['daro', 'renji'], 'happy', 'The forty-hour napper wakes up: all black, with a chipped front tooth. Next to him, a small orange cat is hugging a claw-machine prize and loudly eating Daro\'s snack. "I\'m Daro. This is my little brother Renji. That was my snack."'),
    p(['renji'], 'cheer', '"MEOW!" says Renji, very loudly, with his mouth full. "That means: beat us at the arcade and maybe we\'ll talk," says Daro.'),
  ],
  'cubao-outro': [
    p(['daro'], 'dizzy', '"One giant nap shouldn\'t speak for everyone," says Meng. "That\'s why you use the median." Daro yawns. "So I\'m the outlier? Cool."'),
    p(['renji', 'meng'], 'love', 'Renji gives Meng his claw-machine prize, a tiny plush fish. Meng says she doesn\'t want it. She keeps it.'),
    p(['daro', 'renji'], 'encourage', '"As long as we stick together," says Daro, "we\'re fine. Renji, that\'s MY fish treat." "MEOW," says Renji. Now "together" just has a few more cats in it.'),
  ],

  'robinsons-intro': [
    p(['sushi', 'bella'], 'happy', 'Robinsons Manila in Ermita has a yarn shop, and the yarn shop has two cats. Sushi wears a little black cap. Bella is fluffy, grey and covered in loose threads.'),
    p(['bella'], 'think', '"Chubbs says his crew owns 2,000 balls of yarn," says Bella. "We only HAVE 200, and our supplier counts every ball. His query counted each one ten times."'),
    p(['sushi'], 'think', '"We\'re crocheting a blanket," says Sushi. "We need that yarn. And someone who speaks SQL to prove it\'s ours."'),
    p(['meng'], 'cheer', 'Meng has never been more ready for anything in her life.'),
  ],
  'robinsons-outro': [
    p(['bella'], 'cheer', '"SELECT, FROM, WHERE," Bella repeats happily. "You filtered it perfectly!"'),
    p(['sushi', 'bella'], 'love', 'They decide to finish the blanket on the road and give it to whoever needs it most at the end. They pick lilac. Meng pretends not to notice it\'s her favorite color.'),
    p(['orangina'], 'eat', 'Orangina tries a yarn ball. It is not a snack. She tests it anyway, for quality.'),
  ],

  'arroceros-intro': [
    p(['meng'], 'think', "Arroceros Forest Park is green and quiet, full of trees and birds, a short walk from Robinsons Manila and the bay. It's also the hideout of Chubbs' crew."),
    p(['dost', 'intra'], 'think', 'Two cats drop from a branch. Dost, sleek and black. Intra, half midnight and half marmalade. "Chubbs\' crew," says Dost. "Night shift."'),
    p(['intra'], 'cheer', 'Intra unrolls a chart: "Cats who love Chubbs vs cats who don\'t." The first bar towers over the second. Meng squints. 51 vs 49. The y-axis starts at 48.'),
    p(['meng'], 'dizzy', '"That chart is lying," says Meng. "Prove it," says Intra.'),
  ],
  'arroceros-outro': [
    p(['intra'], 'think', 'Intra redraws the chart starting at zero. The two bars are almost the same height. "…Huh," she says.'),
    p(['dost'], 'think', '"He told us everyone loved him," says Dost quietly. "We never checked."'),
    p(['dost', 'intra'], 'encourage', '"We\'re not quitting the crew," says Intra. "We\'re just… coming with you. To check."'),
    p(['meng'], 'happy', 'Meng nods. Checking is the best reason there is.'),
  ],

  'nu-intro': [
    p(['meng'], 'think', 'National University Manila. Students everywhere, laptops everywhere and, somewhere, a lot of free laps.'),
    p(['lori'], 'purr', 'Asleep on a student\'s lap in the library is the softest cat Meng has ever seen. "I\'m Lori," she yawns. "I go wherever the laps are."'),
    p(['lori'], 'think', 'Lori shows them a printout from the computer lab: Chubbs\' survey of NU cats, "100% agree with Chubbs." The script dropped every row where a cat said "no."'),
    p(['lori'], 'happy', '"I\'d help you fix it," says Lori, "but this lap is very comfy. Convince me."'),
  ],
  'nu-outro': [
    p(['lori', 'whitey'], 'love', '"Fine," says Lori, stretching. "But I\'m sitting on whoever\'s softest." That turns out to be Whitey. Whitey doesn\'t mind.', cleared('oneayala')),
    p(['lori', 'tuxedo'], 'love', '"Fine," says Lori, stretching. "But I\'m sitting on whoever\'s softest." That turns out to be Tuxedo. Tuxedo is too polite to say no.', not(cleared('oneayala'))),
    p(['meng'], 'think', 'Meng puts every row back. Only 3 out of 40 cats agree with Chubbs, and one of them is Chubbs.'),
    p(['lori'], 'sleep', 'Lori falls asleep before they even leave campus.'),
  ],

  'pup-intro': [
    p(['meng'], 'think', 'PUP Manila. Big steps, a tall obelisk and a long list taped to the wall: "Cats who voted for Chubbs: 40."'),
    p(['meng'], 'dizzy', 'Meng reads it. "Chubbs. chubbs. CHUBBS. Chubbs (with a space). C.H.U.B.B.S." The same cat, forty times.'),
    p(['marble'], 'sleep', "Under the list, curled up on a student's black bag, is a calico with stripy eyebrows and an orange collar. She's asleep, with a corner of the list in her mouth."),
    p(['marble'], 'eat', '"I\'m Marble," she mumbles, still chewing, eyes closed. "This bag is mine. This paper is mine. You want to clean the list? Beat me from right here."'),
  ],
  'pup-outro': [
    p(['marble'], 'eat', 'Marble bites the duplicate names off the list, one by one. Chomp. Chomp. Thirty-nine chomps later, one name is left. "One vote," she yawns. "And he voted for himself."'),
    p(['marble', 'meng'], 'drowsy', 'She opens one eye. Looks at the bag. Then at Meng. "Okay. I\'ll come. But somebody carries the bag." Tuxedo volunteers.'),
    p(['tuxedo', 'marble'], 'sleep', 'Marble is asleep on the bag before Tuxedo takes a single step. He carries her the whole way, very carefully, in the wrong direction.'),
  ],

  'smnorth-intro': [
    p(['meng'], 'think', 'SM North EDSA is huge. In the middle stands a giant screen: the Alpha Dashboard. Thirty charts. Blinking numbers. "BELLY SIZE: UP 12%!"'),
    p(['meng'], 'dizzy', '"What is this dashboard FOR?" asks Meng. Nobody knows. Not even the dashboard.'),
    p(['expen'], 'think', "The crowd goes quiet. A huge, shaggy cat is sitting under the screen. Meng knows him: the silent cat from the gate at home. Nobody saw him arrive."),
    p(['expen'], 'think', '"…Expen," he says. That\'s all. He points at the dashboard, then at Meng, and waits.'),
  ],
  'smnorth-outro': [
    p(['expen'], 'happy', "Meng cuts the dashboard down to the three numbers that actually matter. Expen blinks slowly. That's a cat smile."),
    p(['expen'], 'think', '"…Live near your house," says Expen. "Saw the flyer. Followed you." Everyone looks behind them, suddenly nervous.'),
    p(['expen'], 'happy', "He joins the census. Nobody hears him walk. Sometimes he's in front, sometimes he's behind. That's Expen."),
  ],

  'moa-intro': [
    p(['orangina'], 'love', 'SM Mall of Asia, by the bay. Wind, sunsets and the smell of fish. Orangina nearly faints with joy.'),
    p(['meng'], 'think', 'The Alpha Report: "Forecast: next year, Chubbs will own 1,000% of the bay." Someone took two good weeks and drew a straight line into the sky.'),
    p(['tilapia'], 'happy', 'A striped cat by the fish stalls is counting. "I\'m Tilapia. I follow the fish. And the fish don\'t follow straight lines."'),
    p(['tilapia'], 'cheer', '"Sales go up in summer and down in the rain. Everyone knows that. Except Chubbs." He grins. "Let\'s see if you know it."'),
  ],
  'moa-outro': [
    p(['tilapia'], 'happy', '"Seasons!" says Tilapia. "You get it. Most cats only look at last week."'),
    p(['tilapia', 'orangina'], 'eat', 'Tilapia shares his best fish with Orangina. Orangina declares him a best friend instantly.'),
    p(['tilapia'], 'think', '"Finish the census," says Tilapia. "Then I\'ll tell you where Chubbs is hiding."', (s) => cityCount(s) < 11),
  ],
  tilapiaReveal: [
    p(['tilapia'], 'think', '"The census is done," says Tilapia. "Every page of the Alpha Report is wrong. Now I\'ll tell you where he\'s hiding."'),
    p(['tilapia'], 'happy', '"His crew keeps carrying fish treats to a house up north in Malabon. It belongs to a human named Ian."'), // TODO(Ian): adjust
    p(['meng'], 'think', "Meng looks at the map. The last pin lights up: Ian's House, in Malabon."),
  ],

  'megamall-intro': [
    p(['meng'], 'think', 'SM Megamall is so big it has its own weather. Somewhere inside, Chubbs\' crew runs the "Alpha Pipeline": cat counts go in one end, and the Alpha Report comes out the other.'),
    p(['meng'], 'dizzy', 'Meng follows the pipe. 500 cats counted at the start. 120 at the end. Nobody tested a single step. The data just… escaped.'),
    p(['lily'], 'cheer', '"Escaped? That\'s my thing," says a Siamese cat sitting on top of the ice rink scoreboard, which should be impossible. "I\'m Lily. I escape boxes, fences and bad pipelines."'),
    p(['lily'], 'happy', '"I know where your rows went," says Lily. "Catch me if you can." She vanishes, then waves from the other side of the rink.'),
  ],
  'megamall-outro': [
    p(['lily'], 'cheer', 'Meng adds a check to every step: count in, count out. The missing rows turn up in a step that only kept cats who agreed with Chubbs.'),
    p(['lily', 'meng'], 'happy', '"I don\'t usually stay anywhere," says Lily. "But your group looks fun to escape with."'),
    p(['tuxedo', 'lily'], 'think', 'Tuxedo asks Lily for directions. She points every direction at once. Tuxedo thanks her warmly.'),
  ],

  'galleria-intro': [
    p(['meng'], 'think', 'Robinsons Galleria. Cool air, quiet shops and a little craft store packed with baskets of yarn and bright pipe cleaners.'),
    p(['dyno'], 'think', 'Sitting in front of the baskets is a very round white cat with a ginger head and half-closed eyes. She looks at Meng the way you\'d look at a puddle. "Dyno. My shop. Buy something or move."'),
    p('Kiko', 'cheer', 'In the corner, a skinny cat with tiny glasses is typing very fast on a laptop. "Kiko. I write the Alpha Report," he says proudly. "Well, the AI writes it. I just ask nicely."'),
    p(['meng'], 'dizzy', 'Meng reads the newest page: "97.3% of cats love Chubbs (Source: Cat Times, 2019)." There is no Cat Times. There was no survey. The AI made it all up.'),
    p(['dyno'], 'think', '"He\'s been printing that nonsense in my shop all week," says Dyno. "Fix it, and maybe I\'ll stop sitting on you."'),
  ],
  'galleria-outro': [
    p('Kiko', 'think', 'Kiko checks every number against the real census. Not one is real. "So I check what it gives me," he says slowly. "Against real data. And I never paste private stuff into it." Meng nods. "Now you\'re an analyst."'),
    p(['dyno'], 'think', 'Dyno heaves herself up. It takes a while. "I supply yarn to two crafters at Robinsons Manila," she says. "Sushi and Bella. Their blanket orders keep me in business. Always too much lilac."'),
    p(['sushi', 'bella'], 'love', '"DYNO!" Sushi and Bella rush over. "Our supplier!" Dyno pretends to be annoyed. She hands Bella a ball of the best lilac yarn. She had saved it.', cleared('robinsons')),
    p(['dyno'], 'happy', '"If you\'re heading to Robinsons Manila, I\'m coming. They\'re out of lilac. Again." She packs one ball of the best lilac yarn. She had been saving it.', not(cleared('robinsons'))),
    p(['dyno', 'orangina'], 'eat', 'Dyno joins the census. She walks very slowly. Orangina walks very slowly too, next to her, because Dyno has snacks.'),
  ],

  'ian-intro': [
    p(['meng'], 'think', "Ian's house in Malabon. The windows glow. Inside, someone has stacked fish treats into a tower. Chubbs' headquarters."),
    p('Siopao', 'dizzy', 'The rest of Chubbs\' crew blocks the door, Siopao and Bruno in front. "Nobody gets to the boss!" Then they see how big Meng\'s party is. "…Okay, MOST of you can\'t get to the boss."'),
    p('Kiko', 'happy', 'Behind them, Kiko is quietly holding the door open.', cleared('galleria')),
    p(['meng', 'orangina', 'tuxedo'], 'encourage', "Meng looks back at everyone she's met. Two old friends, a sunbeam thief and a whole city of new ones."),
    p(['chubbs'], 'cheer', 'On top of the treat tower sits Chubbs: notched ear, famous belly. "The Alpha Report is PERFECT!" he booms. "I own EVERYTHING!"'),
    p(['meng'], 'think', 'Meng holds up the census. "You own one vote. Yours." The final duel begins.'),
  ],
  'ian-outro': [],
  ending: [
    p(['chubbs'], 'dizzy', 'Chubbs slides off the treat tower. Fish treats everywhere. The Alpha Report flutters to the floor in pieces.'),
    p(['chubbs'], 'hungry', '"Fine," he mumbles. "I made it up. I just wanted everyone to come to me. Being the boss is lonely. And hungry."'),
    p(['meng', 'chubbs'], 'think', 'Meng stares at him for a whole minute. Nobody blinks. Then she nudges a fish treat toward him with one paw. "…Truce?"'),
    p(['chubbs'], 'eat', '"Truce," says Chubbs, with his mouth full. Ian laughs and opens another bag.'), // TODO(Ian): adjust
    p(['sushi', 'bella'], 'love', 'Sushi and Bella finish the last row of the lilac blanket, made from Dyno\'s yarn. Bella looks around at everyone. "Whoever needs it most," she says, and drapes it over Chubbs.'),
    p(['meng', 'orangina', 'tuxedo'], 'love', "When Trisha comes to take everyone home, she finds every cat piled together on Ian's couch. It's very heavy. It's very warm."),
    p(['chubbs', 'meng'], 'love', '"Is there room for one more?" asks Chubbs. "Absolutely not," says Meng. Then she scoots over. The census is complete. 💜'),
  ],
};

/** The pages that show for this save (conditions applied). */
export const scenePages = (id: SceneId, s: AppState) => SCENES[id].filter((pg) => !pg.when || pg.when(s));

/** Census order for the Story Draft shelf and replays. */
export const SCENE_ORDER: { id: SceneId; title: string }[] = [
  { id: 'prologue', title: "Prologue: Trisha's House" },
  { id: 'trisha-outro', title: 'The census begins' },
  ...(
    [
      ['bicutan', 'SM Bicutan'], ['oneayala', 'One Ayala'], ['cubao', 'Gateway Mall Cubao'], ['robinsons', 'Robinsons Manila'],
      ['arroceros', 'Arroceros Forest Park'], ['nu', 'National University Manila'], ['pup', 'PUP Manila'], ['smnorth', 'SM North EDSA'],
      ['moa', 'SM Mall of Asia'], ['megamall', 'SM Megamall'], ['galleria', 'Robinsons Galleria'],
    ] as [LocationId, string][]
  ).flatMap(([id, name]) => [
    { id: `${id}-intro` as SceneId, title: `${name}: arrival` },
    { id: `${id}-outro` as SceneId, title: `${name}: cleared` },
  ]),
  { id: 'tilapiaReveal', title: "Tilapia's secret" },
  { id: 'ian-intro', title: "Ian's House" },
  { id: 'ending', title: 'The census is complete' },
];

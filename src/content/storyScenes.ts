import type { StoryProp } from '../art/Props';
import type { CatId } from '../cats';
import type { Mood } from '../components/Mascot';
import type { AppState } from '../state';
import type { District, LocationId } from './storyWorld';

// Story Mode script: "The Great Date Chase".
// Trisha leaves Meng with a full bowl of food and goes on a date with Ian.
// Meng misses Trisha immediately and sets out with Orangina across Metro Manila's date spots to find them.
// At every stop, the local boss cat challenges Meng's data skills before joining her party and sharing the next date clue.
export type ScenePage = { text: string; mood?: Mood; cats: CatId[]; npc?: string; chapter?: District; /** things in the picture */ props?: StoryProp[]; /** this page is somewhere else */ place?: LocationId; when?: (s: AppState) => boolean };
export type SceneId = 'prologue' | 'reveal' | 'ending' | `${LocationId}-intro` | `${LocationId}-outro`;

const p = (cats: CatId[] | string, mood: Mood, text: string, props?: StoryProp[]): ScenePage => (typeof cats === 'string' ? { npc: cats, cats: [], mood, text, props } : { cats, mood, text, props });
const chapter = (d: District, cats: CatId[], mood: Mood, text: string): ScenePage => ({ chapter: d, cats, mood, text });

export const SCENES: Partial<Record<SceneId, ScenePage[]>> = {
  // ======================= AREA 1: TAGUIG =======================
  prologue: [
    chapter('taguig', ['meng'], 'sleep', `Meng is a house cat. Her favorite thing in the whole world is her human, Trisha. She would never admit it out loud.`),
    p(['meng'], 'think', `When Trisha works, Meng sits on her laptop because it's warm. That's how Meng learned spreadsheets: one paw on the keyboard, one eye on the numbers.`),
    p(['meng'], 'eat', `Today Trisha fills Meng's food bowl to the top and grabs her bag. "I'm going on a date with Ian! Be good, Meng—there's plenty of food here!" Meng swats her hand. Very softly.`),
    p(['meng'], 'think', `Ten minutes after the gate clicks shut, the house feels way too quiet. The couch is empty. The laptop is cold. Meng stares at the door. She misses Trisha already.`),
    p(['orangina', 'meng'], 'happy', `Orangina climbs in through the kitchen window. "You miss her, don't you?" Meng huffs: "I am conducting a location audit." Orangina grins: "Good! I know all of Trisha and Ian's date spots. Let's go!"`),
    p(['tuxedo'], 'cheer', `Right by the gate stands Tuxedo, holding a crooked flyer of date spots. "Excuse me! Everything's in one cell with no units—prove my flyer wrong, and I'll come help you look!"`),
  ],
  'trisha-intro': [],
  'trisha-outro': [
    p(['tuxedo'], 'happy', `Tuxedo looks at the tidy table. "Oh! One value per cell and real units—that makes so much more sense! Excuse me, may I join the search?"`),
    p(['orangina', 'tuxedo'], 'cheer', `Orangina packs emergency snacks while Tuxedo spots a food court stub near the gate. "SM Bicutan!" he says. "That's just down the road!"`),
    p(['meng', 'orangina', 'tuxedo'], 'encourage', `Meng straightens her lilac collar. "First stop: SM Bicutan. Let's find Trisha."`),
  ],

  // ---------- SM Bicutan: Muning ----------
  'bicutan-intro': [
    p(['meng'], 'think', `The food court of SM Bicutan. A huge sign hangs over the tables: "5,000 LIKES! Trisha and Ian are definitely still here!"`),
    p(['muning'], 'think', `Under a table sits a dark tabby with amber eyes. "I'm Muning. I see everything in this food court. If you want to know where your humans went, tell me what's wrong with that sign."`),
  ],
  'bicutan-outro': [
    p(['muning'], 'happy', `"Five thousand clicks from one paw," says Muning with a slow blink. "Not five thousand cats. You really know your data."`),
    p(['muning', 'meng'], 'encourage', `Muning steps out from under the table. "I saw them share fries right here, then catch a ride straight to One Ayala. I'm coming along to see how this ends!"`),
  ],

  // ======================= AREA 2: MAKATI =======================
  'oneayala-intro': [
    chapter('makati', ['meng'], 'think', `One Ayala: tall glass walls and bright sunbeams everywhere. In the warmest patch of sunlight lies a fluffy white cat.`),
    p(['whitey'], 'purr', `"Meng!" says Whitey, waving one paw. "My spreadsheet says Trisha and Ian spent 300% of the afternoon here—so they can't have left yet! Prove me wrong if you want a clue."`),
    p(['meng'], 'dizzy', `Meng inspects the bottom row. "Your SUM included the total row. Three hundred percent of an afternoon is three afternoons."`),
  ],
  'oneayala-outro': [
    p(['whitey'], 'happy', `Whitey stretches from nose to tail. "Oops! One hundred percent—and they already crossed the walkway toward Ayala Triangle!"`),
    p(['whitey', 'meng'], 'love', `"I'm coming with you," says Whitey. "Any cat who walks all the way to Makati for her human deserves backup."`),
  ],

  // ---------- Ayala Triangle: Panda ----------
  'ayalatriangle-intro': [
    p(['meng'], 'think', `Ayala Triangle: shady trees, granite benches, and office workers eating lunch on the grass.`),
    p(['panda'], 'sleep', `An enormous white-and-black cat with a yellow bee collar opens one sleepy eye. "Panda. My VLOOKUP says they ordered fifty lunches here. Beat my lookup and I'll tell you where they went."`),
    p(['meng'], 'dizzy', `"Approximate match?" asks Meng. "You pulled every lunch order in Makati!"`),
  ],
  'ayalatriangle-outro': [
    p(['panda'], 'happy', `With an exact match, it's just two iced coffees and a pastry. Panda slowly stands up, his little bee bell jingling.`),
    p(['panda', 'meng'], 'encourage', `"They dropped a bus ticket stub for SM Mall of Asia," says Panda. "I'll come too. Just… walk slowly."`),
  ],

  // ======================= AREA 3: PASAY =======================
  'moa-intro': [
    chapter('pasay', ['orangina'], 'love', `SM Mall of Asia, right by Manila Bay. Sea breeze, sunset light, and the smell of grilled fish. Orangina looks ready to move in.`),
    p(['tilapia'], 'cheer', `A striped tabby stands beside a fish bucket with a giant chart. "Tilapia! Two sunset photos in a row—draw the line forward and they'll stay by the bay for 1,000 hours! Challenge my forecast!"`),
    p(['meng'], 'dizzy', `"That's not a forecast," says Meng. "That's a wish with a ruler."`),
  ],
  'moa-outro': [
    p(['tilapia'], 'happy', `"Fair point! You can't draw a 1,000-hour trend from two photos," laughs Tilapia. "Ian snapped a sunset picture of Trisha, then they headed east toward SM Megamall."`),
    p(['tilapia', 'meng'], 'encourage', `Tilapia picks up his bucket. "Count me in! Fresh fish power for the road."`),
  ],

  // ======================= AREA 4: ORTIGAS =======================
  'megamall-intro': [
    chapter('ortigas', ['meng'], 'think', `SM Megamall: so huge it practically has its own weather. Above the ice rink, a blue-eyed Siamese waves from the scoreboard.`),
    p(['lily'], 'cheer', `"Hi, I'm Lily! The mall register says 500 visitors went in and only 120 came out—so maybe your humans are still stuck inside! Find the missing rows and I'll join you!"`),
  ],
  'megamall-outro': [
    p(['lily', 'meng'], 'cheer', `Meng checks the counts at every step and catches the filter that dropped half the rows. "There's their exit scan!"`),
    p(['lily'], 'love', `Lily hops down gracefully. "I saw them head right next door to Robinsons Galleria! Lead the way!"`),
  ],

  // ---------- Robinsons Galleria: Dyno ----------
  'galleria-intro': [
    p(['meng'], 'think', `Robinsons Galleria, right beside a cozy craft shop overflowing with colorful yarn baskets.`),
    p(['dyno'], 'think', `A very round, unimpressed white cat with a ginger ear sits by the door. "Dyno. My AI chatbot says it's 97.3% sure they're still here. Source: Cat Times, 2019. Prove it wrong."`),
    p(['meng'], 'dizzy', `"Cat Times doesn't exist," says Meng. "Let's check the actual shop receipts."`),
  ],
  'galleria-outro': [
    p(['dyno'], 'happy', `Dyno glances at the real receipt. "Hm. Always verify AI against real data. Fine—they bought lilac yarn to make a toy for a calico cat, then walked to Bridgetowne."`),
    p(['dyno', 'meng'], 'love', `Meng's ears perk up. "Lilac? That's… a completely average color." Dyno waddles along behind them.`),
  ],

  // ---------- Bridgetowne: Bridge ----------
  'bridgetowne-intro': [
    p(['meng'], 'think', `Bridgetowne: a wide, bright bridge spanning the river, glowing with late-afternoon light.`),
    p(['bridge'], 'think', `A big dark-brown tomcat with green eyes sits squarely in the middle. "Bridge. Nobody crosses without saying hi—and my formula says =IF(couples>0, 'still here', 'still here'). Fix it!"`),
  ],
  'bridgetowne-outro': [
    p(['bridge'], 'love', `With a real second branch, the bridge log updates cleanly. Bridge gives Meng a slow blink and Orangina a head bump.`),
    p(['bridge', 'meng'], 'happy', `"They both stopped to pet me," says Bridge proudly. "Then they headed north to Gateway Mall Cubao. Let's go!"`),
  ],

  // ======================= AREA 5: QUEZON CITY =======================
  'cubao-intro': [
    chapter('qc', ['meng'], 'think', `Gateway Mall in Cubao: neon lights, arcade music, and claw machines humming away.`),
    p(['renji'], 'cheer', `"MEOW! I'm Renji! My arcade poster says couples spend TEN HOURS at the claw machines on average! Beat my stats quiz and I'll tell you what Ian won for Trisha!"`),
    p(['meng'], 'think', `Meng checks the raw numbers: four short games and one giant outlier. "Time to introduce you to the median."`),
  ],
  'cubao-outro': [
    p(['renji'], 'love', `"Median is way better!" shouts Renji. "Ian won a tiny plush calico cat for Trisha! Then they walked over to Quezon Memorial Circle—where my big brother Daro is napping!"`),
    p(['renji', 'meng'], 'cheer', `Renji bounces ahead. "MEOW! Let's go get Daro!"`),
  ],

  // ---------- Quezon Memorial Circle: Daro ----------
  'qccircle-intro': [
    p(['meng'], 'think', `Quezon Memorial Circle: wide green lawns, the towering monument, and ice cream carts ringing their bells.`),
    p(['daro'], 'sleep', `Under the monument sits a calm black cat with copper eyes. "Daro. Folks say ice cream sales jumped because I napped here. Show me the real reason, and I'll point you onward."`),
  ],
  'qccircle-outro': [
    p(['daro', 'renji'], 'love', `Correlation isn't causation—it's just a sunny afternoon! Renji tackles Daro in a joyful fluff pile.`),
    p(['daro'], 'happy', `"Saw them sharing mango ice cream," says Daro calmly. "Then they crossed over to Ninoy Aquino Parks and Wildlife. Let's go, little brother."`),
  ],

  // ---------- Ninoy Aquino Parks and Wildlife: Pastilan ----------
  'wildlife-intro': [
    p(['meng'], 'think', `Ninoy Aquino Parks and Wildlife: tall trees, shady benches, and a peaceful turtle pond.`),
    p(['pastilan'], 'sleep', `Curled up like a tiny shell sits a sweet white-and-orange cat. "Mm… Pastilan. The park log gave me ID 7—the same ID as a turtle—so it logged Trisha's cat photo as a turtle! Fix the key!"`),
  ],
  'wildlife-outro': [
    p(['pastilan'], 'happy', `With unique primary keys, Pastilan is officially a cat again! She uncurls with a happy purr.`),
    p(['pastilan', 'meng'], 'love', `"They sat on that bench and talked about getting milk tea at SM Fairview," says Pastilan. "I'd love to come along!"`),
  ],

  // ---------- SM Fairview: Yellow ----------
  'fairview-intro': [
    p(['meng'], 'think', `SM Fairview up north. A passing drizzle makes the pavement shine under the mall lights.`),
    p(['yellow'], 'think', `In a quiet corner peeks out a shy pale ginger tabby. "…Yellow. An automated script keeps re-logging their check-in every hour, so I can't tell when they left. Can you fix it?"`),
  ],
  'fairview-outro': [
    p(['yellow'], 'happy', `Meng adds an opt-out check and a clean run log. The duplicate check-ins stop right away.`),
    p(['yellow', 'meng'], 'love', `Yellow pads quietly over to Meng's side. "They waited out the rain, then rode south to TriNoma. …I'll walk with you."`),
  ],

  // ---------- TriNoma: Scout ----------
  'trinoma-intro': [
    p(['meng'], 'think', `TriNoma's breezy rooftop garden, filled with leafy paths, planters, and cozy benches.`),
    p(['scout'], 'cheer', `"Hi! Hi! I'm Scout! I ran a SQL join on the rooftop visitors, and it paired EVERYBODY with Trisha and Ian! Spot what's missing in my query!"`),
    p(['meng'], 'dizzy', `"You forgot the ON clause," says Meng. "Even that flower pot matched!"`),
  ],
  'trinoma-outro': [
    p(['scout'], 'love', `With a proper JOIN condition, the trail narrows right down. Scout head-bumps everyone, plus the flower pot.`),
    p(['scout', 'meng'], 'cheer', `"I scouted ahead! They crossed the footbridge straight into SM North EDSA! Follow me!"`),
  ],

  // ---------- SM North EDSA: Expen ----------
  'smnorth-intro': [
    p(['meng'], 'think', `SM North EDSA: glowing escalators and a giant screen flashing thirty colorful charts at once.`),
    p(['expen'], 'think', `Under the screen sits Expen—the huge, silent, fluffy black Maine Coon from Meng's neighborhood. "…Expen," he says, tapping the cluttered dashboard. "Find what matters."`),
  ],
  'smnorth-outro': [
    p(['meng'], 'think', `Meng strips away the vanity charts until one clean KPI remains: they already headed out twenty minutes ago.`),
    p(['expen'], 'happy', `Expen blinks slowly and points south toward Manila. "…España. Food." Then he pads silently beside Meng.`),
  ],

  // ======================= AREA 6: MANILA =======================
  'fusion-intro': [
    chapter('manila', ['orangina'], 'love', `Fusion Alley in España: sizzling street food stalls, warm string lights, and students laughing over dinner.`),
    p(['mendiola'], 'cheer', `A big-eared grey-and-white tabby hops onto a canteen table. "Mendiola! I've got a 47-slide deck about where your humans ate—trim it down to the real takeaway!"`),
  ],
  'fusion-outro': [
    p(['mendiola'], 'happy', `"One clear headline, one chart, best part first—now THAT'S a story!" says Mendiola.`),
    p(['mendiola', 'meng'], 'encourage', `"They grabbed street snacks here and talked about strolling past National University Manila. Let's roll!"`),
  ],

  // ---------- National University Manila: Lori ----------
  'nu-intro': [
    p(['meng'], 'think', `National University Manila: quiet library steps, study benches, and laptops glowing everywhere.`),
    p(['lori'], 'purr', `A sweet white-and-ginger cat rolls onto her back. "I'm Lori! My pandas script says 100% of campus cats saw them stay—wait, did it drop every 'no' row? Help me fix it!"`),
  ],
  'nu-outro': [
    p(['lori'], 'love', `Putting the 'no' rows back gives the true story. "Trisha gave me the best chin scritches before they walked to PUP Manila!"`),
    p(['lori', 'whitey'], 'happy', `Lori hops along happily beside Whitey. "More friends means more laps!"`),
  ],

  // ---------- PUP Manila: Marble ----------
  'pup-intro': [
    p(['meng'], 'think', `PUP Manila: wide stone steps, the tall obelisk, and campus bags lined up by the benches.`),
    p(['marble'], 'sleep', `Curled on a student's bag sits a sleepy calico chewing a paper corner. "Marble… forty witnesses say they're here. Well, 'Chubbs', 'chubbs', 'CHUBBS'… clean the list."`),
  ],
  'pup-outro': [
    p(['marble'], 'eat', `Trimming spaces and fixing case turns 40 duplicates into 1 clean row. Marble yawns proudly.`),
    p(['marble', 'tuxedo'], 'drowsy', `"They dropped a receipt for Robinsons Manila," she mumbles. "I'm coming… if someone carries the bag." Tuxedo bows politely.`),
  ],

  // ---------- Robinsons Manila: Bella ----------
  'robinsons-intro': [
    p(['bella'], 'think', `The cozy yarn shop inside Robinsons Manila, lined wall-to-wall with soft pastel yarn balls.`),
    p(['bella'], 'cheer', `"I'm Bella! My SQL query says Trisha and Ian bought 2,000 yarn balls—which is impossible! Fix my duplicate join and I'll tell you what they really bought!"`),
  ],
  'robinsons-outro': [
    p(['bella'], 'love', `"COUNT DISTINCT! Much better!" smiles Bella. "They bought a huge bag of fancy cat treats—Trisha said 'Meng is going to love these'—and walked toward Luneta Park!"`),
    p(['bella', 'meng'], 'happy', `Meng pretends not to hear. Her tail swishes happily anyway.`),
  ],

  // ---------- Luneta Park: Dost ----------
  'luneta-intro': [
    p(['meng'], 'think', `Luneta Park at dusk: glowing lamp posts, wide lawns, and a cool breeze rolling in from the bay.`),
    p(['dost'], 'think', `A sleek black cat with tall ears steps out of the shadows. "Dost. My park log says April comes before January—someone sorted the months A to Z! Fix the timeline."`),
  ],
  'luneta-outro': [
    p(['dost'], 'happy', `With the dates in real chronological order, the trail is crystal clear. Dost nods approvingly.`),
    p(['dost', 'tilapia'], 'encourage', `"Saw them watching the park lights, then heading into SM Manila," says Dost. "Let's go."`),
  ],

  // ---------- SM Manila: Sushi ----------
  'smmanila-intro': [
    p(['sushi'], 'think', `The craft corner at SM Manila, where a white cat with a black cap is crocheting at lightning speed.`),
    p(['sushi', 'bella'], 'cheer', `"Bella! And Meng! My retention report says 100% of couples stay at the mall forever—wait, I only counted people still inside! Help me fix survivorship bias!"`),
  ],
  'smmanila-outro': [
    p(['sushi'], 'happy', `"Counting from the start fixes everything!" says Sushi. "They grabbed iced coffee and walked right over to Arroceros Forest Park!"`),
    p(['sushi', 'bella'], 'love', `Sushi packs his crochet hook and joins the squad.`),
  ],

  // ---------- Arroceros Forest Park: Intra ----------
  'arroceros-intro': [
    p(['meng'], 'think', `Arroceros Forest Park: a hidden pocket of tall trees and birdsong right beside the Pasig River.`),
    p(['intra'], 'think', `A split-face tortoiseshell drops neatly from a branch. "Intra. Look at this bar chart: 51 vs 49, y-axis starting at 48. Prove it's misleading and I'll tell you where they went."`),
  ],
  'arroceros-outro': [
    p(['intra'], 'happy', `Redrawn from zero, the bars tell the honest truth. Intra gives Meng a respectful nod.`),
    p(['intra', 'meng'], 'encourage', `"Saw them walking straight to the National Museum," says Intra. "We're close—I can feel it."`),
  ],

  // ---------- National Museum: Siopao ----------
  'museum-intro': [
    p(['meng'], 'think', `The National Museum: quiet marble halls, tall columns, and warm light across the polished floor.`),
    p(['siopao'], 'cheer', `A round white tomcat with a ginger cap stands in front of a wall full of notes. "Siopao here! Please don't look at it. Well, look at it. But politely."`),
    p(['siopao'], 'think', `"Someone posted a wall of private date sightings here without asking anyone. Help me clear it up with proper data ethics, and I'll tell you what I saw. A deal is a deal!"`),
  ],
  'museum-outro': [
    p(['siopao'], 'happy', `The wall comes down, note by note. "Privacy first," says Siopao, tucking a blank flyer behind his ear. "A deal is a deal. I'm coming with you!"`),
    p(['siopao', 'meng'], 'think', `"I saw them stand right here, in front of the biggest painting," says Siopao. "They laughed the whole time. Then a receipt fell out of his pocket." He holds it out with both paws.`),
  ],
  reveal: [
    p(['meng', 'siopao'], 'think', `Meng lays everything out on the marble floor: every stub, every timestamp and every receipt she collected across Metro Manila. In order. Of course in order.`),
    p(['meng'], 'cheer', `"Look at the last timestamp!" says Meng. "Their date isn't at another mall. They went back to Ian's House in Malabon for dinner!"`),
    p(['orangina', 'siopao'], 'eat', `"Dinner?" say Orangina and Siopao, at exactly the same time.`),
    p(['meng', 'orangina'], 'encourage', `Meng's tail shoots straight up. "Malabon! Trisha, here we come!"`),
  ],

  // ======================= AREA 7: MALABON =======================
  'ian-intro': [
    chapter('malabon', ['meng', 'orangina'], 'think', `Ian's house in Malabon in the evening. Warm light glows from the window, and the clack of a keyboard drifts out to the street.`),
    p(['chubbs'], 'cheer', `Sitting right on top of a giant treat tower by the gate is Chubbs—big, round, all orange, with a notched ear. "Hold it! Nobody marches up to Ian's gate without beating my data challenges!"`),
    p(['meng', 'chubbs'], 'encourage', `"Step aside, Chubbs," says Meng. "My human is inside, and I walked across all of Metro Manila to see her!" Chubbs grins: "Show me what you learned!"`),
  ],
  'ian-outro': [],
  ending: [
    p(['chubbs'], 'dizzy', `The treat tower tumbles into a shower of crunchy fish snacks. Chubbs lands softly and laughs. "Okay, okay! You really ARE Trisha's cat! Go on in!"`),
    p(['meng'], 'think', `The front door swings open. Inside, Ian is at his desk coding—and sitting right beside him is Trisha, holding a tiny plush calico and a bag of lilac yarn!`, ['laptop']),
    p(['meng'], 'purr', `"MENG?!" Trisha gasps, dropping everything to scoop Meng up. "How did you follow us all the way to Malabon?!" Meng doesn't swat—she buries her face under Trisha's chin and purrs as loudly as she can.`),
    p(['orangina', 'chubbs'], 'eat', `Ian laughs and looks out at the whole squad of cats waiting at the gate. "Looks like you brought half of Metro Manila with you!" He opens every treat bag in the kitchen.`),
    p(['meng', 'orangina', 'chubbs'], 'love', `Everyone shares snacks. On the desk, Ian's laptop glows with something he has been building for Trisha. "Not yet," he says, and closes it with a grin. "I'll show you at Lakeshore."`, ['laptop']),
    p(['meng'], 'sleep', `On the ride home, Meng curls up tightly in Trisha's lap with her new plush toy. Next morning, Trisha says "Good morning, Meng!"—and Meng swats her hand. Very, very softly. 💜`),
  ],

  // ======================= EXTRA MAP: LAKESHORE (Trisha and Ian, Tori and Motmot) =======================
  'lakeshore-intro': [
    chapter('lakeside', ['meng'], 'happy', `A week later, Trisha puts the cat carrier on the floor. "Ian and I are going to Lakeshore, Meng. And this time, you're coming with us." Meng walks in all by herself. She will deny it later.`),
    p(['meng'], 'purr', `Lakeshore in the afternoon: a white lighthouse, a breezy boardwalk, and the smell of fresh coffee. Trisha and Ian pick a bench by the water. She opens her notebook. He opens his laptop. Their shoulders touch.`, ['bench', 'laptop', 'notebook']),
    p(['tori', 'motmot'], 'love', `On the next bench sit two cats Meng has never met: a beautiful calico with gold-rimmed glasses and a notebook, and a shaggy orange cat leaning on her. Meng looks at the cats. Then at Trisha and Ian. Then at the cats again.`, ['bench', 'notebook']),
    p(['tori', 'motmot'], 'happy', `"I'm Tori! I'm going to be a data analyst," says the calico. "And I'm Motmot. I code," says the orange cat, to a lamp post. Tori gently turns him around.`),
    p(['tori'], 'think', `"We wrote down every date we ever had here," says Tori. "15 mins, 2 hours, 120 pesos… But the total makes no sense. If you can find out why, we'll come with you. Both of us. We only come together."`, ['bench', 'notebook']),
    p(['meng'], 'dizzy', `Meng squints at the page. "Minutes, hours, and pesos in the SAME column? You can't add coffee prices to walks!"`),
  ],
  'lakeshore-outro': [
    p(['tori', 'motmot'], 'cheer', `Tori rules three neat columns: minutes, pesos, and one row per date. Motmot walks across his keyboard once, and the total appears. "It works! I don't know why!" Tori knows why. She wrote it down.`, ['laptop']),
    p(['meng'], 'think', `On the other bench, Ian turns his laptop around. "I made you something," he says. An app, full of tiny lessons and cats. "So you can become a data analyst. A little every day."`, ['bench', 'laptop']),
    p(['meng'], 'purr', `Trisha scrolls. She finds a calico cat with a lilac collar, and then she can't read any further, because she is hugging him. Meng sits down on both of their laps at once. It takes some planning.`, ['bench']),
    p(['tori', 'motmot'], 'love', `Tori leans on Motmot. Motmot leans on Tori. Two cats that suspiciously look like Ian and Trisha. "We're coming with you," they say, at the same time.`, ['bench']),
    p(['meng', 'tori', 'motmot'], 'happy', `The lighthouse turns on. Trisha, Ian, Meng and two new friends walk home along the water, slowly. Today nobody has to look for anybody. 💜`),
  ],
};

/** The pages that show for this save (conditions applied). */
export const scenePages = (id: SceneId, s: AppState): ScenePage[] => (SCENES[id] ?? []).filter((pg) => !pg.when || pg.when(s));

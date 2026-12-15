import type { CatId } from '../cats';
import type { Mood } from '../components/Mascot';
import type { AppState } from '../state';
import type { LocationId } from './storyWorld';

// Story Mode script: "The Great Cat Rescue". Meng, a house cat who loves her human Trisha, sets out with
// Orangina (her frenemy from next door) and Tuxedo (the guest who always wants to play) to rescue every cat
// Chubbs' crew is keeping around Metro Manila. One road, played in order (see LOCATIONS in storyWorld.ts):
// every outro points to the next place. A page shows up to 3 cats, or one crew NPC by name.
// `when` hides a page unless it's true.
export type ScenePage = { text: string; mood?: Mood; cats: CatId[]; npc?: string; when?: (s: AppState) => boolean };
export type SceneId = 'prologue' | 'reveal' | 'ending' | `${LocationId}-intro` | `${LocationId}-outro`;

const p = (cats: CatId[] | string, mood: Mood, text: string, when?: ScenePage['when']): ScenePage =>
  typeof cats === 'string' ? { npc: cats, cats: [], mood, text, ...(when ? { when } : {}) } : { cats, mood, text, ...(when ? { when } : {}) };

export const SCENES: Record<SceneId, ScenePage[]> = {
  // ---------- 1. Trisha's House, Taguig ----------
  prologue: [
    p(['meng'], 'sleep', `Meng is a house cat, and her favorite thing in the whole world is her human, Trisha.`),
    p(['meng'], 'think', `Every morning Trisha says "Good morning, Meng!" Every morning Meng swats her hand. But when Trisha falls asleep on the couch, Meng curls up on her feet. Quietly. So nobody sees.`),
    p(['tuxedo'], 'cheer', `Knock knock. It's Tuxedo, Trisha's favorite guest, white mittens freshly cleaned. "Good morning! Is it play time? It feels like play time."`),
    p(['orangina'], 'eat', `Then Orangina, the orange cat from next door, climbs in through the kitchen window. Meng's frenemy. Chief snack inspector. She is already chewing something of Meng's.`),
    p(['orangina', 'meng'], 'hungry', `She sits at Trisha's feet and meows her best sad meow until Trisha gives her a little food. Trisha always gives in. Meng is outraged. Every single time.`),
    p(['orangina', 'meng'], 'think', `"No time for snacks," says Orangina, which is a first. "Cats are going missing all over Metro Manila. Chubbs' crew is rounding them up. Whitey hasn't been in her sunbeam all week."`),
    p('Siopao', 'happy', `A round cat appears at the gate with a stack of flyers. "I'm Siopao, from Chubbs' crew. Every cat in the city is joining. Sign here."`),
    p(['meng'], 'dizzy', `Meng reads the flyer. Everything is crammed into one line, and nothing has units. "This isn't a deal," she says. "This is a mess."`),
    p(['orangina', 'meng'], 'encourage', `"So," says Orangina. "An adventure? We rescue every cat, you and me. Unless you're scared." Meng looks at Trisha, asleep on the couch. Then she turns to Siopao.`),
  ],
  'trisha-intro': [],
  'trisha-outro': [
    p('Siopao', 'dizzy', `Siopao drops his flyers and a crumpled map. Twenty-one places are circled, all over the city. "Each one has a cat the crew is keeping. And a captain who won't let them go."`),
    p(['meng'], 'love', `Meng curls up on Trisha's feet one last time. "I'll be back by dinner," she whispers. "With everyone."`),
    p(['orangina', 'tuxedo'], 'cheer', `Orangina asks Trisha for one more snack for the road, and gets it. Tuxedo packs a ball of yarn. "Is this a game?" he asks. "It's a rescue," says Meng. "Best game ever," says Tuxedo.`),
    p(['meng', 'orangina', 'tuxedo'], 'encourage', `The first circle on the map is close: SM Bicutan, just down the road.`),
  ],

  // ---------- 2. SM Bicutan: Muning ----------
  'bicutan-intro': [
    p(['meng'], 'think', `SM Bicutan's food court. On the wall hangs a sign: "5,000 likes! Everyone wants Muning in the crew!"`),
    p('Bruno', 'cheer', `A big grey tabby guards the likes counter. "Bruno. Crew captain. Muning stays with the crew. Five thousand likes don't lie."`),
    p(['muning'], 'think', `Under a table, a dark tabby with amber eyes whispers. "I'm Muning. I live here. I see everything. Ask him how many different cats pressed that button."`),
  ],
  'bicutan-outro': [
    p('Bruno', 'dizzy', `Bruno checks. All 5,000 likes came from one paw. His.`),
    p(['muning'], 'happy', `"A like isn't a vote," says Muning, stepping out from under the table. "Thank you. I'm free." She joins the rescue. Nobody hears her walk.`),
    p(['muning'], 'think', `"They took Tilapia to the bay," she says. "SM Mall of Asia. I saw them carry his fish bucket."`),
  ],

  // ---------- 3. SM Mall of Asia: Tilapia ----------
  'moa-intro': [
    p(['orangina'], 'love', `SM Mall of Asia, by the bay. Wind, sunsets and the smell of fish. Orangina nearly faints with joy.`),
    p('Pancit', 'cheer', `A sandy tabby captain stands by the fish stalls. "Pancit. Our forecast says fish sales grow 1,000% next year. So Tilapia fishes for the crew. Forever."`),
    p(['tilapia'], 'think', `A striped cat by the stall sighs. "I'm Tilapia. I follow the fish. And the fish don't follow straight lines."`),
  ],
  'moa-outro': [
    p(['tilapia'], 'happy', `"Seasons!" says Tilapia. "Up in summer, down in the rain. You get it. That deal is done."`),
    p(['tilapia', 'orangina'], 'eat', `Tilapia shares his best fish with Orangina. She declares him a best friend instantly.`),
    p(['tilapia'], 'think', `"Next is Makati," he says. "One Ayala. They've got Whitey stuck in a sunbeam."`),
  ],

  // ---------- 4. One Ayala: Whitey ----------
  'oneayala-intro': [
    p(['meng'], 'think', `One Ayala is all glass and sunlight. In the brightest sunbeam lies a very familiar fluffy white cat.`),
    p(['whitey'], 'purr', `It's Whitey, the cat who once wandered into Trisha's house and simply lay down in the sunbeam. "Meng! I can't leave. I owe rent."`),
    p('Adobo', 'happy', `A dark brown captain waves a spreadsheet. "Adobo. Chubbs owns 300% of all sunbeams. Whitey pays in naps until it's paid off."`),
    p(['meng'], 'dizzy', `Meng checks the sheet. The SUM added the total row too. "Three hundred percent isn't even a thing," she mutters.`),
  ],
  'oneayala-outro': [
    p(['whitey'], 'happy', `Whitey stretches, rolls over and shows her belly. "You fixed the formula? Then I'm coming."`),
    p(['whitey', 'meng'], 'love', `"Just like old times," says Whitey. "You're still in MY sunbeam," says Meng. She lets her stay in it anyway.`),
    p(['whitey'], 'think', `Whitey points across the road. "There's a big sleepy cat in Ayala Triangle. The crew says he owes them lunch."`),
  ],

  // ---------- 5. Ayala Triangle: Panda ----------
  'ayalatriangle-intro': [
    p(['meng'], 'think', `Ayala Triangle: tall trees, benches and office workers eating lunch in the shade.`),
    p(['panda'], 'sleep', `On the cool granite by the glass railing lies an enormous white cat with a black cap, two black spots and a little bee on his collar. He opens one eye. "Panda," he says. "The crew says I owe them 50 lunches. I'm too sleepy to argue."`),
    p('Lumpia', 'cheer', `A golden tabby captain shows the bill. "Lumpia. Our lookup found it. VLOOKUP, approximate match. Close enough!"`),
    p(['meng'], 'dizzy', `Meng reads the formula. "Approximate? You billed him for every cat whose name is close to his."`),
  ],

  'ayalatriangle-outro': [
    p('Lumpia', 'dizzy', `With an exact match, Panda's real bill is zero lunches. Lumpia eats the bill out of embarrassment.`),
    p(['panda'], 'happy', `Panda stands up. It takes a while. "Okay," he says. "I'll come. But we walk slowly." He joins, bee collar jingling.`),
    p(['panda'], 'think', `"The crew keeps its cat register at SM Megamall," Panda yawns. "Lots of cats go in. Fewer come out."`),
  ],


  // ---------- 6. SM Megamall: Lily ----------
  'megamall-intro': [
    p(['meng'], 'think', `SM Megamall is so big it has its own weather. Somewhere inside runs the crew register: cats go in one end, a list comes out the other.`),
    p('Chicharon', 'happy', `A tortoiseshell tomcat guards the machine. "Chicharon. 500 cats in, 120 out. The missing ones don't exist. So nobody's missing."`),
    p(['lily'], 'cheer', `Then a Siamese waves from the top of the ice rink scoreboard. "I exist," says Lily. "I'm one of the dropped rows. Come find me."`),
  ],
  'megamall-outro': [
    p(['lily'], 'cheer', `Meng adds a count at every step: count in, count out. The lost rows turn up in one filter that only kept crew cats. Lily is row 214.`),
    p(['lily'], 'happy', `"I escape boxes, fences and bad pipelines," says Lily. "But I always come home by dinner. Your dinner, now."`),
    p(['lily'], 'think', `"Next door," says Lily. "Robinsons Galleria. Kiko writes the crew's papers there, with an AI."`),
  ],

  // ---------- 7. Robinsons Galleria: Dyno ----------
  'galleria-intro': [
    p(['meng'], 'think', `Robinsons Galleria. A little craft store packed with yarn baskets and bright pipe cleaners.`),
    p(['dyno'], 'think', `In front sits a very round white cat with a ginger head. "I'm Dyno. Apparently I signed up for the crew. I don't sign things. I sit on them."`),
    p('Kiko', 'cheer', `A skinny captain with tiny glasses types very fast. "Kiko. My AI says Dyno joined, 97.3% sure. Source: Cat Times, 2019."`),
    p(['meng'], 'dizzy', `There is no Cat Times. There was no sign-up. The AI made it all up.`),
  ],
  'galleria-outro': [
    p('Kiko', 'think', `Kiko checks the claim against the real sign-up sheet. No Dyno. "So I check what it gives me," he says slowly. "Against real data." Meng nods. "Now you're an analyst."`),
    p(['dyno'], 'happy', `Dyno heaves herself up. It takes a while. "Fine. I'm coming. Somebody carry the lilac yarn."`),
    p('Kiko', 'happy', `Kiko quietly slips Meng a note: "Bridgetowne. The bridge. A big tough cat who isn't so tough." Then he pretends he didn't.`),
  ],


  // ---------- Bridgetowne: Bridge ----------
  'bridgetowne-intro': [
    p(['meng'], 'think', `Bridgetowne: a long, bright bridge over the river, with new buildings on both sides and people crossing home at sunset.`),
    p(['bridge'], 'think', `At the end of the bridge sits a big brownish-black tomcat with green eyes and a very serious face. "Bridge," he says. "Nobody crosses without saying hi."`),
    p('Siopao', 'happy', `Siopao rolls up with a spreadsheet. "Our formula: IF naps are more than five, crew. Otherwise… also crew. Bridge is crew either way!"`),
    p(['meng'], 'dizzy', `Meng reads it: =IF(naps>5, "crew", "crew"). "Both answers are the same," she says. "That's not a test. That's a trap."`),
  ],
  'bridgetowne-outro': [
    p('Siopao', 'dizzy', `With a real second answer, Bridge comes out "free." Siopao checks it three times. Still free.`),
    p(['bridge', 'orangina'], 'love', `Bridge gives Meng a slow blink, then a head bump, then one to Orangina. "Hi," he says. "Twice." He joins.`),
    p(['bridge'], 'think', `"The crew went up to Cubao," says Bridge. "Arcade. There's a loud orange kitten there. You'll hear him first."`),
  ],

  // ---------- 8. Gateway Mall Cubao: Renji ----------
  'cubao-intro': [
    p(['meng'], 'think', `Gateway Mall in Cubao is loud, bright and full of arcade music.`),
    p('Bruno', 'cheer', `Bruno again, with a new sign: "Crew cats nap 14 hours a day on average! Join and relax!"`),
    p(['renji'], 'cheer', `Next to the claw machine, a small orange cat is eating Bruno's snack, loudly. "MEOW! I'm Renji! They took my big brother!"`),
    p(['meng', 'renji'], 'think', `Meng asks the crew. Four nap two or three hours. One naps forty. "That one," says Renji. "That's Daro. He's the outlier."`),
  ],
  'cubao-outro': [
    p(['meng'], 'think', `"One giant nap shouldn't speak for everyone," says Meng. "That's why you use the median." The median is three hours. Bruno sighs.`),
    p(['renji', 'meng'], 'love', `Renji gives Meng his claw-machine prize, a tiny plush fish. Meng says she doesn't want it. She keeps it.`),
    p(['renji'], 'cheer', `"MEOW!" says Renji, which means: "Daro is at the Quezon Memorial Circle. Let's GO."`),
  ],

  // ---------- 9. Quezon Memorial Circle: Daro ----------
  'qccircle-intro': [
    p(['meng'], 'think', `Quezon Memorial Circle: a huge park, a tall monument, and ice cream carts everywhere.`),
    p(['daro'], 'sleep', `Under the monument, a black cat with tall ears is napping. It's Daro. Renji tries to run to him, but a captain blocks the way.`),
    p('Halo-halo', 'happy', `"Halo-halo. Ice cream sales went up the week Daro arrived. He's our lucky charm. He stays."`),
    p(['renji'], 'dizzy', `"It was the hottest week of the year!" says Renji. "MEOW!"`),
  ],
  'qccircle-outro': [
    p(['daro'], 'happy', `Hot days sell ice cream, Daro or no Daro. Halo-halo lets him go. Daro opens one eye. "…Renji?"`),
    p(['daro', 'renji'], 'love', `Renji crashes into his brother. Daro gives him a slow, happy blink, then lets him eat half his snack. Big brothers do that.`),
    p(['daro'], 'think', `"Before I fell asleep," says Daro, "I heard the crew talk about the wildlife center. There's a sleepy calico there named Pastilan."`),
  ],

  // ---------- 10. Ninoy Aquino Parks and Wildlife: Pastilan ----------
  'wildlife-intro': [
    p(['meng'], 'think', `Ninoy Aquino Parks and Wildlife: tall trees, quiet ponds, and a rescue center for animals who need a hand.`),
    p(['pastilan'], 'sleep', `By the turtle pond, a white cat with orange patches is curled up so tight she looks like a shell. One eye has a black patch. "Mm. I'm Pastilan," she mumbles. "The crew counted me as a turtle."`),
    p('Pancit', 'cheer', `Pancit again, holding a list. "Animal 7: turtle. Pastilan is animal 7. So Pastilan lives in the pond now."`),
    p(['meng'], 'dizzy', `Two animals, one id. "That's not a turtle," says Meng. "That's a broken primary key."`),
  ],

  'wildlife-outro': [
    p(['pastilan'], 'happy', `With one id for every animal, Pastilan is a cat again. The real animal 7 goes back to sunbathing on its rock.`),
    p(['pastilan'], 'love', `"Thank you," says Pastilan, uncurling at last. "The turtles will miss me. I'll come, if you'll have me."`),
    p(['pastilan'], 'think', `"A shy cat lives up north at SM Fairview," she says. "Pale ginger. The crew's script keeps putting him back on their list."`),
  ],


  // ---------- 11. SM Fairview: Yellow ----------
  'fairview-intro': [
    p(['orangina'], 'hungry', `SM Fairview is far up north. The road is long. Orangina has eaten all the road snacks, and Trisha isn't here to ask for more.`),
    p(['yellow'], 'think', `In a quiet corner by a pink wall, a pale ginger tabby watches them for a long, long time. "…Yellow," he says at last. "I keep leaving the crew. Every hour, I'm back on the list."`),
    p('Lumpia', 'cheer', `Lumpia again. "Our script runs every hour. Automatic! No checking needed!"`),
  ],

  'fairview-outro': [
    p(['meng'], 'think', `Meng adds one check to the script: skip anyone who left. And a log, so everyone can see what it does. The list stops growing.`),
    p(['yellow'], 'happy', `Yellow steps out of his corner. He sits next to Meng. That's how Yellow says yes.`),
    p(['yellow'], 'think', `"There's a calico at TriNoma," Yellow whispers. "Scout. The crew says she's one of them."`),
  ],


  // ---------- 12. TriNoma: Scout ----------
  'trinoma-intro': [
    p(['meng'], 'think', `TriNoma's garden: plants, benches, paths, and a calico who has explored every single one of them.`),
    p(['scout'], 'cheer', `"Hi! I'm Scout!" She sniffs Meng, then Orangina, then Tuxedo's yarn. Twice. "I say hi to everyone. The crew says that means I'm in the crew."`),
    p('Adobo', 'happy', `Adobo again, with a query. "We joined every TriNoma cat to the crew list. Every cat came back. Every cat is crew!"`),
    p(['meng'], 'dizzy', `Meng reads it. No ON. A cross join: every cat paired with every crew member.`),
  ],

  'trinoma-outro': [
    p(['meng'], 'think', `With a proper join on the cat id, only 3 cats are really crew. Scout isn't one of them.`),
    p(['scout'], 'love', `Scout bumps her head against everyone, one by one. "I'm coming! I'll scout ahead!" She is already three paths ahead.`),
    p(['scout'], 'think', `"Your gate friend is at SM North," Scout calls back. "Big, fluffy, black. Doesn't say much."`),
  ],


  // ---------- 13. SM North EDSA: Expen ----------
  'smnorth-intro': [
    p(['meng'], 'think', `SM North EDSA, right next door. In the middle stands the crew dashboard: thirty charts, blinking numbers and, in giant letters, "BELLY SIZE: UP 12%!"`),
    p(['expen'], 'think', `Under the screen sits a huge, shaggy black cat. Meng knows him: the silent cat who sits by Trisha's gate and is gone by morning.`),
    p('Chicharon', 'cheer', `Chicharon again. "Our dashboard tracks Expen. Thirty charts. He'll never get past them."`),
    p(['expen'], 'think', `"…Expen," he says. That's all. He points at the dashboard, then at Meng, and waits.`),
  ],
  'smnorth-outro': [
    p(['expen'], 'happy', `Meng cuts the dashboard down to the three numbers that matter. None of them is belly size. Expen blinks slowly. That's a cat smile.`),
    p(['expen'], 'think', `"…Followed you," says Expen. "From the gate." Everyone looks behind them. Has he been there the whole time? He has.`),
    p(['expen'], 'happy', `He points south. "…España. Fusion Alley. Food." Then he joins. Nobody hears him walk.`),
  ],

  // ---------- 14. Fusion Alley, España: Mendiola ----------
  'fusion-intro': [
    p(['orangina'], 'love', `Fusion Alley in España: food stalls, students and the smell of fried banana. Orangina is in heaven.`),
    p(['mendiola'], 'think', `On a canteen table sits a grey tabby with a white face and the biggest ears in España. "Mendiola. I hear every story on this street. The crew has one about me. It's terrible."`),
    p('Halo-halo', 'cheer', `Halo-halo again, with a laptop. "Our deck: 47 slides. Somewhere in there, it says Mendiola stays. Get comfortable."`),
  ],

  'fusion-outro': [
    p(['meng'], 'think', `Meng turns 47 slides into one: a headline, one chart, and what to do next. "Mendiola goes home," it says. Halo-halo has nothing to say back.`),
    p(['mendiola'], 'cheer', `"Now THAT is a story," says Mendiola. "Best part first." He joins, ears up.`),
    p(['mendiola'], 'think', `"I heard the crew has Lori at the NU library," he says. "Just down the road. Follow the students."`),
  ],


  // ---------- 15. National University Manila: Lori ----------
  'nu-intro': [
    p(['meng'], 'think', `National University Manila. Students everywhere, laptops everywhere and, somewhere, a lot of laps.`),
    p(['lori'], 'purr', `Asleep on a student's lap is the softest cat Meng has ever seen. "I'm Lori," she yawns. "Everyone must pet Lori. Even the crew."`),
    p('Kiko', 'think', `Kiko is here too, staring at a survey. "My script says 100% of NU cats want Lori in the crew. …I didn't check it."`),
    p(['meng'], 'think', `Meng reads the script. It dropped every row where a cat said "no."`),
  ],
  'nu-outro': [
    p(['meng'], 'think', `Every row goes back. Only 3 out of 40 cats said yes. Kiko deletes the script himself.`),
    p(['lori', 'whitey'], 'love', `"Fine," says Lori, stretching. "But I'm sitting on whoever's softest." That turns out to be Whitey. Whitey doesn't mind.`),
    p(['lori'], 'sleep', `"The crew has a vote list at PUP," Lori mumbles, half asleep. "Big steps. Tall obelisk. Wake me when we're there."`),
  ],

  // ---------- 16. PUP Manila: Marble ----------
  'pup-intro': [
    p(['meng'], 'think', `PUP Manila. Big steps, a tall obelisk and a long list taped to the wall: "40 votes say Marble joins the crew."`),
    p(['meng'], 'dizzy', `Meng reads it. "Chubbs. chubbs. CHUBBS. Chubbs (with a space)." The same cat, forty times.`),
    p(['marble'], 'sleep', `Under the list, curled up on a student's black bag, is a calico with stripy eyebrows. She's asleep, with a corner of the list in her mouth.`),
    p('Siopao', 'happy', `Siopao is back, guarding the list. "Forty votes! Spelling doesn't count!"`),
  ],
  'pup-outro': [
    p(['marble'], 'eat', `Marble bites the duplicate names off the list, one by one. Thirty-nine chomps later, one vote is left. "Chubbs voted for me," she yawns. "Cute. No."`),
    p(['marble', 'meng'], 'drowsy', `She opens her eyes halfway. Looks at the bag. Then at Meng. "Okay. I'll come. But somebody carries the bag." Tuxedo volunteers.`),
    p(['marble'], 'sleep', `"Robinsons Manila," Marble says from inside the bag. "Yarn shop. Fluffy grey cat. Zzz."`),
  ],

  // ---------- 17. Robinsons Manila: Bella ----------
  'robinsons-intro': [
    p(['bella'], 'think', `Robinsons Manila's yarn shop. A fluffy grey cat sits in a bag of yarn, next to half a crocheted blanket.`),
    p(['bella'], 'hungry', `"I'm Bella," she says. "The crew says I owe them 2,000 balls of yarn. This shop only HAS 200."`),
    p('Bruno', 'cheer', `Bruno, again. "Our query says 2,000. SQL never lies!"`),
    p(['meng'], 'think', `Meng reads the query. The JOIN repeated every ball ten times.`),
  ],
  'robinsons-outro': [
    p(['bella'], 'cheer', `"COUNT DISTINCT!" Bella repeats happily. "You counted each ball once!"`),
    p(['bella'], 'love', `"The blanket is for a friend," says Bella. "My crochet partner, Sushi, has the other half. The crew took him to SM Manila."`),
    p(['bella'], 'think', `On the way, Bella says, they'll pass Luneta Park. "There's a night-shift cat there. The crew won't let him sleep."`),
  ],

  // ---------- 18. Luneta Park: Dost ----------
  'luneta-intro': [
    p(['meng'], 'think', `Luneta Park, as the sun goes down. Wide lawns, a long walk and the lights coming on.`),
    p(['dost'], 'think', `A sleek black cat with glowing eyes stands guard. "Dost. Street cat. I know every alley in Manila. And I haven't slept in a week."`),
    p('Pancit', 'cheer', `Pancit again. "Our chart says night patrol is busiest in April. It's April. So no sleep."`),
    p(['meng'], 'think', `Meng looks at the chart. The months are sorted A to Z. April, August, December…`),
  ],
  'luneta-outro': [
    p(['meng'], 'think', `Sorted by real dates, the busiest month was March. It's over. Pancit checks the calendar twice.`),
    p(['dost'], 'sleep', `Dost lies down in the grass and sleeps for exactly one minute. "Okay," he says. "I'm with you. For business." The business is naps.`),
    p(['dost'], 'think', `"SM Manila is next," says Dost. "Bella's crochet partner is in there. You'll hear the hook clicking."`),
  ],




  // ---------- 20. SM Manila: Sushi ----------
  'smmanila-intro': [
    p(['sushi'], 'think', `SM Manila's craft corner. A white cat with a black cap is crocheting very fast, very nervously.`),
    p(['sushi', 'bella'], 'cheer', `"Bella!" says Sushi. "You came!" He holds up the other half of the blanket.`),
    p('Lumpia', 'happy', `Lumpia again. "Crew report: 100% of crew cats stay forever. So Sushi stays too."`),
    p(['meng'], 'think', `Meng reads the report. They only counted the cats who were still there.`),
  ],
  'smmanila-outro': [
    p(['meng'], 'think', `Counted from the start, most crew cats left in the first month. Lumpia didn't know that. Nobody had told him he could leave.`),
    p(['sushi', 'bella'], 'love', `Sushi and Bella join the two halves of the blanket. It's mostly knots. It's perfect. It's lilac. Meng pretends not to notice it's her favorite color.`),
    p(['sushi'], 'think', `"One more," says Sushi. "Arroceros Forest Park, by the river. Intra is there. She's crew. But she's not sure anymore."`),
  ],

  // ---------- 21. Arroceros Forest Park: Intra ----------
  'arroceros-intro': [
    p(['meng'], 'think', `Arroceros Forest Park: a little forest by the Pasig river, full of trees and birds.`),
    p(['intra'], 'think', `A tortoiseshell drops from a branch. Half midnight, half marmalade. "Intra. Crew. Street cat. I trust no one."`),
    p('Chicharon', 'cheer', `Chicharon unrolls a chart: "Crew cats who love Chubbs vs not." The first bar towers over the second.`),
    p(['meng', 'intra'], 'dizzy', `Meng squints. 51 vs 49. The y-axis starts at 48. "That chart is lying," says Meng. "Prove it," says Intra.`),
  ],
  'arroceros-outro': [
    p(['intra'], 'think', `Intra redraws the chart from zero. The bars are almost the same height. "…Huh," she says. "Half the crew wants to go home."`),
    p(['intra', 'dost'], 'encourage', `"Dost," she says. "You left too?" Dost nods. "Night shift's over." Intra joins. The black half of her face is still deciding. The orange half already has.`),
    p(['intra'], 'think', `"One more," says Intra. "The crew's last cat is at the National Museum, guarding their notes. They say she's the smartest cat in Manila."`),
  ],

  // ---------- The National Museum: Tori, the last cat ----------
  'museum-intro': [
    p(['meng'], 'think', `The National Museum. Old paintings, quiet halls and a long, polished floor. The last cat on the map is here.`),
    p(['tori'], 'think', `On a bench in the paintings hall sits a calico with round glasses and a lilac collar, writing tiny numbers in a notebook. "I'm Tori," she says. "I study here. A little every day."`),
    p('Adobo', 'happy', `Adobo stands by a wall covered in notes: every cat's home and every secret nap spot. "Data! Useful data! And Tori stays to keep it organized."`),
    p(['meng'], 'dizzy', `Meng finds her own note on the wall: "Trisha's feet, on the couch." Nobody was supposed to know that.`),
  ],
  'museum-outro': [
    p(['tori'], 'happy', `Down comes the wall, note by note. "Nobody agreed to it," says Tori, "so nobody keeps it." Adobo shreds his copy too.`),
    p(['tori', 'meng'], 'love', `"Your secret is safe," says Tori. Meng pretends she doesn't have one. Tori closes her notebook and joins. "I learned so much today," she says. "I'll learn more tomorrow."`),
  ],
  reveal: [
    p(['tori'], 'think', `"That's every cat," says Tori. "Twenty-one places, twenty-one rescues. And I read every note on that wall before it came down. I know where Chubbs is."`),
    p(['tori', 'dost'], 'happy', `"His crew carries fish treats to a house up north, in Malabon," says Tori. Dost nods. "Ian's house. Ian feeds every stray on his street, so Chubbs moved in and made it crew headquarters. Ian thinks they're all just very hungry."`),
    p(['meng'], 'think', `Meng looks at the map. One stop left: Ian's House. Then home, to Trisha. "Let's go," she says. "Everyone."`),
  ],


  // ---------- 22. Ian's House, Malabon (finale) ----------
  'ian-intro': [
    p(['meng'], 'think', `Ian's house in Malabon. The windows glow. Inside, someone has stacked fish treats into a tower. Chubbs' headquarters.`),
    p('Siopao', 'dizzy', `Siopao and Bruno block the door. "Nobody gets to the boss!" Then they see how many cats are behind Meng. "…Okay, MOST of you can't."`),
    p('Kiko', 'happy', `Behind them, Kiko quietly holds the door open.`),
    p(['meng', 'orangina', 'tuxedo'], 'encourage', `Meng looks back at everyone: her frenemy, the guest who only wanted to play, and twenty-one cats from all over the city.`),
    p(['chubbs'], 'cheer', `On top of the tower sits Chubbs: all orange, notched ear, famous belly. "Every cat in Metro Manila belongs in MY crew!"`),
    p(['meng'], 'think', `"They belong wherever they want," says Meng. "And I'd like to go home." The final duel begins.`),
  ],
  'ian-outro': [],
  ending: [
    p(['chubbs'], 'dizzy', `Chubbs slides off the tower. Fish treats everywhere.`),
    p(['chubbs'], 'hungry', `"Fine," he mumbles. "I just wanted a big crew. The street is lonely. And hungry."`),
    p(['meng', 'chubbs'], 'think', `Meng stares at him for a whole minute. Nobody blinks.`),
    p(['chubbs'], 'eat', `Then the door opens. It's Trisha, who has been looking for Meng all day, with a bag of fish treats. Chubbs blinks first. "…Truce?" he says, with his mouth full. Ian, who has fed Chubbs every night for a year, laughs and opens another bag. "There's enough for everyone," he says.`),
    p(['orangina'], 'eat', `Orangina sits at Trisha's feet and does her sad meow. Trisha laughs and gives her a treat too. Meng is outraged. Meng is also very, very happy.`),
    p(['sushi', 'bella'], 'love', `Sushi and Bella look at the lilac blanket, then at Chubbs. "Whoever needs it most," says Bella, and drapes it over him.`),
    p(['meng'], 'purr', `Meng runs to Trisha and climbs into her arms. She doesn't swat. She presses her head against Trisha's chin and purrs as loud as she can.`),
    p(['orangina', 'tuxedo', 'whitey'], 'love', `One by one, every cat piles on. It's very heavy. It's very warm.`),
    p(['meng'], 'love', `"I love you, Trisha," Meng thinks. She doesn't say it out loud. She doesn't have to. Every cat is home. 💜`),
  ],
};

/** The pages that show for this save (conditions applied). */
export const scenePages = (id: SceneId, s: AppState) => SCENES[id].filter((pg) => !pg.when || pg.when(s));

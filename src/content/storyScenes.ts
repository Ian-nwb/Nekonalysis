import type { CatId } from '../cats';
import type { Mood } from '../components/Mascot';
import type { AppState } from '../state';
import type { District, LocationId } from './storyWorld';

// Story Mode script: "The Great Cat Rescue", in seven chapters, Monday to Sunday (see CHAPTERS in storyWorld.ts).
//
// The plot in short, so new scenes stay true to it:
// - Trisha is at her Lola's until Sunday. Meng, Orangina and Tuxedo set out to free twenty-one cats who are stuck
//   in deals with Chubbs' crew. Street law: a deal holds only as long as its numbers are true.
// - On Sunday night the List becomes final, and every cat on it has to move to Malabon for good.
// - Why Chubbs does it: he moved house last year and asked his three best friends (Tilapia, Dost, Intra) to dinner.
//   The card said 05/06. He meant June 5. They read May 6, found a dark house and thought he had forgotten them.
//   He waited all night with four bowls and thought they had left him. So he wants a crew that nobody can leave.
// - Bruno was there that night. He knows the three friends are on the map, and hides it from Chubbs until the museum.
// - Every place gives one clue (CLUES in storyWorld.ts). The captains change sides one by one.
// - Payoffs: Orangina's last treat, Kiko's open door, four napkins, Trisha's number on Meng's collar, "Good morning".
//
// A page shows up to 3 cats, or one captain by name. `chapter` turns a page into the title card of that chapter.
export type ScenePage = { text: string; mood?: Mood; cats: CatId[]; npc?: string; chapter?: District; when?: (s: AppState) => boolean };
export type SceneId = 'prologue' | 'reveal' | 'ending' | `${LocationId}-intro` | `${LocationId}-outro` | `night-${District}`;

const p = (cats: CatId[] | string, mood: Mood, text: string): ScenePage => (typeof cats === 'string' ? { npc: cats, cats: [], mood, text } : { cats, mood, text });
const chapter = (d: District, cats: CatId[], mood: Mood, text: string): ScenePage => ({ chapter: d, cats, mood, text });

export const SCENES: Partial<Record<SceneId, ScenePage[]>> = {
  // ======================= MONDAY, TAGUIG =======================
  prologue: [
    chapter('taguig', ['meng'], 'sleep', `Meng is a house cat. Her favorite thing in the whole world is her human, Trisha. She would never say so.`),
    p(['meng'], 'think', `Every morning Trisha says "Good morning, Meng!" Every morning Meng swats her hand. But when Trisha falls asleep on the couch, Meng curls up on her feet. Quietly. So nobody sees.`),
    p(['meng'], 'encourage', `When Trisha works, Meng sits on the laptop. It's warm. That is how Meng learned spreadsheets: one paw on the keyboard, one eye on the numbers.`),
    p(['meng'], 'think', `This Monday, Trisha packs a bag. "I'm going to see my Lola. I'll be back on Sunday, in time for dinner. Aling Rosa next door will fill your bowl. Be good, Meng." Meng swats her hand. Softly.`),
    p(['tuxedo'], 'happy', `The gate clicks shut. Knock knock. It's Tuxedo, the guest who always comes to play, white mittens freshly cleaned. He looks at Meng's face. "Excuse me," he says. "It can be sitting time, too."`),
    p(['orangina'], 'eat', `Then Orangina from next door climbs in through the kitchen window. Meng's frenemy. Chief snack inspector. For once she isn't here for the snacks. She is only chewing one.`),
    p(['orangina', 'meng'], 'think', `"Whitey's sunbeam is empty," she says. "She comes every Sunday. She didn't come. So I asked around. Cats all over the city are stuck. They have deals with Chubbs' crew, and now they can't leave."`),
    p('Siopao', 'happy', `A round cat puts a stack of flyers on the gate. "Siopao, crew captain! Join today, and nobody ever leaves! A deal is a deal, as long as its numbers are true. That's street law."`),
    p(['meng'], 'dizzy', `Meng reads the flyer. Everything is squeezed into one line, and nothing has units. "As long as its numbers are true?" she says slowly. "Then this isn't a deal. This is a mess."`),
  ],
  'trisha-intro': [],
  'trisha-outro': [
    p('Siopao', 'dizzy', `Siopao looks at the tidy flyer. Now that everyone can read it, it says nothing at all. A crumpled map falls out of his fur. Twenty-one places are circled. "Each one is a cat with a deal," he mumbles.`),
    p('Siopao', 'think', `"On Sunday night the List becomes final. Then they all move to headquarters, and that's that." He lowers his voice. "The boss counts us every night, you know. He never likes the number. I don't know why. Don't tell him I gave you this."`),
    p(['orangina', 'meng'], 'think', `"Twenty-one deals," says Meng. "If the numbers are wrong, the cats are free." Orangina stops chewing. "You want to check them all?" Meng looks at the empty couch. "I have until Sunday."`),
    p(['meng'], 'love', `She pushes her lilac collar straight. Trisha's phone number is on the tag. "Home before Trisha opens that gate," she says. It sounds like a promise, so it is one.`),
    p(['orangina', 'tuxedo'], 'cheer', `Orangina packs snacks. She puts one fish treat in a separate pocket. "For emergencies," she says. Tuxedo packs a ball of yarn. "Is this a game?" he asks. "It's a rescue," says Meng. "Even better," says Tuxedo.`),
    p(['meng', 'orangina', 'tuxedo'], 'encourage', `The first circle on the map is close: SM Bicutan, just down the road.`),
  ],

  // ---------- SM Bicutan: Muning ----------
  'bicutan-intro': [
    p(['meng'], 'think', `The food court of SM Bicutan. A big sign hangs over the tables: "5,000 LIKES! Everyone wants Muning in the crew!"`),
    p(['muning'], 'think', `Under a table, a dark tabby with amber eyes whispers: "I'm Muning. This is my table. Because of that sign I can't go further than the tray return. And on Sunday I have to go with them."`),
    p('Bruno', 'cheer', `A big grey tabby guards the likes counter. "Bruno. The boss's right paw. Five thousand likes don't lie."`),
    p(['muning'], 'think', `"I see everything in here," Muning whispers. "Ask him how many different cats pressed that button."`),
  ],
  'bicutan-outro': [
    p('Bruno', 'dizzy', `Bruno checks the counter. Five thousand likes from one paw. His. "I pressed it all night," he says. "So she would feel welcome."`),
    p('Bruno', 'think', `Then his face goes hard. "You don't know what it's like for him when cats leave." He turns around and runs north, all the way out of sight.`),
    p(['muning'], 'think', `"He brings the boss here sometimes," says Muning. "Big, orange, notched ear. He always sits facing the door. Every time it opens, he looks up. It's never who he hopes for."`),
    p(['muning', 'meng'], 'happy', `She steps out from under the table, past the tray return, and keeps walking. "I want to know how this ends," she says. "The next one is at SM Mall of Asia. They keep him by the fish."`),
  ],
  'night-taguig': [
    p(['meng', 'tuxedo'], 'sleep', `The first night. The food court is closed, and the four of them share a bench between the tables. In the dark, Meng finds a warm pair of feet and curls up on them. "These are the wrong feet," she says. "Excuse me," says Tuxedo, and doesn't move a toe.`),
    p(['meng'], 'think', `Far away, at her Lola's house, Trisha says "Good night, Meng" to an empty blanket. She laughs at herself. Then she checks her phone for a photo of a cat on a keyboard. Six more days.`),
  ],

  // ======================= TUESDAY, PASAY =======================
  'moa-intro': [
    chapter('pasay', ['orangina'], 'love', `SM Mall of Asia, by the bay. Wind, waves and the smell of fish. Orangina has to sit down for a moment.`),
    p(['tilapia'], 'think', `A striped cat stands next to a very large fish bucket. "I'm Tilapia. I go where the fish go. Only now I go nowhere. They say there will be ten times as many fish next year, and somebody has to carry them."`),
    p('Pancit', 'cheer', `A sandy tabby unrolls a chart as long as the pier. "Pancit, crew captain! Two good weeks in a row! Draw the line on, and it's 1,000% more fish next year. So he carries for us. Forever."`),
    p(['meng'], 'dizzy', `Meng looks at the two dots. Then at the very, very long line. "That's not a forecast," she says. "That's a wish with a ruler."`),
  ],
  'moa-outro': [
    p(['tilapia'], 'happy', `"Seasons!" says Tilapia. "Up in summer, down in the rain. Any fish could have told you." The deal is off. He puts the bucket down for the first time in weeks.`),
    p('Pancit', 'think', `Pancit rolls up his chart. "The boss likes big numbers. I wanted to bring him one. He found me under a bus in the rain, you know. He gave me half his fish." He looks at the water. "I'll go and write down the real ones."`),
    p(['tilapia'], 'think', `"Half his fish," says Tilapia quietly. "That sounds like Chubbs. The old one. We were best friends, four of us. Then he moved away and invited us to dinner. We went. The house was dark. Nobody was there."`),
    p(['tilapia', 'tuxedo'], 'think', `"Four of you?" asks Tuxedo. "Chubbs, me, Dost and Intra. We stopped talking after that. It was easier." Tilapia picks up his bucket again, but this time it's his own idea. "If you're going to see him, I'm coming. I want to ask him why."`),
    p(['meng'], 'encourage', `The next circle is in Makati, in a building made of glass. Next to it, somebody has written: "Whitey". Meng is already walking.`),
  ],
  'night-pasay': [
    p(['meng', 'tilapia'], 'think', `The bay is dark and loud. In, out. In, out. "It sounds like Trisha sleeping," says Meng. Then, quickly: "I mean the fan. It sounds like the fan." Nobody says a word.`),
    p(['orangina', 'tilapia', 'muning'], 'eat', `Tilapia cuts his best fish into five equal pieces. Orangina inspects all five. She gives Meng the biggest one and says it's the smallest. Five more days.`),
  ],

  // ======================= WEDNESDAY, MAKATI =======================
  'oneayala-intro': [
    chapter('makati', ['meng'], 'think', `One Ayala is all glass and sunlight. In the very brightest spot lies a fluffy white cat that Meng would know anywhere.`),
    p(['whitey'], 'purr', `"Meng!" says Whitey, and waves one paw without getting up. "I wanted to come on Sunday, like always. But I can't leave this sunbeam. I owe rent."`),
    p('Adobo', 'happy', `A dark brown cat hurries over with a spreadsheet. "Adobo, crew captain! The boss owns 300% of all sunbeams. She pays in naps until it's paid off. It's all in the sheet!"`),
    p(['meng'], 'dizzy', `Meng looks at the last row. The SUM has added up the total as well. "Three hundred percent of a sunbeam," she says, "is three sunbeams. I see one."`),
  ],
  'oneayala-outro': [
    p(['whitey'], 'happy', `Whitey stretches from nose to tail. "So I'm not late with the rent," she says. "I'm only late for Sunday."`),
    p(['whitey', 'meng'], 'love', `"You came all this way for me," says Whitey. "I came because of the sunbeam," says Meng. "It was empty. It looked wrong." Whitey leans on her the whole way out.`),
    p('Adobo', 'think', `Adobo stares at his sheet. There is a column called "Promised to stay". It says "yes" for every single cat. "Did you ask them?" says Meng. "The boss said it's nicer to write yes," says Adobo. Then he grabs another sheet and runs across the road.`),
  ],

  // ---------- Ayala Triangle: Panda ----------
  'ayalatriangle-intro': [
    p(['meng'], 'think', `Ayala Triangle: tall trees, benches, and office workers with their lunch in the shade.`),
    p(['panda'], 'sleep', `On the cool granite lies an enormous white cat with a black cap, two black spots and a little bee on his collar. He opens one eye. "Panda," he says. "They say I owe them fifty lunches. I'm too sleepy to argue."`),
    p('Adobo', 'cheer', `Adobo arrives, out of breath. "My lookup found it! VLOOKUP, approximate match. Close enough!"`),
    p(['meng'], 'dizzy', `"Close enough to what?" asks Meng. "You gave him the bill of every cat whose name is a bit like his."`),
  ],
  'ayalatriangle-outro': [
    p('Adobo', 'dizzy', `With an exact match, Panda owes zero lunches. Adobo sits down on the grass. "Two sheets in one day," he says. "I'm not a captain. I'm a typo."`),
    p(['meng'], 'encourage', `"You looked at the answer and not at the rows," says Meng. "Everybody does that once." She shows him how to check. She does it with her tail in his face, but she shows him.`),
    p('Adobo', 'think', `"The lunches are odd, though," says Adobo. "At every crew meal, the boss has four bowls put out first. We're not allowed to touch them. He eats from one. The other three stay empty. I always thought it was for luck."`),
    p(['panda'], 'happy', `Panda stands up. It takes a while. "Okay," he says. "I'll come. But we walk slowly." The bee on his collar jingles all the way down the avenue.`),
  ],
  'night-makati': [
    p(['meng', 'whitey'], 'think', `Night in the triangle. High up in the towers, a few windows are still bright. "Trisha works late too," says Meng. "Then I sit on the keyboard, and she stops." "That's kind of you," says Whitey. "It's warm," says Meng.`),
    p(['meng'], 'think', `When everyone is asleep, she practices. Very quietly, into the dark: "Good morning, Trisha." It sounds strange. She tries it once more. Four more days.`),
  ],

  // ======================= THURSDAY, ORTIGAS =======================
  'megamall-intro': [
    chapter('ortigas', ['meng'], 'think', `SM Megamall is so big that it has its own weather. Somewhere inside runs the crew's register. Cats go in at one end, and a list comes out at the other.`),
    p('Kiko', 'happy', `A skinny cat with tiny glasses looks up from three screens. "Kiko, crew captain. I do the computers. 500 cats went in and 120 came out. The others don't exist. So nobody is missing."`),
    p(['lily'], 'cheer', `"I exist!" Someone waves from the scoreboard above the ice rink. "Lily! I can open any window in this city. But the crew's gate only opens for names on the list, and mine fell out. Come and find me!"`),
  ],
  'megamall-outro': [
    p(['lily', 'meng'], 'cheer', `Meng counts the cats at every step. In, out. In, out. One filter has kept only the crew's own cats and dropped the rest. There she is, in row 214: Lily.`),
    p(['lily'], 'love', `"I've escaped from boxes, fences and one washing machine," says Lily. "But you can't escape from a list you're not on. Thank you for looking."`),
    p('Kiko', 'think', `Kiko cleans his glasses. "I'm not allowed to write 'left'. Only 'not back yet'. Even for the first three names, and those are older than the machine. The boss wrote them in himself." "Which names?" asks Meng. But Kiko is already packing his cables.`),
  ],

  // ---------- Robinsons Galleria: Dyno ----------
  'galleria-intro': [
    p(['meng'], 'think', `Robinsons Galleria, next door. A tiny craft shop full of yarn baskets and bright pipe cleaners.`),
    p(['dyno'], 'think', `In front of it sits a very round white cat with a ginger ear. "Dyno," she says. "Apparently I joined the crew. I don't join things. I sit on them."`),
    p('Kiko', 'cheer', `"My AI says she signed up," says Kiko, typing very fast. "97.3% sure. Source: Cat Times, 2019."`),
    p(['meng'], 'dizzy', `Meng asks for a copy of Cat Times. There is no Cat Times. There was no sign-up either.`),
  ],
  'galleria-outro': [
    p('Kiko', 'think', `Kiko holds the answer next to the real sign-up sheet. No Dyno. "So I have to check what it gives me," he says slowly. "Against real data." "Now you sound like an analyst," says Meng.`),
    p(['dyno'], 'happy', `Dyno gets up. It takes a while, and it's worth watching. "Fine. I'm coming. Somebody carry the lilac yarn."`),
    p('Kiko', 'think', `"The boss asks my AI something too," says Kiko. "Every day, the same question: 'Will they come back?' It always says yes, 97.3%." He frowns. "But my formulas are all my own! Come to Bridgetowne. You'll see."`),
  ],

  // ---------- Bridgetowne: Bridge ----------
  'bridgetowne-intro': [
    p(['meng'], 'think', `Bridgetowne at sunset: a long, bright bridge over the river, and people crossing it on their way home.`),
    p(['bridge'], 'think', `At the end of it sits a big, dark tomcat with green eyes and a very serious face. "Bridge," he says. "Nobody crosses without saying hi. I'd show you the other side, but their formula says I'm crew. So I stop here."`),
    p('Kiko', 'happy', `"My best work!" says Kiko. "IF naps are more than five: crew. Otherwise: also crew! The boss said there should be no way out. So there isn't one."`),
    p(['meng'], 'dizzy', `Meng reads it twice: =IF(naps>5, "crew", "crew"). "That's not a test," she says. "That's a wall with a question mark on it."`),
  ],
  'bridgetowne-outro': [
    p('Kiko', 'dizzy', `With a real second answer, Bridge comes out as "free". Kiko runs it three times. Still free.`),
    p('Kiko', 'think', `He takes off his glasses. "If there's no way out," he says, "then nobody is staying because they want to. We just don't know." He puts them on again. "There should be a door. I'm going to tell the others."`),
    p(['bridge', 'orangina'], 'love', `Bridge walks across his own bridge, all the way. Then he gives Meng a slow blink and Orangina a head bump. "Hi," he says. "Twice." He joins.`),
    p(['bridge'], 'think', `"Your Chubbs was here once," he says. "Last June. He stood in this spot for a week and asked everyone who crossed if they had seen three cats. A black one, a striped one, and one who's half and half. Nobody had."`),
  ],
  'night-ortigas': [
    p(['meng'], 'think', `They sleep under the bridge lights. Kiko has forgotten one of his screens. On it is a photo of an empty keyboard. "Day 4 without my boss," somebody has written. "My typing has never been better. I miss her."`),
    p(['meng', 'orangina'], 'love', `Meng reads it eleven times. "I'm checking the data," she says. "Of course," says Orangina, and moves over so that Meng can see the screen better. Three more days.`),
  ],

  // ======================= FRIDAY, QUEZON CITY =======================
  'cubao-intro': [
    chapter('qc', ['meng'], 'think', `Gateway Mall in Cubao: bright lights, loud music, and an arcade that never sits still.`),
    p('Halo-halo', 'cheer', `A white cat with a grey cap jumps onto a dance machine. "Halo-halo, crew captain and party planner! Our cats nap TEN HOURS on average! Who wouldn't want to join?"`),
    p(['renji'], 'cheer', `Next to the claw machine, a small orange cat is wearing the poster. "MEOW! I'm Renji! They took my big brother to the park because he naps so well! And I have to stay here and LOOK RELAXED!"`),
    p(['meng', 'renji'], 'think', `Meng asks five crew cats. Four of them nap two or three hours. One once napped forty. "That one," says Renji, very loudly and very proudly, "is DARO."`),
  ],
  'cubao-outro': [
    p(['meng'], 'think', `"One giant nap shouldn't speak for everybody," says Meng. "That's what the median is for." The median is three hours.`),
    p('Halo-halo', 'think', `Halo-halo takes the poster down. "Three hours. That's not a party. That's a Tuesday." The music keeps going without her. "The boss always says: make it sound so nice that nobody looks at the door."`),
    p(['renji', 'meng'], 'love', `Renji gives Meng his prize from the claw machine, a tiny plush fish. Meng says she doesn't want it. She carries it for the rest of the week.`),
    p(['renji'], 'think', `"We ran away together, Daro and me," says Renji, for once not loudly. "We sleep under cars. As long as we're two, it's fine. So can we go and get him? Please?"`),
  ],

  // ---------- Quezon Memorial Circle: Daro ----------
  'qccircle-intro': [
    p(['meng'], 'think', `Quezon Memorial Circle: a huge park, a tall monument, and ice cream carts everywhere.`),
    p(['daro'], 'sleep', `Under the monument, a black cat with tall ears is fast asleep. Renji runs. A captain with a grey cap steps in the way.`),
    p('Halo-halo', 'happy', `"He stays!" says Halo-halo. "Ice cream sales went up the very week he came. He's our lucky charm!"`),
    p(['renji'], 'dizzy', `"It was the HOTTEST WEEK OF THE YEAR!" says Renji. "MEOW!"`),
  ],
  'qccircle-outro': [
    p('Halo-halo', 'dizzy', `Hot days sell ice cream, Daro or no Daro. Halo-halo looks at the chart, then at the small orange cat who hasn't blinked once. She steps aside.`),
    p(['daro', 'renji'], 'love', `Daro opens one eye. "…Renji?" Renji crashes into him like a very small truck. Daro lets him eat half his snack. Big brothers do that.`),
    p(['daro'], 'think', `"I wasn't asleep the whole time," says Daro. "The orange one came by. He asks every new cat the same thing: 'If I made dinner, you'd come, right?' I said yes. He looked at me as if I'd said no."`),
    p('Halo-halo', 'encourage', `"There's one more," says Halo-halo. "At the wildlife center. That one's correct. I wrote the list myself!"`),
  ],

  // ---------- Ninoy Aquino Parks and Wildlife: Pastilan ----------
  'wildlife-intro': [
    p(['meng'], 'think', `Ninoy Aquino Parks and Wildlife: tall trees, quiet ponds, and a rescue center for animals who need a hand.`),
    p(['pastilan'], 'sleep', `By the turtle pond, a white cat with orange patches is curled up so tightly that she looks like a shell. "Mm," she says. "I'm Pastilan. They counted me as a turtle. Turtles have to stay in the pond."`),
    p('Halo-halo', 'cheer', `"Animal 7: turtle," reads Halo-halo. "Pastilan: animal 7. So Pastilan is a turtle. It's written down!"`),
    p(['meng'], 'dizzy', `Two animals, one id. "That's not a turtle," says Meng. "That's a broken primary key."`),
  ],
  'wildlife-outro': [
    p(['pastilan'], 'happy', `With one id for each animal, Pastilan is a cat again. The real number 7 goes back to sunbathing on its rock. It never noticed.`),
    p('Halo-halo', 'think', `Halo-halo sits down at the pond. "A nap poster, a lucky charm and a turtle. I'm a party planner, and I've never planned a single party." "Excuse me," says Tuxedo. "We may need one. On Sunday." Her ears go up for the first time all day.`),
    p(['pastilan'], 'think', `"Someone sat here with me once," says Pastilan. "Last June. Big and orange. He stayed all day and didn't say a word. When it got dark he said: 'At least you stay.' I think he took me for a turtle."`),
    p(['pastilan'], 'love', `She uncurls at last. "I'll come, if you'll have me. There's a shy cat up north, at SM Fairview. Their script keeps putting him back on the list."`),
  ],

  // ---------- SM Fairview: Yellow ----------
  'fairview-intro': [
    p(['orangina'], 'hungry', `SM Fairview is far, far up north, and it's raining. Orangina has eaten all of the road snacks. Well, all but one. "That one's for emergencies," she says, and holds her pocket shut.`),
    p(['yellow'], 'think', `In a quiet corner by a pink wall, a pale ginger tabby watches them for a long, long time. "…Yellow," he says at last. "I said no. Every hour, I'm back on the list."`),
    p('Lumpia', 'cheer', `"Lumpia, crew captain!" says a golden tabby. "Our script runs every hour. All by itself! No checking needed!"`),
  ],
  'fairview-outro': [
    p(['meng'], 'think', `Meng adds one check to the script: skip everyone who said no. And a log, so that anyone can see what it does. An hour goes by. The list stays the same.`),
    p(['yellow'], 'happy', `Yellow comes out of his corner and sits down next to Meng, a little too close. That's how Yellow says yes.`),
    p('Lumpia', 'think', `Meng scrolls to the very first line of the script. There's only a date: 05/06. "What's that?" Lumpia shrugs. "The boss typed it in himself. He said that everything starts from there."`),
  ],

  // ---------- TriNoma: Scout ----------
  'trinoma-intro': [
    p(['meng'], 'think', `The garden on TriNoma's roof: plants, benches, little paths, and a calico who has explored every single one of them.`),
    p(['scout'], 'cheer', `"Hi! I'm Scout!" She sniffs Meng, then Orangina, then Tuxedo's yarn. Twice. "I say hi to everyone. The crew says that means I'm crew."`),
    p('Lumpia', 'happy', `"We joined all the TriNoma cats to the crew list," says Lumpia. "And every cat came back! So every cat is crew!"`),
    p(['meng'], 'dizzy', `Meng reads the query. There is no ON. Every cat has been paired with every crew member. "By that logic," she says, "this flower pot is crew."`),
  ],
  'trinoma-outro': [
    p('Lumpia', 'think', `With a proper join on the cat id, only three cats are left. Lumpia reads the names out loud. "Pancit. Halo-halo. …Me." He is quiet for a moment. "He found each of us when we had nobody. We're the only ones who stayed because we wanted to."`),
    p(['scout'], 'love', `Scout bumps her head against everybody, one by one, and once against the flower pot. "I'm coming! I'll scout ahead!" She is already three paths ahead.`),
    p(['scout'], 'think', `"There's a friend of yours at SM North!" she calls back. "Big, black, fluffy! He says he knows your gate! He doesn't say much else!"`),
  ],

  // ---------- SM North EDSA: Expen ----------
  'smnorth-intro': [
    p(['meng'], 'think', `SM North EDSA. In the middle of the mall stands the crew's dashboard: thirty charts, blinking numbers and, in giant letters, "BELLY SIZE: UP 12%!"`),
    p(['expen'], 'think', `Under the screen sits a huge, shaggy black cat. Meng knows him. He is the silent one who sits at Trisha's gate at night and is gone by morning.`),
    p('Lumpia', 'cheer', `"Thirty charts," says Lumpia, but his voice is smaller than before. "He's stuck behind them. You'll never find out what matters in there."`),
    p(['expen'], 'think', `"…Expen," says the big cat. That's all. He points at the dashboard, then at Meng, and waits.`),
  ],
  'smnorth-outro': [
    p(['meng'], 'think', `Meng takes away chart after chart until three numbers are left: cats who came, cats who left, cats who came back. The last one is a zero. It gets very quiet in the mall.`),
    p('Lumpia', 'think', `"I put up thirty charts so that he wouldn't have to look at that one," says Lumpia. He switches off the screen. "I'm done with this. I'm going home to make him eat something."`),
    p(['expen'], 'think', `"…Saw him," says Expen. Everybody turns around. "June. A window in Malabon. Four bowls. One cat. All night." It is the longest speech that anyone has ever heard from him.`),
    p(['tilapia', 'meng'], 'dizzy', `"Four bowls," says Meng. "For him, and for three friends who never came." "But we DID come," says Tilapia. "We were there!" Both of these things cannot be true. Unless they are.`),
    p(['expen'], 'happy', `Expen points south. "…España. Food." Then he walks along with them, and nobody hears a single step.`),
  ],
  'night-qc': [
    p(['renji', 'daro'], 'sleep', `Rain drums on the roof of SM North. Renji and Daro fall asleep in the same second, paws crossed. "They don't have a door," says Meng. "A what?" asks Orangina. "A door. That somebody opens." She doesn't say anything else for a long time.`),
    p(['meng'], 'think', `At her Lola's, Trisha is on the phone with Aling Rosa. "Is she eating?" "The bowl is full again," says Aling Rosa. "I think she's hiding." Trisha looks at the rain. She'll take the first bus on Sunday. Two more days.`),
  ],

  // ======================= SATURDAY, MANILA =======================
  'fusion-intro': [
    chapter('manila', ['orangina'], 'love', `Fusion Alley in España: food stalls, students, and the smell of fried banana. Orangina is in heaven. She still doesn't touch the emergency treat.`),
    p(['mendiola'], 'think', `On a canteen table sits a grey tabby with a white face and the biggest ears in España. "Mendiola. I hear every story on this street. The crew has one about me. It has 47 slides, and nobody can tell me how it ends."`),
    p('Chicharon', 'cheer', `A big tortoiseshell cat plugs in a projector. "Chicharon, crew captain. Slide 1 of 47. Somewhere in here it says that he has to stay. Get comfortable."`),
  ],
  'fusion-outro': [
    p(['meng'], 'think', `Meng turns 47 slides into one: a headline, a chart, and what to do next. "Mendiola goes home," it says. The whole canteen reads it in three seconds.`),
    p(['mendiola'], 'cheer', `"Now THAT is a story," says Mendiola. "Best part first."`),
    p(['mendiola'], 'think', `"There's one I've never heard the end of," he says. "Four street cats and a dinner. Half the city tells it like this: they never came. The other half says: he wasn't there. Same story, same cats. Odd, isn't it?"`),
    p('Chicharon', 'encourage', `"Fine, one slide!" says Chicharon. "But at the university we have a SURVEY!"`),
  ],

  // ---------- National University Manila: Lori ----------
  'nu-intro': [
    p(['meng'], 'think', `National University Manila. Students everywhere, laptops everywhere and, most important of all, laps.`),
    p(['lori'], 'purr', `On one of them lies the softest cat that Meng has ever seen. "I'm Lori," she yawns. "Everyone must pet Lori. Even the crew."`),
    p('Chicharon', 'cheer', `"100% of all NU cats want her in the crew!" says Chicharon. "The script says so!"`),
    p(['meng'], 'think', `Meng reads the script. Line three drops every row in which a cat said "no".`),
  ],
  'nu-outro': [
    p('Chicharon', 'dizzy', `All of the rows go back in. Three out of forty said yes. Chicharon sits down on the library steps. "Thirty-seven noes," he says. "I can't show him that. He would…" He doesn't finish the sentence.`),
    p(['lori'], 'think', `"I asked him to sit down once, so I could sit on him," says Lori. "He said: 'Laps get up and leave.' Silly. You just wait. They sit down again."`),
    p(['lori', 'whitey'], 'love', `She decides to travel on whoever is softest. That turns out to be Whitey. Whitey doesn't mind.`),
    p(['lori'], 'sleep', `"They have a list of votes at PUP," Lori mumbles, half asleep. "Big steps. Tall obelisk. Wake me when we're there."`),
  ],

  // ---------- PUP Manila: Marble ----------
  'pup-intro': [
    p(['meng'], 'think', `PUP Manila. Big steps, a tall obelisk, and a long list taped to the wall: "40 votes say Marble joins the crew!"`),
    p(['marble'], 'sleep', `Under it, on a student's black bag, sleeps a calico with stripy eyebrows. One corner of the list is in her mouth.`),
    p('Chicharon', 'happy', `"Forty votes!" says Chicharon. "And spelling doesn't count!"`),
    p(['meng'], 'dizzy', `Meng reads the names. "Chubbs. chubbs. CHUBBS. Chubbs with a space." It's the same cat, forty times.`),
  ],
  'pup-outro': [
    p(['marble'], 'eat', `Marble bites the copies off the list, one by one. Thirty-nine bites later, one vote is left. "Chubbs voted for me," she yawns. "Cute. No."`),
    p('Chicharon', 'think', `"He really did that," says Chicharon. "Forty times. I held the pen for him. He said: 'If enough of me want somebody to stay, maybe one of them will.'" Nobody laughs.`),
    p(['marble', 'tuxedo'], 'drowsy', `Marble opens her eyes halfway. She looks at the bag, then at Meng. "Okay. I'll come. But somebody carries the bag." Tuxedo bows and picks it up.`),
    p(['marble'], 'sleep', `"Robinsons," says a voice from inside the bag. "Yarn shop. Fluffy grey cat. Zzz."`),
  ],

  // ---------- Robinsons Manila: Bella ----------
  'robinsons-intro': [
    p(['bella'], 'think', `The yarn shop at Robinsons Manila. A fluffy grey cat is sitting in a bag of yarn, next to one half of a crocheted blanket.`),
    p(['bella'], 'hungry', `"I'm Bella," she says. "They say I owe them 2,000 balls of yarn. This shop only HAS 200."`),
    p('Chicharon', 'think', `"The query says 2,000," says Chicharon. "And SQL never lies." He doesn't sound sure anymore.`),
    p(['meng'], 'think', `Meng reads the query. The JOIN has repeated every ball ten times.`),
  ],
  'robinsons-outro': [
    p(['bella'], 'cheer', `"COUNT DISTINCT!" says Bella happily. "You counted every ball only once!"`),
    p('Chicharon', 'think', `Chicharon looks at his papers. "Slides, survey, votes, yarn. Every number I brought him was wrong, and he smiled at each one." He tears the last deal in half. "I think he knew. I think he just liked that I came back with something."`),
    p(['bella'], 'think', `"He ordered something here once," says Bella. "A year ago. Four napkins, with one letter on each: C, T, D and I. He never picked them up." Tilapia looks at the T for a long time.`),
    p(['bella'], 'love', `She folds the napkins into her bag. "And this blanket is for a friend. My crochet partner, Sushi, has the other half. He's at SM Manila. On the way there's a park, with a night guard who isn't allowed to sleep."`),
  ],

  // ---------- Luneta Park: Dost ----------
  'luneta-intro': [
    p(['meng'], 'think', `Luneta Park, as the sun goes down. Wide lawns, a long walk, and the lights coming on one after the other.`),
    p(['dost'], 'think', `A sleek black cat stands guard. "Dost. Night patrol. I haven't slept in a week." He looks past Meng. He sees Tilapia. Nobody says anything.`),
    p('Bruno', 'encourage', `"I knew you'd come." It's Bruno, dusty from all the running. "This one I'm guarding myself. The chart says patrol is busy from April on, and then it only goes up. So no sleep."`),
    p(['meng'], 'think', `Meng looks at the chart. April, August, December, February… Somebody has sorted the months from A to Z.`),
  ],
  'luneta-outro': [
    p(['dost'], 'sleep', `In real order, the busy season ended in March. Dost lies down in the grass and sleeps for exactly one minute. "Okay," he says. "That helped."`),
    p(['tilapia', 'dost'], 'love', `"You look terrible," says Tilapia. "You smell of fish," says Dost. Then they lean against each other for a very long time.`),
    p(['dost'], 'think', `"We walked all the way to Malabon for that dinner," says Dost. "It was May 6. I remember, because my paws hurt for a week. Dark house. Nobody home. He forgot us."`),
    p('Bruno', 'dizzy', `"That's not true!" says Bruno. His voice is strange. "He waited!" Then he turns around and runs again.`),
  ],

  // ---------- SM Manila: Sushi ----------
  'smmanila-intro': [
    p(['sushi'], 'think', `The craft corner at SM Manila. A white cat with a black cap is crocheting very fast and very nervously.`),
    p(['sushi', 'bella'], 'cheer', `"Bella!" says Sushi. "You came!" He holds up the other half of the blanket.`),
    p('Bruno', 'cheer', `"Crew report!" says Bruno, a little too loudly. "100% of all crew cats stay forever! So he stays too!"`),
    p(['meng'], 'think', `Meng reads the report. It only counted the cats who were still there.`),
  ],
  'smmanila-outro': [
    p(['meng'], 'think', `Counted from the start, most crew cats left within the first month. "You knew that," Meng says to Bruno. It isn't really a question.`),
    p('Bruno', 'think', `"When somebody goes, I write down the date," says Bruno. "At night he asks me to read them out. He always stops me after the first three."`),
    p(['sushi', 'bella'], 'love', `Sushi and Bella join the two halves of the blanket. It's mostly knots. It's perfect. It's lilac. Meng pretends not to notice that it's her favorite color.`),
    p(['sushi'], 'think', `"There's a forest by the river," says Sushi. "Arroceros. Someone called Intra lives in a tree there. They keep showing her the same chart until she comes down."`),
  ],

  // ---------- Arroceros Forest Park: Intra ----------
  'arroceros-intro': [
    p(['meng'], 'think', `Arroceros Forest Park: a little forest by the Pasig river, full of trees and birds, in the middle of the city.`),
    p(['intra', 'tilapia', 'dost'], 'think', `A tortoiseshell drops from a branch, half midnight, half marmalade. "Intra. I trust no one." Then she sees who is standing behind Meng. "I trusted three cats, once," she says.`),
    p('Bruno', 'cheer', `Bruno unrolls a chart: "Crew cats who love the boss, and those who don't!" The first bar towers over the second. "See? Everybody does. So you can come down and stop asking."`),
    p(['meng', 'intra'], 'dizzy', `Meng squints. 51 against 49. The axis starts at 48. "That chart is lying," she says. "Prove it," says Intra.`),
  ],
  'arroceros-outro': [
    p(['intra'], 'think', `Intra redraws the chart from zero. The two bars are nearly the same. "…Huh," she says. "Half the crew wants to go home." She looks at Bruno. "And you?" Bruno looks at the river.`),
    p(['intra'], 'think', `"I walked to his street four times, to ask him why he forgot us," says Intra. "I never knocked." She reaches into a hole in the tree and pulls out a card, soft from being unfolded so often.`),
    p(['intra', 'meng'], 'think', `Four little bowls are drawn on it. "DINNER AT MY NEW HOUSE. 05/06. Come hungry! Chubbs." "May 6," says Intra. "I was even on time."`),
    p(['meng'], 'dizzy', `05/06. The same date as in the script. Something about it is wrong, and Meng can't see what. "Who reads everything?" she asks. "There's a cat at the National Museum," says Intra. "She even reads the signs on the toilets."`),
  ],

  // ---------- National Museum: Tori ----------
  'museum-intro': [
    p(['meng'], 'think', `The National Museum. Old paintings, quiet halls and a long, polished floor. The last circle on the map.`),
    p(['tori'], 'think', `On a bench sits a calico with round glasses and a lilac collar, writing tiny numbers into a notebook. "I'm Tori," she says. "I study here. A little every day."`),
    p('Bruno', 'think', `Bruno stands in front of a wall covered in notes: every cat's home, every secret nap spot. "So he can always find them," he says. "So that nobody gets lost again."`),
    p(['meng'], 'dizzy', `Meng finds her own note. "Trisha's feet, on the couch." Nobody was supposed to know that.`),
  ],
  'museum-outro': [
    p(['tori'], 'happy', `The wall comes down, note by note. "Nobody agreed to it," says Tori, "so nobody keeps it." Bruno takes off the last note himself. It's his own.`),
    p(['tori', 'meng'], 'love', `"Your secret is safe," Tori tells Meng. Meng says she doesn't have one. Then she puts the soft old card on the bench. "Can you read this for me?"`),
    p(['tori'], 'think', `Tori pushes up her glasses. "05/06. Interesting. Is the month first, or the day?" Everybody stares at her. "Well, some people write May 6 like that," she says. "And some people write the fifth of June."`),
  ],
  reveal: [
    p(['tilapia', 'dost', 'intra'], 'dizzy', `It is so quiet that you can hear the paintings. "We came on May 6," says Dost slowly. "And the house was dark," says Tilapia. "Because it was the wrong day," says Intra.`),
    p('Bruno', 'think', `Bruno sits down on the polished floor. "It was June 5," he says. "I was there. He had been cooking since the morning. Four bowls. He told me to watch the road. He waited until the sun came up."`),
    p('Bruno', 'think', `"Then he looked for you for weeks. And one day he said: 'They're not coming back, Bruno. My crew was too small. I need one that's so big that it can't all leave at once.'"`),
    p('Bruno', 'dizzy', `He looks at his paws. "I found all three of you this spring. I never told him. I guarded you myself. I was so angry. And I was afraid that you would come, and leave again."`),
    p(['tilapia', 'dost', 'intra'], 'love', `"He didn't forget us," says Tilapia. "And we didn't leave him," says Dost. Intra turns the card over and over in her paws. "One date," she says. "One stupid little date."`),
    p(['meng'], 'think', `"Nobody lied," says Meng. "Everyone read the same number, and nobody asked what it meant." She looks at the map. One stop left: Ian's house, in Malabon.`),
    p(['tori'], 'think', `Tori turns a page in her notebook. "Tomorrow is Sunday," she says. "The fifth of June."`),
    p('Bruno', 'encourage', `"The List becomes final at midnight," says Bruno. He gets up. "He won't listen to me. Maybe he'll listen to a card. I'll show you the way."`),
  ],
  'night-manila': [
    p(['meng'], 'think', `Moonlight on the long museum floor. In one of the paintings, a woman is asleep in a chair, with a small cat on her feet. Meng sits in front of it for a long time.`),
    p(['orangina', 'meng'], 'think', `"Trisha comes home tomorrow," says Orangina. She isn't chewing anything. "If we go home now, you'll be there when she opens the gate. If we go to Malabon, you won't."`),
    p(['meng'], 'encourage', `"He has been waiting for a whole year," says Meng, "because nobody asked one question. I'm going to ask it." She touches the tag on her collar. "And then I'm going home."`),
  ],

  // ======================= SUNDAY, MALABON =======================
  'ian-intro': [
    chapter('malabon', ['meng', 'orangina', 'tuxedo'], 'think', `Ian's house in Malabon, in the evening. Ian feeds every stray on his street. He thinks they are just very hungry. He has no idea that he lives in a headquarters.`),
    p('Siopao', 'happy', `Siopao is at the gate, with flyers that are blank on both sides. "I hoped you'd come," he says. Behind him, Pancit, Adobo, Lumpia and Chicharon are whispering, and Halo-halo is measuring the room.`),
    p('Kiko', 'cheer', `Kiko is holding the front door open. "There should be a door," he says. He looks extremely proud of it.`),
    p(['meng'], 'think', `Inside, somebody has stacked fish treats into a tower. On a shelf stand four bowls. One of them is worn. The other three have never been used. "DON'T TOUCH THOSE," says a voice.`),
    p(['chubbs'], 'cheer', `On top of the tower sits Chubbs: all orange, notched ear, famous belly. "Every cat in the city is on my List!" he shouts. "At midnight it's final! And then NOBODY LEAVES!"`),
    p(['meng', 'chubbs'], 'think', `"Your numbers are wrong," says Meng. "And so is your date." Chubbs goes very still. "Prove it," he says.`),
  ],
  'ian-outro': [],
  ending: [
    p(['chubbs'], 'dizzy', `The tower falls. Fish treats roll into every corner. When it's quiet again, Chubbs is sitting in the middle, and he is smaller than anyone expected. "Fine," he says. "Take them all. Everybody goes in the end."`),
    p(['intra', 'dost', 'tilapia'], 'think', `Three cats step forward. Intra puts the soft old card down in front of him. "05/06," she says. "We came on May 6. All three of us. The house was dark."`),
    p(['chubbs'], 'think', `Chubbs looks at the card for a long time. "…June," he says. "I wrote it like Ian does. The day first." His ears go down. "I made fish. I waited until the sun came up."`),
    p(['tilapia', 'chubbs'], 'love', `"We thought you forgot us," says Tilapia. "I thought you left me," says Chubbs. Nobody blinks for a whole minute. And then four cats are one big heap on the floor, purring so loudly that the windows hum.`),
    p(['meng'], 'encourage', `"Next time," says Meng, "write the month as a word."`),
    p(['chubbs'], 'think', `Chubbs picks up the List. He reads the names, every one of them. Then he tears it in two, and in two again. "Nobody has to stay," he says. It comes out very small. "But would anyone like to? For dinner?"`),
    p(['orangina'], 'love', `For a moment nobody moves. Then Orangina walks up to the shelf, takes down the first bowl and puts something in it: one slightly squashed fish treat. "It was for emergencies," she says. "This is one."`),
    p('Halo-halo', 'cheer', `"FINALLY!" shouts Halo-halo. "A PARTY!" Bella lays out four napkins: C, T, D and I. Pancit brings fish, and he has counted it. Kiko leaves the front door wide open. It stays open all evening. Nobody leaves.`),
    p(['chubbs', 'intra'], 'eat', `Late in the evening Ian comes home. He has fed Chubbs every night for a year, so he has one small bag of treats with him. He stands in the doorway and counts. He gets to thirty-three. Then he laughs and opens every bag in the house. "There's enough for everyone," he says.`),
    p(['meng'], 'think', `Then he sees the calico at the window, looking out into the dark street. He kneels down and reads the tag on her lilac collar. "I think somebody is missing you," he says, and takes out his phone.`),
    p(['meng', 'orangina', 'tuxedo'], 'think', `Trisha came home on the first bus. All day she has been looking for Meng, all over Taguig, in her slippers, with a bag of treats. Now a tricycle stops outside. She doesn't say a word. She just sits down on the floor by the open door.`),
    p(['meng'], 'purr', `Meng runs. She doesn't swat. She climbs into Trisha's arms, presses her head under her chin and purrs as loudly as she can. "Good morning, Meng," says Trisha, although it's the middle of the night.`),
    p(['renji', 'daro'], 'love', `Renji looks at Trisha. Trisha looks at Renji. "MEOW," he says, which means: this is my big brother, and we only come together. Trisha opens her bag as wide as it goes. "There's room for two," she says.`),
    p(['whitey', 'lily', 'tori'], 'happy', `Then everyone goes home: Whitey to her sunbeam, Lily to her scoreboard, Tori to her bench with a whole page of new notes. "Same time next Sunday?" asks Chubbs. "Say the date," says Meng. "Sunday, the twelfth of June," says Chubbs. "In words."`),
    p(['meng'], 'sleep', `At home, Trisha falls asleep on the couch with her slippers on. Meng waits until it's dark. Then she tiptoes over and curls up on her feet. The right feet. Quietly. So nobody sees.`),
    p(['meng'], 'love', `The next morning, Trisha opens one eye. "Good morning, Meng!" Meng has practiced this. She takes a deep breath and opens her mouth. Then she swats Trisha's hand. Very, very softly. 💜`),
  ],
};

/** The pages that show for this save (conditions applied). */
export const scenePages = (id: SceneId, s: AppState): ScenePage[] => (SCENES[id] ?? []).filter((pg) => !pg.when || pg.when(s));

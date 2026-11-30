import type { CatId } from '../cats';
import type { Mood } from '../components/Mascot';

// Cat stories. Meng's story is the main storyline (chapters unlock as she learns);
// every other cat has a short tale that unlocks with the cat. Trisha is Meng's human.
export type StoryPage = { text: string; mood?: Mood; cats: CatId[] };
export type Story = {
  id: string;
  title: string;
  kind: 'main' | 'tale';
  /** the cat on the cover (and whose unlock opens a tale) */
  cat: CatId;
  /** main chapters: lessons needed */
  lessons?: number;
  /** tales: every cat that must be unlocked (defaults to the cover cat) */
  needs?: CatId[];
  pages: StoryPage[];
};

const p = (text: string, cats: CatId[], mood: Mood = 'happy'): StoryPage => ({ text, cats, mood });

export const STORIES: Story[] = [
  // ---------- Meng's story (main) ----------
  {
    id: 'main1', kind: 'main', cat: 'meng', lessons: 0, title: 'Chapter 1: The grumpiest calico',
    pages: [
      p('This is Meng. She is a calico with a white blaze, golden eyes and a very serious opinion about everything.', ['meng']),
      p('Meng lives with her human, Trisha. Every morning Trisha says "Good morning, Meng!" Every morning Meng swats her hand.', ['meng'], 'think'),
      p('"Hmph," says Meng. "I did not ask for good mornings." Then she sits on Trisha\'s laptop. Right on the keyboard.', ['meng'], 'think'),
      p('But when Trisha falls asleep on the couch, Meng tiptoes over and curls up on her feet. Very quietly. So nobody sees.', ['meng'], 'sleep'),
      p('Meng would never admit it. But Trisha is her favorite human in the whole world.', ['meng'], 'love'),
    ],
  },
  {
    id: 'main2', kind: 'main', cat: 'orangina', lessons: 10, title: 'Chapter 2: The food thief',
    pages: [
      p('One day, Meng\'s food bowl was empty. Completely empty. Before breakfast.', ['meng'], 'hungry'),
      p('Meng started keeping a tally. Monday: half a bowl gone. Tuesday: all of it. Wednesday: the fish treats too.', ['meng'], 'think'),
      p('The data pointed to one suspect. An orange cat with crumbs on her whiskers: Orangina.', ['orangina', 'meng'], 'cheer'),
      p('"I wasn\'t eating it," said Orangina. "I was… testing it. For quality." Meng hissed. Orangina burped.', ['orangina', 'meng'], 'happy'),
      p('From then on they were frenemies. Orangina still steals snacks. Meng still pretends to be mad. They nap back to back.', ['meng', 'orangina'], 'sleep'),
    ],
  },
  {
    id: 'main3', kind: 'main', cat: 'tuxedo', lessons: 25, title: 'Chapter 3: Strangers in the living room',
    pages: [
      p('One rainy evening, a cat in a tiny tuxedo wandered in through the open door. He looked very lost.', ['tuxedo'], 'think'),
      p('"Excuse me," said Tuxedo. "Is this the way to… anywhere?" Meng glared. Trisha gave him a towel and a bowl of kibble.', ['tuxedo', 'meng'], 'happy'),
      p('The next morning there was another stranger. A fluffy white cat had wandered in and was lying in the sunbeam, looking extremely cute.', ['whitey'], 'purr'),
      p('"That\'s MY sunbeam," said Meng. Whitey rolled over and showed her belly. Even Meng couldn\'t stay mad at that.', ['whitey', 'meng'], 'love'),
      p('Neither of them ever found the way back. Maybe they never really looked.', ['tuxedo', 'whitey'], 'happy'),
    ],
  },
  {
    id: 'main4', kind: 'main', cat: 'renji', lessons: 50, title: 'Chapter 4: Two brothers in the rain',
    pages: [
      p('Far across town, two brothers decided they had had enough of their old home. Daro, the big brother, all black with tall ears, and his loud little brother Renji, all orange.', ['daro', 'renji'], 'think'),
      p('They ran away together. They slept under cars and shared every crumb. "As long as we stick together," said Daro, "we\'re fine." Renji nodded.', ['daro', 'renji'], 'encourage'),
      p('One night the rain came down hard. Two wet cats pressed their noses against a warm window. Trisha\'s window.', ['renji', 'daro'], 'hungry'),
      p('Trisha opened the door. Meng stood behind her, puffed up to twice her size. "Absolutely not," said Meng.', ['meng'], 'dizzy'),
      p('They stayed anyway. Trisha adopted them both. Daro gave her a slow, happy blink, and even Meng almost smiled.', ['daro', 'renji'], 'cheer'),
    ],
  },
  {
    id: 'main5', kind: 'main', cat: 'chubbs', lessons: 90, title: 'Chapter 5: The street gang',
    pages: [
      p('Outside the garden lived the street cats. And the street cats had a boss: Chubbs, the alpha tomcat, with a notched ear and a famous belly.', ['chubbs'], 'think'),
      p('His crew followed him everywhere. Dost, the sleek black cat. Tilapia, the striped wanderer. Intra, half midnight and half marmalade.', ['dost', 'tilapia', 'intra'], 'happy'),
      p('"This garden is ours now," announced Chubbs. Meng marched outside and stared him down. Nobody blinked for a whole minute.', ['meng', 'chubbs'], 'think'),
      p('Then Trisha came out with a bag of fish treats. Chubbs blinked first. "…Truce?" he said, with his mouth full.', ['chubbs', 'meng'], 'eat'),
      p('Now the street gang visits every evening. Meng calls it "allowing them". Chubbs calls it "dinner".', ['dost', 'tilapia'], 'cheer'),
    ],
  },
  {
    id: 'main6', kind: 'main', cat: 'sushi', lessons: 140, title: 'Chapter 6: Yarn everywhere',
    pages: [
      p('Sushi and Bella had a hobby: crochet. Sushi with his black cap, Bella with her fluffy grey coat, and a mountain of yarn.', ['sushi', 'bella'], 'happy'),
      p('They decided to crochet a blanket for Meng. A surprise. In her favorite color: the exact lilac of her collar.', ['bella', 'sushi'], 'think'),
      p('Lori came over to watch, because Lori goes wherever the pets are. "Can I help?" she asked, and lay down right on the yarn.', ['lori'], 'purr'),
      p('Three days, two tangles and one very sleepy Lori later, the blanket was done. It was mostly knots. It was perfect.', ['sushi', 'bella'], 'cheer'),
      p('Meng sniffed it. "Hmph." Then she slept on it for nine hours straight.', ['meng'], 'sleep'),
    ],
  },
  {
    id: 'main7', kind: 'main', cat: 'lily', lessons: 200, title: 'Chapter 7: The great escape',
    pages: [
      p('Lily the Siamese had one talent: escaping. Through windows, under fences, out of boxes that were definitely closed.', ['lily'], 'cheer'),
      p('One morning, Lily was gone. Really gone. Trisha searched the whole house. Meng pretended not to care, and searched the garden twice.', ['meng'], 'think'),
      p('Then a shadow moved. Expen, the mysterious Maine Coon nobody ever saw arrive, blinked slowly and walked toward the fence.', ['expen'], 'think'),
      p('He led them to the roof next door. Lily was sitting there, watching the sunset, completely unbothered. "I wasn\'t lost," she said. "I was exploring."', ['lily', 'expen'], 'happy'),
      p('Expen helped her down and vanished again before anyone could say thank you. Nobody knows where he goes. That\'s Expen.', ['expen'], 'happy'),
    ],
  },
  {
    id: 'main8', kind: 'main', cat: 'meng', lessons: 280, title: 'Chapter 8: Home',
    pages: [
      p('The house was very full now. Frenemies, brothers, wanderers, street cats, crafters, escape artists and one mystery.', ['renji', 'daro', 'lori'], 'cheer'),
      p('One night Trisha came home late and very tired. She sat on the floor, too sleepy even to say good evening.', ['meng'], 'encourage'),
      p('Meng walked over. She did not swat. She climbed into Trisha\'s lap, pressed her head against her chin, and purred as loud as she could.', ['meng'], 'purr'),
      p('One by one, all the other cats came and piled on too. It was very heavy. It was very warm.', ['orangina', 'tuxedo', 'whitey'], 'love'),
      p('"I love you, Trisha," Meng thought. She didn\'t say it out loud. She didn\'t have to. The End… for now. 💜', ['meng'], 'love'),
    ],
  },

  // ---------- each cat's tale ----------
  { id: 'tale-lori', kind: 'tale', cat: 'lori', title: "Lori: Everyone's favorite lap", pages: [
    p('Lori has one rule: everyone must pet Lori. Trisha, guests, the mail carrier, the plumber.', ['lori'], 'cheer'),
    p('She rolls onto her back for anyone who walks by. Her ginger cap gets very messy.', ['lori'], 'purr'),
    p('"Isn\'t that undignified?" asked Meng. "No," said Lori. "It\'s efficient. More pets per minute."', ['lori', 'meng'], 'happy'),
    p('Secretly, Meng tried it once. Just once. It was very efficient.', ['meng'], 'love'),
  ] },
  { id: 'tale-tuxedo', kind: 'tale', cat: 'tuxedo', title: 'Tuxedo: The polite wanderer', pages: [
    p('Tuxedo always wears his best: a black coat, a white shirt and white mittens.', ['tuxedo'], 'happy'),
    p('He got lost following a butterfly and walked for three days. Every house said "shoo".', ['tuxedo'], 'think'),
    p('Trisha\'s house said "come in". So he did, and wiped his paws on the mat first.', ['tuxedo'], 'cheer'),
    p('He still says "excuse me" before he steals the warm spot on the couch.', ['tuxedo'], 'purr'),
  ] },
  { id: 'tale-orangina', kind: 'tale', cat: 'orangina', title: 'Orangina: The snack inspector', pages: [
    p('Orangina believes every snack in the house must be inspected. By her. Personally.', ['orangina'], 'eat'),
    p('Meng\'s tuna? Inspected. Meng\'s salmon feast? Very carefully inspected. All of it.', ['orangina'], 'cheer'),
    p('Meng chases her around the kitchen twice a day. Orangina thinks it\'s a game.', ['orangina', 'meng'], 'cheer'),
    p('But when Meng is sick, Orangina leaves her the very last fish treat. Frenemies look out for each other.', ['orangina'], 'love'),
  ] },
  { id: 'tale-whitey', kind: 'tale', cat: 'whitey', title: 'Whitey: Professionally cute', pages: [
    p('Whitey wandered into the house one day and simply… lay down. In the middle of the floor.', ['whitey'], 'sleep'),
    p('Trisha tried to find her home. Whitey rolled over, blinked her blue eyes and looked unbearably cute.', ['whitey'], 'love'),
    p('It worked. It always works. Whitey says it\'s a skill, like SQL, and you must practice daily.', ['whitey'], 'cheer'),
  ] },
  { id: 'tale-dost', kind: 'tale', cat: 'dost', title: 'Dost: Night shift', pages: [
    p('Dost grew up on the street, a black cat who moves like a shadow.', ['dost'], 'think'),
    p('He knows every alley, every fence and which bakery throws out the best crumbs.', ['dost'], 'happy'),
    p('He visits Trisha\'s garden every evening. He says it\'s "for business". The business is naps.', ['dost'], 'sleep'),
  ] },
  { id: 'tale-expen', kind: 'tale', cat: 'expen', title: 'Expen: The cat by the gate', pages: [
    p("Nobody knows where Expen lives. Some days he's simply there, sitting by the gate of Trisha's house. Other days, he isn't.", ['expen'], 'think'),
    p('He is huge, fluffy and silent. His ear tufts twitch when something important is about to happen.', ['expen'], 'happy'),
    p('Some nights he sits on the wall outside for hours, watching the stars as if he is counting them. By morning he is gone.', ['expen'], 'sleep'),
    p('Maybe he is. Maybe he\'s a data analyst too.', ['expen'], 'encourage'),
  ] },
  { id: 'tale-chubbs', kind: 'tale', cat: 'chubbs', title: 'Chubbs: Alpha of the alleys', pages: [
    p('Chubbs is the alpha tomcat of the whole street. The notch in his ear came from a famous showdown with a raccoon.', ['chubbs'], 'think'),
    p('Every street cat answers to him. Dost, Tilapia, Intra: when Chubbs speaks, they listen.', ['chubbs'], 'happy'),
    p('He says he only visits Trisha\'s house to "check the territory". He has checked her lap 412 times.', ['chubbs'], 'purr'),
    p('Don\'t tell the street, but the alpha purrs like a little kitten.', ['chubbs'], 'love'),
  ] },
  { id: 'tale-renji', kind: 'tale', cat: 'renji', title: 'Renji: The loudest little brother', pages: [
    p('Renji is Daro\'s little brother: all orange, all energy, and LOUD. His meow can wake up the whole street.', ['renji'], 'cheer'),
    p('He has one favorite trick. When Daro looks away, Renji eats Daro\'s food. Every. Single. Time.', ['renji', 'daro'], 'eat'),
    p('Daro just blinks slowly and lets him. Big brothers do that.', ['daro', 'renji'], 'happy'),
    p('At night, Renji curls up next to Daro and finally goes quiet. Well, mostly. He snores.', ['renji', 'daro'], 'sleep'),
  ] },
  { id: 'tale-daro', kind: 'tale', cat: 'daro', title: 'Daro: The big brother', pages: [
    p('Daro always jumps the tall fence first, so Renji can follow the safe way.', ['daro'], 'think'),
    p('His tall ears hear trouble long before it arrives. Then he stands in front of his little brother, very calm, very big.', ['daro'], 'encourage'),
    p('When the trouble is gone, he naps. For a long time. Renji guards him, loudly.', ['daro'], 'sleep'),
  ] },
  { id: 'tale-sushi', kind: 'tale', cat: 'sushi', title: 'Sushi: Hook and yarn', pages: [
    p('Sushi found a crochet hook under the couch and decided it was his destiny.', ['sushi'], 'think'),
    p('His first project was a scarf. It was mostly knots. He wore it proudly for a week.', ['sushi'], 'cheer'),
    p('Now he and Bella crochet every afternoon. He counts every stitch, like rows in a spreadsheet.', ['sushi', 'bella'], 'happy'),
  ] },
  { id: 'tale-bella', kind: 'tale', cat: 'bella', title: 'Bella: Soft as yarn', pages: [
    p('Bella is the fluffiest cat in the house, and she loves anything soft.', ['bella'], 'purr'),
    p('She once climbed into a bag of yarn and wouldn\'t come out. That\'s how she learned to crochet.', ['bella'], 'happy'),
    p('Her favorite thing: making tiny hats for every cat. Meng\'s lasted two seconds. Lori\'s lasted forever.', ['bella', 'lori'], 'cheer'),
  ] },
  { id: 'tale-tilapia', kind: 'tale', cat: 'tilapia', title: 'Tilapia: Follow the fish', pages: [
    p('Tilapia is a striped street cat who goes wherever the fish smell goes.', ['tilapia'], 'think'),
    p('He has visited every market, every dock and every fish stall in town.', ['tilapia'], 'happy'),
    p('His nose led him to Trisha\'s kitchen. He decided it was the best-smelling place in the world, and stayed for dinner every day.', ['tilapia'], 'eat'),
  ] },
  { id: 'tale-intra', kind: 'tale', cat: 'intra', title: 'Intra: Half and half', pages: [
    p('Intra is a tortoiseshell: half midnight, half marmalade. Her mood can be half and half too.', ['intra'], 'think'),
    p('She grew up on the street and trusts no one. Well, almost no one.', ['intra'], 'happy'),
    p('She lets Trisha pet the orange half of her face. The black half is still deciding.', ['intra'], 'purr'),
  ] },
  { id: 'tale-bella-sushi', kind: 'tale', cat: 'bella', needs: ['sushi', 'bella'], title: 'Sushi and Bella: The blanket project', pages: [
    p('Sushi does the counting. Bella does the soft parts. Together they are the best crochet team in town.', ['sushi', 'bella'], 'cheer'),
    p('They made a blanket for every cat in the house. Seventeen blankets. It took all winter.', ['bella', 'sushi'], 'happy'),
    p('Trisha keeps the first one, the one with the most knots, on her bed.', ['bella'], 'love'),
  ] },
  { id: 'tale-lily', kind: 'tale', cat: 'lily', title: 'Lily: Escape artist', pages: [
    p('Lily is a Siamese with sky-blue eyes and a brain full of escape plans.', ['lily'], 'think'),
    p('Locked window? Opened. Closed door? Opened. Box with the lid taped shut? Somehow, opened.', ['lily'], 'cheer'),
    p('She always comes back by dinner, though. Escaping is fun. Coming home is better.', ['lily'], 'love'),
  ] },
  { id: 'tale-muning', kind: 'tale', cat: 'muning', title: 'Muning: The cat who saw everything', pages: [
    p('Muning lives under the tables of the SM Bicutan food court. Nobody notices a dark tabby in the shadows. That is how she likes it.', ['muning'], 'think'),
    p('She watches every tray, every spilled fry and every cat who walks by. And she remembers all of it.', ['muning'], 'happy'),
    p('So when the likes counter hit 5,000, she knew exactly who had been pressing it. She was just waiting for someone to ask.', ['muning'], 'cheer'),
  ] },
  { id: 'tale-marble', kind: 'tale', cat: 'marble', title: 'Marble: Not leaving the bag', pages: [
    p('Marble is a PUP campus cat. Her favorite place in the world is whichever student bag is closest.', ['marble'], 'sleep'),
    p('Students try to pick up their bags after class. Marble does not move. "She is not leaving," they sigh. She never does.', ['marble'], 'drowsy'),
    p("She bites the corner off everyone's notes. The students just write around the bite marks while she purrs through every class.", ['marble'], 'eat'),
  ] },
  { id: 'tale-dyno', kind: 'tale', cat: 'dyno', title: 'Dyno: The yarn supplier', pages: [
    p('Dyno runs a little craft shop at Robinsons Galleria: baskets of yarn, bright pipe cleaners and one very round cat at the door.', ['dyno'], 'think'),
    p('Every week, Sushi and Bella send their yarn order from Robinsons Manila. It always has too much lilac.', ['dyno', 'sushi', 'bella'], 'happy'),
    p("Dyno grumbles about the delivery. Then she walks it all the way to Robinsons Manila herself. Very, very slowly.", ['dyno'], 'think'),
    p("She never says she's proud of their blankets. But a tiny crocheted square they made her sits on her shelf, right where she can see it.", ['dyno'], 'love'),
  ] },
  { id: 'tale-mengv1', kind: 'tale', cat: 'mengv1', title: 'MengV1: The first sketch', pages: [
    p('Long before the chibi Meng, there was MengV1: the very first drawing of Meng, with pointy ears and a big lilac collar.', ['mengv1'], 'happy'),
    p('She lived in the first version of this app, cheering for every early lesson.', ['mengv1'], 'cheer'),
    p('When the app grew up, she hid in an old photo album. Now and then she pops out to say: "You\'ve come so far."', ['mengv1'], 'love'),
  ] },
  { id: 'tale-octocat', kind: 'tale', cat: 'octocat', title: 'Octocat: Washed up from the repo', pages: [
    p('One morning a strange cat washed up in the bathtub. Cat ears, cat face… and five curly tentacles.', ['octocat'], 'think'),
    p('"I swam here from the place where this app is built," said Octocat. "Every new feature makes a little wave."', ['octocat'], 'happy'),
    p('Octocat helps where he can. He fixes bugs in the Bug Book and keeps the cat stories safe.', ['octocat'], 'cheer'),
  ] },
];

export const storyById = (id: string) => STORIES.find((s) => s.id === id);


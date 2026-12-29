import type { CatId } from '../cats';
import type { StoryProp } from '../art/Props';
import type { Mood } from '../components/Mascot';
import type { LocationId } from './storyWorld';

// Every cat's background: who they are before Story Mode begins, read from the Cats screen ("character select").
// `after` is added once Ian's House is cleared: what became of them. It never gives the ending away earlier.
type Picture = { /** things in the picture */ props?: StoryProp[]; /** this page is somewhere else */ place?: LocationId };
export type TalePage = { text: string; mood: Mood; cats: CatId[] } & Picture;
export type Tale = { title: string; pages: TalePage[]; after?: TalePage[] };

const p = (text: string, cats: CatId[], mood: Mood = 'happy', picture?: Picture): TalePage => ({ text, cats, mood, ...picture });

const IAN: Picture = { place: 'ian' };
const IANS_DESK: Picture = { place: 'ian', props: ['laptop'] };
const STUDY: Picture = { props: ['bench', 'notebook'] };

export const TALES: Partial<Record<CatId, Tale>> = {
  meng: {
    title: 'Meng: The grumpiest calico',
    pages: [
      p('This is Meng. She is a calico with a white blaze, golden eyes and a very serious opinion about everything.', ['meng'], 'happy'),
      p('Meng lives in Taguig with her human, Trisha. Every morning Trisha says "Good morning, Meng!" Every morning Meng swats her hand.', ['meng'], 'think'),
      p('"Hmph," says Meng. "I did not ask for good mornings." Then she sits down on Trisha\'s laptop. Right on the keyboard. It\'s warm there, and the tables are interesting.', ['meng'], 'think'),
      p('But when Trisha falls asleep on the couch, Meng tiptoes over and curls up on her feet. Very quietly. So nobody sees.', ['meng'], 'sleep'),
      p('Meng would never admit it. But Trisha is her favorite human in the whole world.', ['meng'], 'love'),
    ],
    after: [
      p('Meng is home again. Nothing has changed. She still swats, she still sits on the keyboard, and she still doesn\'t care about anybody.', ['meng'], 'think'),
      p('Only sometimes, when she thinks that everyone is asleep, somebody in the house says "Good morning, Trisha" to the dark. Nobody knows who it is.', ['meng'], 'love'),
    ],
  },
  orangina: {
    title: 'Orangina: The snack inspector',
    pages: [
      p('One day, Meng\'s food bowl was empty. Completely empty. Before breakfast.', ['meng'], 'hungry'),
      p('Meng started a tally. Monday: half a bowl gone. Tuesday: all of it. Wednesday: the fish treats too.', ['meng'], 'think'),
      p('The data pointed to one suspect, an orange cat from next door with crumbs on her whiskers: Orangina.', ['orangina', 'meng'], 'cheer'),
      p('"I wasn\'t eating it," said Orangina. "I was testing it. For quality." Meng hissed. Orangina burped.', ['orangina', 'meng'], 'happy'),
      p('She has a second trick, too: she sits at Trisha\'s feet and meows until Trisha gives her food. Trisha always gives in. Meng is outraged every single time.', ['orangina', 'meng'], 'eat'),
      p('But once, when Meng was sick, Orangina left her the very last fish treat. Frenemies look out for each other.', ['orangina'], 'love'),
    ],
    after: [
      p('Orangina says she gave away her emergency treat for strategic reasons. She has a new one in her pocket now. Just in case.', ['orangina'], 'eat'),
      p('On Sundays she inspects the dinner in Malabon. All of it. Personally.', ['orangina'], 'cheer'),
    ],
  },
  tuxedo: {
    title: 'Tuxedo: The polite wanderer',
    pages: [
      p('One rainy evening, a cat in a tiny tuxedo stood in the open door. He looked very lost.', ['tuxedo'], 'think'),
      p('"Excuse me," said Tuxedo. "Is this the way to… anywhere?" Meng glared. Trisha gave him a towel and a bowl of kibble.', ['tuxedo', 'meng'], 'happy'),
      p('He had followed a butterfly and walked for three days. Every house said "shoo". Trisha\'s house said "come in". So he did, and wiped his paws on the mat first.', ['tuxedo'], 'cheer'),
      p('Since then he visits almost every day. He still says "excuse me" before he steals the warm spot on the couch.', ['tuxedo'], 'purr'),
      p('His favorite question is "Is it play time?" His second favorite is "Did anybody ask him?" The second one is more useful than it sounds.', ['tuxedo'], 'happy'),
    ],
    after: [
      p('Tuxedo still carries Marble\'s bag now and then. He says that it\'s an honor. Marble says that he is a very smooth ride.', ['tuxedo', 'marble'], 'happy'),
    ],
  },
  whitey: {
    title: 'Whitey: Professionally cute',
    pages: [
      p('One Sunday, a fluffy white cat was lying in the sunbeam in Trisha\'s living room. Nobody had seen her come in.', ['whitey'], 'purr'),
      p('"That\'s MY sunbeam," said Meng. Whitey rolled over and showed her belly. Not even Meng could stay mad at that.', ['whitey', 'meng'], 'love'),
      p('On weekdays Whitey lies in a bigger sunbeam, in a building made of glass in Makati. But on Sundays she comes to Taguig. She says the company is better.', ['whitey'], 'happy'),
      p('She looks at people with her blue eyes until they stop working. She says it\'s a skill, like SQL, and that you have to practice it daily.', ['whitey'], 'cheer'),
    ],
    after: [
      p('On Sundays Whitey is back in Meng\'s sunbeam. Meng tells her to move. Whitey never moves. Both of them would be worried if she did.', ['whitey', 'meng'], 'love'),
    ],
  },
  renji: {
    title: 'Renji: The loudest little brother',
    pages: [
      p('Far across town, two brothers had had enough of their old home. Daro, the big one, all black with tall ears. And Renji, the little one, all orange and all noise.', ['daro', 'renji'], 'think'),
      p('They ran away together. They sleep under cars and share every crumb. "As long as we\'re two," says Daro, "we\'re fine." Renji nods.', ['daro', 'renji'], 'encourage'),
      p('Renji has one favorite trick. When Daro looks away, Renji eats Daro\'s food. Every. Single. Time. Daro always looks away.', ['renji', 'daro'], 'eat'),
      p('At night, Renji curls up next to Daro and finally goes quiet. Well, mostly. He snores.', ['renji', 'daro'], 'sleep'),
    ],
    after: [
      p('Now there is a door, and somebody opens it. Renji checked it eleven times on the first evening. It opened eleven times.', ['renji'], 'cheer'),
      p('He wakes up all of Taguig every morning at six. Trisha says he\'s cheaper than an alarm clock. Meng says he isn\'t.', ['renji', 'meng'], 'happy'),
    ],
  },
  daro: {
    title: 'Daro: The big brother',
    pages: [
      p('Daro is a calm black cat with tall ears and copper eyes. He used to live far across town, in a house that was never kind. One night he woke his little brother and said: "Come on."', ['daro', 'renji'], 'think'),
      p('Daro always jumps over the tall fence first, so that Renji can follow the safe way.', ['daro'], 'encourage'),
      p('His ears hear trouble long before it arrives. Then he stands in front of his little brother, very calm and very big.', ['daro'], 'think'),
      p('When the trouble is gone, he naps. For a long time. Renji guards him, loudly.', ['daro'], 'sleep'),
    ],
    after: [
      p('In Trisha\'s house, Daro slept for forty hours. It was the first time that nobody had to keep watch.', ['daro'], 'sleep'),
      p('When he woke up, his bowl was empty, and Renji was looking at the ceiling. Some things don\'t change. Daro blinked slowly. He was very happy about it.', ['daro', 'renji'], 'love'),
    ],
  },
  chubbs: {
    title: 'Chubbs: Alpha of the alleys',
    pages: [
      p('Chubbs is the alpha tomcat of the whole street: big, round, all orange. The notch in his ear comes from a famous showdown with a raccoon. There are no raccoons in Manila. Nobody has told him.', ['chubbs'], 'think'),
      p('When Chubbs speaks, cats listen. He has captains now, and flyers, and a crew that gets bigger every week.', ['chubbs'], 'happy'),
      p('He moved to Malabon a year ago. A human called Ian fills his bowl every night and thinks that Chubbs is just very hungry.', ['chubbs'], 'eat'),
      p('He counts his crew every evening. Then he counts them again. Don\'t tell the street, but the alpha doesn\'t sleep very well.', ['chubbs'], 'sleep'),
    ],
    after: [
      p('There is no crew anymore. There is dinner on Sundays, with four old bowls in the middle and a lot of new ones around them.', ['chubbs', 'tilapia', 'dost'], 'eat'),
      p('Chubbs writes the invitations himself. "Sunday, the twelfth of June," he writes. He underlines June. Then he underlines it again.', ['chubbs'], 'love'),
      p('He still sits facing the door. But now, when it opens, it\'s always somebody.', ['chubbs', 'intra'], 'purr'),
    ],
  },
  dost: {
    title: 'Dost: Night shift',
    pages: [
      p('Dost grew up on the street, a black cat who moves like a shadow.', ['dost'], 'think'),
      p('He knows every alley, every fence, and which bakery throws out the best crumbs.', ['dost'], 'happy'),
      p('He works nights. He says it\'s because of business. He used to have three partners in that business. He doesn\'t talk about it.', ['dost'], 'think'),
    ],
    after: [
      p('Dost still walks through the city at night. But he passes by a house in Malabon now, and there\'s always a light in the window.', ['dost'], 'happy'),
      p('His business with Chubbs, Tilapia and Intra is open again. The business is naps.', ['dost'], 'sleep'),
    ],
  },
  tilapia: {
    title: 'Tilapia: Follow the fish',
    pages: [
      p('Tilapia is a striped cat who goes wherever the smell of fish goes.', ['tilapia'], 'think'),
      p('He has visited every market, every dock and every fish stall in the city. He can tell the season by the smell alone.', ['tilapia'], 'happy'),
      p('He always cuts his fish into four pieces. Then he remembers, and eats all four himself. They don\'t taste the same.', ['tilapia'], 'eat'),
    ],
    after: [
      p('Tilapia cuts his fish into four pieces again. On Sundays, into forty. He has the best knife skills in Malabon.', ['tilapia'], 'eat'),
    ],
  },
  intra: {
    title: 'Intra: Half and half',
    pages: [
      p('Intra is a tortoiseshell: half midnight, half marmalade. Her mood can be half and half, too.', ['intra'], 'think'),
      p('She lives in a little forest by the river, high up in a tree. She trusts no one. Well, almost no one. Well, not anymore.', ['intra'], 'think'),
      p('In a hole in the tree she keeps one single thing. She takes it out, unfolds it, reads it and puts it back. She couldn\'t tell you why.', ['intra'], 'encourage'),
    ],
    after: [
      p('The card hangs on the wall in Malabon now, in a frame. Under it, Tori has written: "Always ask what the numbers mean."', ['intra', 'tori'], 'happy'),
      p('Intra lets people pet the orange half of her face. The black half is still deciding. It is leaning towards yes.', ['intra'], 'purr'),
    ],
  },
  lori: {
    title: 'Lori: Everyone\'s favorite lap cat',
    pages: [
      p('Lori lives at National University Manila. She has one rule: everyone must pet Lori. Students, guards, the professor of statistics.', ['lori'], 'cheer'),
      p('She rolls onto her back for anyone who walks by. Her ginger cap gets very messy.', ['lori'], 'purr'),
      p('She has slept through four hundred lectures. She says that you remember more that way.', ['lori'], 'sleep'),
      p('Laps get up and leave, of course. Lori doesn\'t mind. She waits, and after a while they sit down again.', ['lori'], 'happy'),
    ],
    after: [
      p('"Isn\'t that undignified?" Meng once asked her. "No," said Lori. "It\'s efficient. More pets per minute." Meng tried it, once, in secret. It was very efficient.', ['lori', 'meng'], 'love'),
      p('There is one more lap in Malabon now, big and orange. It holds very still when she is on it.', ['lori', 'chubbs'], 'purr'),
    ],
  },
  sushi: {
    title: 'Sushi: Hook and yarn',
    pages: [
      p('Sushi found a crochet hook in the craft corner of SM Manila and decided that it was his destiny.', ['sushi'], 'think'),
      p('His first project was a scarf. It was mostly knots. He wore it proudly for a week.', ['sushi'], 'cheer'),
      p('Then he met Bella from the yarn shop at Robinsons. He counts the stitches, like rows in a table. She does the soft parts.', ['sushi', 'bella'], 'happy'),
      p('They have worked on one blanket for a very long time. He makes one half, she makes the other. It\'s meant for somebody who needs it.', ['sushi', 'bella'], 'encourage'),
    ],
    after: [
      p('The lilac blanket lives in Malabon, on top of a very large orange cat. He says it itches. Nobody is allowed to wash it.', ['sushi', 'chubbs'], 'love'),
      p('Sushi and Bella are making a second one now. In the exact same lilac. Meng hasn\'t noticed. She has noticed.', ['sushi', 'bella'], 'happy'),
    ],
  },
  bella: {
    title: 'Bella: Soft as yarn',
    pages: [
      p('Bella is a fluffy grey cat with a lion ruff, and she loves anything soft.', ['bella'], 'purr'),
      p('One day she climbed into a bag of yarn at Robinsons Manila and wouldn\'t come out. That\'s how she learned to crochet.', ['bella'], 'happy'),
      p('She makes tiny hats for everyone who comes into the shop. Most of them last about two seconds.', ['bella'], 'cheer'),
      p('She also keeps things that people order and never pick up. She has a drawer for them. "You never know," she says.', ['bella'], 'think'),
    ],
    after: [
      p('The drawer is empty now. The last thing in it was four napkins.', ['bella'], 'love'),
    ],
  },
  lily: {
    title: 'Lily: Escape artist',
    pages: [
      p('Lily is a Siamese with sky-blue eyes and a head full of escape plans. She lives above the ice rink at SM Megamall.', ['lily'], 'think'),
      p('Locked window? Opened. Closed door? Opened. Box with the lid taped shut? Somehow, opened.', ['lily'], 'cheer'),
      p('One evening she was gone, really gone. The guard looked for her in the whole mall. She was on the roof, watching the sunset. "I wasn\'t lost," she said. "I was exploring."', ['lily'], 'happy'),
      p('She always comes back for dinner. Escaping is fun. Coming home is better.', ['lily'], 'love'),
    ],
    after: [
      p('Lily can still open every door in the city. In Malabon there\'s one that she never has to open. It bothers her a little.', ['lily'], 'cheer'),
    ],
  },
  expen: {
    title: 'Expen: The cat by the gate',
    pages: [
      p('Nobody knows where Expen lives. Some nights he is simply there, sitting at the gate of Trisha\'s house. By morning he is gone.', ['expen'], 'think'),
      p('He is huge, fluffy and silent. His ears twitch when something important is about to happen.', ['expen'], 'happy'),
      p('He walks through the whole city at night, looks into windows and counts the stars. He never tells anyone what he has seen. Nobody has ever asked.', ['expen'], 'sleep'),
      p('Maybe he is a data analyst too.', ['expen'], 'encourage'),
    ],
    after: [
      p('On most nights Expen still sits at the gate. Meng sits on the other side of it. They don\'t say a word. It is one of the best conversations she has ever had.', ['expen', 'meng'], 'happy'),
    ],
  },
  muning: {
    title: 'Muning: The cat who saw everything',
    pages: [
      p('Muning lives under the tables of the food court at SM Bicutan. Nobody notices a dark tabby in the shadows. That is how she likes it.', ['muning'], 'think'),
      p('She watches every tray, every spilled fry and every cat who walks by. And she remembers all of it.', ['muning'], 'happy'),
      p('When you want to know something, ask Muning. Hardly anyone does. They just ask louder people.', ['muning'], 'think'),
    ],
    after: [
      p('Muning still sits under her table. But when a big orange cat comes in now, he doesn\'t look at the door. He looks at the menu.', ['muning', 'chubbs'], 'happy'),
    ],
  },
  marble: {
    title: 'Marble: Not leaving the bag',
    pages: [
      p('Marble is a campus cat at PUP. Her favorite place in the world is whichever student bag is closest.', ['marble'], 'sleep'),
      p('Students try to pick up their bags after class. Marble does not move. "She is not leaving," they sigh. She never does.', ['marble'], 'drowsy'),
      p('She bites the corner off everyone\'s notes. The students write around the bite marks while she purrs through the class.', ['marble'], 'eat'),
    ],
    after: [
      p('Marble has been to Malabon, to Luneta and to the National Museum. She has seen the inside of a bag at each of them. She recommends it.', ['marble'], 'sleep'),
    ],
  },
  dyno: {
    title: 'Dyno: The yarn supplier',
    pages: [
      p('Dyno runs a little craft shop at Robinsons Galleria: baskets of yarn, bright pipe cleaners and one very round cat at the door.', ['dyno'], 'think'),
      p('Every week, Sushi and Bella send her their yarn order. It always has too much lilac.', ['dyno', 'sushi', 'bella'], 'happy'),
      p('Dyno grumbles about the delivery. Then she walks it all the way to Manila herself. Very, very slowly.', ['dyno'], 'think'),
      p('She would never say that she\'s proud of them. But a tiny crocheted square sits on her shelf, right where she can see it.', ['dyno'], 'love'),
    ],
    after: [
      p('Dyno has never joined anything in her life. She comes to dinner every Sunday. "That\'s not joining," she says. "That\'s sitting."', ['dyno'], 'happy'),
    ],
  },
  mengv1: {
    title: 'MengV1: The first sketch',
    pages: [
      p('Long before the Meng you know, there was MengV1: the very first drawing of her, with pointy ears and a big lilac collar.', ['mengv1'], 'happy'),
      p('She lived in the first version of this app and cheered for every early lesson.', ['mengv1'], 'cheer'),
      p('When the app grew up, she moved into an old photo album. Now and then she pops out to say: "You\'ve come so far."', ['mengv1'], 'love'),
    ],
  },
  gitcat: {
    title: 'Gitcat: The tail with two ends',
    pages: [
      p('Gitcat lives between the versions of this app, where it is quiet. Every time something changes, he puts one more dot in his fur.', ['gitcat'], 'happy'),
      p('His tail splits in two because he once stood at a corner and could not decide. So he took both streets. They met again at the bakery.', ['gitcat'], 'think'),
      p('"Try things," he tells the other cats. "If it goes wrong, we go back to the last good nap." He remembers all of them.', ['gitcat'], 'purr'),
      p('Only once did both ends of his tail want the same cushion. They still call it the big merge conflict.', ['gitcat'], 'dizzy'),
    ],
  },
  octocat: {
    title: 'Octocat: Washed up from the repo',
    pages: [
      p('One morning a strange cat washed up in the bathtub. Cat ears, cat face… and five curly tentacles.', ['octocat'], 'think'),
      p('"I swam here from the place where this app is built," said Octocat. "Every new feature makes a little wave."', ['octocat'], 'happy'),
      p('Octocat helps where he can. He fixes bugs in the Bug Book and keeps the cat stories safe.', ['octocat'], 'cheer'),
    ],
  },
  panda: {
    title: 'Panda: In no hurry',
    pages: [
      p('Panda lives in Ayala Triangle, on the cool granite by the glass railing, right where the office workers walk past.', ['panda'], 'think'),
      p('He is white, round and enormous, with a black cap, two black spots on his back and a little yellow bee on his collar.', ['panda'], 'happy'),
      p('People say good morning to him on the way in and good night on the way out. He opens one eye for each of them.', ['panda'], 'sleep'),
      p('Nobody has ever seen Panda run. Nobody needs to. Everything comes to Panda in the end, especially lunch.', ['panda'], 'eat'),
    ],
    after: [
      p('It\'s a long way from Makati to Malabon. For Sunday dinner, Panda leaves on Friday.', ['panda'], 'happy'),
    ],
  },
  pastilan: {
    title: 'Pastilan: Sweet and small',
    pages: [
      p('Pastilan lives by the turtle pond at the wildlife center, where hurt and lost animals get a second chance.', ['pastilan'], 'think'),
      p('She is white with soft orange patches, a black patch over one eye and a striped tail, sweet as the candy she is named after.', ['pastilan'], 'happy'),
      p('She naps curled up so tightly that visitors think she is a turtle shell. The turtles think so too, and let her sleep with them.', ['pastilan'], 'sleep'),
      p('When a new animal arrives scared, Pastilan curls up next to it, very quietly, until it isn\'t scared anymore.', ['pastilan'], 'love'),
    ],
    after: [
      p('"You\'re not a turtle," said Chubbs when he saw her in Malabon. "No," said Pastilan. "But I did stay." He had to look at the ceiling for a while.', ['pastilan', 'chubbs'], 'love'),
    ],
  },
  yellow: {
    title: 'Yellow: The quiet corner',
    pages: [
      p('Yellow lives far up north at SM Fairview, in the quiet corners behind the shops, where the pink walls meet the pavement.', ['yellow'], 'think'),
      p('He is a pale ginger tabby with soft stripes and careful green-gold eyes. He is shy. Very shy.', ['yellow'], 'happy'),
      p('He watches everyone for a long time before he decides. Most people never get past the watching.', ['yellow'], 'sleep'),
      p('But once Yellow trusts you, he waits for you in the same corner every day. He has never once been late.', ['yellow'], 'love'),
    ],
    after: [
      p('At dinner, Yellow has his own corner. Nobody asked for it, and nobody talks about it. There\'s just always one kept free.', ['yellow'], 'love'),
    ],
  },
  scout: {
    title: 'Scout: First to say hi',
    pages: [
      p('Scout is a calico with a white blaze, a black-and-orange mask, golden eyes and a yellow collar.', ['scout'], 'happy'),
      p('She lives in the garden on TriNoma\'s roof, and she has explored every path, every planter and every bench in it.', ['scout'], 'think'),
      p('When someone new sits down, Scout is the first to walk over, sniff their bag and say hi. Twice.', ['scout'], 'cheer'),
      p('Her motto: there is always one more corner to check. And one more lap to try.', ['scout'], 'love'),
    ],
    after: [
      p('Scout has said hi to everyone in Malabon. Now she\'s doing Navotas.', ['scout'], 'cheer'),
    ],
  },
  mendiola: {
    title: 'Mendiola: All ears',
    pages: [
      p('Mendiola is a grey tabby with a white face and chest and the biggest ears on the street.', ['mendiola'], 'happy'),
      p('At night he sits on the canteen tables near the universities, where the students talk until late.', ['mendiola'], 'think'),
      p('He hears every story: exams, crushes, group projects. He never tells a secret. Only the funny parts.', ['mendiola'], 'cheer'),
      p('His rule for a good story: say the best part first. Nobody waits for slide 47.', ['mendiola'], 'happy'),
    ],
    after: [
      p('He tells the story of the four friends and the dinner every week now. It has one version, and it has an end. He starts with it.', ['mendiola'], 'cheer'),
    ],
  },
  bridge: {
    title: 'Bridge: Nobody crosses without saying hi',
    pages: [
      p('Bridge is the tomcat of Bridgetowne: big, brownish-black, with green eyes and a wide, serious face.', ['bridge'], 'think'),
      p('He sits at the end of the bridge every evening and watches everyone cross. Tough cats do not move for anybody.', ['bridge'], 'happy'),
      p('But every kid who stops gets a slow blink. Every tired worker gets a head bump. He calls it security.', ['bridge'], 'love'),
      p('His rule is simple: nobody crosses without saying hi. Most people say it twice.', ['bridge'], 'cheer'),
    ],
    after: [
      p('Last week, an orange cat crossed the bridge. Three others were with him: a black one, a striped one, and one who\'s half and half. "Hi," said Bridge. "Found them, I see."', ['bridge', 'chubbs'], 'love'),
    ],
  },
  motmot: {
    title: 'Motmot: The coder\'s cat',
    pages: [
      p('Motmot is an orange cat with long, wild hair and a fringe that keeps falling over his eyes. He lives with Ian—Trisha\'s lover, who loves to code.', ['motmot'], 'happy', IAN),
      p('Every night, Ian sits at his desk writing code, chasing bugs and building little worlds on a glowing screen. Motmot sits right beside the keyboard, supervising without seeing a thing.', ['motmot'], 'think', IANS_DESK),
      p('Sometimes Motmot walks straight across the keys and somehow fixes a bug Ian was stuck on for an hour. Ian calls it pair programming. Motmot calls it finding the warm spot.', ['motmot'], 'dizzy', IANS_DESK),
      p('When Trisha visits, Motmot bumps gently into her slippers and curls up between the two of them while the code runs. He can\'t see past his fringe, and he has never been happier.', ['motmot'], 'love', IANS_DESK),
    ],
    after: [
      p('Motmot and Tori sit side by side by the glowing laptop. Two cats that suspiciously look like Ian and Trisha.', ['motmot', 'tori'], 'love', IANS_DESK),
    ],
  },
  siopao: {
    title: 'Siopao: The roundest captain',
    pages: [
      p('Siopao is a round white tomcat with a ginger cap, amber eyes and cheeks like a steamed bun.', ['siopao'], 'happy'),
      p('He hangs out on the steps of the National Museum, handing out crooked flyers and greeting every cat who walks by.', ['siopao'], 'cheer'),
      p('His flyers were a little messy — everything crammed into one line, no units anywhere — because he wrote them in a hurry with both paws.', ['siopao'], 'dizzy'),
      p('Once Meng showed him how to tidy his numbers, he became the most organized snack inspector in Manila.', ['siopao'], 'think'),
    ],
    after: [
      p('Siopao still hands out flyers on the museum steps, except now they are neatly formatted and always list the snack menu.', ['siopao'], 'happy'),
      p('Whenever Meng visits the museum, Siopao saves her the sunniest bench. A deal is a deal.', ['siopao', 'meng'], 'eat'),
    ],
  },
  tori: {
    title: 'Tori: A little every day',
    pages: [
      p('Tori is a beautiful cat from Taguig with a big dream: she wants to be a data analyst. You can find her at Lakeshore, on a bench near the lighthouse, with a notebook full of tiny, paw-written numbers.', ['tori'], 'think', STUDY),
      p('She is an elegant silky calico with fine gold-rimmed glasses and a rose-gold collar, and she studies a little bit every single day. Never too much. Never skipped.', ['tori'], 'happy', STUDY),
      p('Some days the lessons are easy. Some days they are hard. She does one anyway, and then takes a very well-earned nap.', ['tori'], 'sleep', STUDY),
      p('She always keeps a seat open beside her—especially for a certain shaggy orange cat who keeps bumping into it.', ['tori', 'motmot'], 'love', { props: ['bench'] }),
    ],
    after: [
      p('Tori and Motmot share a quiet bench with a notebook and a warm laptop. Two cats that suspiciously look like Ian and Trisha.', ['tori', 'motmot'], 'love', { props: ['bench', 'laptop', 'notebook'] }),
    ],
  },
};

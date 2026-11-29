// What each cat says in their home: when petted, when visiting, and when fed.
// Every cat keeps their own personality (see src/content/stories.ts).
export type CatLines = { pet: string[]; greet: string[]; food?: string[] };

export const CAT_LINES: Record<string, CatLines> = {
  meng: {
    pet: ['Hmph. You may continue. Do NOT stop.', "I'm not purring. That's… the fridge.", 'Fine. One more scritch. Okay, five.', 'Swat! …that was a love swat.', 'Tell no one I liked that.', 'Behind the ears. Yes. There. Perfect, human.'],
    greet: ['Meng stomps in, then sits right next to you.', 'Meng: "I was just passing by. Obviously."'],
    food: ["About time. …it's delicious, thank you.", "Took you long enough. *munch munch*"],
  },
  mengv1: {
    pet: ['Mrrp! Just like old times.', 'I remember the very first version of you, too.', 'Classic scritches. Still the best.'],
    greet: ['MengV1 hops out of an old photo album to say hi!'],
  },
  lori: {
    pet: ['More! Everyone pet me!', 'Pets from you, pets from Trisha, pets from the mail carrier. I love everyone!', 'Purrrr… keep going forever.', 'Did someone say scritches?'],
    greet: ['Lori rolls over: belly rubs for everyone!', 'Lori: "Is it pets o\'clock? It\'s always pets o\'clock."'],
  },
  tuxedo: {
    pet: ['Thank you for letting me stay. Your house is cozy.', 'I wandered a long way to find a lap like this.', "Mrrp. I'm not lost anymore."],
    greet: ['Tuxedo wanders in, a little lost, and sits politely.', 'Tuxedo straightens his white mittens and says hello.'],
  },
  orangina: {
    pet: ['Pets are nice. Snacks are nicer. Any snacks?', 'I did NOT eat Meng\'s food. …okay, a little.', 'Scratch my chin and I\'ll share. Probably not.'],
    greet: ['Orangina strolls in and checks the food bowl first.', 'Orangina: "I\'m just here for… the company. And the tuna."'],
    food: ["Is that for me? It's for me.", "Meng won't miss this. *gulp*", 'Mine now. Thank you!'],
  },
  whitey: {
    pet: ['*flops over and looks adorable*', 'If I look cute enough, can I stay forever?', 'Purr… this rug is mine now.'],
    greet: ['Whitey wanders in and suddenly lies down, looking extremely cute.', 'Whitey flops in the sunbeam. Rent: one cute face.'],
  },
  dost: {
    pet: ["The streets didn't have scritches like this.", 'Careful… okay, fine, that\'s nice.', "Don't tell the other street cats I'm soft."],
    greet: ['Dost slips in from the street, cool and quiet.', 'Dost nods once. That means hello.'],
  },
  expen: {
    pet: ['…', 'You found the spot. Interesting.', 'Some secrets are meant to be purred, not told.'],
    greet: ['Expen appears. Nobody saw him come in.', 'Expen watches from the shadows, then blinks slowly.'],
  },
  chubbs: {
    pet: ['The alpha of the street allows this.', 'I ruled every alley on this block. Now I rule your lap.', 'Scritch the boss properly. Yes. Good.', "Don't tell the street cats the alpha purrs."],
    greet: ['Chubbs swaggers in from the street. The alpha has arrived.', 'Chubbs: "Who\'s in charge here? Me. Hi."'],
  },
  renji: {
    pet: ['Best home ever! Daro, come get pets!', "We ran a long way to find you. Worth it!", 'Purr! Again! Again!'],
    greet: ['Renji bounces in, looking for his brother.', 'Renji: "Hi hi hi! Is Daro here?"'],
  },
  daro: {
    pet: ['*big chipped-tooth grin*', "Renji says I'm the cute brother. He's right.", 'You adopted us. Best day of my life.'],
    greet: ['Daro grins his chipped-tooth grin at everyone.', 'Daro: "Has anyone seen my little brother?"'],
  },
  sushi: {
    pet: ['Careful, I\'m holding a crochet hook.', 'I made you a tiny scarf. It is mostly knots.', 'Purr… one more row and then naps.'],
    greet: ['Sushi arrives with a ball of yarn and a plan.', 'Sushi: "Bella and I are crocheting a blanket for Meng!"'],
  },
  bella: {
    pet: ['Ooh, soft hands. Like my yarn.', 'Chain stitch, single stitch, scritch stitch.', 'I crocheted Meng a hat. She wore it for two seconds.'],
    greet: ['Bella arrives with her crochet bag.', 'Bella: "Sushi dropped a stitch again. Classic Sushi."'],
  },
  tilapia: {
    pet: ['Street cats don\'t usually do this. …I do now.', "Warmer than the alley. Much warmer.", 'Purr. Smells like fish here. Good sign.'],
    greet: ['Tilapia hops the fence and drops by.', 'Tilapia: "Heard there were snacks. Street news travels fast."'],
  },
  intra: {
    pet: ['Half of me says no. The other half says more.', 'Gentle… gentle… okay, you passed.', 'I came from the street, but I could get used to this.'],
    greet: ['Intra slips in, half shadow, half sunset.', 'Intra checks every corner, then settles down.'],
  },
  lily: {
    pet: ['Pets accepted. Escape plans paused.', 'If you stop, I climb out the window.', 'Mrow. Blue eyes, big plans.'],
    greet: ['Lily climbs in through the window. Again.', 'Lily: "Nobody saw me escape. Nobody."'],
  },
  octocat: {
    pet: ['Scritches on all eight… er, five arms!', 'Blub! Merging happiness into main.', 'Purr.commit("so cozy")'],
    greet: ['Octocat waves a tentacle hello.', 'Octocat: "I swam over from the repo!"'],
  },
};

const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];
export const petLine = (cat: string) => pick(CAT_LINES[cat]?.pet ?? CAT_LINES.meng.pet);
export const greetLine = (cat: string) => pick(CAT_LINES[cat]?.greet ?? ['Someone dropped by to say hi!']);
export const foodLine = (cat: string, fallback: string) => (CAT_LINES[cat]?.food ? pick(CAT_LINES[cat].food!) : fallback);

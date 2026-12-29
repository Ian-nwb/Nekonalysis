// What each cat says in their home: when petted, when visiting, and when fed.
// Every cat keeps their own personality.
export type CatLines = { pet: string[]; greet: string[]; food?: string[]; angry?: string[] };

export const CAT_LINES: Record<string, CatLines> = {
  meng: {
    pet: ['Hmph. You may continue. Do NOT stop.', "I'm not purring. That's… the fridge.", 'Fine. One more scritch. Okay, five.', 'Swat! …that was a love swat.', 'Tell no one I liked that.', 'Behind the ears. Yes. There. Perfect, human.'],
    greet: ['Meng stomps in, then sits right next to you.', 'Meng: "I was just passing by. Obviously."'],
    food: ["About time. …it's delicious, thank you.", "Took you long enough. *munch munch*"],
    angry: ['HSSS! Enough! …you may try again later.', 'SWAT! Too many pets! I have a reputation, you know.', 'Hmph! Personal space! …two minutes. Then more pets.'],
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
    greet: ['Orangina strolls in and checks the food bowl first.', 'Orangina: "I\'m just here for… the company. And the tuna."', 'Orangina sits at your feet and meows: "Trisha always says yes. Just saying."'],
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
    greet: ['Expen appears by the gate again. Nobody saw him come.', 'Expen wanders in from the street, sits, and blinks slowly.'],
  },
  chubbs: {
    pet: ['The alpha of the street allows this.', 'I ruled every alley on this block. Now I rule your lap.', 'Scritch the boss properly. Yes. Good.', "Don't tell the street cats the alpha purrs."],
    greet: ['Chubbs swaggers in from the street. The alpha has arrived.', 'Chubbs: "Who\'s in charge here? Me. Hi."'],
  },
  renji: {
    pet: ['MEOW! MEOOOW! …that means thank you.', 'More pets! MEOW! Did everyone hear that?', 'Daro, come get pets! MEOWWW!', 'Purr… MEOW! Sorry. I only have one volume.'],
    greet: ['Renji announces himself with a very loud MEOW.', 'Renji: "MEOW! Is Daro here? Is his bowl full?"'],
    food: ["MEOW! Mine! …is Daro's bowl empty too? Asking for me.", 'Nom nom MEOW nom.', "Daro won't mind if I finish his too. MEOW!"],
  },
  daro: {
    pet: ['*slow, happy blink*', "Renji says I'm the cute brother. He's right.", 'You adopted us. Best day of my life.'],
    greet: ['Daro strolls in, tall ears up, and blinks hello at everyone.', 'Daro: "Has anyone seen my little brother?"'],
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
  muning: {
    pet: ['Mm. I saw you coming from three tables away.', 'Scritches noted. I remember everything.', 'Purr. Second chin, please.'],
    greet: ['Muning slips in from the food court, carrying the smell of fries.', 'Muning: "I saw everything. Ask me anything."'],
    food: ['Better than food court leftovers. Much better.', '*munch* …I will remember this kindness.'],
    angry: ['Hss. I remember who did that.', 'Enough. I have watching to do.'],
  },
  marble: {
    pet: ['Five more minutes.', "I'm not sleeping. I'm guarding the bag.", 'Purr… zzz… purr.', 'Mm. Scritches are allowed. Waking up is not.'],
    greet: ['Marble shuffles in, still half asleep, with a corner of paper in her mouth.', 'Marble: "Is that paper? Give."'],
    food: ['Mm. Not as good as paper. Still good.', '*chew chew* …zzz.'],
    angry: ['Mrrf! Let a cat sleep!', 'Not moving. Also, no more pets.'],
  },
  dyno: {
    pet: ['Hm.', 'Fine. You may continue.', "Don't tell Bella I liked that.", 'Slower. Slower. Yes.'],
    greet: ['Dyno waddles in, very slowly, and sits on the warmest spot.', 'Dyno: "Tell Bella the lilac\'s in."'],
    food: ['Fine. One more snack.', '…Is that all?', 'Acceptable. Restock soon.'],
    angry: ['Buy something or move.', 'Hmph. Enough. My fur has a schedule.'],
  },





  panda: {
    pet: ['Mm. Continue. Slowly.', 'Purr… zzz… purr.', 'This is the right speed. Very slow.'],
    greet: ['Panda strolls in, very slowly, and lies down exactly where he stopped.', 'Panda: "I came all the way from Ayala. I need a nap."'],
    food: ['Now THIS is worth waking up for.', '*munch* …zzz.'],
  },
  pastilan: {
    pet: ['Purr… sweet dreams to me.', 'Soft hands. I\'m curling up now.', 'Mm. Five more minutes, please.'],
    greet: ['Pastilan tiptoes in and curls up into a tiny ball.', 'Pastilan: "Is it nap time? It looks like nap time."'],
  },
  yellow: {
    pet: ['…okay. You can stay.', 'Purr. Quietly.', 'I trust you. Don\'t tell anyone.'],
    greet: ['Yellow peeks around the corner, then comes in slowly.', 'Yellow waits by the door until you say his name.'],
  },
  scout: {
    pet: ['Behind the ears! You found it!', 'Purr! What\'s over there? Later. Pets first.', 'Scouting report: this lap is excellent.'],
    greet: ['Scout trots in and inspects every corner first.', 'Scout: "Hi! What\'s new? Show me everything!"'],
    food: ['Mission complete!', '*sniff* *sniff* Approved.'],
  },
  mendiola: {
    pet: ['Did you hear the one about the exam? Sit down.', 'Purr. Better than a canteen table.', 'My ears hear everything. Including that purr. Mine.'],
    greet: ['Mendiola hops onto the table, ears up, ready for gossip.', 'Mendiola: "You will not believe what the students said today."'],
    food: ['Canteen special! Thank you.', '*munch* Five stars.'],
  },
  bridge: {
    pet: ['Hmph. Tough cats don\'t purr. …purr.', 'Nobody crosses my bridge without a scritch.', 'Fine. Behind the ears. Fine.'],
    greet: ['Bridge walks in like he owns the place, then sits politely.', 'Bridge: "Nobody crosses without saying hi. Hi."'],
  },
  motmot: {
    pet: ['Mrrf. Is that you? It sounds like you.', 'Purr… deeper… you found the cat.', 'Careful, you might lose a hand in here.'],
    greet: ['A lot of messy orange hair bumps gently into the doorway. It is Motmot.', 'Motmot: "Hello! I think. Is this the right room?"'],
    food: ['I can smell it. I can\'t see it. Mine.', '*munch* Somewhere in all this hair is a happy cat.'],
  },
  tori: {
    pet: ['Mm. One more page, then pets. Okay, pets first.', 'Purr. I learned something new today. Want to hear it?', 'A little every day. That includes scritches.'],
    greet: ['Tori walks in with her notebook and sits right next to you.', 'Tori: "I saved you a seat. And my notes."'],
    food: ['A study snack! Thank you.', '*munch* Brain food.'],
  },

  siopao: {
    pet: ['A deal is a deal: one scritch, one purr.', 'Soft as a freshly steamed bun. Go on.', 'Behind the orange ears, please. Street law.', 'No flyers today. Just naps and scritches.'],
    greet: ['Siopao trots in, round and proud, with a blank flyer tucked behind his ear.', 'Siopao: "Captain Siopao reporting for snacks!"'],
    food: ['Now THIS is a fair deal. *munch munch*', 'Unit: one bowl. Status: delicious.'],
    angry: ['Hey! That was not in the flyer!', 'Enough scritches! Check the fine print.'],
  },
  gitcat: {
    pet: ['Left side, right side… and now merge them.', 'Saved. I can come back to this scritch any time.', 'No changes needed. Keep going.'],
    greet: ['Gitcat waves with both ends of his tail.', 'Gitcat: "I remember this room. All forty versions of it."'],
    food: ['Reviewed. Approved. Eaten.', '*munch* I will save this one as "best fish".'],
  },
  octocat: {
    pet: ['Scritches on all eight… er, five arms!', 'Blub! Merging happiness into main.', 'Purr.commit("so cozy")'],
    greet: ['Octocat waves hello.', 'Octocat: "I swam over from the repo!"'],
  },
};

const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];
export const petLine = (cat: string) => pick(CAT_LINES[cat]?.pet ?? CAT_LINES.meng.pet);
export const greetLine = (cat: string) => pick(CAT_LINES[cat]?.greet ?? ['Someone dropped by to say hi!']);
export const angryLine = (cat: string, name: string) =>
  pick(CAT_LINES[cat]?.angry ?? [`Hsss! Too many pets! ${name} needs a little break.`, `${name} flattens her ears. Okay, okay, that\'s enough for now!`, `Grr! ${name} wants a short break from scritches.`]);
export const foodLine = (cat: string, fallback: string) => (CAT_LINES[cat]?.food ? pick(CAT_LINES[cat].food!) : fallback);

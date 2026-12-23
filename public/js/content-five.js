/* Decks for the five newest games: Frankenduck, Hot Seat, Secret Quirks, Quacktionary and Egg Bomb.
   Shared by the browser and the Worker (sets globalThis.GAD_CONTENT like the other content files). */
(function () {
  const G = typeof window !== "undefined" ? window : globalThis;
  const C = (G.GAD_CONTENT = G.GAD_CONTENT || {});

  /* ---------- Frankenduck: a twist for each body part ---------- */
  C.franken = {
    parts: ["HEAD", "BODY", "LEGS"],
    clean: [
      "royal", "evil", "sporty", "baby", "robot", "French", "haunted", "medieval", "extremely tired", "made of cheese",
      "pirate", "wizard", "on holiday", "tiny", "enormous", "posh", "angry", "in love", "underwater", "from space",
      "disco", "vampire", "knitted", "on fire", "frozen", "very old", "superhero", "cowboy", "fluffy", "spiky",
      "mechanical", "smug", "terrified", "Victorian", "dinosaur", "zombie", "ballerina", "bodybuilder", "office worker", "rock star",
      "jelly", "vegetable", "tropical", "inflatable", "slightly damp", "ninja", "clown", "emo", "glamorous", "lost",
    ],
    cheeky: [
      "sexy", "hungover", "naked", "drunk", "flirty", "after a stag do", "in lingerie", "extremely hairy", "sweaty", "seductive",
      "freshly dumped", "on a dating app", "in a mankini", "post-gym", "Only-Fans", "wearing nipple tassels",
    ],
  };

  /* ---------- Hot Seat: fallback truths and dares (the flock usually writes their own) ---------- */
  C.hotseat = {
    truth: {
      clean: [
        "What's the most embarrassing thing in your search history?", "Who in this room would you swap lives with?", "What's a lie you've told in this room?",
        "What's the worst present you've ever pretended to love?", "What's your most irrational fear?", "What's the pettiest thing you've ever done?",
        "Who was your first celebrity crush?", "What's the worst haircut you've ever had?", "What's something you've never told your parents?",
        "What's your most used emoji and why is it suspicious?", "What's the longest you've gone without showering?", "Which person here would survive a zombie apocalypse longest?",
        "What's the most childish thing you still do?", "What's the weirdest thing you've eaten?", "What would your autobiography be called?",
        "What's the worst thing you've done at work?", "Who's the last person you stalked online?", "What's your most embarrassing nickname?",
        "What's the biggest thing you've ever broken and blamed on someone else?", "What's the cringiest thing you did as a teenager?",
      ],
      cheeky: [
        "What's the most embarrassing place you've snogged someone?", "Who in this room would you kiss if you had to?", "What's your worst ever date?",
        "What's the most you've spent on a night out?", "What's your guilty-pleasure body part on other people?", "Have you ever been caught doing something naughty?",
        "What's the worst thing you've done drunk?", "Who was your worst kiss and why?", "What's the most scandalous message on your phone?",
        "What's your biggest turn-off?", "Have you ever sent a risky text to the wrong person?", "What's the walk of shame you're least proud of?",
        "Rate everyone in this room's kissing ability. Guesses allowed.", "What's the cheekiest thing you've done on holiday?",
      ],
    },
    dare: {
      clean: [
        "Do your best duck impression for 15 seconds.", "Let the person on your left post a status for you (or describe what they would post).", "Speak in an accent until your next turn.",
        "Do 10 squats while quacking.", "Show the flock the last photo you took.", "Sing the chorus of the last song you listened to.",
        "Let the flock give you a new nickname for the rest of the night.", "Talk like a nature documentary narrator about the person opposite.", "Do a catwalk across the room.",
        "Try to lick your elbow.", "Hold a plank until someone says stop.", "Give a heartfelt award speech for 'Best Duck'.",
        "Do your best impression of someone in the room until they're guessed.", "Waddle like a duck to the door and back.", "Read your last sent text out loud.",
        "Let someone draw a moustache on you (finger counts).", "Compliment every duck in the room.", "Do an interpretive dance of your morning routine.",
      ],
      cheeky: [
        "Give your best seductive look to the person on your right for 10 seconds.", "Whisper your best chat-up line to someone.", "Do your sexiest walk across the room.",
        "Let the flock read your last five Google searches.", "Do a sensual slow-motion drink of whatever's nearest.", "Twerk for 10 seconds. No excuses.",
        "Serenade someone with a love song of the flock's choosing.", "Show the flock your dating app profile, or invent one out loud.",
        "Describe your ideal date using only duck noises and gestures.", "Give someone a 20-second shoulder massage.",
        "Send 'I can't stop thinking about you 🦆' to the 4th person in your contacts. Or eat a forfeit.",
      ],
    },
  };

  /* ---------- Secret Quirks: scenes and secret quirks ---------- */
  C.scenes = {
    clean: [
      "A job interview at a duck pond", "A couple's first cooking class", "Airport security", "A haunted house tour", "A dentist's waiting room",
      "A very tense game of Monopoly", "A royal banquet", "Parents' evening", "A camping trip in the rain", "A hairdresser's on a Saturday",
      "The last lifeboat on a sinking ship", "A wedding where the rings are missing", "A spaceship running out of snacks", "A library after closing",
      "A self-help seminar", "Buying a used car", "A reality TV audition", "A crime scene investigation", "The world's slowest bank robbery",
      "A cooking show final", "A school reunion", "A supermarket at 9pm on Christmas Eve", "A yoga class", "A lift that's stuck",
      "Moving into a new flatshare", "Planning a surprise party", "A museum tour", "A pet shop", "A press conference after losing the cup final",
    ],
    cheeky: [
      "A very awkward first date", "Meeting the in-laws", "A hen do on a party bus", "A speed-dating night", "A nudist beach",
      "A couples' therapy session", "The morning after a work party", "A stag do in Prague", "A hot tub at a ski lodge", "A walk of shame bumping into your boss",
    ],
  };
  C.quirks = {
    clean: [
      "You think everyone here is your ex", "You're secretly a goose and keep nearly honking", "Every sentence you say must be a question",
      "You're slowly melting", "You're convinced it's 1823", "You're a spy and terrible at hiding it", "You're absolutely terrified of the colour blue",
      "You narrate everything you do in the third person", "You think you're invisible", "You can only whisper", "You're allergic to the word 'yes'",
      "You're a huge fan of someone in the scene", "You're a ghost who doesn't know they're dead", "You think this is a musical",
      "You get a static shock from everything you touch", "You're on your first day as a human", "You're desperately trying to sell everyone a timeshare",
      "You're a robot running low on battery", "You think the floor is lava", "You keep forgetting your own name", "You're a weather reporter, live on air",
      "You're incredibly competitive about everything", "You're very, very sleepy", "You're over-the-top polite", "You think everyone is a pigeon",
      "You're hiding a baby duck in your coat", "You only speak in movie quotes", "You're a toddler in an adult's body", "You can't stop rhyming",
      "You're a medieval knight on a quest", "You think you're on a cooking show", "You laugh at completely the wrong moments", "You're being followed by a bee",
      "You're terrified of ducks", "You're a nature documentary host", "You're secretly the villain", "You've just won the lottery and can't say",
    ],
    cheeky: [
      "You're wildly attracted to the other actor", "You're very drunk and trying to hide it", "You're desperate for the toilet",
      "You think everyone is flirting with you", "You've just been dumped by text", "You're wearing no pants and it's drafty",
      "You overshare intimate details", "You're the world's worst wingman", "You've got a hickey you're trying to hide", "You keep accidentally saying something rude",
      "You're on a first date and it's going terribly", "You've just eaten a lot of beans",
    ],
  };

  /* ---------- Quacktionary: real (weird) words and their real meanings ---------- */
  C.words = {
    clean: [
      ["Snollygoster", "A shrewd, unprincipled person, especially a politician"],
      ["Groak", "To silently watch someone eat, hoping they'll offer you some"],
      ["Borborygmus", "The rumbling noise your stomach makes"],
      ["Absquatulate", "To leave suddenly without saying goodbye"],
      ["Bumfuzzle", "To confuse or fluster someone"],
      ["Collywobbles", "A nervous, fluttery feeling in the stomach"],
      ["Erinaceous", "Like a hedgehog"],
      ["Gardyloo", "A warning shout given before throwing slops out of a window"],
      ["Hornswoggle", "To swindle or trick someone"],
      ["Jentacular", "Relating to breakfast"],
      ["Lickspittle", "A person who grovels to people in power"],
      ["Mumpsimus", "Someone who stubbornly sticks to a mistake even after being corrected"],
      ["Nudiustertian", "Relating to the day before yesterday"],
      ["Pandiculation", "Stretching and yawning at the same time"],
      ["Quockerwodger", "A wooden puppet on strings — or a politician controlled by someone else"],
      ["Rantipole", "A wild, reckless young person"],
      ["Sialoquent", "Spraying spit when you talk"],
      ["Ultracrepidarian", "Someone who gives opinions on things they know nothing about"],
      ["Vomitory", "An entrance or exit passage in a stadium or theatre"],
      ["Wabbit", "Exhausted or slightly unwell (Scottish)"],
      ["Zoanthropy", "The delusion that you have turned into an animal"],
      ["Anatine", "Of or like a duck"],
      ["Anserine", "Like a goose; silly"],
      ["Gongoozler", "Someone who idly watches boats on a canal"],
      ["Mubblefubbles", "A fit of gloominess or low spirits"],
      ["Pilgarlic", "A bald-headed man"],
      ["Quidnunc", "A nosy person who always wants to know the latest gossip"],
      ["Scurryfunge", "A frantic tidy-up just before guests arrive"],
      ["Ninnyhammer", "A fool"],
      ["Brabble", "To squabble loudly about something trivial"],
      ["Crapehanger", "A pessimist who spoils other people's fun"],
      ["Bumbershoot", "An umbrella"],
      ["Lunting", "Walking along while smoking a pipe"],
      ["Elflock", "A tangled clump of hair"],
      ["Gobemouche", "A gullible person who believes everything they hear"],
      ["Smellfungus", "A person who constantly finds fault"],
      ["Cockalorum", "A small but self-important man"],
      ["Frowst", "The stuffy warmth of an unventilated room"],
      ["Uhtceare", "Lying awake before dawn, worrying"],
      ["Jargogle", "To jumble or confuse"],
      ["Fudgel", "Pretending to work when you're not actually doing anything"],
      ["Slubberdegullion", "A dirty, slovenly wretch"],
      ["Wamblecropt", "Overcome by indigestion"],
      ["Zugzwang", "A situation where any move you make will make things worse"],
      ["Blatherskite", "A person who talks a lot of nonsense"],
      ["Cacoethes", "An irresistible urge to do something you shouldn't"],
      ["Apricity", "The warmth of the sun on a winter's day"],
      ["Nidification", "The process of building a nest"],
      ["Spraint", "Otter poo"],
      ["Glabella", "The smooth patch of skin between your eyebrows"],
      ["Philtrum", "The groove between your nose and upper lip"],
      ["Ombrophobia", "A fear of rain"],
      ["Lethologica", "Being unable to remember the word you want"],
      ["Widdershins", "Anticlockwise"],
      ["Honeyfuggle", "To trick someone using flattery"],
      ["Kakorrhaphiophobia", "A fear of failure"],
      ["Flibbertigibbet", "A frivolous, flighty, chattering person"],
      ["Gubbins", "Bits and pieces; miscellaneous gadgets"],
      ["Yarborough", "A hand of cards with no card higher than a nine"],
      ["Dabchick", "A little grebe — a small diving water bird"],
      ["Tittynope", "A small amount of something left over"],
      ["Petrichor", "The pleasant smell of rain on dry ground"],
      ["Agelast", "A person who never laughs"],
      ["Callithumpian", "Relating to a noisy, discordant parade"],
      ["Curmudgeon", "A bad-tempered, grumpy (usually old) person"],
      ["Defenestration", "Throwing someone out of a window"],
      ["Bloviate", "To talk at length in a pompous, empty way"],
      ["Snickersnee", "A large knife, or a fight with knives"],
      ["Kerfuffle", "A commotion or fuss"],
      ["Hullabaloo", "A noisy commotion"],
      ["Gobbledygook", "Language that's meaningless or full of jargon"],
      ["Pettifogger", "A petty, quibbling lawyer"],
      ["Doryphore", "A pedant who annoyingly points out other people's small mistakes"],
      ["Grinagog", "A person who is always grinning"],
      ["Cattywampus", "Askew, crooked or out of alignment"],
      ["Brouhaha", "A noisy, over-excited reaction"],
      ["Lollygag", "To dawdle or waste time"],
      ["Muliebrity", "Womanly qualities"],
      ["Quisquous", "Puzzling or difficult to deal with"],
    ],
    cheeky: [
      ["Callipygian", "Having beautifully shaped buttocks"],
      ["Merkin", "A wig for the pubic area"],
      ["Crapulence", "Feeling ill from too much eating or drinking"],
      ["Hircine", "Goat-like — especially smelly or lustful"],
      ["Fartlek", "A running workout mixing fast and slow bursts"],
      ["Twattle", "Idle gossip or chatter"],
      ["Tittup", "To prance or move in a lively, jerky way"],
      ["Strumpet", "An old word for a woman considered promiscuous"],
      ["Cockchafer", "A large brown beetle, also called a maybug"],
      ["Bedswerver", "An unfaithful spouse"],
      ["Coprolite", "Fossilised poo"],
      ["Farctate", "Stuffed full after eating too much"],
      ["Nincompoop", "A foolish or stupid person"],
    ],
  };

  /* ---------- Egg Bomb: say one before you pass the egg ---------- */
  C.eggbomb = {
    clean: [
      "Things you'd find in a duck pond", "Excuses for being late", "Words that rhyme with 'quack'", "Famous ducks", "Things that are yellow",
      "Pizza toppings", "Things you shout at a football match", "Board games", "Things that are sticky", "Animals that would win in a fight against a duck",
      "Breakfast foods", "Things you'd take to a desert island", "Things that smell bad", "Christmas songs", "Bad names for a pet",
      "Superheroes", "Things you'd find in a handbag", "Reasons to cancel plans", "Things with wings", "Words that start with Q",
      "Disney characters", "Ways to say goodbye", "Things that are terrifying at 3am", "Crisps flavours", "Things in a toolbox",
      "Bad wedding songs", "Countries beginning with S", "Things that are round", "Famous Davids", "Things you'd hate to step on barefoot",
      "Rubbish superpowers", "Things grannies say", "Cheeses", "Things that go in a sandwich", "Ways to annoy a goose",
    ],
    cheeky: [
      "Things you shouldn't say in bed", "Euphemisms for boobs", "Worst things to shout during sex", "Things that are 'long and hard'",
      "Bad chat-up lines", "Words for bottom", "Hangover cures", "Things you'd find at a hen do", "Words for being drunk",
      "Places you shouldn't have a snog", "Rude-sounding place names", "Things people lie about on dating apps", "Things that vibrate",
      "Euphemisms for a willy", "Excuses for a love bite", "Things you'd regret texting your ex",
    ],
  };

  /* ---------- Murder Most Fowl ---------- */
  C.murder = {
    scenarios: {
      clean: [
        ["Lord Quackington III", "face-down in the punch bowl at his own 80th birthday party"],
        ["Dame Edwina Plume", "in the conservatory, clutching a single soggy crouton"],
        ["Old Farmer Giles", "in the duck pond, wearing someone else's wellies"],
        ["The Mayor of Puddleton", "behind the bread counter at the village fête"],
        ["Professor Pinfeather", "in the library, a half-finished crossword on her lap"],
        ["Chef Basil Waddington", "in his own walk-in freezer, mid-soufflé"],
        ["Grandmother Gertrude", "at the bottom of the grand staircase during the reading of the will"],
        ["Sir Reginald Bill", "on the 18th green of the Mallard Bay golf club"],
        ["Countess Downy", "in the hot tub on the last night of the murder-mystery weekend (ironic)"],
        ["Captain Puddlejump", "below deck on his yacht, The Flappy Return"],
      ],
      cheeky: [
        ["Big Barry Bread", "in the VIP area of the hen do, wearing only a feather boa"],
        ["Lady Lustworth", "in the honeymoon suite, the morning after her fourth wedding"],
        ["Dirty Derek", "in the sauna of the Saucy Swan Spa, with a mysterious lipstick mark"],
        ["The Duke of Dabbling", "in a hot tub he was absolutely not allowed to be in"],
      ],
    },
    characters: [
      "The Butler, Jeeves Waddlesworth", "The Duchess of Dabbling", "Professor Quackenbush", "Reverend Bill Feathers", "Madame Plume, the medium",
      "Chef Gaston Le Canard", "Nanny Waddle", "Captain Drake", "Lady Featherstone-Hough", "Dr. Mallard, the family doctor",
      "Reeds, the gardener", "Sir Puddle, the disgraced banker", "Countess Down", "Little Lord Fluff", "Aunt Gooseberry",
      "The Pond-Life Influencer", "Uncle Crumb", "Detective Inspector Quack (suspended)", "Miss Teal, the governess", "Colonel Wingnut",
      "Signora Pekina, the opera singer", "Bertie the chauffeur", "The Mysterious Swan", "Cousin Ducky from Australia",
    ],
    motives: {
      clean: [
        "The victim found out about your gambling debts.", "You were cut out of the will this morning.", "The victim stole your famous bread recipe.",
        "The victim was about to reveal you can't actually swim.", "You've been secretly selling the family silver.", "The victim ran over your prize-winning marrow.",
        "The victim knew you faked your degree.", "The victim beat you at Scrabble with a made-up word. Again.", "You owe the victim a LOT of money.",
        "The victim was going to sell the pond to developers.", "The victim insulted your hat in front of everyone.", "The victim knew where you buried the 'other' body.",
        "You were blackmailing the victim. Or were they blackmailing you?", "The victim fired you yesterday.", "The victim found out you're actually a goose.",
      ],
      cheeky: [
        "You were secretly having an affair with the victim.", "The victim has your nudes.", "The victim slept with your spouse. Twice.",
        "The victim saw what you did on the stag do.", "The victim dumped you by text, on your birthday.", "You're the victim's secret love child and want your inheritance.",
      ],
    },
    weapons: [
      "the poisoned breadcrumbs", "a goose-shaped candlestick", "the garden rake", "a frozen baguette", "a suspiciously heavy handbag", "the croquet mallet",
      "a poisoned cocktail", "the antique duelling pistol", "a length of fairy lights", "the bathtub rubber duck", "a very sharp quill", "a falling chandelier",
    ],
    alibis: [
      "was seen in the hot tub all evening by three witnesses", "was stuck in the downstairs loo the whole time (the lock is broken, again)",
      "was on a video call with their mum. There's a recording", "was asleep in the library, snoring loudly enough to wake the dead (unhelpful)",
      "was playing bridge with the vicar, who never lies", "was caught on the doorbell camera eating crisps in the garden",
    ],
  };
  C.splats = [
    "Do your best chicken dance.", "Do an impression of the duck who passed you the egg.", "Quack the national anthem.",
    "Let the flock pick your forfeit.", "Speak only in quacks until the next round ends.", "Tell the flock an embarrassing story.",
    "Do 10 star jumps.", "Waddle a lap of the room.", "Swap a piece of clothing with someone.", "Give the egg-passer a compliment through gritted teeth.",
  ];
})();

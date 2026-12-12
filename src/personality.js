// Personality layer (v4.7): nicknames, temperaments, quotes and celebrations.
// Everything here is derived from data the save already holds (id, position, traits,
// happiness, form, coach profile), so it costs nothing to store and works on any save.
// The same person always gets the same nickname, temperament and habits; only moods and
// quotes move with how their season is going.

function hash(text) {
  let h = 2166136261;
  const s = String(text);
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const pick = (list, seed) => list[hash(seed) % list.length];
const has = (person, trait) => Array.isArray(person?.traits) && person.traits.includes(trait);
const RANK = { common: 1, uncommon: 2, rare: 3, epic: 4, legend: 5, generational: 6 };

// ─── Players ────────────────────────────────────────────────────────────────

const PLAYER_ARCHETYPES = {
  showman: {
    label: 'The Showman', line: 'Plays to the crowd and wants the ball when it matters.',
    nicknames: ['The Magician', 'Showtime', 'The Entertainer', 'Stardust'],
    celebrations: ['Knee-slides all the way to the corner flag', 'Backflip in front of the fans', 'Cups his ear to the away end', 'Kisses the badge, then points at the crowd']
  },
  assassin: {
    label: 'The Silent Assassin', line: 'Disappears for 80 minutes, then decides the game.',
    nicknames: ['The Fox', 'Ice Man', 'The Executioner', 'The Ghost'],
    celebrations: ['Turns away, barely smiling', 'A single raised finger, nothing more', 'Jogs back to halfway as if nothing happened', 'Calm nod to the bench']
  },
  maestro: {
    label: 'The Maestro', line: 'Sets the tempo; the team plays at his speed.',
    nicknames: ['The Professor', 'The Conductor', 'Il Maestro', 'The Metronome'],
    celebrations: ['Arms wide, conducting the stadium', 'Points to the teammate who started the move', 'A slow, regal walk to the fans', 'Taps his temple: all planned']
  },
  engine: {
    label: 'The Engine', line: 'Covers every blade of grass and never stops running.',
    nicknames: ['The Lung', 'Motor', 'Duracell', 'Box-to-Box'],
    celebrations: ['Sprints the length of the pitch to the bench', 'Roars and pumps both fists', 'Leaps into the arms of the nearest teammate', 'Slaps the badge three times']
  },
  general: {
    label: 'The General', line: 'Organises everyone around him and never stops talking.',
    nicknames: ['The Rock', 'The Colossus', 'The Captain', 'Commander'],
    celebrations: ['Gathers the whole team in a huddle', 'Points at the armband', 'Fist to the chest, eyes to the stands', 'Bellows at the crowd to get louder']
  },
  enforcer: {
    label: 'The Enforcer', line: 'Wins the ball, wins the fight, and lets you know about it.',
    nicknames: ['The Hammer', 'The Bulldog', 'Iron Shins', 'The Tank'],
    celebrations: ['Flexes both arms at the away end', 'Headbutts the advertising boards (gently)', 'A furious roar, veins out', 'Rips at his shirt and screams']
  },
  maverick: {
    label: 'The Maverick', line: 'Brilliant, unpredictable, and impossible to coach.',
    nicknames: ['Wildcard', 'The Rebel', 'Lightning', 'Chaos'],
    celebrations: ['Shushes the away fans', 'Climbs the fence into the crowd', 'An invented dance nobody else knows', 'Takes his shirt off and earns a yellow']
  },
  grafter: {
    label: 'The Grafter', line: 'No fuss, no headlines, just a seven out of ten every week.',
    nicknames: ['Mr Reliable', 'The Workhorse', 'Steady', 'The Professional'],
    celebrations: ['Quick high-fives and straight back to position', 'Points to the assist-maker', 'Modest wave to the family in the stands', 'A clenched fist, then back to work']
  },
  wall: {
    label: 'The Last Line', line: 'Commands his box and talks the defence through every attack.',
    nicknames: ['The Cat', 'The Octopus', 'The Wall', 'Spider'],
    celebrations: ['Runs the length of the pitch to join the pile-on', 'Hangs from the crossbar', 'Roars at his defenders', 'Punches the post in delight']
  },
  prodigy: {
    label: 'The Prodigy', line: 'Plays without fear because nobody has told him to be afraid.',
    nicknames: ['The Kid', 'Wonderkid', 'Golden Boy', 'The Next One'],
    celebrations: ['Runs off in disbelief, hands on head', 'Hugged by every senior player in turn', 'Sprints to his family behind the goal', 'A celebration copied from his childhood hero']
  },
  veteran: {
    label: 'The Old Head', line: 'Has seen everything twice and still reads the game first.',
    nicknames: ['The Old Fox', 'The Evergreen', 'Grandad', 'Vintage'],
    celebrations: ['A knowing smile, arms out', 'Points to the sky for absent friends', 'Waves away the fuss and jogs back', 'Salutes the fans who have known him for years']
  }
};

const TRADEMARKS = {
  GK: ['Long kicks that start counter-attacks', 'Reflex saves at the near post', 'Claims every high ball', 'Sweeps behind a high line', 'Penalty saves to his left'],
  DF: ['Last-ditch sliding tackles', 'Towering headers at set pieces', 'Raking diagonal passes', 'Overlapping runs down the wing', 'Reading the game before the danger appears'],
  MF: ['Threaded through balls', 'Long-range strikes', 'Turning out of pressure', 'Late runs into the box', 'Set-piece delivery'],
  FW: ['Curling finishes into the far corner', 'Darting runs in behind', 'Poacher\'s instinct at the back post', 'Chips over the keeper', 'Dribbles past two defenders at once']
};

const OFF_PITCH = [
  'Learning his fourth language', 'Runs a youth futsal school back home', 'Collects old vinyl records', 'Beats his teammates at chess on away trips',
  'Always puts his left boot on first', 'Calls his mother before every match', 'Talks to the ball before taking a penalty', 'Restores vintage motorbikes',
  'Studying for an economics degree', 'Plays piano at team hotels', 'Grows his own vegetables', 'Owns a small bakery in his hometown',
  'Never misses a basketball final', 'Writes poetry he will not show anyone', 'Funds a children\'s hospital ward', 'Keeps every shirt he has swapped',
  'Has the same pre-match meal for ten years', 'A keen amateur photographer', 'Sleeps with the match ball after a hat-trick', 'Cooks for the whole squad at Christmas',
  'Still lives near the pitch where he started', 'Paints in the off-season', 'Learns a magic trick each summer', 'Reads a book on every away trip',
  'Quiet in the dressing room, loud on the team bus', 'Trains an extra hour after everyone leaves'
];

const MOODS = {
  buzzing: { label: 'Buzzing', tone: 'up' },
  content: { label: 'Settled', tone: 'steady' },
  frustrated: { label: 'Frustrated', tone: 'down' },
  unsettled: { label: 'Wants a move', tone: 'alarm' },
  retired: { label: 'Retired', tone: 'steady' }
};

const PLAYER_QUOTES = {
  buzzing: [
    'Right now I feel like every touch comes off. I want the ball all the time.',
    'The confidence is flowing. Give us the big games.',
    'This is the best I have ever felt on a football pitch.'
  ],
  content: [
    'I am happy here. The work in training is paying off.',
    'One game at a time. That is how we build something.',
    'I just want to keep improving and help the team win.'
  ],
  frustrated: [
    'I expect more from myself. The next weeks have to be better.',
    'It is not going my way at the moment, but I will keep working.',
    'Nobody is more disappointed than me. I will answer on the pitch.'
  ],
  unsettled: [
    'I have given everything to this club. Now I need a new challenge.',
    'My agent is talking. I am not saying more than that.',
    'Ambition matters to me. I want to play for the biggest trophies.'
  ],
  retired: [
    'I gave the game everything I had. No regrets.',
    'I miss the dressing room more than the goals.',
    'They can take the boots away; they cannot take the memories.'
  ]
};

const ARCHETYPE_QUOTES = {
  showman: 'Football is a show. People pay to be entertained, so I entertain them.',
  assassin: 'I do not need many chances. I only need one.',
  maestro: 'If the ball moves well, the game takes care of itself.',
  engine: 'When my legs hurt, I know I have done my job.',
  general: 'My job is to make the players around me better.',
  enforcer: 'Every duel is a small final. I do not lose finals.',
  maverick: 'Coaches tell me to keep it simple. Simple is boring.',
  grafter: 'Talent gets you here. Work keeps you here.',
  wall: 'The striker has to beat me twice: once in his head, then on the pitch.',
  prodigy: 'I am not thinking about pressure. I am just playing football.',
  veteran: 'At my age you stop running more and start thinking faster.'
};

function playerArchetype(player, age) {
  const position = player.position;
  const seed = `${player.id}:arch`;
  if (age != null && age <= 20 && player.status !== 'retired') return 'prodigy';
  if (age != null && age >= 34) return 'veteran';
  if (position === 'GK') return has(player, 'leader') ? 'general' : 'wall';
  if (has(player, 'hot_headed')) return position === 'FW' || position === 'MF' ? pick(['maverick', 'showman'], seed) : 'enforcer';
  if (has(player, 'leader')) return position === 'FW' ? pick(['showman', 'general'], seed) : 'general';
  if (has(player, 'professional')) return position === 'FW' ? 'assassin' : pick(['grafter', 'engine'], seed);
  if (has(player, 'big_game') || has(player, 'clutch')) return position === 'FW' ? pick(['assassin', 'showman'], seed) : position === 'MF' ? 'maestro' : 'general';
  if (has(player, 'mercenary')) return pick(['maverick', 'showman', 'assassin'], seed);
  const byPosition = {
    DF: ['general', 'enforcer', 'grafter', 'engine'],
    MF: ['maestro', 'engine', 'grafter', 'maverick', 'enforcer'],
    FW: ['assassin', 'showman', 'maverick', 'grafter']
  };
  return pick(byPosition[position] || ['grafter'], seed);
}

function playerMoodKey(player) {
  if (player.status === 'retired') return 'retired';
  const happiness = Number(player.happiness ?? 65);
  const form = Number(player.form || 0);
  if (happiness < 35 || player.transferListed) return 'unsettled';
  if (happiness < 50 || form <= -0.4) return 'frustrated';
  if (form >= 0.35 || happiness >= 88) return 'buzzing';
  return 'content';
}

export function playerPersona(player, season) {
  if (!player) return null;
  const age = player.birthYear != null && season != null ? season - player.birthYear : null;
  const key = playerArchetype(player, age);
  const type = PLAYER_ARCHETYPES[key];
  const rank = RANK[player.rarity] || 1;
  const moodKey = playerMoodKey(player);
  // Nicknames are earned: Rare and above (and every historical icon).
  const nickname = rank >= 3 || player.realWorldId ? pick(type.nicknames, `${player.id}:nick`) : null;
  // The settled quote is the archetype's motto; moods speak for themselves.
  const quote = moodKey === 'content' ? ARCHETYPE_QUOTES[key] : pick(PLAYER_QUOTES[moodKey], `${player.id}:${moodKey}:${season}`);
  return {
    archetype: key,
    label: type.label,
    line: type.line,
    nickname,
    mood: { key: moodKey, ...MOODS[moodKey] },
    quote,
    trademark: pick(TRADEMARKS[player.position] || TRADEMARKS.MF, `${player.id}:trade`),
    celebration: pick(type.celebrations, `${player.id}:celebrate`),
    offPitch: pick(OFF_PITCH, `${player.id}:life`)
  };
}

// One line of colour for a goal in a live match.
export function goalCelebration(player, season) {
  return playerPersona(player, season)?.celebration || '';
}

// ─── Coaches ────────────────────────────────────────────────────────────────

const COACH_TEMPERAMENTS = {
  fiery: {
    label: 'Fiery', touchline: 'Prowls the technical area and argues every decision.',
    management: 'The hairdryer treatment at half-time', nicknames: ['The Volcano', 'The Firestarter', 'Thunder']
  },
  cerebral: {
    label: 'Cerebral', touchline: 'Takes notes, adjusts, and rarely raises his voice.',
    management: 'Explains every decision on the whiteboard', nicknames: ['The Professor', 'The Architect', 'The Chess Master']
  },
  stoic: {
    label: 'Stoic', touchline: 'Arms folded on the edge of the area, barely moving.',
    management: 'Few words, clear roles, no exceptions', nicknames: ['The Sphinx', 'The Iceberg', 'The Stone']
  },
  animated: {
    label: 'Animated', touchline: 'Sprints down the touchline when his side scores.',
    management: 'Demands full intensity in every session', nicknames: ['Heavy Metal', 'The Hurricane', 'Full Throttle']
  },
  mentor: {
    label: 'Mentor', touchline: 'Calls players over at every stoppage to teach.',
    management: 'An arm round the shoulder for every youngster', nicknames: ['The Gardener', 'The Teacher', 'Father Figure']
  }
};

const PROFILE_TEMPERAMENT = {
  motivator: ['fiery', 'animated'],
  possession: ['cerebral'],
  adaptive: ['cerebral', 'stoic'],
  defensive_rock: ['stoic'],
  pragmatist: ['stoic', 'cerebral'],
  pressing: ['animated', 'fiery'],
  direct: ['fiery', 'animated'],
  counter_attack: ['stoic', 'animated'],
  youth_developer: ['mentor'],
  tournament_expert: ['stoic', 'cerebral']
};

const PHILOSOPHY = {
  motivator: 'Tactics win you games. Belief wins you trophies.',
  possession: 'The ball is the one thing we must never lend away.',
  adaptive: 'There is no perfect system, only the right one for Saturday.',
  defensive_rock: 'Clean sheets win titles. Everything else is decoration.',
  pragmatist: 'Nobody remembers how you won. They remember that you won.',
  pressing: 'When we lose the ball, we have five seconds to get it back.',
  direct: 'Why take twenty passes when three will do?',
  counter_attack: 'Let them have the ball. We will have the goals.',
  youth_developer: 'Give a young player one chance and he will give you ten years.',
  tournament_expert: 'Leagues are marathons. Cups are about one night. I live for the nights.'
};

const PRE_MATCH = {
  fiery: { favourite: 'Anything less than a win is a failure. The players know it.', underdog: 'Everybody has written us off. Good. Let them.', final: 'You do not play finals. You win them.' },
  cerebral: { favourite: 'We have studied them closely. If we are patient, the spaces will come.', underdog: 'They are stronger on paper. The game is not played on paper.', final: 'A final is decided by details. We have prepared every one.' },
  stoic: { favourite: 'We respect them. We will do our job.', underdog: 'We know what we have to do. Nothing changes.', final: 'Ninety minutes. Same as always.' },
  animated: { favourite: 'I want us on the front foot from the first whistle!', underdog: 'We are going to run until they cannot breathe.', final: 'This is why you become a coach. Nights like this!' },
  mentor: { favourite: 'I want the young players to enjoy this. They have earned it.', underdog: 'Whatever happens, this group will learn something tonight.', final: 'Some of these boys came through our academy. I am so proud already.' }
};

const POST_MATCH = {
  fiery: { won: 'That is what I demand every single week. Every week!', drew: 'Not good enough. We had them and we let them go.', lost: 'I will say what I think in the dressing room, not here.' },
  cerebral: { won: 'The plan worked. The players executed it perfectly.', drew: 'A fair result. We learned a lot about ourselves.', lost: 'We will analyse it calmly. There are lessons in every defeat.' },
  stoic: { won: 'A good result. Now we prepare for the next one.', drew: 'A draw. We move on.', lost: 'We lost. I take responsibility.' },
  animated: { won: 'Incredible! The fans, the players, the energy. Incredible!', drew: 'My heart could not take much more of that!', lost: 'It hurts. It should hurt. We come back stronger.' },
  mentor: { won: 'I am happiest for the young ones. They will never forget this.', drew: 'We grew up a little bit tonight.', lost: 'This will make them better players. I am proud of them anyway.' }
};

export function coachPersona(coach) {
  if (!coach) return null;
  const key = pick(PROFILE_TEMPERAMENT[coach.profile] || ['stoic', 'cerebral', 'animated'], `${coach.id}:temper`);
  const type = COACH_TEMPERAMENTS[key];
  const rank = RANK[coach.rarity] || 1;
  return {
    temperament: key,
    label: type.label,
    touchline: type.touchline,
    management: type.management,
    nickname: rank >= 4 ? pick(type.nicknames, `${coach.id}:nick`) : null,
    philosophy: PHILOSOPHY[coach.profile] || 'Win the next game. Then the one after that.'
  };
}

// What the coach tells the press before a Showcase match.
export function coachPreMatchQuote(coach, { favourite = false, final = false } = {}) {
  const persona = coachPersona(coach);
  if (!persona) return '';
  const lines = PRE_MATCH[persona.temperament];
  return final ? lines.final : favourite ? lines.favourite : lines.underdog;
}

// And after it. result: 'won' | 'drew' | 'lost'.
export function coachPostMatchQuote(coach, result) {
  const persona = coachPersona(coach);
  if (!persona) return '';
  return POST_MATCH[persona.temperament][result] || POST_MATCH[persona.temperament].drew;
}


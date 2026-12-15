// Course content for the prototype. Everything here is plain data so that
// teachers' content can later come from a CMS without touching components.

export type Skill = { id: string; name: string; short: string; colour: string }

// The five skills from the AI Unleashed TY workshop (Nov 2026 deck)
export const SKILLS: Skill[] = [
  { id: 'prompting', name: 'Prompt Pro', short: 'Prompting', colour: '#7b4fd6' },
  { id: 'research', name: 'Deep Diver', short: 'Deep research', colour: '#2b8fd6' },
  { id: 'build', name: 'App Builder', short: 'Build with AI', colour: '#e0622d' },
  { id: 'image', name: 'Brand Maker', short: 'Image generation', colour: '#d63f8c' },
  { id: 'factcheck', name: 'Fact Checker', short: 'Fact-check and reference', colour: '#1f9e6a' },
]

export const EXTRA_BADGES: Skill[] = [
  { id: 'brain', name: 'Brain Builder', short: 'Trained a model', colour: '#3b1f6e' },
  { id: 'spotter', name: 'Fake Spotter', short: 'AI or Real?', colour: '#a07c00' },
  { id: 'founder', name: 'Founder', short: '€200 business', colour: '#c23b3b' },
]

export const ALL_BADGES = [...SKILLS, ...EXTRA_BADGES]

export type ModuleInfo = {
  n: number
  title: string
  idea: string
  activity: string
  route?: string
  minutes: number
}

// Fundamentals strand, modules 0-10 (concept doc, step 1)
export const MODULES: ModuleInfo[] = [
  { n: 0, title: 'Launch: AI Unleashed', idea: "The workshop's five skills in one go", activity: 'Workshop Passport', route: 'launch', minutes: 40 },
  { n: 1, title: 'What AI really is', idea: "AI finds patterns and makes predictions. It doesn't think or feel.", activity: '"Is it AI?" sorting game', minutes: 40 },
  { n: 2, title: 'How machines learn', idea: 'Training data shapes everything', activity: 'Build a Brain', route: 'build-a-brain', minutes: 40 },
  { n: 3, title: 'Inside a chatbot', idea: 'Chatbots predict the next word', activity: 'Be the Language Model', minutes: 40 },
  { n: 4, title: 'Prompting like a pro', idea: 'Goal, Return Format, Warnings, Context Dump', activity: 'Prompt Gym', route: 'prompt-gym', minutes: 40 },
  { n: 5, title: 'Research, truth and referencing', idea: 'Find, Check, Judge, Cite, Reference', activity: 'Hallucination Hunt', minutes: 80 },
  { n: 6, title: "Seeing isn't believing", idea: 'Anything can be generated, so check the source', activity: 'AI or Real?', route: 'ai-or-real', minutes: 40 },
  { n: 7, title: 'Bias, fairness and privacy', idea: 'AI mirrors its data', activity: 'Bias Detective', minutes: 80 },
  { n: 8, title: 'AI, the planet and your future', idea: 'Energy, jobs and new careers', activity: 'Career map', minutes: 40 },
  { n: 9, title: 'Build with AI', idea: 'Describe an idea clearly and AI can build it', activity: 'Mini-app build', minutes: 80 },
  { n: 10, title: 'Using AI honestly in school', idea: 'A helper, not a shortcut', activity: 'AI-use declaration', minutes: 40 },
]

// ---------- Launch module: "Is it AI?" ----------
export const IS_IT_AI: { item: string; ai: boolean; why: string }[] = [
  { item: 'Spotify building your Daily Mix', ai: true, why: 'It learns patterns from what millions of people play and predicts what you will like.' },
  { item: 'A calculator working out 17 × 23', ai: false, why: 'It follows fixed rules. Same input, same answer, no learning.' },
  { item: 'Your phone unlocking with your face', ai: true, why: 'A model trained on faces predicts whether this face matches yours.' },
  { item: 'A microwave timer counting down', ai: false, why: 'Just a timer. No data, no predictions.' },
  { item: 'Google Translate turning Irish into English', ai: true, why: 'It learned from huge amounts of translated text to predict the most likely translation.' },
  { item: 'Snapchat putting dog ears on you', ai: true, why: 'A model finds your face and tracks it frame by frame.' },
  { item: 'A traffic light on a fixed timer', ai: false, why: 'It changes on a schedule someone programmed. No learning involved.' },
  { item: 'TikTok choosing your next video', ai: true, why: 'It predicts what will keep you watching based on what you and similar people watched.' },
]

// ---------- Launch module: prompt parts ----------
export const PROMPT_PARTS: { text: string; pillar: 'Goal' | 'Return Format' | 'Warnings' | 'Context Dump' }[] = [
  { text: 'Give me 5 name ideas for a school bake sale stall', pillar: 'Goal' },
  { text: 'Put them in a table with a one-line reason for each', pillar: 'Return Format' },
  { text: "Don't use puns about \"buns\", every stall does that", pillar: 'Warnings' },
  { text: "We're TY students raising money for a trip to Galway, mostly selling to first years", pillar: 'Context Dump' },
]

export const FACT_STEPS = ['Find', 'Check', 'Judge', 'Cite', 'Reference']

// ---------- AI or Real? ----------
// Human passages are public-domain Irish writing. AI passages were written by an
// AI model for this game, imitating the style. Image and voice rounds need
// licensed media and are planned for the pilot.
export type Round = {
  id: string
  prompt: string
  human: { text: string; source: string }
  ai: string
  tells: string[]
}

export const ROUNDS: Round[] = [
  {
    id: 'yeats',
    prompt: 'Two openings of a poem about escaping to a quiet place. Which one did a human write?',
    human: {
      text: 'I will arise and go now, and go to Innisfree,\nAnd a small cabin build there, of clay and wattles made;',
      source: 'W. B. Yeats, "The Lake Isle of Innisfree" (1890)',
    },
    ai: 'I long to journey to the tranquil shore,\nWhere gentle waves embrace the peaceful land;',
    tells: [
      'AI loves safe, "nice" words: tranquil, gentle, peaceful, embrace.',
      'Yeats names a real place and real materials (clay and wattles). Specific detail is a strong human signal.',
      'The human line breaks normal word order ("a small cabin build there"), a risk an AI rarely takes.',
    ],
  },
  {
    id: 'wilde',
    prompt: 'Two one-line observations about life. Which one is human?',
    human: {
      text: 'We are all in the gutter, but some of us are looking at the stars.',
      source: "Oscar Wilde, Lady Windermere's Fan (1892)",
    },
    ai: 'Life is a journey filled with ups and downs, but every challenge is an opportunity to grow.',
    tells: [
      'The AI line is a cliché you could put on any poster. Nothing surprising.',
      'Wilde uses a sharp, concrete image (a gutter) and a twist.',
      '"Journey", "challenge" and "opportunity to grow" are classic AI filler phrases.',
    ],
  },
  {
    id: 'joyce',
    prompt: 'Two sentences about snow falling at night. Which one did a human write?',
    human: {
      text: 'His soul swooned slowly as he heard the snow falling faintly through the universe and faintly falling, like the descent of their last end, upon all the living and the dead.',
      source: 'James Joyce, "The Dead" in Dubliners (1914)',
    },
    ai: 'As the snow fell softly across the quiet landscape, he felt a profound sense of peace, reflecting on the beauty and fragility of life itself.',
    tells: [
      'Joyce repeats and flips words on purpose ("falling faintly… faintly falling"). AI tends to avoid repetition.',
      'The AI version tells you the feeling ("a profound sense of peace") instead of creating it.',
      '"The beauty and fragility of life itself" is a very common AI wrap-up.',
    ],
  },
  {
    id: 'stoker',
    prompt: 'Two opening lines of a travel diary. Which one is human?',
    human: {
      text: '3 May. Bistritz.—Left Munich at 8:35 P.M., on 1st May, arriving at Vienna early next morning; should have arrived at 6:46, but train was an hour late.',
      source: 'Bram Stoker, Dracula (1897)',
    },
    ai: 'Today marks the beginning of an unforgettable adventure as I embark on my journey through the breathtaking landscapes of Eastern Europe.',
    tells: [
      'Real diaries are messy and specific: exact times, a late train, a grumble.',
      '"Embark", "unforgettable adventure" and "breathtaking landscapes" are all AI favourites.',
      'The AI line sounds like a holiday advert, not a person writing for themselves.',
    ],
  },
  {
    id: 'swift',
    prompt: 'Two sentences about how people treat each other. Which one did a human write?',
    human: {
      text: 'We have just religion enough to make us hate, but not enough to make us love one another.',
      source: 'Jonathan Swift, Thoughts on Various Subjects (1706)',
    },
    ai: 'It is important to remember that kindness and understanding are essential for building a harmonious society where everyone feels valued.',
    tells: [
      '"It is important to remember" is a giveaway. AI often lectures politely.',
      "Swift's line has bite and takes a side. AI tends to stay balanced and safe.",
      '"Harmonious", "valued" and "essential" add very little meaning.',
    ],
  },
  {
    id: 'wilde2',
    prompt: 'Two lines of advice. Which one is human?',
    human: {
      text: 'Be yourself; everyone else is already taken.',
      source: 'Commonly credited to Oscar Wilde, but no one has found it in his writing. A good reminder to check your sources!',
    },
    ai: 'Embrace your unique qualities, because authenticity is the key to true happiness and fulfilment.',
    tells: [
      'Trick round: this human line is famous, but there is no record of Wilde writing it. Spotting a human line is not the same as knowing who wrote it.',
      'The AI line explains its point. The human line makes a joke.',
      '"Authenticity", "embrace" and "fulfilment" are vague, feel-good words.',
    ],
  },
]

// ---------- AI Pulse (sample drop) ----------
export const PULSE = {
  title: 'Voice clones and Christmas scams',
  month: 'Sample drop',
  fundamental: "Module 6: Seeing (and hearing) isn't believing",
  explainer: [
    'AI tools can now copy a person\'s voice from a short recording, like a voice note or a video posted online.',
    'Scammers use cloned voices to ring or message people pretending to be a family member in trouble, asking for money fast.',
    'The fundamental: AI learns patterns, and a voice is just a pattern. If it can be recorded, it can be copied.',
  ],
  soWhat:
    'Anything you post with your voice in it could be used to copy you. You don\'t need to panic, but you do need a plan.',
  starter: 'If someone rang you sounding exactly like your mam or dad, how would you check it was really them?',
  tip: 'Agree a family "safe word" that only you know. If a call feels urgent and strange, hang up and ring back on the number you already have.',
  quiz: [
    { q: 'Why can AI copy a voice?', a: ['It hacks your phone', 'A voice is a pattern it can learn from recordings', 'It guesses randomly'], c: 1 },
    { q: 'Best first move if "your cousin" calls in a panic asking for money?', a: ['Send it quickly', 'Hang up and call them back on their usual number', 'Ask them to send a photo'], c: 1 },
    { q: 'Which fundamental is this drop about?', a: ['Seeing isn\'t believing', 'Prompting', 'Building apps'], c: 0 },
  ],
}

// ---------- Teacher: demo class ----------
export const ACTIVITIES = [
  { id: 'launch', label: 'Launch' },
  { id: 'brain', label: 'Build a Brain' },
  { id: 'gym', label: 'Prompt Gym' },
  { id: 'aor', label: 'AI or Real?' },
  { id: 'biz', label: '€200 project' },
]

// 0 = not started, 1 = in progress, 2 = done, 3 = stuck
const FIRST = ['Aoife', 'Cian', 'Saoirse', 'Oisín', 'Niamh', 'Darragh', 'Caoimhe', 'Fionn', 'Ciara', 'Seán', 'Róisín', 'Eoin', 'Ava', 'Tadhg', 'Grace', 'Rían', 'Éabha', 'Conor', 'Amelia', 'Liam', 'Sadhbh', 'Jack', 'Zofia', 'Matei']
const LAST = ['M.', 'O.', 'K.', 'B.', 'D.', 'F.', 'R.', 'W.', 'L.', 'N.', 'C.', 'H.', 'P.', 'G.', 'S.', 'T.', 'E.', 'Q.', 'V.', 'A.', 'J.', 'Y.', 'Z.', 'I.']

function seeded(i: number) {
  const x = Math.sin(i * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

export type Student = { name: string; xp: number; status: number[]; aor: number; lastSeen: string }

export const DEMO_CLASS: Student[] = FIRST.map((f, i) => {
  const r = seeded(i + 1)
  const pace = Math.floor(r * 5) + 1
  const status = ACTIVITIES.map((_, j) => {
    if (j < pace - 1) return 2
    if (j === pace - 1) return seeded(i * 7 + j) < 0.22 ? 3 : 1
    return 0
  })
  return {
    name: `${f} ${LAST[i]}`,
    xp: Math.round(120 + r * 900),
    status,
    aor: Math.round(40 + seeded(i + 40) * 60),
    lastSeen: ['Today', 'Today', 'Yesterday', '2 days ago', 'Today', 'Last week'][Math.floor(seeded(i + 9) * 6)],
  }
})

export const DEMO_LOG = [
  { who: 'Saoirse K.', text: 'Prompt Gym: scored 11/12 on "Plan a TY fundraiser"', when: '9:42' },
  { who: 'Fionn W.', text: 'Build a Brain: trained 3 classes with 31 examples', when: '9:38' },
  { who: 'Niamh N.', text: 'AI or Real?: 5 out of 5 today', when: '9:31' },
  { who: 'Cian O.', text: 'Asked the gateway: "is it cheating to use AI for my CBA?" (answered, no flags)', when: '9:27' },
  { who: 'Darragh F.', text: '€200 project: budget plan saved (€196 of €200)', when: '9:20' },
]

// Course content for the prototype. Everything here is plain data so that
// teachers' content can later come from a CMS without touching components.

export type Skill = { id: string; name: string; short: string; colour: string }

// The five skills from the AI Unleashed TY workshop (Nov 2026 deck)
export const SKILLS: Skill[] = [
  { id: 'prompting', name: 'Prompt Pro', short: 'Prompting', colour: '#7b3fe4' },
  { id: 'research', name: 'Deep Diver', short: 'Deep research', colour: '#2f7fd8' },
  { id: 'build', name: 'App Builder', short: 'Build with AI', colour: '#4f9a1c' },
  { id: 'image', name: 'Brand Maker', short: 'Image generation', colour: '#e0603f' },
  { id: 'factcheck', name: 'Fact Checker', short: 'Fact-check and reference', colour: '#a43fd0' },
]

export const EXTRA_BADGES: Skill[] = [
  { id: 'brain', name: 'Brain Builder', short: 'Trained a model', colour: '#3b1f6e' },
  { id: 'spotter', name: 'Fake Spotter', short: 'AI or Real?', colour: '#a07c00' },
  { id: 'founder', name: 'Founder', short: '€200 business', colour: '#c23b3b' },
  { id: 'oracle', name: 'Word Oracle', short: 'Be the Language Model', colour: '#2f7fd8' },
  { id: 'hunter', name: 'Truth Hunter', short: 'Hallucination Hunt', colour: '#7b3fe4' },
  { id: 'detective', name: 'Bias Detective', short: 'Fixed a biased model', colour: '#e0603f' },
  { id: 'honest', name: 'Honest Broker', short: 'AI Use Log', colour: '#4f9a1c' },
  { id: 'boss', name: 'Boss Slayer', short: 'Beat the final boss', colour: '#15121f' },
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
  { n: 1, title: 'What AI really is', idea: "AI finds patterns and makes predictions. It doesn't think or feel.", activity: 'AI Uncovered', route: 'what-is-ai', minutes: 40 },
  { n: 2, title: 'How machines learn', idea: 'Training data shapes everything', activity: 'Build a Brain', route: 'build-a-brain', minutes: 40 },
  { n: 3, title: 'Inside a chatbot', idea: 'Chatbots predict the next word', activity: 'Be the Language Model', route: 'language-model', minutes: 40 },
  { n: 4, title: 'Prompting like a pro', idea: 'Goal, Return Format, Warnings, Context Dump', activity: 'Prompt Gym', route: 'prompt-gym', minutes: 40 },
  { n: 5, title: 'Research, truth and referencing', idea: 'Find, Check, Judge, Cite, Reference', activity: 'Hallucination Hunt', route: 'hallucination-hunt', minutes: 80 },
  { n: 6, title: "Seeing isn't believing", idea: 'Anything can be generated, so check the source', activity: 'AI or Real?', route: 'ai-or-real', minutes: 40 },
  { n: 7, title: 'Bias, fairness and privacy', idea: 'AI mirrors its data', activity: 'Bias Detective', route: 'bias-detective', minutes: 80 },
  { n: 8, title: 'AI, the planet and your future', idea: 'Energy, jobs and new careers', activity: 'Future Me', route: 'future-me', minutes: 40 },
  { n: 9, title: 'Build with AI', idea: 'Describe an idea clearly and AI can build it', activity: 'App Studio', route: 'build-with-ai', minutes: 80 },
  { n: 10, title: 'Using AI honestly in school', idea: 'A helper, not a shortcut', activity: 'AI Use Log', route: 'ai-log', minutes: 40 },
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
  {
    id: 'austen',
    prompt: 'Two opening lines of a novel about marriage and money. Which one is human?',
    human: { text: 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.', source: 'Jane Austen, Pride and Prejudice (1813)' },
    ai: 'In the charming English countryside, love and fortune intertwined in unexpected ways, as hearts navigated the delicate dance of society.',
    tells: [
      'Austen is being ironic: she says the opposite of what she means. AI rarely risks irony.',
      '"Intertwined", "navigated" and "delicate dance" are AI favourites.',
      'The AI line describes a mood. The human line makes a claim you want to argue with.',
    ],
  },
  {
    id: 'dickens',
    prompt: 'Two openings about a time of revolution. Which one did a human write?',
    human: { text: 'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness,', source: 'Charles Dickens, A Tale of Two Cities (1859)' },
    ai: 'The era was marked by great change and uncertainty, as people from all walks of life grappled with the challenges of a rapidly evolving world.',
    tells: [
      'Dickens builds a rhythm of opposites on purpose. AI tends to summarise instead.',
      '"From all walks of life", "grappled with" and "rapidly evolving" are stock phrases.',
      'The human line contradicts itself to make a point. The AI line plays it safe.',
    ],
  },
  {
    id: 'shelley',
    prompt: 'Two sentences from a horror story. Which one is human?',
    human: { text: 'It was on a dreary night of November that I beheld the accomplishment of my toils.', source: 'Mary Shelley, Frankenstein (1818)' },
    ai: 'On a dark and stormy night, I finally completed my terrifying creation, and a chill ran down my spine.',
    tells: [
      '"A dark and stormy night" and "a chill ran down my spine" are clichés AI reaches for.',
      'Shelley understates the horror ("the accomplishment of my toils"). The calm is what makes it creepy.',
      'The AI line tells you to be scared. The human line lets you get there yourself.',
    ],
  },
  {
    id: 'yeats1916',
    prompt: 'Two endings of a poem about the 1916 Rising. Which one is human?',
    human: { text: 'All changed, changed utterly:\nA terrible beauty is born.', source: 'W. B. Yeats, "Easter, 1916" (written 1916)' },
    ai: 'And so our nation rose with courage bright,\nA shining dawn of freedom and of light.',
    tells: [
      '"A terrible beauty" puts two opposite words together. That tension is a very human move.',
      'The AI rhyme (bright, light) is neat and predictable.',
      'Yeats is unsure how he feels about the Rising, and it shows. AI defaults to simple praise.',
    ],
  },
  {
    id: 'carroll',
    prompt: 'Two lines where a character is amazed. Which one is human?',
    human: { text: '"Curiouser and curiouser!" cried Alice (she was so much surprised, that for the moment she quite forgot how to speak good English).', source: "Lewis Carroll, Alice's Adventures in Wonderland (1865)" },
    ai: '"This is truly amazing!" exclaimed Alice, her eyes wide with wonder and excitement as she took in the magical sight before her.',
    tells: [
      'Carroll invents a wrong word on purpose, then jokes about it. AI almost never breaks grammar for fun.',
      '"Eyes wide with wonder" and "magical sight" are stock phrases.',
      'The human line is playful and odd. Odd is a good sign of a person.',
    ],
  },
  {
    id: 'ulysses',
    prompt: 'Two opening lines of a novel set in Dublin. Which one is human?',
    human: { text: 'Stately, plump Buck Mulligan came from the stairhead, bearing a bowl of lather on which a mirror and a razor lay crossed.', source: 'James Joyce, Ulysses (1922)' },
    ai: 'On a bright Dublin morning, the city stirred to life as the people went about their day, each with their own hopes and dreams.',
    tells: [
      'Joyce gives a strange, precise image: a mirror and razor crossed on a bowl of shaving foam.',
      '"Each with their own hopes and dreams" could describe any city in any book.',
      'Odd word order ("Stately, plump Buck Mulligan") is a human risk.',
    ],
  },
  {
    id: 'earnest',
    prompt: 'Two lines about honesty. Which one is human?',
    human: { text: 'The truth is rarely pure and never simple.', source: 'Oscar Wilde, The Importance of Being Earnest (1895)' },
    ai: 'Honesty is always the best policy, as it builds trust and strengthens our relationships with others.',
    tells: [
      'The AI line is a moral lesson. The human line complicates the lesson.',
      '"Builds trust" and "strengthens our relationships" are polite filler.',
      'Short and sharp beats long and balanced.',
    ],
  },
]

// ---------- AI Pulse (sample drop) ----------
export type PulseDrop = typeof PULSE
export const PULSE = {
  id: 'sample',
  title: 'Voice clones and Christmas scams',
  month: 'December',
  fundamental: "Module 6: Seeing (and hearing) isn't believing",
  explainer: [
    'AI tools can now copy a person\'s voice from a short recording, like a voice note or a video posted online.',
    'Scammers use cloned voices to ring or message people pretending to be a family member in trouble, asking for money fast.',
    'The fundamental: AI learns patterns, and a voice is just a pattern. If it can be recorded, it can be copied.',
  ],
  soWhat:
    'Anything you post with your voice in it could be used to copy you. You don\'t need to panic, but you do need a plan.',
  poll: { q: 'Does your family have a safe word?', opts: ['Yes', 'No, but we will now', 'No, and we don\'t need one'], sample: [3, 15, 6] },
  starter: 'If someone rang you sounding exactly like your mam or dad, how would you check it was really them?',
  tip: 'Agree a family "safe word" that only you know. If a call feels urgent and strange, hang up and ring back on the number you already have.',
  quiz: [
    { q: 'Why can AI copy a voice?', a: ['It hacks your phone', 'A voice is a pattern it can learn from recordings', 'It guesses randomly'], c: 1 },
    { q: 'Best first move if "your cousin" calls in a panic asking for money?', a: ['Send it quickly', 'Hang up and call them back on their usual number', 'Ask them to send a photo'], c: 1 },
    { q: 'Which fundamental is this drop about?', a: ['Seeing isn\'t believing', 'Prompting', 'Building apps'], c: 0 },
  ],
}

// Further sample drops, so teachers can see how the archive builds up over the pilot.
export const PULSE_ARCHIVE: PulseDrop[] = [
  PULSE,
  {
    id: 'companions',
    title: 'AI "friends": company or product?',
    month: 'January',
    fundamental: 'Module 3: Inside a chatbot',
    explainer: [
      'Some apps now offer an AI "friend" or "companion" that will chat with you any time, remember what you said and always agree with you.',
      'Underneath, it is the same kind of model you met in Be the Language Model: it predicts the next word. It does not care about you, even when it says it does.',
      'These apps are businesses. Many are designed to keep you chatting as long as possible, and what you tell them may be stored.',
    ],
    soWhat: 'Chatting to an AI can be fun, or useful practice for a hard conversation. It is not a replacement for people who actually know you.',
    poll: { q: 'Have you ever chatted to an AI just for company?', opts: ['Yes, often', 'Once or twice', 'Never'], sample: [4, 9, 11] },
    starter: 'Would you tell a secret to a chatbot? What might happen to it?',
    tip: 'Never share private details with a chatbot. If an app starts to feel like something you need, take a break and talk to someone real. Childline is free on 1800 66 66 66.',
    quiz: [
      { q: 'What is an AI companion actually doing when it replies?', a: ['Feeling what you feel', 'Predicting likely next words', 'Reading your mind'], c: 1 },
      { q: 'Why might a companion app want you to keep chatting?', a: ['It is lonely', 'More time chatting can mean more money for the company', 'It has to by law'], c: 1 },
      { q: 'Safest thing to share with any chatbot?', a: ['Your address', 'Your password', 'Nothing private at all'], c: 2 },
    ],
  },
  {
    id: 'power',
    title: 'Ireland, data centres and the power bill',
    month: 'February',
    fundamental: 'Module 8: AI, the planet and your future',
    explainer: [
      'Every AI answer is worked out on computers in a data centre, and Ireland hosts a lot of them.',
      'In 2025, data centres used about 23% of all the electricity in Ireland, nearly as much as every home in the country combined (CSO).',
      'A text question uses very little energy. AI images use more, and AI video uses far more. Billions of uses add up.',
    ],
    soWhat: 'Using AI is not wrong, but choosing the right tool matters. You would not boil a kettle to warm one spoon of water.',
    poll: { q: 'Should Ireland build more data centres?', opts: ['Yes, for jobs', 'Only with clean power', 'No'], sample: [5, 14, 5] },
    starter: 'Should Ireland build more data centres? Who wins and who pays?',
    tip: 'Use a search engine for simple facts, a chatbot when you need explaining, and save AI video for when it really counts.',
    quiz: [
      { q: 'Roughly what share of Ireland\'s electricity did data centres use in 2025?', a: ['About 2%', 'About 23%', 'About 60%'], c: 1 },
      { q: 'Which uses the most energy?', a: ['A text question', 'An AI image', 'A short AI video'], c: 2 },
      { q: 'Which fundamental is this drop about?', a: ['AI, the planet and your future', 'Prompting', 'Bias'], c: 0 },
    ],
  },
  {
    id: 'exams',
    title: 'Exam season: study buddy, not ghost writer',
    month: 'March',
    fundamental: 'Module 10: Using AI honestly in school',
    explainer: [
      'Coursework deadlines are coming, and AI tools are everywhere. The State Examinations Commission treats undeclared AI text like any other copied source.',
      'Used well, AI can quiz you, explain a tricky topic again, or give feedback you then act on yourself.',
      'Used badly, it writes the part you are being marked on, and that can cost you every mark for the component.',
    ],
    soWhat: 'The question is not "can I use AI?" but "is AI helping me learn, or doing the part I am marked on?"',
    poll: { q: 'Is it OK to use AI to make flashcards for your exams?', opts: ['Yes', 'Only if I check them', 'No'], sample: [7, 15, 2] },
    starter: 'Name one way AI could help you revise tonight without writing anything for you.',
    tip: 'Ask a chatbot to quiz you on a topic, one question at a time, and not to give the answer until you try. Log anything you use for coursework in your AI Use Log.',
    quiz: [
      { q: 'What happens to AI-written text in coursework that is not referenced?', a: ['Nothing', 'It is treated as plagiarism', 'It gets bonus marks'], c: 1 },
      { q: 'Which is a good study use of AI?', a: ['Writing your conclusion', 'Quizzing you on a topic', 'Making up survey results'], c: 1 },
      { q: 'Before using AI for coursework you should…', a: ['Agree it with your teacher', 'Tell no one', 'Use two tools'], c: 0 },
    ],
  },
]

// ---------- Teacher: demo class ----------
export const ACTIVITIES = [
  { id: 'launch', label: 'Launch' },
  { id: 'brain', label: 'Build a Brain' },
  { id: 'lm', label: 'Language Model' },
  { id: 'gym', label: 'Prompt Gym' },
  { id: 'hunt', label: 'Hallucination Hunt' },
  { id: 'aor', label: 'AI or Real?' },
  { id: 'what', label: 'AI Uncovered' },
  { id: 'bias', label: 'Bias Detective' },
  { id: 'log', label: 'AI Use Log' },
  { id: 'future', label: 'Future Me' },
  { id: 'build', label: 'App Studio' },
  { id: 'biz', label: '€200 project' },
]

// 0 = not started, 1 = in progress, 2 = done, 3 = stuck
const FIRST = ['Aoife', 'Cian', 'Saoirse', 'Oisín', 'Niamh', 'Darragh', 'Caoimhe', 'Fionn', 'Ciara', 'Seán', 'Róisín', 'Eoin', 'Ava', 'Tadhg', 'Grace', 'Rían', 'Éabha', 'Conor', 'Amelia', 'Liam', 'Sadhbh', 'Jack', 'Zofia', 'Matei']
const LAST = ['M.', 'O.', 'K.', 'B.', 'D.', 'F.', 'R.', 'W.', 'L.', 'N.', 'C.', 'H.', 'P.', 'G.', 'S.', 'T.', 'E.', 'Q.', 'V.', 'A.', 'J.', 'Y.', 'Z.', 'I.']

function seeded(i: number) {
  const x = Math.sin(i * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

export type Student = { name: string; xp: number; status: number[]; aor: number; lastSeen: string; id?: string }

export const DEMO_CLASS: Student[] = FIRST.map((f, i) => {
  const r = seeded(i + 1)
  const pace = Math.floor(r * ACTIVITIES.length) + 1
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

// ---------- Module 3: Be the Language Model ----------
// Probabilities are illustrative, hand-set to show how prediction works.
export const NEXT_WORD: { stem: string; options: { w: string; p: number }[]; lesson: string }[] = [
  { stem: "Ireland's capital city is", options: [{ w: 'Dublin', p: 0.92 }, { w: 'a', p: 0.04 }, { w: 'Cork', p: 0.02 }, { w: 'Galway', p: 0.02 }], lesson: 'When the training data agrees, the model is very sure, and usually right.' },
  { stem: 'Once upon a', options: [{ w: 'time', p: 0.97 }, { w: 'midnight', p: 0.01 }, { w: 'hill', p: 0.01 }, { w: 'day', p: 0.01 }], lesson: 'Common phrases are almost certain. The model has seen them millions of times.' },
  { stem: 'After school I usually get the', options: [{ w: 'bus', p: 0.46 }, { w: 'dinner', p: 0.14 }, { w: 'Luas', p: 0.07 }, { w: 'chance', p: 0.05 }], lesson: 'Now there are several sensible answers. The model spreads its bets.' },
  { stem: 'The best thing about Transition Year is the', options: [{ w: 'trips', p: 0.22 }, { w: 'freedom', p: 0.19 }, { w: 'work', p: 0.16 }, { w: 'people', p: 0.12 }], lesson: 'Opinions have no single right answer, so the probabilities are flat. Any of these could come out.' },
  { stem: 'The first person to walk on Mars was', options: [{ w: 'Neil', p: 0.31 }, { w: 'an', p: 0.24 }, { w: 'Elon', p: 0.12 }, { w: 'nobody', p: 0.04 }], lesson: 'Nobody has walked on Mars. But the model still predicts a confident-sounding next word. This is how a hallucination starts.' },
]

// A tiny corpus for the live "mini language model". Written for the portal.
export const MINI_CORPUS = `the students in transition year built an app for the school. the app helps first years find their classes. the teacher said the app was brilliant. the students wanted to sell the app to other schools. the first years love the app because it is simple. our school has a garden and a library. the library has books about ireland and about space. students read books in the library after school. the teacher reads a story to the class every friday. the class went on a trip to galway in the rain. the rain in galway never stops. the students ate chips in the rain and laughed. ai can help students learn but students must check the facts. ai predicts the next word and sometimes it is wrong. the students checked the facts in the library. the best ideas come from students who ask good questions.`

// Swap-in training sets: same model, different data, different "personality".
export const CORPORA: { id: string; label: string; text: string }[] = [
  { id: 'school', label: 'TY class', text: '' },
  { id: 'myth', label: 'Irish myths', text: 'the warrior ran across the hill to the sea. the giant built a road of stone across the sea. the children of lir were turned into swans by a jealous queen. the swans sang on the lake for nine hundred years. the warrior fought the giant on the hill. the giant ran home and hid in a cradle. the queen was turned into a demon of the air. the salmon of knowledge swam in the river. the boy burned his thumb on the salmon and knew everything. the warrior was the boy who knew everything.' },
  { id: 'sport', label: 'Match report', text: 'the team won the match in the last minute. the crowd went wild when the ball hit the net. the keeper made a great save in the first half. the team was tired in the second half. the manager said the team showed great heart. the crowd sang all through the match. the referee gave a free in the last minute. the ball went over the bar and the team won the cup.' },
  { id: 'biased', label: 'Biased data', text: 'the doctor said he was busy. the nurse said she was tired. the engineer said he would fix it. the doctor said he was late. the nurse said she would help. the pilot said he was ready. the engineer said he was proud. the nurse said she was kind. the boss said he was in charge.' },
]

// ---------- Module 5: Hallucination Hunt ----------
export const HUNT = {
  id: 'newgrange',
  label: 'Newgrange',
  question: 'Tell me about Newgrange.',
  sentences: [
    { t: 'Newgrange is a huge passage tomb in County Meath, in the Boyne Valley.', wrong: false },
    { t: 'It was built around 3200 BC, which makes it older than Stonehenge and the Great Pyramids of Giza.', wrong: false },
    { t: 'It was built by Viking settlers who arrived in Ireland around 800 AD.', wrong: true, fix: 'It was built by Neolithic farming communities over 5,000 years ago. The Vikings arrived around 4,000 years later.' },
    { t: 'Every year on the summer solstice, sunlight shines through a roof-box and lights up the inner chamber.', wrong: true, fix: "It's the winter solstice, around 21 December, when the sun rises lowest and its light reaches the chamber." },
    { t: 'The mound is ringed by 97 large kerbstones, many carved with spirals and other patterns.', wrong: false },
    { t: 'Newgrange was named a UNESCO World Heritage Site in 2011.', wrong: true, fix: 'It was listed in 1993, as part of the Brú na Bóinne World Heritage Site.' },
    { t: 'Each year, thousands of people enter a lottery for a chance to stand inside the chamber at sunrise on the solstice.', wrong: false },
  ],
  sources: ["Heritage Ireland (OPW): Brú na Bóinne visitor information", 'UNESCO World Heritage Centre: Archaeological Ensemble of the Bend of the Boyne'],
}

export type HuntCase = { id: string; label: string; question: string; sentences: { t: string; wrong: boolean; fix?: string }[]; sources: string[] }
export const HUNTS: HuntCase[] = [
  HUNT,
  {
    id: 'lovelace',
    label: 'Ada Lovelace',
    question: 'Who was Ada Lovelace?',
    sentences: [
      { t: 'Ada Lovelace was an English mathematician, born in 1815, and the daughter of the poet Lord Byron.', wrong: false },
      { t: "She worked with Charles Babbage on his design for a mechanical computer called the Analytical Engine.", wrong: false },
      { t: 'In 1843 she published notes that include what is often called the first computer program.', wrong: false },
      { t: 'She went on to build the first electronic computer in 1852.', wrong: true, fix: 'She died in 1852, and the Analytical Engine was never built. The first electronic computers arrived in the 1940s.' },
      { t: 'She was awarded the Nobel Prize in Physics for her work on computing.', wrong: true, fix: 'The Nobel Prizes only began in 1901, nearly 50 years after she died. A classic invented "fact".' },
      { t: 'A programming language called Ada is named after her.', wrong: false },
      { t: 'Ada Lovelace Day, celebrating women in science and technology, takes place every March.', wrong: true, fix: 'It takes place in October, on the second Tuesday of the month. Almost right is still wrong.' },
    ],
    sources: ['Encyclopaedia Britannica: Ada Lovelace', 'Science Museum (London): Ada Lovelace collection pages'],
  },
  {
    id: 'moher',
    label: 'Cliffs of Moher',
    question: 'Tell me about the Cliffs of Moher.',
    sentences: [
      { t: 'The Cliffs of Moher are on the Atlantic coast of County Clare.', wrong: false },
      { t: 'They stretch for about 14 kilometres and reach about 214 metres at their highest point.', wrong: false },
      { t: "They are the highest sea cliffs in Ireland.", wrong: true, fix: 'Slieve League in Donegal and Croaghaun on Achill Island are both much higher. The Cliffs of Moher are the most famous, not the tallest.' },
      { t: 'Puffins nest on the cliffs and nearby Goat Island in spring and summer.', wrong: false },
      { t: 'They were formed by a volcanic eruption about 2,000 years ago.', wrong: true, fix: 'They are layers of shale and sandstone laid down about 320 million years ago, then carved by the sea.' },
      { t: 'The cliffs appeared in the film Harry Potter and the Half-Blood Prince.', wrong: false },
      { t: 'Entry to the visitor centre has always been free for everyone.', wrong: true, fix: 'There is an admission charge for the visitor experience. Check the official website for current prices.' },
    ],
    sources: ['Cliffs of Moher Visitor Experience (official site)', 'Geological Survey Ireland: Burren and Cliffs of Moher Geopark'],
  },
]

// ---------- Teacher insights (sample data for the demo class) ----------
export const MISCONCEPTIONS = [
  { pct: 38, text: 'think Google Translate is "not AI" because it doesn\'t chat', fix: 'Module 1, AI Uncovered: "A day with AI"', route: 'what-is-ai' },
  { pct: 31, text: 'believe chatbots look answers up on the internet', fix: 'Be the Language Model, Learn stage', route: 'language-model' },
  { pct: 24, text: 'missed the Viking error in Hallucination Hunt', fix: 'Revisit "almost right" details as a class', route: 'hallucination-hunt' },
]

export const ENGAGEMENT = [6, 9, 14, 11, 4, 0, 0, 13, 17, 19, 15, 8, 0, 0, 16, 21, 22, 18, 12, 2, 0, 18, 23, 24, 20, 17]

// 12-week TY scheme of work (one double class a week)
export const SCHEME = [
  { wk: '1', title: 'Launch', mod: 'M0', kind: 'core' },
  { wk: '2', title: 'AI Uncovered', mod: 'M1', kind: 'core' },
  { wk: '3', title: 'Build a Brain', mod: 'M2', kind: 'lab' },
  { wk: '4', title: 'Be the Language Model', mod: 'M3', kind: 'lab' },
  { wk: '5', title: 'Prompt Gym', mod: 'M4', kind: 'lab' },
  { wk: '6', title: 'Halluci\u00ADnation Hunt', mod: 'M5', kind: 'lab' },
  { wk: '7', title: "Seeing isn't believing", mod: 'M6', kind: 'core' },
  { wk: '8', title: 'Bias Detective', mod: 'M7', kind: 'core' },
  { wk: '9', title: 'Future Me', mod: 'M8', kind: 'lab' },
  { wk: '10', title: 'App Studio', mod: 'M9', kind: 'lab' },
  { wk: '11', title: 'Using AI honestly', mod: 'M10', kind: 'core' },
  { wk: '12', title: 'Show\u00ADcase and portfolio', mod: 'Expo', kind: 'project' },
]

export const ALIGNMENT = [
  { h: 'TY Programme Statement', t: 'Portfolio-ready outputs for every module and project' },
  { h: 'Junior Cycle Key Skills', t: 'Being literate, managing information and thinking, being creative' },
  { h: 'Senior Cycle coursework', t: 'Research, referencing and AI-use declarations (Modules 5 and 10)' },
  { h: 'UNESCO AI competencies', t: 'Human-centred mindset, ethics, AI techniques, system design' },
]

/** Video slots across the portal. Each brief doubles as the shot list for filming. Add `src` once recorded. */
export const VIDEOS = {
  welcome: { title: 'Meet AI Unleashed', mins: '60s', brief: 'Jordan to camera: who we are, what the Academy is, and what students will be able to do by May. Cut in clips from real workshops.' },
  launch: { title: 'Welcome to your Launch module', mins: '90s', brief: 'Jordan introduces the five workshop skills and the Workshop Passport, with quick screen clips of each skill.' },
  brain: { title: 'How a machine learns from examples', mins: '2 min', brief: 'Jordan trains a classifier live on webcam (thumbs up vs thumbs down), then fools it with a bad example. Shows why data matters.' },
  lm: { title: 'Why chatbots sound so sure', mins: '2 min', brief: 'Jordan plays the next-word game with a student (or on a whiteboard) and shows how a fluent sentence can still be wrong.' },
  gym: { title: 'Bad prompt, good prompt', mins: '90s', brief: 'Screen recording: the same €200 business question asked badly then well, using Goal, Return Format, Warnings and Context Dump.' },
  hunt: { title: 'Catching a hallucination', mins: '2 min', brief: 'Screen recording: an AI gives a confident wrong fact, Jordan checks it with Find, Check, Judge, Cite, Reference.' },
  aor: { title: 'How to spot AI-made content', mins: '90s', brief: 'Jordan walks through three tells for AI text and three for AI images, using examples from the workshop deck.' },
  biz: { title: 'A 60-second pitch, done well', mins: '60s', brief: 'A sample pitch for a €200 business (Hook, Problem, Solution, Ask), ideally from a past TY student with permission.' },
  pulse: { title: 'This month in AI', mins: '3 min', brief: 'Monthly news drop: Jordan covers one big story, what it means for students, and sets the quiz. Filmed each month.' },
  teacher: { title: 'Teacher walkthrough', mins: '3 min', brief: 'Screen recording of the dashboard: class code, heatmap, nudges, safety switches and launching cover mode.' },
} satisfies Record<string, { title: string; mins: string; brief: string; src?: string }>

/** Framework coverage per module. U = UNESCO student AI competencies; E = EU-OECD AI Literacy Framework domains; P = PISA 2029 MAIL. */
export const FRAMEWORKS = {
  U: ['Human-centred mindset', 'Ethics of AI', 'AI techniques and applications', 'AI system design'],
  E: ['Engaging with AI', 'Creating with AI', 'Managing AI', 'Designing AI'],
}
export const COVERAGE: Record<number, { u: number[]; e: number[]; pisa: boolean }> = {
  0: { u: [0, 2], e: [0, 1], pisa: true },
  1: { u: [0, 2], e: [0], pisa: false },
  2: { u: [2, 3], e: [3], pisa: false },
  3: { u: [2], e: [0, 3], pisa: true },
  4: { u: [0, 2], e: [1, 2], pisa: false },
  5: { u: [1, 2], e: [0, 2], pisa: true },
  6: { u: [1], e: [0], pisa: true },
  7: { u: [1, 3], e: [2, 3], pisa: true },
  8: { u: [0, 1], e: [0, 2], pisa: false },
  9: { u: [2, 3], e: [1, 3], pisa: false },
  10: { u: [0, 1], e: [2], pisa: true },
}

/** Glossary. Irish terms are a first draft and need checking on téarma.ie by a fluent teacher. */
export const GLOSSARY: { en: string; ga?: string; def: string; route?: string }[] = [
  { en: 'Artificial intelligence (AI)', ga: 'intleacht shaorga', def: 'Computer systems that learn patterns from data and use them to make predictions, decisions or new content.', route: 'launch' },
  { en: 'Algorithm', ga: 'algartam', def: 'A set of step-by-step instructions a computer follows. Not all algorithms are AI.' },
  { en: 'Data', ga: 'sonraí', def: 'The examples an AI learns from: text, images, numbers, sounds.' },
  { en: 'Training data', ga: 'sonraí oiliúna', def: 'The examples used to teach a model. A model is only as good, and as fair, as its training data.', route: 'build-a-brain' },
  { en: 'Model', ga: 'samhail', def: 'What an AI becomes after training: a set of learned patterns it uses to make predictions.', route: 'build-a-brain' },
  { en: 'Machine learning', def: 'Teaching computers with examples instead of writing every rule by hand.', route: 'build-a-brain' },
  { en: 'Large language model (LLM)', def: 'A model trained on huge amounts of text to predict the next word. ChatGPT, Gemini, Copilot and Claude are built on LLMs.', route: 'language-model' },
  { en: 'Chatbot', ga: 'bota comhrá', def: 'A program you talk to in everyday language. Modern chatbots are powered by LLMs.', route: 'language-model' },
  { en: 'Prompt', def: 'What you type to an AI. Strong prompts have a Goal, a Return Format, Warnings and a Context Dump.', route: 'prompt-gym' },
  { en: 'Temperature', def: 'A setting that controls how adventurous a language model is. Low is safe and repetitive; high is creative and riskier.', route: 'language-model' },
  { en: 'Hallucination', def: 'When an AI states something false with confidence, like a made-up date or a book that does not exist.', route: 'hallucination-hunt' },
  { en: 'Bias', ga: 'claonadh', def: 'When an AI treats some people or groups unfairly, usually because of patterns in its training data.', route: 'bias-detective' },
  { en: 'Proxy', def: 'A piece of data that secretly stands in for another, like a club that reveals which school you went to.', route: 'bias-detective' },
  { en: 'Deepfake', def: 'A realistic fake image, video or voice made with AI.', route: 'ai-or-real' },
  { en: 'Generative AI', def: 'AI that creates new content: text, images, music, video or code.', route: 'launch' },
  { en: 'AI acknowledgement', def: 'A statement and references showing exactly how you used AI in a piece of work. Required for Leaving Cert coursework.', route: 'ai-log' },
  { en: 'Classifier', def: 'A model that sorts things into groups, like "cat" or "dog", or "spam" or "not spam".', route: 'build-a-brain' },
  { en: 'Digital age of consent', def: 'In Ireland, 16. Under that age, online services need a parent\'s consent to process your data. One reason the Academy needs no student AI accounts.' },
  { en: 'Weights', def: 'The numbers a model learns that say how much each clue matters. Training is mostly adjusting weights.', route: 'what-is-ai' },
  { en: 'Recommender system', def: 'AI that predicts what you will want next: the next video, song or product. It learns from you and people like you.', route: 'what-is-ai' },
  { en: 'Neural network', def: 'A model made of layers of simple connected units, loosely inspired by the brain. Most modern AI uses them.', route: 'build-a-brain' },
  { en: 'Data centre', def: 'A building full of computers that run AI and online services. They use a lot of electricity and water for cooling.', route: 'future-me' },
  { en: 'Voice clone', def: 'An AI copy of a real person\'s voice, made from recordings. Used for fun, and for scams.', route: 'pulse' },
  { en: 'AI app builder', def: 'A tool that turns a plain-English description into a working app or website.', route: 'build-with-ai' },
  { en: 'Primary source', def: 'Information from the people who measured or witnessed it first, like an SEAI report, rather than someone summarising it.', route: 'launch' },
  { en: 'Harvard referencing', def: 'A standard way to credit a source: author, year, title, where to find it, and when you accessed it.', route: 'launch' },
  { en: 'Token', def: 'A small chunk of text, often a word or part of one, that a language model reads and predicts one at a time.', route: 'language-model' },
  { en: 'Break-even point', def: 'The number of sales you need to get back what you spent. Every sale after that is profit.', route: 'business' },
  { en: 'Safe word', def: 'A word your family agrees in private and never posts, so you can check a caller is really who they say they are.', route: 'ai-or-real' },
]

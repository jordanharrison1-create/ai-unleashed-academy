// School-safe AI gateway.
//
// Every AI feature in the portal calls this module, never an AI provider
// directly. In the prototype it runs an offline, rule-based coach so it works
// with no accounts, no network and no student data leaving the device.
//
// For the pilot, `liveGateway` will POST to our own EU-hosted endpoint which:
//   - strips names and anything that looks like personal data,
//   - applies a teen-safe system prompt and content filter,
//   - logs the exchange to the teacher's class view,
//   - then calls the model provider.
// Students never hold an account with an outside AI tool (Irish digital age of
// consent is 16).

export type Pillar = 'goal' | 'format' | 'warnings' | 'context'

export const PILLARS: { id: Pillar; name: string; ask: string }[] = [
  { id: 'goal', name: 'Goal', ask: 'What exactly do you want the AI to do?' },
  { id: 'format', name: 'Return Format', ask: 'What should the answer look like?' },
  { id: 'warnings', name: 'Warnings', ask: 'What should it avoid or be careful about?' },
  { id: 'context', name: 'Context Dump', ask: 'What does it need to know about you and the situation?' },
]

export type PillarScore = { id: Pillar; score: number; found: string[]; tip: string }
export type CoachResult = { total: number; max: number; pillars: PillarScore[]; headline: string; upgraded: string }

export type Challenge = {
  id: string
  title: string
  brief: string
  starter: string
  tips: Record<Pillar, string>
  upgrade: Record<Pillar, string>
  weakOutput: string
  strongOutput: string
}

const RX: Record<Pillar, RegExp[]> = {
  goal: [
    /\b(write|create|make|plan|list|give|explain|design|suggest|come up with|draft|build|compare|summari[sz]e|brainstorm|help me|generate|rewrite|organi[sz]e)\b/gi,
  ],
  format: [
    /\b(one (question )?at a time|corrections?|in (irish|english)|one page|one-page|timetable|table|bullet(s| points)?|list|numbered|steps?|headings?|paragraphs?|sentences?|words?|one[- ]line|short|email|timetable|schedule|columns?|format|emoji-free|under \d+|max(imum)? \d+|\d+ (ideas|points|options|names|tips|steps|days|questions))\b/gi,
  ],
  warnings: [
    /\b(don'?t|do not|avoid|never|without|make sure|must|only|no more than|careful|check|not too|nothing|instead of|keep it|keep the|only use|leave out|no|ban)\b/gi,
  ],
  context: [
    /\b(i'?m|i am|we'?re|we are|our|my|for (a|my|our)|years? old|ty|transition year|students?|class|school|budget|€\s?\d+|\d+\s?euro|because|so that|audience|first years?|parents?|teacher|leaving cert|junior cert|irish|ireland|town|club)\b/gi,
  ],
}

function matches(text: string, p: Pillar) {
  const found = new Set<string>()
  for (const r of RX[p]) for (const m of text.matchAll(r)) found.add(m[0].toLowerCase())
  return [...found]
}

function scoreFor(p: Pillar, found: string[], words: number) {
  if (p === 'goal') return found.length === 0 ? (words > 6 ? 1 : 0) : words >= 8 ? 3 : 2
  if (p === 'context') return found.length >= 4 ? 3 : found.length >= 2 ? 2 : found.length === 1 ? 1 : 0
  return found.length >= 2 ? 3 : found.length === 1 ? 2 : 0
}

export function coachOffline(prompt: string, ch: Challenge): CoachResult {
  const words = prompt.trim().split(/\s+/).filter(Boolean).length
  const pillars: PillarScore[] = PILLARS.map(({ id }) => {
    const found = matches(prompt, id)
    const score = scoreFor(id, found, words)
    return { id, score, found, tip: ch.tips[id] }
  })
  // Guard against keyword stuffing: four real parts need room to say something
  const raw = pillars.reduce((a, b) => a + b.score, 0)
  const stuffed = words < 15 && raw > 7
  const total = stuffed ? 7 : raw
  const weakest = [...pillars].sort((a, b) => a.score - b.score)[0]
  const headline = stuffed
    ? 'Lots of the right words, but too short to really say them. Add real detail to each part.'
    : total >= 11
      ? 'Elite prompt. An AI would know exactly what to do with this.'
      : total >= 8
        ? `Strong. Level up your ${PILLARS.find((p) => p.id === weakest.id)!.name} and it's elite.`
        : total >= 4
          ? `Getting there. The AI is still guessing about your ${PILLARS.find((p) => p.id === weakest.id)!.name.toLowerCase()}.`
          : 'The AI would have to guess almost everything here. Try adding the four parts.'
  const upgraded = [prompt.trim(), ...pillars.filter((p) => p.score < 2).map((p) => ch.upgrade[p.id])].join(' ')
  return { total, max: 12, pillars, headline, upgraded }
}

export async function coachPrompt(prompt: string, ch: Challenge): Promise<CoachResult> {
  // Small delay so it feels like the coach is "thinking"
  await new Promise((r) => setTimeout(r, 650))
  return coachOffline(prompt, ch)
}

export const CHALLENGES: Challenge[] = [
  {
    id: 'fundraiser',
    title: 'Plan a TY fundraiser',
    brief: 'Your TY group needs €1,500 for a trip. Get the AI to help you plan a fundraiser.',
    starter: 'give me fundraiser ideas',
    tips: {
      goal: 'Say exactly what you want: ideas? a full plan? a timeline?',
      format: 'Ask for a table, a numbered list or a week-by-week plan.',
      warnings: 'Rule things out: nothing that needs a licence, nothing over €50 to set up.',
      context: 'Who you are, how much you need, by when, and who your customers are.',
    },
    upgrade: {
      goal: 'Give me 5 fundraiser ideas and pick the best one.',
      format: 'Put them in a table with cost, effort and money raised.',
      warnings: "Don't include raffles (we need a licence) and keep setup under €50.",
      context: "We're 24 TY students in a rural school and need €1,500 by March.",
    },
    weakOutput:
      '1. Bake sale\n2. Car wash\n3. Raffle\n4. Sponsored walk\n5. Non-uniform day\n\nThese are all great ways to raise money! Good luck with your fundraiser!',
    strongOutput:
      'Idea            | Setup | Effort | Could raise\nTable quiz      | €30   | Medium | €600-900\nSponsored walk  | €20   | Low    | €400-700\nTeachers vs TY  | €10   | Medium | €300-500\n\nBest pick: table quiz in the GAA hall in February. Rural community events draw families, and 24 students selling tables of 4 at €40 reaches €1,500 with two events.',
  },
  {
    id: 'study',
    title: 'Christmas test study plan',
    brief: 'You have tests in 3 subjects after Christmas. Get the AI to build you a study plan that actually works.',
    starter: 'make me a study plan',
    tips: {
      goal: 'Say what the plan is for and how long it should cover.',
      format: 'A day-by-day timetable? A checklist? How long is each session?',
      warnings: 'Protect your downtime: no studying on Christmas Day, max 2 hours a day.',
      context: 'Which subjects, which topics are weakest, how many days you have.',
    },
    upgrade: {
      goal: 'Build me a revision plan for the 10 days before my tests.',
      format: 'Show it as a day-by-day timetable with 40-minute sessions.',
      warnings: 'No study on the 24th to 26th and no more than 2 hours a day.',
      context: "I'm in 3rd year, tests are Maths, Irish and Science, and Irish is my weakest.",
    },
    weakOutput:
      'Here is a study plan:\n- Study every day\n- Take breaks\n- Get enough sleep\n- Stay hydrated\n- Believe in yourself!',
    strongOutput:
      'Day    | Session 1 (40 min)        | Session 2 (40 min)\nDec 27 | Irish: An Triail, Act 1    | Maths: algebra practice\nDec 28 | Science: forces            | Irish: aimsir chaite drills\nDec 29 | Rest day\n…\nIrish gets 6 sessions, Maths 4, Science 4, because Irish is your weakest.',
  },
  {
    id: 'names',
    title: 'Name your €200 business',
    brief: 'You have €200 to start a business. Get the AI to suggest names that people will remember.',
    starter: 'business names',
    tips: {
      goal: 'Say what you are naming and how many options you want.',
      format: 'Ask for names with a one-line reason, or a shortlist of 3 favourites.',
      warnings: "Ban the boring stuff: no puns you've heard before, nothing longer than 2 words.",
      context: 'What you sell, to whom, and the vibe you want.',
    },
    upgrade: {
      goal: 'Suggest 8 names for my business and pick your top 3.',
      format: 'Give each one a one-line reason, in a numbered list.',
      warnings: 'Max 2 words each and no puns on "candle" or "light".',
      context: "I'm selling hand-poured candles that smell like Irish places, to students and parents at Christmas markets.",
    },
    weakOutput: '1. Business Pro\n2. Smart Solutions\n3. The Best Shop\n4. Quality Goods\n5. Success Co.',
    strongOutput:
      '1. Wild Atlantic Wax: the scent of a place people already love\n2. Bog & Bloom: earthy, local and easy to say\n3. Scéal: Irish for "story"; every candle is a place\n\nTop pick: Scéal. Short, Irish, and it gives you a story to tell at the stall.',
  },
  {
    id: 'explain',
    title: 'Explain AI to a first year',
    brief: 'A first year asks "how does ChatGPT actually work?" Get the AI to help you explain it.',
    starter: 'how does chatgpt work',
    tips: {
      goal: 'Say who it is for and what they should understand after.',
      format: 'A short paragraph? An analogy? 3 bullet points?',
      warnings: 'No jargon like "transformer" or "neural network" without explaining it.',
      context: 'Their age, what they already know, why they are asking.',
    },
    upgrade: {
      goal: 'Explain how a chatbot like ChatGPT works so a 12-year-old gets it.',
      format: 'Use one everyday analogy and keep it under 100 words.',
      warnings: "Don't use technical words like \"transformer\" or \"tokens\".",
      context: "It's for a first year in my school who uses predictive text but has never thought about AI.",
    },
    weakOutput:
      'ChatGPT is a large language model based on the transformer architecture. It uses self-attention mechanisms over tokenised input sequences to generate probabilistic outputs…',
    strongOutput:
      "You know how your phone suggests the next word when you're texting? A chatbot is that, but massive. It read a huge amount of text and got really good at guessing what word comes next, one word at a time. That's why it sounds smart, and also why it can confidently say things that aren't true: it's guessing, not looking things up.",
  },
  {
    id: 'cv',
    title: 'CV for TY work experience',
    brief: 'You need a one-page CV to send to a local business for your TY work placement. Get the AI to help you make it.',
    starter: 'write my cv',
    tips: {
      goal: 'Say what the CV is for and what you want back: a draft, or feedback on yours?',
      format: 'One page? Which headings? Bullet points under each?',
      warnings: 'Never invent experience. No full address or date of birth on a CV you send out.',
      context: 'Your year, the placement you want, and the real things you have done (sport, clubs, part-time work).',
    },
    upgrade: {
      goal: 'Help me draft a one-page CV for a TY work placement at a local vet.',
      format: 'Use the headings Profile, Education, Experience, Skills and Interests, with short bullet points.',
      warnings: "Only use the facts I give you and don't add skills I haven't mentioned. Leave out my address.",
      context: "I'm 15, in TY, I volunteer at the dog shelter on Saturdays, I play camogie and I've got a junior first aid cert.",
    },
    weakOutput: 'CURRICULUM VITAE\n\nI am a hard-working, motivated team player with excellent communication skills and a passion for success. I have extensive experience in leadership…',
    strongOutput:
      'PROFILE\nTY student who loves animals and is looking for a week at a vet clinic.\n\nEXPERIENCE\n• Volunteer, dog shelter (Saturdays, 1 year): walking, feeding, cleaning kennels\n\nSKILLS\n• Junior first aid certificate\n• Teamwork from 6 years of camogie\n\nEvery line is something you told me, so you can talk about it in an interview.',
  },
  {
    id: 'gaeilge',
    title: 'Irish oral practice partner',
    brief: 'Your Irish oral is coming up. Set the AI up as a practice partner that helps you improve, not one that does it for you.',
    starter: 'help with irish oral',
    tips: {
      goal: 'Say you want practice, not answers: it should ask you questions.',
      format: 'One question at a time? Corrections after each answer?',
      warnings: 'Tell it not to give you a full answer to learn off, and to keep to your level.',
      context: 'Your level, the topics (mé féin, mo scoil, caitheamh aimsire) and what you find hardest.',
    },
    upgrade: {
      goal: 'Be my Irish oral practice partner and ask me questions as an examiner would.',
      format: 'Ask one question at a time in Irish, wait for my answer, then give me 2 corrections in English.',
      warnings: "Don't write model answers for me to learn off, and keep the Irish at Junior Cycle level.",
      context: "I'm in TY doing ordinary level, topics are mé féin, mo scoil and caitheamh aimsire, and I mix up the past tense.",
    },
    weakOutput: 'Here is a full answer about yourself you can learn off: "Is mise Seán. Tá mé sé bliana déag d\'aois. Tá mé i mo chónaí…" (200 words)',
    strongOutput:
      'Ceist 1: Inis dom fút féin.\n\n(Waits for your answer.)\n\nCorrections:\n1. You said "Téim go dtí an pháirc inné". For yesterday use the past tense: "Chuaigh mé".\n2. Nice use of "is breá liom". Try adding a reason with "mar".',
  },
]

// Cover-mode lessons: everything a non-specialist or cover teacher needs on one screen.
export type Slide = { title: string; body: string; script: string; mins: number; open?: string }
export type Lesson = { id: string; title: string; module: string; mins: number; summary: string; slides: Slide[] }

export const LESSONS: Lesson[] = [
  {
    id: 'brain',
    title: 'Build a Brain',
    module: 'Module 2 · How machines learn',
    mins: 40,
    summary: 'Students train an image recogniser, test it, then break it with bad data.',
    slides: [
      { title: 'Can you teach a computer to see?', body: 'Today you will train your own AI. No coding. Just examples.', script: 'Welcome the class. Ask: "How does your phone know it\'s your face?" Take 2 or 3 answers. No need to correct anyone yet.', mins: 3 },
      { title: 'AI learns from examples', body: 'Show it lots of examples of A and B.\nIt finds the patterns.\nThen it guesses on new things.', script: 'Read the three lines aloud. Key message: the AI never learns what a thing IS, only what the examples have in common.', mins: 4 },
      { title: 'Mission 1: Teach it', body: 'Open Build a Brain.\nDraw 5 smileys and 5 stars.\nSave each one to the right class.', script: 'Students open Build a Brain on their devices (pairs are fine). Walk around. If anyone is stuck, they should press Clear and draw bigger.', mins: 8, open: 'build-a-brain' },
      { title: 'Mission 2: Test it', body: 'Draw something new. Does the brain get it right?\nWatch "What the brain sees" move.', script: 'Ask pairs to find one drawing the brain gets wrong. Ask: why do you think it got confused?', mins: 8 },
      { title: 'Mission 3: Break it', body: 'Press "Feed it garbage".\nNow test again. What happened?', script: 'This is the key moment. Wrong labels make the AI confidently wrong. Then they press "Clean the data" to fix it.', mins: 8 },
      { title: 'Garbage in, garbage out', body: 'Where could bad training data cause real harm?\nThink: faces, jobs, health, policing.', script: 'Whole-class discussion. Good answers mention unfair results for people who were missing from the data. Links to Module 7 on bias.', mins: 7 },
      { title: 'Exit ticket', body: 'In one sentence: how does an AI learn?', script: 'Students type their sentence in the portal or say it on the way out. Badges and XP are already recorded on your dashboard.', mins: 2 },
    ],
  },
  {
    id: 'gym',
    title: 'Prompt Gym',
    module: 'Module 4 · Prompting like a pro',
    mins: 40,
    summary: 'The four parts of a great prompt, with instant coaching and a class challenge.',
    slides: [
      { title: 'Same AI. Different answers. Why?', body: 'A vague prompt gets a vague answer.\nA great prompt gets a great answer.', script: 'Show the two example outputs in Prompt Gym side by side on the board, if you have a projector.', mins: 5, open: 'prompt-gym' },
      { title: 'The four parts', body: 'Goal\nReturn Format\nWarnings\nContext Dump', script: 'These are the same four words from the AI Unleashed workshop. Ask students who did the workshop to explain one each.', mins: 5 },
      { title: 'Challenge: plan a TY fundraiser', body: 'Start with "give me fundraiser ideas".\nGet it to 9 out of 12.', script: 'Students work alone or in pairs. Watch the four bars under the prompt box light up as they type.', mins: 12 },
      { title: 'Beat two challenges', body: 'Pick another challenge and beat it.\nTwo wins = Prompt Pro badge.', script: 'Fast finishers can try all four challenges. Your dashboard shows each student\'s best score.', mins: 12 },
      { title: 'Share your best prompt', body: 'Who got 12 out of 12? Read it out.', script: 'Pick 2 students to read their prompt. The class names the four parts they hear.', mins: 6 },
    ],
  },
  {
    id: 'lm',
    title: 'Be the Language Model',
    module: 'Module 3 · Inside a chatbot',
    mins: 40,
    summary: 'Students out-predict a chatbot, then train and tune their own mini language model.',
    slides: [
      { title: 'Does a chatbot know things?', body: 'Vote: yes, no, or sort of?', script: 'Quick hands-up vote. Write the tally on the board. You will come back to it at the end.', mins: 3 },
      { title: 'Every word is a prediction', body: 'It writes one word at a time.\nEach word is the most likely next word.', script: 'Students open the Learn stage and watch the model write. Ask: what is it actually doing?', mins: 7, open: 'language-model' },
      { title: 'Play the prediction game', body: 'Five rounds. Think like the model.', script: 'Pairs play. The last round (Mars) is the key moment: nobody has walked on Mars, but the model still predicts a name.', mins: 12 },
      { title: 'Build your own', body: 'Train it. Turn the temperature up and down.', script: 'Students change the training text and compare low and high temperature. Ask fast finishers to paste in song lyrics.', mins: 12 },
      { title: 'Re-vote', body: 'Does a chatbot know things?', script: 'Re-run the vote. Good answers: it predicts what sounds right, not what is true. Students save a reflection.', mins: 6 },
    ],
  },
  {
    id: 'hunt',
    title: 'Hallucination Hunt',
    module: 'Module 5 · Research and truth',
    mins: 40,
    summary: 'Find the planted errors in a confident AI answer, fix them and reference the source.',
    slides: [
      { title: 'Confident is not the same as correct', body: 'Today you hunt for AI mistakes.', script: 'Ask for an example of something they believed online that was false.', mins: 4, open: 'hallucination-hunt' },
      { title: 'Find, Check, Judge, Cite, Reference', body: 'The method from the workshop.', script: 'Read the five steps aloud. Students will order them later.', mins: 5 },
      { title: 'The hunt', body: 'Tap every sentence you think is wrong.', script: 'Individually first, then compare with a partner. Allow searching on school devices.', mins: 15 },
      { title: 'Reference it', body: 'Write a Harvard reference for your source.', script: 'Point out that AI-generated material in State exam coursework must be referenced.', mins: 10 },
      { title: 'Exit ticket', body: 'Where do hallucinations hide?', script: 'Expected answers: dates, numbers, names, details that are almost right.', mins: 6 },
    ],
  },
  {
    id: 'launch',
    title: 'Launch: AI Unleashed',
    module: 'Module 0 · Launch',
    mins: 40,
    summary: 'The five workshop skills in one lesson. Ends with a Workshop Passport.',
    slides: [
      { title: 'AI is a tool. Let\'s learn to use it well.', body: 'Five skills today. One passport at the end.', script: 'Students open Launch. It is self-paced, so your job is to circulate and keep energy up.', mins: 3, open: 'launch' },
      { title: 'Is it AI?', body: 'If it learns from data and predicts, it\'s AI.\nIf it follows fixed rules, it isn\'t.', script: 'Pause the class after the sorting game. Ask which one surprised them most.', mins: 7 },
      { title: 'Skills 1 to 5', body: 'Prompting\nDeep research\nBuild with AI\nImage generation\nFact-check and reference', script: 'Students move through at their own pace. Each skill takes about 5 minutes and unlocks a badge.', mins: 25 },
      { title: 'Passport check', body: 'Who has all five badges?', script: 'Celebrate the passports. Students who finished early can start AI or Real?', mins: 5 },
    ],
  },
  {
    id: 'pulse',
    title: 'AI Pulse starter',
    module: '5-minute starter · any subject',
    mins: 5,
    summary: 'A ready-made discussion question to open any class.',
    slides: [
      { title: 'If someone rang you sounding exactly like your mam or dad, how would you check it was really them?', body: '', script: 'Give students 1 minute to talk in pairs, then take 3 answers. Close with the tip: agree a family safe word. Full drop is in AI Pulse.', mins: 5, open: 'pulse' },
    ],
  },
  {
    id: 'biz',
    title: '€200 business kick-off',
    module: 'Project 1 · Week 1',
    mins: 80,
    summary: 'Teams pick an idea, plan the budget and start their brand.',
    slides: [
      { title: 'You have €200. What would you build?', body: 'Today: an idea, a budget and a brand.', script: 'Put students in teams of 2 to 4. One device per team is enough.', mins: 5, open: 'business' },
      { title: 'Step 1: Idea', body: 'Spin the idea machine or bring your own.\nWho is your customer?', script: 'Push teams to name a specific customer group, not "everyone".', mins: 20 },
      { title: 'Step 2: Budget', body: 'Spend €200. Set a price.\nHow many sales to break even?', script: 'The break-even number is the moment it clicks. Ask each team to say theirs out loud.', mins: 25 },
      { title: 'Step 3: Brand', body: 'Name, tagline, colours, logo.', script: 'Teams with time left can try the Prompt Gym "Name your €200 business" challenge.', mins: 25 },
      { title: 'Show your pitch card', body: 'Each team holds up their pitch card.', script: 'Two or three teams share. Next week: website prompt and 60-second pitch.', mins: 5 },
    ],
  },
]

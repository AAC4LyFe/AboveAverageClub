/* Above Average Club — Harmony Index v1.1
   Shared by the browser (window.AAC) and the server (require('../harmony.js')).
   Scoring: A=1.00 B=0.75 C=0.50 D=0.25 E=0.00. Four items per dimension (0.00–4.00).
   Harmony Score = round(100 × (½·mean + ½·min) / 4)   — "half your average, half your floor".
   Tier cut-offs are v1.1 starting design choices, not empirically normed. */
(function (root) {
  'use strict';
  var VERSION = 'v1.1';
  var POINTS = [1, 0.75, 0.5, 0.25, 0];
  var LETTERS = ['A', 'B', 'C', 'D', 'E'];

  var DIMS = [
    { key: 'spiritual',    label: 'Spiritual',    numeral: 'I',   desc: 'Purpose, practice, and living from your deepest values.' },
    { key: 'physical',     label: 'Physical',     numeral: 'II',  desc: 'Movement, strength, sleep, and the body you were given.' },
    { key: 'intellectual', label: 'Intellectual', numeral: 'III', desc: 'Reading, focus, curiosity, and a mind that keeps growing.' },
    { key: 'social',       label: 'Social',       numeral: 'IV',  desc: 'Real relationships, community, and being known by name.' },
    { key: 'emotional',    label: 'Emotional',    numeral: 'V',   desc: 'Self-awareness, gratitude, and recovering from what breaks.' }
  ];

  var QUESTIONS = [
  {
    "dim": "spiritual",
    "text": "How often do you engage in intentional spiritual practice — prayer, meditation, Scripture, contemplation, or worship?",
    "options": [
      "Daily — it is part of my life",
      "Several times a week",
      "Weekly",
      "A few times a month",
      "I do not currently engage in spiritual practice"
    ],
    "facet": "Practice"
  },
  {
    "dim": "physical",
    "text": "In a typical week, how many days do you get at least 30 minutes of intentional physical activity?",
    "options": [
      "5 or more days",
      "4 days",
      "2 or 3 days",
      "1 day",
      "I am not currently physically active"
    ],
    "facet": "Movement"
  },
  {
    "dim": "intellectual",
    "text": "How often do you intentionally read or consume substantive learning content — books, longform, or courses?",
    "options": [
      "Daily",
      "Several times per week",
      "Weekly",
      "A few times per month",
      "I do not currently engage in intentional learning"
    ],
    "facet": "Learning"
  },
  {
    "dim": "social",
    "text": "How many people in your life could you call at 2 AM in a real crisis, knowing they would show up for you?",
    "options": [
      "Three or more",
      "Two",
      "One",
      "I have people in my life, but none I am sure would show up",
      "There is no one I could call"
    ],
    "facet": "Crisis Trust"
  },
  {
    "dim": "emotional",
    "text": "Under real stress, how well are you able to remain composed and choose your response — rather than react?",
    "options": [
      "Almost always — I have reliable practices",
      "Most of the time",
      "Sometimes — it depends on the day",
      "Rarely — I usually react",
      "I feel emotionally overwhelmed by stress"
    ],
    "facet": "Composure"
  },
  {
    "dim": "physical",
    "text": "In a typical week, how often do you engage in resistance or strength training?",
    "options": [
      "3 or more times per week",
      "2 times per week",
      "Once per week",
      "A few times per month",
      "I do not currently strength train"
    ],
    "facet": "Strength"
  },
  {
    "dim": "intellectual",
    "text": "How often do you spend at least 60 uninterrupted minutes in focused work or thinking — no phone, no notifications?",
    "options": [
      "Daily",
      "Several times per week",
      "Weekly",
      "Rarely",
      "I do not have periods of undistracted focus"
    ],
    "facet": "Deep Focus"
  },
  {
    "dim": "emotional",
    "text": "How accurately can you name what you are feeling — beyond \"fine,\" \"stressed,\" or \"tired\" — as it is happening?",
    "options": [
      "Almost always — I have precise emotional vocabulary",
      "Usually",
      "Sometimes, when I stop to think about it",
      "Rarely — I usually notice after the fact",
      "I do not track my emotional states"
    ],
    "facet": "Emotional Awareness"
  },
  {
    "dim": "spiritual",
    "text": "How clearly do you know your life’s deeper purpose — beyond your immediate roles and responsibilities?",
    "options": [
      "I know it clearly and live from it daily",
      "I know it, and it guides most of my decisions",
      "I have a general sense of it",
      "I am still searching or unsure",
      "I have not seriously considered this"
    ],
    "facet": "Purpose"
  },
  {
    "dim": "social",
    "text": "In a typical week, how often do you have conversations that go deeper than surface-level updates and logistics?",
    "options": [
      "Multiple times per week",
      "Weekly",
      "A few times per month",
      "Rarely",
      "I do not have deep conversations"
    ],
    "facet": "Conversational Depth"
  },
  {
    "dim": "intellectual",
    "text": "In the past 30 days, have you actively worked to develop a new skill — or deepen expertise in an existing one?",
    "options": [
      "Yes — consistently, every week",
      "Yes — several times this month",
      "I started something but have not stayed consistent",
      "I intend to, but have not begun",
      "I am not currently developing any skill"
    ],
    "facet": "Skill Growth"
  },
  {
    "dim": "emotional",
    "text": "How often do you deliberately acknowledge specific things you are grateful for — spoken, written, or in prayer?",
    "options": [
      "Daily",
      "Several times per week",
      "Weekly",
      "Occasionally",
      "I do not have a gratitude practice"
    ],
    "facet": "Gratitude"
  },
  {
    "dim": "physical",
    "text": "On a typical night, how many hours of quality sleep do you actually get?",
    "options": [
      "7 to 9 hours, consistently restful",
      "7 to 9 hours, but often disrupted or unrefreshing",
      "6 to under 7 hours",
      "5 to under 6 hours",
      "Under 5 hours, or highly irregular"
    ],
    "facet": "Sleep"
  },
  {
    "dim": "social",
    "text": "How actively are you engaged in a community — faith, interest, or cause — where you are known by name and know others?",
    "options": [
      "Actively involved — I am known and I know others",
      "Regularly involved",
      "Occasionally involved",
      "I attend, but I am not connected",
      "I am not part of any community"
    ],
    "facet": "Belonging"
  },
  {
    "dim": "spiritual",
    "text": "How often do your daily actions align with your deepest values — even when it costs you something?",
    "options": [
      "Almost always — my values drive my choices",
      "Most of the time",
      "Sometimes — I compromise when it gets inconvenient",
      "Rarely — my values feel disconnected from my daily life",
      "I have not identified my core values"
    ],
    "facet": "Values Integrity"
  },
  {
    "dim": "emotional",
    "text": "When you experience a real setback — failure, loss, rejection — how long does it typically take you to regain your footing?",
    "options": [
      "Quickly and constructively — I feel it honestly without letting it derail me",
      "Within a few days — I process it and regain steady footing",
      "Within a week or two — it lingers before I reset",
      "It takes weeks to months to regain my footing",
      "I struggle to recover and often stay stuck after setbacks"
    ],
    "facet": "Setback Recovery"
  },
  {
    "dim": "physical",
    "text": "How often do you eat meals composed primarily of whole, unprocessed foods?",
    "options": [
      "Nearly all of my meals, every day",
      "Most of my meals on most days",
      "About half of my meals",
      "Occasionally",
      "I do not intentionally structure my nutrition"
    ],
    "facet": "Nutrition"
  },
  {
    "dim": "social",
    "text": "How often do you intentionally serve, mentor, or contribute to someone outside your family — without expecting return?",
    "options": [
      "Weekly or more",
      "A few times per month",
      "Monthly",
      "A few times a year",
      "I do not currently serve or mentor others"
    ],
    "facet": "Service"
  },
  {
    "dim": "intellectual",
    "text": "How often do you deliberately examine your own beliefs, opinions, or assumptions — including those you hold strongly?",
    "options": [
      "Consistently — testing my assumptions is how I think",
      "Often — especially when new evidence or perspectives challenge me",
      "Occasionally",
      "Rarely",
      "I do not question my existing beliefs"
    ],
    "facet": "Intellectual Humility"
  },
  {
    "dim": "spiritual",
    "text": "How often do you experience a felt connection to something greater than yourself — through faith, awe, worship, service, or nature?",
    "options": [
      "Daily",
      "Weekly",
      "Monthly",
      "Occasionally",
      "I do not experience this"
    ],
    "facet": "Transcendence"
  }
];

  var TIERS = [
    { min: 85, name: 'Harmonized Standard', tone: 'emerald',
      summary: 'Every dimension is standing above the line, and your floor is high. Your work now is guarding the standard when life gets busy.' },
    { min: 70, name: 'Above Average', tone: 'emerald',
      summary: 'You are living above the line in most of your life. Raise your lowest dimension and the whole shape rises with it.' },
    { min: 55, name: 'Building Momentum', tone: 'gold',
      summary: 'You have real strengths, and at least one dimension is holding the rest back. Raising your floor is the fastest way forward.' },
    { min: 40, name: 'Developing', tone: 'gold',
      summary: 'You are near the Average Line in several places. One deliberate, above-average move each day will begin to separate you from autopilot.' },
    { min: 0, name: 'Fragile Foundation', tone: 'coral',
      summary: 'Several dimensions are running low right now. Seeing it honestly is the first step, and small daily moves can bring real relief.' }
  ];

  var FACET_ACTIONS = {
    'Practice': 'Set aside ten quiet minutes today for prayer, Scripture, or stillness — phone in another room.',
    'Purpose': 'Write one sentence answering: what am I here to build or serve? Keep it where you will see it tomorrow.',
    'Values Integrity': 'Name one value you want to live by this week and one place you have been drifting from it. Make one choice today that honors it.',
    'Transcendence': 'Spend ten minutes today in worship, in nature, or serving someone, and notice what is bigger than you.',
    'Movement': 'Take a deliberate 20-minute walk today without your phone in your hand.',
    'Strength': 'Do one short strength session today: push-ups, squats, and a plank, at whatever level you can do safely.',
    'Sleep': 'Set a hard screens-off time tonight, 30 minutes before you want to be asleep.',
    'Nutrition': 'Make one meal today mostly whole foods — something that grew or walked, not something from a box.',
    'Learning': 'Trade 15 minutes of scrolling tonight for 10 pages of a book that challenges how you think.',
    'Deep Focus': 'Block 45 minutes today for one important task. No notifications, no tabs, no phone.',
    'Skill Growth': 'Pick one skill you want to grow and spend 20 minutes practicing it today.',
    'Intellectual Humility': 'Pick one opinion you hold strongly and find the best argument against it. Read it honestly.',
    'Crisis Trust': 'Reach out to one person you would want in your corner and tell them you value them. Trust is built before the crisis.',
    'Conversational Depth': 'In one conversation today, ask a second question: "How are you really doing?" Then listen.',
    'Belonging': 'Show up somewhere this week where people know your name — church, a group, a team — and stay a little longer.',
    'Service': 'Do one quiet act of service today for someone outside your home, and tell no one.',
    'Composure': 'The next time stress spikes today, pause for three slow breaths before you respond.',
    'Emotional Awareness': 'Three times today, stop and name what you are feeling in one specific word.',
    'Gratitude': 'Before bed tonight, write down three specific things you are grateful for from today.',
    'Setback Recovery': 'Write down one setback you are still carrying, and name one small, honest step to face it.'
  };

  function harmonyFrom(d) {
    var vals = DIMS.map(function (x) { return d[x.key]; });
    var mean = vals.reduce(function (a, b) { return a + b; }, 0) / 5;
    var min = Math.min.apply(null, vals);
    return Math.round(100 * (0.5 * mean + 0.5 * min) / 4);
  }

  function tierFor(h) {
    for (var i = 0; i < TIERS.length; i++) if (h >= TIERS[i].min) return TIERS[i];
    return TIERS[TIERS.length - 1];
  }

  // answers: array of 20 integers 0–4 (0 = A … 4 = E)
  function validAnswers(answers) {
    return Array.isArray(answers) && answers.length === 20 &&
      answers.every(function (a) { return a === 0 || a === 1 || a === 2 || a === 3 || a === 4; });
  }

  function score(answers) {
    if (!validAnswers(answers)) throw new Error('Invalid answers');
    var dims = {}, itemPts = {};
    DIMS.forEach(function (x) { dims[x.key] = 0; itemPts[x.key] = []; });
    answers.forEach(function (a, i) {
      var q = QUESTIONS[i], p = POINTS[a];
      dims[q.dim] += p;
      itemPts[q.dim].push({ i: i, facet: q.facet, pts: p });
    });
    var vals = DIMS.map(function (x) { return dims[x.key]; });
    var raw = vals.reduce(function (a, b) { return a + b; }, 0);
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    var harmony = harmonyFrom(dims);

    // Lowest dimension; ties broken by the lowest single item inside the dimension.
    var lowCandidates = DIMS.filter(function (x) { return dims[x.key] === min; });
    function weakestItem(k) { return itemPts[k].slice().sort(function (a, b) { return a.pts - b.pts || a.i - b.i; })[0]; }
    lowCandidates.sort(function (a, b) { return weakestItem(a.key).pts - weakestItem(b.key).pts; });
    var lowest = lowCandidates[0];
    var lowestFacet = weakestItem(lowest.key);
    var strongest = DIMS.filter(function (x) { return dims[x.key] === max; })[0];

    // Leverage: points gained by +0.25 in the lowest dimension vs. +0.25 in the strongest.
    function gain(k) { var c = {}; DIMS.forEach(function (x) { c[x.key] = dims[x.key]; }); c[k] = Math.min(4, c[k] + 0.25); return harmonyFrom(c) - harmony; }

    // Care safeguard — independent of the Harmony Score.
    var care = [];
    if (dims.emotional <= 1) care.push('Emotional score at or below 1.0');
    if (dims.social <= 1) care.push('Social score at or below 1.0');
    if (answers[3] === 4) care.push('No one to call in a crisis (Q4)');
    if (answers[4] === 4) care.push('Emotionally overwhelmed by stress (Q5)');

    return {
      version: VERSION,
      dims: dims, raw: raw, min: min, max: max, spread: max - min,
      harmony: harmony, tier: tierFor(harmony),
      lowest: lowest, lowestTies: lowCandidates.map(function (x) { return x.label; }),
      lowestFacet: lowestFacet.facet,
      action: FACET_ACTIONS[lowestFacet.facet],
      strongest: strongest,
      leverage: { lowest: gain(lowest.key), strongest: gain(strongest.key) },
      careFlag: care.length > 0, careReasons: care
    };
  }

  var AAC = { VERSION: VERSION, POINTS: POINTS, LETTERS: LETTERS, DIMS: DIMS, QUESTIONS: QUESTIONS,
    TIERS: TIERS, FACET_ACTIONS: FACET_ACTIONS, score: score, harmonyFrom: harmonyFrom,
    tierFor: tierFor, validAnswers: validAnswers };
  if (typeof module !== 'undefined' && module.exports) module.exports = AAC; else root.AAC = AAC;
})(typeof window !== 'undefined' ? window : this);

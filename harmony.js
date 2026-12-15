/* Above Average Club — Harmony Index, clear choices pilot (same formula, revised response anchors)
   Shared by the browser (window.AAC) and the server (require('../harmony.js')).
   Scoring: A=1.00 B=0.75 C=0.50 D=0.25 E=0.00. Four items per dimension (0.00–4.00).
   Harmony Score = round(100 × (½·mean + ½·min) / 4)   — "half your average, half your floor".
   Tier cut-offs are v1.1/v1.2 starting design choices, not empirically normed. */
(function (root) {
  'use strict';
  var VERSION = 'v1.3-pilot';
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
    "text": "In the past 30 days, on how many days did you set aside time for a spiritual practice?",
    "options": [
      "20 to 30 days",
      "8 to 19 days",
      "4 to 7 days",
      "1 to 3 days",
      "0 days"
    ],
    "facet": "Practice"
  },
  {
    "dim": "physical",
    "text": "In the past 30 days, on how many days did you get at least 30 minutes of physical activity?",
    "options": [
      "20 to 30 days",
      "12 to 19 days",
      "4 to 11 days",
      "1 to 3 days",
      "0 days"
    ],
    "facet": "Movement"
  },
  {
    "dim": "intellectual",
    "text": "In the past 30 days, on how many days did you study something that stretched your thinking?",
    "options": [
      "20 to 30 days",
      "8 to 19 days",
      "4 to 7 days",
      "1 to 3 days",
      "0 days"
    ],
    "facet": "Learning"
  },
  {
    "dim": "social",
    "text": "If you had an emergency at 2 AM, how many people could you count on to help right away?",
    "options": [
      "4 or more people",
      "3 people",
      "2 people",
      "1 person",
      "No one"
    ],
    "facet": "Crisis Trust"
  },
  {
    "dim": "emotional",
    "text": "Think of the last 4 times you felt under pressure. How many times did you pause to choose your response before reacting?",
    "options": [
      "All 4 times",
      "3 times",
      "2 times",
      "1 time",
      "0 times"
    ],
    "facet": "Composure"
  },
  {
    "dim": "physical",
    "text": "In the past 30 days, on how many days did you do strength exercises or heavy physical work?",
    "options": [
      "12 to 30 days",
      "8 to 11 days",
      "4 to 7 days",
      "1 to 3 days",
      "0 days"
    ],
    "facet": "Strength"
  },
  {
    "dim": "intellectual",
    "text": "In the past 30 days, on how many days did you focus on one task for at least 60 minutes in a row without distractions?",
    "options": [
      "20 to 30 days",
      "8 to 19 days",
      "4 to 7 days",
      "1 to 3 days",
      "0 days"
    ],
    "facet": "Deep Focus"
  },
  {
    "dim": "emotional",
    "text": "Think of the last 4 times you felt a strong emotion. How many times could you name the feeling?",
    "options": [
      "All 4 times",
      "3 times",
      "2 times",
      "1 time",
      "0 times"
    ],
    "facet": "Emotional Awareness"
  },
  {
    "dim": "spiritual",
    "text": "Which statement best describes how clearly you know your purpose in life?",
    "options": [
      "I can explain my purpose in a few words.",
      "I know my purpose but struggle to put it into words.",
      "I have a few possible purposes in mind.",
      "I’ve thought about it but have no clear idea yet.",
      "I haven’t thought about my purpose yet."
    ],
    "facet": "Purpose"
  },
  {
    "dim": "social",
    "text": "In the past 30 days, how many conversations went beyond small talk to something that mattered to either of you?",
    "options": [
      "8 or more conversations",
      "4 to 7 conversations",
      "2 or 3 conversations",
      "1 conversation",
      "0 conversations"
    ],
    "facet": "Conversational Depth"
  },
  {
    "dim": "intellectual",
    "text": "In the past 30 days, on how many days did you practice a skill you wanted to learn or improve?",
    "options": [
      "20 to 30 days",
      "8 to 19 days",
      "4 to 7 days",
      "1 to 3 days",
      "0 days"
    ],
    "facet": "Skill Growth"
  },
  {
    "dim": "emotional",
    "text": "In the past 30 days, on how many days did you name something specific you were grateful for?",
    "options": [
      "20 to 30 days",
      "8 to 19 days",
      "4 to 7 days",
      "1 to 3 days",
      "0 days"
    ],
    "facet": "Gratitude"
  },
  {
    "dim": "physical",
    "text": "In the past 30 days, on how many days did you wake up feeling rested after your main sleep?",
    "options": [
      "20 to 30 days",
      "8 to 19 days",
      "4 to 7 days",
      "1 to 3 days",
      "0 days"
    ],
    "facet": "Sleep"
  },
  {
    "dim": "social",
    "text": "How many people in your groups or communities would check on you if you stopped showing up?",
    "options": [
      "10 or more people",
      "5 to 9 people",
      "2 to 4 people",
      "1 person",
      "No one"
    ],
    "facet": "Belonging"
  },
  {
    "dim": "spiritual",
    "text": "Think of the last 4 times it was hard to live by your values. How many times did your choice match those values?",
    "options": [
      "All 4 times",
      "3 times",
      "2 times",
      "1 time",
      "0 times"
    ],
    "facet": "Values Integrity"
  },
  {
    "dim": "emotional",
    "text": "After an everyday setback, how many days does it typically take you to get back to your usual routine?",
    "options": [
      "0 to 2 days",
      "3 to 7 days",
      "8 to 30 days",
      "31 to 90 days",
      "91 days or more"
    ],
    "facet": "Setback Recovery"
  },
  {
    "dim": "physical",
    "text": "Think of your last 10 meals. How many were made up mostly of whole foods, like vegetables, fruit, beans, whole grains, eggs or fish?",
    "options": [
      "9 or 10 meals",
      "7 or 8 meals",
      "4 to 6 meals",
      "2 or 3 meals",
      "0 or 1 meal"
    ],
    "facet": "Nutrition"
  },
  {
    "dim": "social",
    "text": "In the past 30 days, how many times did you help someone outside your household without expecting anything in return?",
    "options": [
      "4 or more times",
      "2 or 3 times",
      "1 time",
      "0 times, but I helped earlier in the past year",
      "0 times in the past year"
    ],
    "facet": "Service"
  },
  {
    "dim": "intellectual",
    "text": "Think of the last 4 times someone disagreed with you. How many times did you consider that you might be wrong before replying?",
    "options": [
      "All 4 times",
      "3 times",
      "2 times",
      "1 time",
      "0 times"
    ],
    "facet": "Intellectual Humility"
  },
  {
    "dim": "spiritual",
    "text": "In the past 30 days, on how many days did you feel connected to God or to something greater than yourself?",
    "options": [
      "20 to 30 days",
      "8 to 19 days",
      "4 to 7 days",
      "1 to 3 days",
      "0 days"
    ],
    "facet": "Transcendence"
  }
];

  var TIERS = [
    { min: 85, name: 'Harmonized Standard', tone: 'emerald',
      summary: 'Every dimension is standing above the line, and your floor is high. Your work now is guarding the standard when life gets busy.' },
    { min: 70, name: 'Above Average', tone: 'emerald',
      summary: 'Which habit helps you most? Consider how you could bring it into another area of life.' },
    { min: 55, name: 'Building Momentum', tone: 'gold',
      summary: 'Look across the five dimensions. What would make your week feel more manageable?' },
    { min: 40, name: 'Developing', tone: 'gold',
      summary: 'Carry out today’s assignment and notice what helps you follow through.' },
    { min: 0, name: 'Fragile Foundation', tone: 'coral',
      summary: 'Begin with today’s assignment and record where you need support.' }
  ];

  var FACET_ACTIONS = {
    'Practice': 'Set aside ten quiet minutes today for prayer, Scripture, or stillness — phone in another room.',
    'Purpose': 'Write one sentence answering: what am I here to build or serve? Keep it where you will see it tomorrow.',
    'Values Integrity': 'Name one value you want to live by this week and one place you have been drifting from it. Make one choice today that honors it.',
    'Transcendence': 'Spend ten minutes today in worship, in nature, or serving someone, and notice what is bigger than you.',
    'Movement': 'Set aside 20 minutes for purposeful movement within your usual safe limits. Keep necessary support and accessibility tools with you.',
    'Strength': 'Complete a short strength practice you already know is safe for you. Record what you practiced. If unsure, seek guidance before attempting it.',
    'Sleep': 'Put aside optional screens for 30 minutes before your main sleep. Keep essential tools available.',
    'Nutrition': 'Plan and prepare one meal around whole foods available to you, in keeping with your dietary needs.',
    'Learning': 'Spend 15 minutes reading or listening to something that challenges your thinking. Explain one idea in your own words.',
    'Deep Focus': 'Give one task 45 minutes of focused attention today. Silence optional alerts and keep essential tools available.',
    'Skill Growth': 'Pick one skill you want to grow and spend 20 minutes practicing it today.',
    'Intellectual Humility': 'Pick one opinion you hold strongly and find the best argument against it. Read it honestly.',
    'Crisis Trust': 'Identify a safe person or community support service. Make contact today and ask how to reach them when support is needed.',
    'Conversational Depth': 'In one conversation today, ask a second question: "How are you really doing?" Then listen.',
    'Belonging': 'Contact a community group today. Introduce yourself to one person and ask about the next gathering.',
    'Service': 'Do one quiet act of service today for someone outside your home, and tell no one.',
    'Composure': 'Revisit a tense moment. Pause for three breaths, then rehearse a measured response aloud or in writing.',
    'Emotional Awareness': 'Three times today, stop and name what you are feeling in one specific word.',
    'Gratitude': 'Before bed tonight, write down three specific things you are grateful for from today.',
    'Setback Recovery': 'Recall a setback. Identify one responsibility it interrupted and take one concrete step toward resuming it today.'
  };

  function harmonyFrom(d) {
    var vals = DIMS.map(function (x) { return d[x.key]; });
    var sum = vals.reduce(function (a, b) { return a + b; }, 0);
    var min = Math.min.apply(null, vals);
    // Equivalent 50/50 weighting. Preserve exact quarter units until the last division.
    return Math.round(5 * (sum + 5 * min) / 2);
  }

  function tierFor(h) {
    for (var i = 0; i < TIERS.length; i++) if (h >= TIERS[i].min) return TIERS[i];
    return TIERS[TIERS.length - 1];
  }

  // answers: array of 20 integers 0–4 (0 = A … 4 = E)
  function validAnswers(answers) {
    return Array.isArray(answers) && answers.length === 20 &&
      Array.from(answers).every(function (a) { return a === 0 || a === 1 || a === 2 || a === 3 || a === 4; });
  }

  function score(answers, focus) {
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
    var lowest = lowCandidates.find(function(d){return d.key === focus;}) || lowCandidates[0];
    var highs = DIMS.filter(function(d){return dims[d.key]===max;}).map(function(d){return d.label;});
    var lowestFacet = weakestItem(lowest.key);
    var strongest = DIMS.filter(function (x) { return dims[x.key] === max; })[0];

    // Leverage: points gained by +0.25 in the lowest dimension vs. +0.25 in the strongest.
    function gain(k) { var c = {}; DIMS.forEach(function (x) { c[x.key] = dims[x.key]; }); c[k] = Math.min(4, c[k] + 0.25); return harmonyFrom(c) - harmony; }

    // Care safeguard — independent of the Harmony Score.
    var care = [];
    if (dims.emotional <= 1) care.push('Emotional score at or below 1.0');
    if (dims.social <= 1) care.push('Social score at or below 1.0');
    if (answers[3] === 4) care.push('No reliable contact reported for a nighttime emergency (Q4)');
    if (answers[4] === 4) care.push('No pause reported in four recent moments of pressure (Q5)');

    return {
      version: VERSION,
      dims: dims, raw: raw, min: min, max: max, spread: max - min,
      harmony: harmony, tier: tierFor(harmony),
      lowest: lowest, lowestTies: lowCandidates.map(function (x) { return x.label; }),
      lowestFacet: lowestFacet.facet,
      action: FACET_ACTIONS[lowestFacet.facet],
      strongest: strongest, highs: highs,
      highText: highs.length===5 ? 'All five equal' : highs.length>1 ? highs.length+' tied' : highs[0],
      explanation: min===max ? 'All five dimensions are equal. AAC starts with a practice from your lowest-rated responses. If they also tie, we use the first in our standard order.' :
        lowCandidates.length>1 ? 'Several dimensions share your lowest score. AAC starts with the lowest individual response among them, using standard order for a tie. Improving one raises your average. Your minimum rises once all of them improve.' :
        'This is your lowest dimension. Raising it by 0.25 would add '+gain(lowest.key)+' points to your score if the others stayed the same.',

      leverage: { lowest: gain(lowest.key), strongest: gain(strongest.key) },
      careFlag: care.length > 0, careReasons: care
    };
  }

  var AAC = { VERSION: VERSION, POINTS: POINTS, LETTERS: LETTERS, DIMS: DIMS, QUESTIONS: QUESTIONS,
    TIERS: TIERS, FACET_ACTIONS: FACET_ACTIONS, score: score, harmonyFrom: harmonyFrom,
    tierFor: tierFor, validAnswers: validAnswers };
  if (typeof module !== 'undefined' && module.exports) module.exports = AAC; else root.AAC = AAC;
})(typeof window !== 'undefined' ? window : this);

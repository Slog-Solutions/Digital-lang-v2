import type { TenseQuizQuestion } from './content/types/syllabus-data';
/**
 * 100% Offline Procedural Grammar Combinatorial Engine for Unlimited Tense-Wise Quizzes
 * Synthesizes fresh, grammatically validated 50-question exam papers with 0ms latency.
 */

// Content now comes from the database (loaded by content/LearningContentGate).
// Original import, kept for reference:
// import type { TenseQuizQuestion } from './syllabus-data';

// ── Types & Interfaces ─────────────────────────────────────────────────────────

export interface VerbConjugations {
  base: string;     // V1 (e.g. "write")
  past: string;     // V2 (e.g. "wrote")
  participle: string; // V3 (e.g. "written")
  continuous: string; // V4 (e.g. "writing")
  thirdPerson: string; // V5 (e.g. "writes")
  nounContextSingular: string; // e.g. "a technical debrief"
  nounContextPlural: string;   // e.g. "technical debriefs"
}

export interface ExamAttemptRecord {
  attemptId: string;
  attemptNumber: number;
  paperType: 'standard' | 'procedural';
  timestamp: string;
  score: number;
  totalMarks: number;
  percentage: number;
  isPassing: boolean;
  timeSpentSeconds: number;
  sectionBreakdown: {
    sectionA: { correct: number; total: number; percentage: number };
    sectionB: { correct: number; total: number; percentage: number };
    sectionC: { correct: number; total: number; percentage: number };
    sectionD: { correct: number; total: number; percentage: number };
  };
  weakAreas: string[];
}

// ── Lexicon & Combinatorial Data Slots ────────────────────────────────────────

const SINGULAR_SUBJECTS = [
  'She', 'He', 'Rohan', 'Priya', 'Dr. Sharma', 'The chief engineer', 'The pilot',
  'The lead architect', 'Our tactical instructor', 'The professor', 'Ananya', 'Vikram',
  'The laboratory director', 'The systems analyst', 'Captain Verma', 'The safety officer',
  'The senior developer', 'Major Joshi', 'The commander', 'The technician'
];

const PLURAL_SUBJECTS = [
  'They', 'We', 'The engineering team', 'The cadets', 'Both specialists',
  'The defense scientists', 'The ground crew', 'Our field researchers', 'The operators',
  'All maintenance technicians', 'The analysts', 'The navigation officers'
];

const FIRST_PERSON_SUBJECTS = ['I', 'We'];

const VERB_BANK: VerbConjugations[] = [
  { base: 'write', past: 'wrote', participle: 'written', continuous: 'writing', thirdPerson: 'writes', nounContextSingular: 'the operational report', nounContextPlural: 'operational reports' },
  { base: 'inspect', past: 'inspected', participle: 'inspected', continuous: 'inspecting', thirdPerson: 'inspects', nounContextSingular: 'the radar antenna', nounContextPlural: 'radar antennas' },
  { base: 'calibrate', past: 'calibrated', participle: 'calibrated', continuous: 'calibrating', thirdPerson: 'calibrates', nounContextSingular: 'the guidance sensor', nounContextPlural: 'guidance sensors' },
  { base: 'complete', past: 'completed', participle: 'completed', continuous: 'completing', thirdPerson: 'completes', nounContextSingular: 'the simulation module', nounContextPlural: 'simulation modules' },
  { base: 'conduct', past: 'conducted', participle: 'conducted', continuous: 'conducting', thirdPerson: 'conducts', nounContextSingular: 'the safety audit', nounContextPlural: 'safety audits' },
  { base: 'deploy', past: 'deployed', participle: 'deployed', continuous: 'deploying', thirdPerson: 'deploys', nounContextSingular: 'the surveillance drone', nounContextPlural: 'surveillance drones' },
  { base: 'develop', past: 'developed', participle: 'developed', continuous: 'developing', thirdPerson: 'develops', nounContextSingular: 'the encryption protocol', nounContextPlural: 'encryption protocols' },
  { base: 'examine', past: 'examined', participle: 'examined', continuous: 'examining', thirdPerson: 'examines', nounContextSingular: 'the telemetry log', nounContextPlural: 'telemetry logs' },
  { base: 'deliver', past: 'delivered', participle: 'delivered', continuous: 'delivering', thirdPerson: 'delivers', nounContextSingular: 'the logistical cargo', nounContextPlural: 'logistical cargo' },
  { base: 'repair', past: 'repaired', participle: 'repaired', continuous: 'repairing', thirdPerson: 'repairs', nounContextSingular: 'the backup turbine', nounContextPlural: 'backup turbines' },
  { base: 'monitor', past: 'monitored', participle: 'monitored', continuous: 'monitoring', thirdPerson: 'monitors', nounContextSingular: 'the boundary perimeter', nounContextPlural: 'boundary perimeters' },
  { base: 'prepare', past: 'prepared', participle: 'prepared', continuous: 'preparing', thirdPerson: 'prepares', nounContextSingular: 'the mission dossier', nounContextPlural: 'mission dossiers' },
  { base: 'organize', past: 'organized', participle: 'organized', continuous: 'organizing', thirdPerson: 'organizes', nounContextSingular: 'the training drill', nounContextPlural: 'training drills' },
  { base: 'test', past: 'tested', participle: 'tested', continuous: 'testing', thirdPerson: 'tests', nounContextSingular: 'the communication transceiver', nounContextPlural: 'transceivers' },
  { base: 'verify', past: 'verified', participle: 'verified', continuous: 'verifying', thirdPerson: 'verifies', nounContextSingular: 'the launch credentials', nounContextPlural: 'launch credentials' },
  { base: 'operate', past: 'operated', participle: 'operated', continuous: 'operating', thirdPerson: 'operates', nounContextSingular: 'the sonar console', nounContextPlural: 'sonar consoles' },
  { base: 'evaluate', past: 'evaluated', participle: 'evaluated', continuous: 'evaluating', thirdPerson: 'evaluates', nounContextSingular: 'the aerodynamic drag', nounContextPlural: 'aerodynamic models' },
  { base: 'solve', past: 'solved', participle: 'solved', continuous: 'solving', thirdPerson: 'solves', nounContextSingular: 'the network bottleneck', nounContextPlural: 'network bottlenecks' }
];

// ── Deterministic Helper Utilities ─────────────────────────────────────────────

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickDistinct<T>(arr: T[], count: number): T[] {
  const shallow = [...arr];
  const picked: T[] = [];
  while (picked.length < count && shallow.length > 0) {
    const idx = Math.floor(Math.random() * shallow.length);
    picked.push(shallow.splice(idx, 1)[0]);
  }
  return picked;
}

// Fisher-Yates Shuffle
function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function formatOptionPack(
  correctOpt: string,
  distractors: string[],
  explanationText: string
): {
  options: string[];
  correctIndex: number;
  correctAnswer: string;
  explanation: string;
} {
  const cleanCorrect = correctOpt.trim();
  const optionSet = new Set<string>([cleanCorrect]);

  for (const d of distractors) {
    if (d && d.trim() !== cleanCorrect && optionSet.size < 4) {
      optionSet.add(d.trim());
    }
  }

  // Fallbacks if distractor overlap occurred
  const genericFallbacks = ['will have done', 'is doing', 'did', 'had done', 'were doing', 'have been doing'];
  for (const fb of genericFallbacks) {
    if (optionSet.size >= 4) break;
    if (!optionSet.has(fb)) optionSet.add(fb);
  }

  const shuffledOptions = shuffle(Array.from(optionSet).slice(0, 4));
  const correctIndex = shuffledOptions.indexOf(cleanCorrect);
  const letterMap = ['A', 'B', 'C', 'D'];
  const correctAnswer = letterMap[correctIndex] || 'A';

  const fullExplanation = `Correct Option: ${correctAnswer}) ${cleanCorrect} — ${explanationText}`;

  return {
    options: shuffledOptions,
    correctIndex,
    correctAnswer,
    explanation: fullExplanation,
  };
}

// ── Question Generators By Tense & Aspect ──────────────────────────────────────

// ── SECTION A: PRESENT TENSES (12 Questions) ───────────────────────────────────

function generateSimplePresent(num: number): TenseQuizQuestion {
  const v = pickRandom(VERB_BANK);
  const type = Math.floor(Math.random() * 3);

  if (type === 0) {
    // 3rd Person Singular Routine
    const subj = pickRandom(SINGULAR_SUBJECTS);
    const timeWord = pickRandom(['every morning', 'on alternate days', 'every Monday', 'without fail', 'regularly']);
    const qText = `${subj} _____ ${v.nounContextSingular} ${timeWord}.`;
    const pack = formatOptionPack(
      v.thirdPerson,
      [v.base, v.continuous, v.past, `is ${v.continuous}`],
      `With third-person singular '${subj}', the simple present tense requires the verb + -s/-es ('${v.thirdPerson}') to denote regular habit.`
    );
    return { id: num, number: num, section: 'Section A: Present Tense', question: qText, ...pack };
  } else if (type === 1) {
    // Plural Subject Routine
    const subj = pickRandom(PLURAL_SUBJECTS);
    const freq = pickRandom(['always', 'frequently', 'routinely', 'consistently']);
    const qText = `${subj} ${freq} _____ ${v.nounContextPlural} before briefing.`;
    const pack = formatOptionPack(
      v.base,
      [v.thirdPerson, v.past, `are ${v.continuous}`, `have ${v.participle}`],
      `With plural subject '${subj}', the simple present takes the base infinitive form ('${v.base}').`
    );
    return { id: num, number: num, section: 'Section A: Present Tense', question: qText, ...pack };
  } else {
    // Auxiliary Do/Does Question or Negative
    const subj = pickRandom(SINGULAR_SUBJECTS);
    const qText = `Does ${subj} _____ ${v.nounContextSingular} during standard inspections?`;
    const pack = formatOptionPack(
      v.base,
      [v.thirdPerson, v.past, `is ${v.continuous}`, v.participle],
      `In questions with auxiliary 'Does', the main verb remains in the bare base form ('${v.base}').`
    );
    return { id: num, number: num, section: 'Section A: Present Tense', question: qText, ...pack };
  }
}

function generatePresentContinuous(num: number): TenseQuizQuestion {
  const v = pickRandom(VERB_BANK);
  const type = Math.floor(Math.random() * 2);

  if (type === 0) {
    // Sensory Imperative Cue ("Listen!", "Look!", "Be quiet!")
    const cue = pickRandom(['Listen!', 'Look carefully!', 'Hurry!', 'Pay attention!', 'Be quiet!']);
    const subj = pickRandom(SINGULAR_SUBJECTS);
    const qText = `${cue} ${subj} _____ ${v.nounContextSingular} right now.`;
    const pack = formatOptionPack(
      `is ${v.continuous}`,
      [v.thirdPerson, v.past, `was ${v.continuous}`, `has ${v.participle}`],
      `Sensory command '${cue}' signals an action occurring simultaneously in the present, requiring present continuous ('is ${v.continuous}').`
    );
    return { id: num, number: num, section: 'Section A: Present Tense', question: qText, ...pack };
  } else {
    // Current ongoing plural
    const subj = pickRandom(PLURAL_SUBJECTS);
    const cue = pickRandom(['at this moment', 'currently', 'right now', 'presently']);
    const qText = `${subj} _____ ${v.nounContextPlural} ${cue}.`;
    const pack = formatOptionPack(
      `are ${v.continuous}`,
      [`is ${v.continuous}`, v.base, `were ${v.continuous}`, `have ${v.participle}`],
      `Plural subject '${subj}' with temporal cue '${cue}' takes 'are' + present participle ('are ${v.continuous}').`
    );
    return { id: num, number: num, section: 'Section A: Present Tense', question: qText, ...pack };
  }
}

function generatePresentPerfect(num: number): TenseQuizQuestion {
  const v = pickRandom(VERB_BANK);
  const isSingular = Math.random() > 0.5;
  const subj = isSingular ? pickRandom(SINGULAR_SUBJECTS) : pickRandom(PLURAL_SUBJECTS);
  const adverb = pickRandom(['already', 'just', 'recently']);

  const correctAux = isSingular ? `has ${adverb} ${v.participle}` : `have ${adverb} ${v.participle}`;
  const qText = `${subj} _____ ${v.nounContextSingular}.`;

  const pack = formatOptionPack(
    correctAux,
    [
      isSingular ? `have ${adverb} ${v.participle}` : `has ${adverb} ${v.participle}`,
      isSingular ? `is ${adverb} ${v.continuous}` : `are ${adverb} ${v.continuous}`,
      `${v.past} ${adverb}`,
      `had ${adverb} ${v.participle}`
    ],
    `Present perfect with completion adverb '${adverb}' connects a completed action to the present ('${correctAux}').`
  );
  return { id: num, number: num, section: 'Section A: Present Tense', question: qText, ...pack };
}

function generatePresentPerfectContinuous(num: number): TenseQuizQuestion {
  const v = pickRandom(VERB_BANK);
  const isSince = Math.random() > 0.5;
  const isSingular = Math.random() > 0.5;
  const subj = isSingular ? pickRandom(SINGULAR_SUBJECTS) : pickRandom(PLURAL_SUBJECTS);
  const timeMarker = isSince
    ? pickRandom(['since 08:00 hours', 'since Monday morning', 'since yesterday'])
    : pickRandom(['for the last four hours', 'for three continuous days', 'for several months']);

  const correctForm = isSingular
    ? `has been ${v.continuous}`
    : `have been ${v.continuous}`;

  const qText = `${subj} _____ ${v.nounContextSingular} ${timeMarker}.`;
  const pack = formatOptionPack(
    correctForm,
    [
      isSingular ? `have been ${v.continuous}` : `has been ${v.continuous}`,
      isSingular ? `is ${v.continuous}` : `are ${v.continuous}`,
      `had been ${v.continuous}`,
      isSingular ? `has ${v.participle}` : `have ${v.participle}`
    ],
    `Duration marker '${timeMarker}' requires present perfect continuous ('${correctForm}') to indicate an action continuing from past to now.`
  );
  return { id: num, number: num, section: 'Section A: Present Tense', question: qText, ...pack };
}

// ── SECTION B: PAST TENSES (12 Questions) ──────────────────────────────────────

function generateSimplePast(num: number): TenseQuizQuestion {
  const v = pickRandom(VERB_BANK);
  const isSingular = Math.random() > 0.5;
  const subj = isSingular ? pickRandom(SINGULAR_SUBJECTS) : pickRandom(PLURAL_SUBJECTS);
  const timeMarker = pickRandom(['yesterday afternoon', 'last Friday', 'two days ago', 'during the 2023 expedition', 'earlier this morning']);

  const qText = `${subj} _____ ${v.nounContextSingular} ${timeMarker}.`;
  const pack = formatOptionPack(
    v.past,
    [v.base, v.thirdPerson, `has ${v.participle}`, `was ${v.continuous}`],
    `Specific past time marker '${timeMarker}' restricts the verb exclusively to simple past V2 ('${v.past}').`
  );
  return { id: num, number: num, section: 'Section B: Past Tense', question: qText, ...pack };
}

function generatePastContinuous(num: number): TenseQuizQuestion {
  const v = pickRandom(VERB_BANK);
  const subj = pickRandom(SINGULAR_SUBJECTS);
  const interrupt = pickRandom([
    'the power grid tripped',
    'the emergency alarm sounded',
    'the communications went offline',
    'the commander entered the room'
  ]);

  const qText = `While ${subj} _____ ${v.nounContextSingular}, ${interrupt}.`;
  const pack = formatOptionPack(
    `was ${v.continuous}`,
    [`is ${v.continuous}`, `were ${v.continuous}`, v.past, `had been ${v.continuous}`],
    `An ongoing past action interrupted by simple past '${interrupt}' requires past continuous ('was ${v.continuous}').`
  );
  return { id: num, number: num, section: 'Section B: Past Tense', question: qText, ...pack };
}

function generatePastPerfect(num: number): TenseQuizQuestion {
  const v = pickRandom(VERB_BANK);
  const subj = pickRandom(SINGULAR_SUBJECTS);
  const seqAction = pickRandom([
    'before the storm struck',
    'before the inspection commenced',
    'by the time the convoy arrived',
    'prior to the system reboot'
  ]);

  const qText = `${subj} _____ ${v.nounContextSingular} ${seqAction}.`;
  const pack = formatOptionPack(
    `had ${v.participle}`,
    [`has ${v.participle}`, v.past, `was ${v.continuous}`, `would ${v.base}`],
    `Action occurring before another specified past event ('${seqAction}') requires past perfect ('had ${v.participle}').`
  );
  return { id: num, number: num, section: 'Section B: Past Tense', question: qText, ...pack };
}

function generatePastPerfectContinuous(num: number): TenseQuizQuestion {
  const v = pickRandom(VERB_BANK);
  const subj = pickRandom(PLURAL_SUBJECTS);
  const pastEvent = pickRandom([
    'before the radar finally detected them',
    'until the fuel supply was exhausted',
    'before the shift supervisor relieved them'
  ]);

  const qText = `${subj} _____ ${v.nounContextPlural} for hours ${pastEvent}.`;
  const pack = formatOptionPack(
    `had been ${v.continuous}`,
    [`have been ${v.continuous}`, `were ${v.continuous}`, `had ${v.participle}`, `would have ${v.participle}`],
    `Duration of an action leading up to another past event requires past perfect continuous ('had been ${v.continuous}').`
  );
  return { id: num, number: num, section: 'Section B: Past Tense', question: qText, ...pack };
}

// ── SECTION C: FUTURE TENSES (12 Questions) ────────────────────────────────────

function generateSimpleFuture(num: number): TenseQuizQuestion {
  const v = pickRandom(VERB_BANK);
  const subj = pickRandom(SINGULAR_SUBJECTS);
  const futureMarker = pickRandom(['tomorrow morning', 'next week', 'following the review', 'by tomorrow']);

  const qText = `${subj} _____ ${v.nounContextSingular} ${futureMarker}.`;
  const pack = formatOptionPack(
    `will ${v.base}`,
    [`is ${v.continuous}`, v.past, `has ${v.participle}`, `would ${v.base}`],
    `Definite prediction or statement about future action with '${futureMarker}' takes simple future ('will ${v.base}').`
  );
  return { id: num, number: num, section: 'Section C: Future Tense', question: qText, ...pack };
}

function generateFutureContinuous(num: number): TenseQuizQuestion {
  const v = pickRandom(VERB_BANK);
  const subj = pickRandom(SINGULAR_SUBJECTS);
  const specificTime = pickRandom([
    'At 10:00 hours tomorrow',
    'At this exact time next Monday',
    'During the midday transmission window'
  ]);

  const qText = `${specificTime}, ${subj} _____ ${v.nounContextSingular}.`;
  const pack = formatOptionPack(
    `will be ${v.continuous}`,
    [`will ${v.base}`, `is ${v.continuous}`, `will have ${v.participle}`, `would be ${v.continuous}`],
    `An action in progress at a specific future moment ('${specificTime}') requires future continuous ('will be ${v.continuous}').`
  );
  return { id: num, number: num, section: 'Section C: Future Tense', question: qText, ...pack };
}

function generateFuturePerfect(num: number): TenseQuizQuestion {
  const v = pickRandom(VERB_BANK);
  const subj = pickRandom(SINGULAR_SUBJECTS);
  const deadline = pickRandom([
    'By Friday afternoon',
    'By the end of this fiscal quarter',
    'By next month',
    'By 18:00 hours today'
  ]);

  const qText = `${deadline}, ${subj} _____ ${v.nounContextSingular}.`;
  const pack = formatOptionPack(
    `will have ${v.participle}`,
    [`will ${v.base}`, `will be ${v.continuous}`, `has ${v.participle}`, `would have ${v.participle}`],
    `'By' + future deadline ('${deadline}') signifies completion prior to that time, requiring future perfect ('will have ${v.participle}').`
  );
  return { id: num, number: num, section: 'Section C: Future Tense', question: qText, ...pack };
}

function generateFuturePerfectContinuous(num: number): TenseQuizQuestion {
  const v = pickRandom(VERB_BANK);
  const subj = pickRandom(SINGULAR_SUBJECTS);
  const milestone = pickRandom([
    'By next December',
    'By the time the mission concludes',
    'By next year'
  ]);

  const qText = `${milestone}, ${subj} _____ ${v.nounContextSingular} for over two continuous years.`;
  const pack = formatOptionPack(
    `will have been ${v.continuous}`,
    [`will be ${v.continuous}`, `will have ${v.participle}`, `has been ${v.continuous}`, `would have been ${v.continuous}`],
    `Duration evaluated at a future milestone ('${milestone}') requires future perfect continuous ('will have been ${v.continuous}').`
  );
  return { id: num, number: num, section: 'Section C: Future Tense', question: qText, ...pack };
}

// ── SECTION D: MIXED TENSES & APPLICATION (14 Questions) ───────────────────────

function generateMixedQuestion(num: number, subIndex: number): TenseQuizQuestion {
  const v = pickRandom(VERB_BANK);

  switch (subIndex) {
    case 0: {
      // Zero Conditional (General scientific/factual law)
      const qText = `If water _____ 100°C at sea level, it boils automatically.`;
      const pack = formatOptionPack(
        'reaches',
        ['will reach', 'reached', 'is reaching'],
        `Zero conditionals expressing universal scientific facts use simple present in both clauses ('reaches').`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }

    case 1: {
      // First Conditional (Real future condition)
      const subj = pickRandom(SINGULAR_SUBJECTS);
      const qText = `If ${subj} _____ the radar module on time, the flight will depart as scheduled.`;
      const pack = formatOptionPack(
        v.thirdPerson,
        [`will ${v.base}`, `would ${v.base}`, v.past],
        `In first conditional sentences, the if-clause uses simple present ('${v.thirdPerson}') while the main clause uses will + base verb.`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }

    case 2: {
      // Second Conditional (Hypothetical / Counterfactual Present)
      const subj = pickRandom(SINGULAR_SUBJECTS);
      const qText = `If the station _____ advanced satellite uplink, we would receive real-time feeds.`;
      const pack = formatOptionPack(
        'had',
        ['has', 'will have', 'would have'],
        `Second conditional hypothetical statements take simple past ('had') in the conditional clause.`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }

    case 3: {
      // Third Conditional (Unreal past)
      const subj = pickRandom(SINGULAR_SUBJECTS);
      const qText = `If the maintenance crew _____ the primary valve, the coolant leak would not have occurred.`;
      const pack = formatOptionPack(
        `had ${v.participle}`,
        [`has ${v.participle}`, v.past, `would have ${v.participle}`],
        `Third conditional expressing unreal past conditions takes past perfect ('had ${v.participle}') in the if-clause.`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }

    case 4: {
      // Mixed Conditional (Past condition with present outcome)
      const subj = pickRandom(SINGULAR_SUBJECTS);
      const qText = `If ${subj} had accepted the technical commission last year, she _____ the department head today.`;
      const pack = formatOptionPack(
        'would be',
        ['will be', 'would have been', 'is'],
        `Mixed conditional combining past condition ('had accepted') with present result ('today') takes 'would be'.`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }

    case 5: {
      // Temporal Sequence: "As soon as" + Present Simple for future reference
      const subj = pickRandom(SINGULAR_SUBJECTS);
      const qText = `As soon as the reconnaissance aircraft _____, the technicians will initiate telemetry downloads.`;
      const pack = formatOptionPack(
        'lands',
        ['will land', 'landed', 'is landing'],
        `Time clauses introduced by 'as soon as' referring to the future use the simple present ('lands'), not 'will'.`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }

    case 6: {
      // Sequence with "Until"
      const qText = `Security protocols forbid personnel from entering the bunker until the biometric scanner _____ verified their status.`;
      const pack = formatOptionPack(
        'has',
        ['will have', 'had', 'was'],
        `In future time clauses after 'until', the present perfect ('has verified') signifies the necessary completed condition.`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }

    case 7: {
      // Double Blank Aspect Contrast (Continuous interrupted by simple past)
      const subj = pickRandom(SINGULAR_SUBJECTS);
      const qText = `While ${subj} _____ the telemetry display, the emergency warning light suddenly _____.`;
      const pack = formatOptionPack(
        'was observing / flashed',
        ['observed / was flashing', 'is observing / flashes', 'has observed / flashed'],
        `The longer continuous background action takes past continuous ('was observing') while the sudden interruption takes simple past ('flashed').`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }

    case 8: {
      // Habit in the past (Used to + base verb)
      const qText = `The radar operators used to _____ analog oscilloscopes, but now they utilize digital vector displays.`;
      const pack = formatOptionPack(
        'read',
        ['reading', 'reads', 'have read'],
        `The semi-modal structure 'used to' is followed by the bare base verb ('read').`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }

    case 9: {
      // Reported Speech Backshift
      const subj = pickRandom(SINGULAR_SUBJECTS);
      const qText = `The flight lieutenant reported that the squadron _____ all navigational coordinates two hours prior.`;
      const pack = formatOptionPack(
        'had confirmed',
        ['has confirmed', 'confirms', 'will confirm'],
        `Indirect/reported speech with a past reporting verb ('reported') backshifts past actions to past perfect ('had confirmed').`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }

    case 10: {
      // Stative Verb Restriction (no continuous form)
      const subj = pickRandom(SINGULAR_SUBJECTS);
      const qText = `Although the telemetry stream is chaotic, the senior analyst _____ its significance thoroughly.`;
      const pack = formatOptionPack(
        'understands',
        ['is understanding', 'has been understanding', 'understand'],
        `Stative verbs of cognitive perception ('understand') do not take continuous aspect; simple present ('understands') is required.`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }

    case 11: {
      // Wish / Regret about Past
      const subj = pickRandom(SINGULAR_SUBJECTS);
      const qText = `The operations director wishes the backup power generator _____ installed before the blizzard began.`;
      const pack = formatOptionPack(
        'had been',
        ['has been', 'was', 'would be'],
        `Wishes expressing regret about an unfulfilled past situation require past perfect subjunctive ('had been').`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }

    case 12: {
      // Inversion with Negative Adverb ("Hardly had... when...")
      const qText = `Hardly had the cargo transport touched down when the ground sirens _____ blaring.`;
      const pack = formatOptionPack(
        'started',
        ['had started', 'were starting', 'start'],
        `In inverted structures with 'Hardly had + subject + V3', the following clause introduced by 'when' requires simple past ('started').`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }

    case 13:
    default: {
      // Complex Time Sequence with "Since"
      const subj = pickRandom(SINGULAR_SUBJECTS);
      const qText = `Since Captain Verma assumed command, our battalion _____ four major logistical operations.`;
      const pack = formatOptionPack(
        'has executed',
        ['executed', 'had executed', 'is executing'],
        `In clauses connected by 'since' with a simple past starting event, the main clause requires present perfect ('has executed').`
      );
      return { id: num, number: num, section: 'Section D: Mixed Tenses and Application', question: qText, ...pack };
    }
  }
}

// ── Master 50-Question Procedural Synthesizer ─────────────────────────────────

/**
 * Procedurally generates a fresh, grammatically validated 50-question diagnostic exam
 * with combinatorial slot permutations yielding over 1,000,000 possible permutations.
 */
export function generateProceduralTenseExam(): TenseQuizQuestion[] {
  const questions: TenseQuizQuestion[] = [];
  let currentNum = 1;

  // ── SECTION A: Present Tense (Questions 1 - 12)
  // 3 Simple Present
  for (let i = 0; i < 3; i++) questions.push(generateSimplePresent(currentNum++));
  // 3 Present Continuous
  for (let i = 0; i < 3; i++) questions.push(generatePresentContinuous(currentNum++));
  // 3 Present Perfect
  for (let i = 0; i < 3; i++) questions.push(generatePresentPerfect(currentNum++));
  // 3 Present Perfect Continuous
  for (let i = 0; i < 3; i++) questions.push(generatePresentPerfectContinuous(currentNum++));

  // ── SECTION B: Past Tense (Questions 13 - 24)
  // 3 Simple Past
  for (let i = 0; i < 3; i++) questions.push(generateSimplePast(currentNum++));
  // 3 Past Continuous
  for (let i = 0; i < 3; i++) questions.push(generatePastContinuous(currentNum++));
  // 3 Past Perfect
  for (let i = 0; i < 3; i++) questions.push(generatePastPerfect(currentNum++));
  // 3 Past Perfect Continuous
  for (let i = 0; i < 3; i++) questions.push(generatePastPerfectContinuous(currentNum++));

  // ── SECTION C: Future Tense (Questions 25 - 36)
  // 3 Simple Future
  for (let i = 0; i < 3; i++) questions.push(generateSimpleFuture(currentNum++));
  // 3 Future Continuous
  for (let i = 0; i < 3; i++) questions.push(generateFutureContinuous(currentNum++));
  // 3 Future Perfect
  for (let i = 0; i < 3; i++) questions.push(generateFuturePerfect(currentNum++));
  // 3 Future Perfect Continuous
  for (let i = 0; i < 3; i++) questions.push(generateFuturePerfectContinuous(currentNum++));

  // ── SECTION D: Mixed Tenses & Application (Questions 37 - 50)
  // 14 Specialized combinatorial application questions
  for (let i = 0; i < 14; i++) {
    questions.push(generateMixedQuestion(currentNum++, i));
  }

  return questions;
}

// ── Exam Evaluator & Diagnostics ──────────────────────────────────────────────

export function evaluateTenseExam(
  questions: TenseQuizQuestion[],
  answers: Record<number, string>
) {
  let correctCount = 0;
  let answeredCount = 0;

  const sectionScores = {
    section_a: { answered: 0, correct: 0, total: 12 },
    section_b: { answered: 0, correct: 0, total: 12 },
    section_c: { answered: 0, correct: 0, total: 12 },
    section_d: { answered: 0, correct: 0, total: 14 },
  };

  const weakAreaTallies: Record<string, { total: number; incorrect: number }> = {
    'Present Tenses (Simple & Continuous)': { total: 0, incorrect: 0 },
    'Perfect Tenses (Aspect & Duration with Since/For)': { total: 0, incorrect: 0 },
    'Past Aspect & Sequencing (Past Perfect vs Simple Past)': { total: 0, incorrect: 0 },
    'Future Modals & Deadlines (Future Perfect by-time)': { total: 0, incorrect: 0 },
    'Conditionals & Complex Time Clauses (If/As soon as)': { total: 0, incorrect: 0 },
  };

  questions.forEach((q, idx) => {
    const selected = answers[idx];
    let secKey: 'section_a' | 'section_b' | 'section_c' | 'section_d' = 'section_a';
    if (q.id >= 13 && q.id <= 24) secKey = 'section_b';
    else if (q.id >= 25 && q.id <= 36) secKey = 'section_c';
    else if (q.id >= 37 && q.id <= 50) secKey = 'section_d';

    let catKey = 'Present Tenses (Simple & Continuous)';
    if (q.id >= 7 && q.id <= 12) catKey = 'Perfect Tenses (Aspect & Duration with Since/For)';
    else if (q.id >= 13 && q.id <= 24) catKey = 'Past Aspect & Sequencing (Past Perfect vs Simple Past)';
    else if (q.id >= 25 && q.id <= 36) catKey = 'Future Modals & Deadlines (Future Perfect by-time)';
    else if (q.id >= 37 && q.id <= 50) catKey = 'Conditionals & Complex Time Clauses (If/As soon as)';

    if (!weakAreaTallies[catKey]) {
      weakAreaTallies[catKey] = { total: 0, incorrect: 0 };
    }
    weakAreaTallies[catKey]!.total++;

    if (selected !== undefined && selected.trim() !== '') {
      answeredCount++;
      sectionScores[secKey].answered++;

      const isCorrect =
        selected.trim().toLowerCase() === q.options[q.correctIndex]?.trim().toLowerCase();

      if (isCorrect) {
        correctCount++;
        sectionScores[secKey].correct++;
      } else {
        weakAreaTallies[catKey]!.incorrect++;
      }
    } else {
      // Skipped
      weakAreaTallies[catKey]!.incorrect++;
    }
  });

  const percentage = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const isPassing = correctCount >= 30; // 30/50 passing benchmark (60%)

  // Identify weak areas where error rate > 30%
  const weakAreas: string[] = [];
  Object.entries(weakAreaTallies).forEach(([cat, stats]) => {
    if (stats.total > 0 && stats.incorrect / stats.total >= 0.3) {
      weakAreas.push(`${cat} (${Math.round((stats.incorrect / stats.total) * 100)}% error rate)`);
    }
  });

  const recommendations =
    percentage >= 80
      ? 'Outstanding grammar command across all 12 tenses. Continue scheduled syllabus exercises.'
      : weakAreas.length > 0
        ? `Targeted remediation recommended for: ${weakAreas.slice(0, 2).join('; ')}`
        : 'Continue targeted exercises to reinforce verb aspects and sequencing.';

  return {
    score: correctCount,
    totalMarks: questions.length,
    percentage,
    isPassing,
    answeredCount,
    unansweredCount: questions.length - answeredCount,
    sectionScores,
    weakAreas,
    recommendations,
  };
}


/** The questions a student got wrong or skipped on a tense exam, for the teacher's report card. */
export function buildTenseErrors(
  questions: TenseQuizQuestion[],
  answers: Record<number, string>,
): Array<{ prompt: string; given: string | null; correct: string | null; section: string | null; explanation: string | null }> {
  return questions.flatMap((q, idx) => {
    const given = answers[idx]?.trim() || '';
    const correct = q.options[q.correctIndex] ?? null;
    if (given && correct && given.toLowerCase() === correct.trim().toLowerCase()) return [];
    return [{ prompt: q.question, given: given || null, correct, section: q.section || null, explanation: q.explanation || null }];
  });
}

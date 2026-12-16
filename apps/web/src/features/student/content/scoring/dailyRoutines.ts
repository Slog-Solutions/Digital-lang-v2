// Scoring code copied from dailyRoutinesData.ts (that file is lesson content, now stored in
// the database). One change: the period label comes from the caller's ROUTINE_PRESETS block.
import type { MorningRoutineCheckResult, RoutinePresetData, RoutineTimePeriod } from '../types/dailyRoutinesData';

const ROUTINE_ACTIVITY_MATCHERS: { label: string; pattern: RegExp }[] = [
  { label: 'wake up / get up', pattern: /\b(wake|wakes|woke|get|gets|got)\s+up\b/i },
  { label: 'turn off alarm / alarm', pattern: /\b(alarm|turn off the alarm|turn off my alarm)\b/i },
  { label: 'stretch', pattern: /\bstretch(?:es)?\b/i },
  { label: 'make my bed', pattern: /\bmake(?:s)?\s+(?:my|the)\s+bed\b/i },
  { label: 'brush teeth', pattern: /\b(brush(?:es)?|teeth|tooth)\b/i },
  { label: 'wash face', pattern: /\b(wash(?:es)?|face|freshen\s+up|fresh\s+up)\b/i },
  { label: 'take a bath / shower', pattern: /\b(bath|bathe|bathes|shower(?:s)?)\b/i },
  { label: 'comb hair', pattern: /\b(comb(?:s)?|hair)\b/i },
  { label: 'get dressed / ready', pattern: /\b(dress(?:ed|es)?|get\s+ready|gets\s+ready|uniform|clothes)\b/i },
  { label: 'prayer / meditation / yoga', pattern: /\b(pray(?:s)?|prayer|meditat(?:e|es|ion)|yoga)\b/i },
  { label: 'exercise / walk / jog', pattern: /\b(exercis(?:e|es)|workout|jog(?:s|ging)?|morning\s+walk|walk(?:s)?|sports|badminton)\b/i },
  { label: 'eat meal / breakfast / lunch / dinner', pattern: /\b(breakfast|lunch|dinner|eat(?:s)?|meal|toast|bread|paratha|cereal|eggs?|rice|snacks?|food)\b/i },
  { label: 'drink tea / coffee / milk / water', pattern: /\b(drink(?:s)?|tea|coffee|milk|water|juice)\b/i },
  { label: 'pack bag / prepare notes', pattern: /\b(pack(?:s)?|bag|notebook|books|notes)\b/i },
  { label: 'go to / return from school / college / work', pattern: /\b(school|college|office|work|class(?:es)?|stud(?:y|ies)|homework|commute|bus|home|heading\s+home|reach\s+home|return\s+home)\b/i },
  { label: 'read book / newspaper', pattern: /\b(newspaper|read(?:s)?|book)\b/i },
  { label: 'family time / chat / friends', pattern: /\b(family|parents|friends?|chat(?:s)?|discuss(?:es)?|talk(?:s)?)\b/i },
  { label: 'clean / wash dishes', pattern: /\b(clean(?:s)?|wash\s+dishes|dishes|table)\b/i },
  { label: 'go to sleep / bed', pattern: /\b(sleep(?:s)?|bedtime|go(?:es)?\s+to\s+bed|turn\s+off\s+the\s+lights?)\b/i },
];

const ROUTINE_TIME_MATCHERS: { label: string; pattern: RegExp }[] = [
  { label: 'morning', pattern: /\bmorning\b/i },
  { label: 'daily / every day', pattern: /\b(daily|every\s*day|everyday|each\s+day|every\s+morning|routine|schedule)\b/i },
  { label: 'specific clock time', pattern: /\b([1-9]|1[0-2])(:[0-5]\d)?\s*(?:am|pm|a\.m\.|p\.m\.|o'?clock)\b|\bat\s+([1-9]|1[0-2])\b/i },
  { label: 'frequency word', pattern: /\b(always|usually|often|normally|regularly|early)\b/i },
  { label: 'afternoon / evening / night', pattern: /\b(noon|afternoon|evening|night|bedtime)\b/i },
];

/**
 * Validates whether a student's written text actually describes a daily routine (morning, afternoon, evening, or night)
 * rather than unrelated text or gibberish.
 */
export function evaluateMorningRoutineSubmission(
  rawText: string,
  correctedText?: string,
  routinePeriod: RoutineTimePeriod = 'morning',
  /** The lesson's ROUTINE_PRESETS block (from the database), for the period label. */
  presets?: Partial<Record<RoutineTimePeriod, Pick<RoutinePresetData, 'label'>>>
): MorningRoutineCheckResult {
  const periodLabel = presets?.[routinePeriod]?.label || 'Daily';
  const combinedText = `${rawText}\n${correctedText ?? ''}`.toLowerCase();
  const tokens = rawText
    .toLowerCase()
    .replace(/[^a-z\s']/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length < 4) {
    return {
      isRoutine: false,
      verdict: 'Not a Routine',
      confidenceScore: 0,
      detectedActivities: [],
      detectedTimeExpressions: [],
      reason: `Submission is too short to describe a ${periodLabel.toLowerCase()} routine (write at least 4+ sentences).`,
    };
  }

  // Detect gibberish (lack of vowels in words or excessive repeated tokens)
  const vowelWords = tokens.filter((t) => /[aeiouy]/.test(t)).length;
  const uniqueRatio = new Set(tokens).size / tokens.length;
  const looksLikeGibberish =
    vowelWords / tokens.length < 0.65 || (tokens.length >= 8 && uniqueRatio < 0.25);

  if (looksLikeGibberish) {
    return {
      isRoutine: false,
      verdict: 'Not a Routine',
      confidenceScore: 0,
      detectedActivities: [],
      detectedTimeExpressions: [],
      reason: 'Submitted text contains invalid/repetitive gibberish instead of meaningful English routine sentences.',
    };
  }

  const detectedActivities = ROUTINE_ACTIVITY_MATCHERS
    .filter((m) => m.pattern.test(combinedText))
    .map((m) => m.label);

  const detectedTimeExpressions = ROUTINE_TIME_MATCHERS
    .filter((m) => m.pattern.test(combinedText))
    .map((m) => m.label);

  // Core routine anchor check across morning, afternoon, evening, and night actions
  const hasCoreAnchor = /\b(wake|wakes|woke|get\s+up|alarm|brush|teeth|bath|bathe|shower|breakfast|lunch|dinner|evening|afternoon|night|bed|sleep|morning|routine|daily|every\s*day|everyday|food|meal|home|college|school|work|exercise|book|table|tea|snack)\b/i.test(
    combinedText
  );

  const isRoutine =
    (detectedActivities.length >= 2 && hasCoreAnchor) ||
    (detectedActivities.length >= 3) ||
    (detectedActivities.length >= 1 && detectedTimeExpressions.length >= 2 && hasCoreAnchor);

  const confidenceScore = isRoutine
    ? Math.min(100, 45 + detectedActivities.length * 10 + detectedTimeExpressions.length * 8)
    : Math.min(35, detectedActivities.length * 10 + detectedTimeExpressions.length * 5);

  const reason = isRoutine
    ? `Verified ${periodLabel.toLowerCase()} routine containing ${detectedActivities.length} routine activity group(s) and ${detectedTimeExpressions.length} time/frequency cue(s).`
    : `Off-topic or missing routine details: could not find clear ${periodLabel.toLowerCase()} routine actions and time expressions.`;

  return {
    isRoutine,
    verdict: isRoutine ? `Verified ${periodLabel} Routine` : 'Not a Routine',
    confidenceScore,
    detectedActivities,
    detectedTimeExpressions,
    reason,
  };
}

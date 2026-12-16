// Scoring code copied unchanged from essayWritingB1Data.ts (that file is lesson content, now
// stored in the database). Only the function moved here; it reads no lesson content.
import type { EssayEvaluationResult } from '../types/essayWritingB1Data';

// ── AI ESSAY EVALUATION ENGINE ──
export function evaluateEssaySubmission(text: string): EssayEvaluationResult {
  const trimmed = text.trim();
  const words = trimmed.length > 0 ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  // Split into paragraphs (by newline or double newline)
  const rawParagraphs = trimmed.split(/\n+/).map((p) => p.trim()).filter((p) => p.length > 0);
  const paragraphCount = rawParagraphs.length;

  // Split into sentences
  const sentences = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const sentenceCount = sentences.length;

  const lowerText = trimmed.toLowerCase();

  // ── 1. Word Count Score (Max 6 marks) ──
  // Target: 150–180 words
  let wordCountScore = 0;
  if (wordCount >= 150 && wordCount <= 180) {
    wordCountScore = 6;
  } else if ((wordCount >= 135 && wordCount < 150) || (wordCount > 180 && wordCount <= 195)) {
    wordCountScore = 5;
  } else if ((wordCount >= 115 && wordCount < 135) || (wordCount > 195 && wordCount <= 220)) {
    wordCountScore = 4;
  } else if ((wordCount >= 90 && wordCount < 115) || (wordCount > 220 && wordCount <= 250)) {
    wordCountScore = 3;
  } else if (wordCount >= 50 && wordCount < 90) {
    wordCountScore = 2;
  } else if (wordCount > 0) {
    wordCountScore = 1;
  }

  // ── 2. Structure Score (Max 8 marks) ──
  // Requirements: Introduction, Body, Conclusion (at least 3 paragraphs)
  let structureScore = 0;
  const hasIntro =
    lowerText.includes('education') &&
    (lowerText.includes('important') ||
      lowerText.includes('essential') ||
      lowerText.includes('fundamental') ||
      lowerText.includes('vital') ||
      lowerText.includes('human life') ||
      lowerText.includes('society'));

  const hasConclusion =
    lowerText.includes('in conclusion') ||
    lowerText.includes('to conclude') ||
    lowerText.includes('in summary') ||
    lowerText.includes('finally') ||
    lowerText.includes('to sum up') ||
    lowerText.includes('therefore') ||
    lowerText.includes('overall') ||
    lowerText.includes('in my opinion') ||
    lowerText.includes('i believe that');

  if (paragraphCount >= 3) {
    structureScore = 6;
    if (hasIntro && hasConclusion) structureScore += 2;
    else if (hasIntro || hasConclusion) structureScore += 1;
  } else if (paragraphCount === 2) {
    structureScore = 4;
    if (hasIntro || hasConclusion) structureScore += 1;
  } else if (paragraphCount === 1 && wordCount >= 100) {
    structureScore = 3;
  } else if (wordCount > 0) {
    structureScore = 1;
  }

  // ── 3. Vocabulary & Linking Words Score (Max 8 marks) ──
  const potentialLinkingWords = [
    'first of all',
    'to begin with',
    'in addition',
    'moreover',
    'furthermore',
    'for example',
    'for instance',
    'however',
    'on the other hand',
    'because of this',
    'as a result',
    'therefore',
    'in my opinion',
    'i believe that',
    'finally',
    'in conclusion',
    'to sum up',
    'also',
    'besides',
    'further',
    'similarly',
    'specifically',
  ];

  const detectedLinkingWords: string[] = [];
  potentialLinkingWords.forEach((lw) => {
    if (lowerText.includes(lw) && !detectedLinkingWords.includes(lw)) {
      detectedLinkingWords.push(lw);
    }
  });

  let vocabularyScore = 0;
  if (detectedLinkingWords.length >= 4) {
    vocabularyScore = 8;
  } else if (detectedLinkingWords.length === 3) {
    vocabularyScore = 6;
  } else if (detectedLinkingWords.length === 2) {
    vocabularyScore = 5;
  } else if (detectedLinkingWords.length === 1) {
    vocabularyScore = 3;
  } else if (wordCount >= 50) {
    vocabularyScore = 2;
  }

  // ── 4. Grammar & Mechanics Score (Max 8 marks) ──
  let grammarScore = 8;
  const commonErrors = [
    'he go ',
    'education are',
    'i am agree',
    'people is',
    'technology have',
    'should helps',
    'pollution are',
    'did not went',
  ];

  commonErrors.forEach((err) => {
    if (lowerText.includes(err)) grammarScore = Math.max(2, grammarScore - 1.5);
  });

  // Capitalization check
  let capitalizationViolations = 0;
  sentences.forEach((s) => {
    const firstChar = s.charAt(0);
    if (firstChar && firstChar === firstChar.toLowerCase() && firstChar !== firstChar.toUpperCase()) {
      capitalizationViolations++;
    }
  });

  if (capitalizationViolations > 2) grammarScore = Math.max(2, grammarScore - 1);

  if (sentenceCount < 4 && wordCount >= 80) {
    // Run-on sentences
    grammarScore = Math.max(2, grammarScore - 1.5);
  }

  if (wordCount < 50) {
    grammarScore = Math.min(grammarScore, 3);
  }

  // ── TOTAL SCORE & PERCENTAGE ──
  const totalScore = Math.min(30, Math.round(wordCountScore + structureScore + vocabularyScore + grammarScore));
  const percentage = Math.round((totalScore / 30) * 100);

  let grade: EssayEvaluationResult['grade'] = 'Needs Development (C)';
  if (percentage >= 85) grade = 'Outstanding (A+)';
  else if (percentage >= 70) grade = 'Proficient (A)';
  else if (percentage >= 50) grade = 'Good Effort (B)';

  // ── STRENGTHS & SUGGESTIONS ──
  const strengths: string[] = [];
  const suggestions: string[] = [];

  if (wordCount >= 150 && wordCount <= 180) {
    strengths.push('Ideal length achieved: Exactly within the targeted 150–180 words.');
  } else if (wordCount > 180) {
    suggestions.push(`Essay is slightly too long (${wordCount} words). Try editing down to 150–180 words.`);
  } else if (wordCount > 0 && wordCount < 150) {
    suggestions.push(`Essay is too short (${wordCount} words). Elaborate your body paragraphs to reach at least 150 words.`);
  }

  if (paragraphCount >= 3) {
    strengths.push('Excellent layout: Clearly divided into Introduction, Body, and Conclusion paragraphs.');
  } else {
    suggestions.push('Format your essay into 3 distinct paragraphs: Introduction, Body, and Conclusion.');
  }

  if (detectedLinkingWords.length >= 3) {
    strengths.push(`Effective transitions: Used ${detectedLinkingWords.length} linking phrases (${detectedLinkingWords.slice(0, 3).join(', ')}).`);
  } else {
    suggestions.push('Incorporate more transition phrases such as "Moreover", "Furthermore", "For example", or "In conclusion".');
  }

  if (grammarScore >= 7) {
    strengths.push('Clean grammatical syntax, sentence punctuation, and capitalization hygiene.');
  } else {
    suggestions.push('Carefully check subject-verb agreement (e.g. "education is", "people are") and start each sentence with a capital letter.');
  }

  if (strengths.length === 0) {
    strengths.push('Good attempt at tackling a vital topic in English.');
  }

  return {
    totalScore,
    percentage,
    grade,
    wordCount,
    sentenceCount,
    paragraphCount,
    targetMet: wordCount >= 150 && wordCount <= 180 && paragraphCount >= 3,
    scores: {
      wordCountScore,
      structureScore,
      vocabularyScore,
      grammarScore: Math.round(grammarScore),
    },
    strengths,
    suggestions,
    detectedLinkingWords,
  };
}

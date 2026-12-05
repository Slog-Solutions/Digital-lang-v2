// Scoring code copied unchanged from paragraphWritingData.ts (that file is lesson content, now
// stored in the database). Only the function moved here; it reads no lesson content.
import type { ParagraphEvaluationOptions, ParagraphEvaluationResult } from '../types/paragraphWritingData';

/**
 * Intelligent paragraph evaluator function that grades user text out of 20 marks.
 */
export function evaluateParagraphSubmission(
  text: string,
  options?: ParagraphEvaluationOptions
): ParagraphEvaluationResult {
  const minWords = options?.minWords ?? 100;
  const maxWords = options?.maxWords ?? 120;
  const topicTitle = options?.topicTitle?.trim() || 'My Future Goals';
  const isCustomTopic = Boolean(options?.topicTitle && options.topicTitle.trim() !== 'My Future Goals');

  const trimmed = text.trim();
  const words = trimmed.length > 0 ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  // Split into sentences (by . ! ?)
  const sentences = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const sentenceCount = sentences.length;

  // 1. Word Count Score (Max 5 marks)
  let wordCountScore = 0;
  const slightlyBelow = Math.max(15, minWords - 15);
  const farBelow = Math.max(15, minWords - 30);
  if (wordCount >= minWords && wordCount <= maxWords) {
    wordCountScore = 5;
  } else if ((wordCount >= slightlyBelow && wordCount < minWords) || (wordCount > maxWords && wordCount <= maxWords + 15)) {
    wordCountScore = 4;
  } else if ((wordCount >= farBelow && wordCount < slightlyBelow) || (wordCount > maxWords + 15 && wordCount <= maxWords + 35)) {
    wordCountScore = 3;
  } else if (wordCount >= 30 && wordCount < farBelow) {
    wordCountScore = 2;
  } else if (wordCount > 0) {
    wordCountScore = 1;
  }

  // 2. Connecting Words Detection (Max 4 marks)
  const candidateConnectors = [
    'firstly',
    'secondly',
    'thirdly',
    'also',
    'moreover',
    'because',
    'for example',
    'for instance',
    'however',
    'therefore',
    'finally',
    'in conclusion',
    'furthermore',
    'in addition',
    'after that',
    'then',
    'besides',
    'as a result',
    'hence',
    'on the other hand',
    'although',
    'meanwhile',
    'in summary',
  ];

  const lowerText = trimmed.toLowerCase();
  const detectedConnectingWords: string[] = [];

  candidateConnectors.forEach((conn) => {
    // Regex boundary check
    const regex = new RegExp(`\\b${conn}\\b`, 'i');
    if (regex.test(lowerText) && !detectedConnectingWords.includes(conn)) {
      detectedConnectingWords.push(conn);
    }
  });

  const connectingWordsCount = detectedConnectingWords.length;
  let connectingWordsScore = 0;
  if (connectingWordsCount >= 3) {
    connectingWordsScore = 4;
  } else if (connectingWordsCount === 2) {
    connectingWordsScore = 3;
  } else if (connectingWordsCount === 1) {
    connectingWordsScore = 2;
  } else if (wordCount > 20) {
    connectingWordsScore = 1;
  }

  // 3. Structure Score (Max 5 marks)
  // Check intro, body, conclusion indicators
  let structureScore = 0;
  const topicWords = topicTitle
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'with', 'from', 'into'].includes(w));

  const hasIntroOpener = isCustomTopic
    ? topicWords.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(sentences[0] || '')) ||
      /\b(important|favorite|favourite|essential|daily|life|everyone|today|nowadays|one of)\b/i.test(
        sentences[0] || ''
      ) ||
      wordCount >= 40
    : /\b(my goal|my aim|my dream|future|everyone has|in my life|i want to|i aspire|my primary|having goals)\b/i.test(
        sentences[0] || ''
      ) || /\b(goal|dream|aim|future)\b/i.test(lowerText);

  const hasConclusionCloser =
    sentences.length > 2 &&
    /\b(in conclusion|finally|therefore|to conclude|in summary|i am determined|work hard|achieve my|i will|overall|must|should)\b/i.test(
      sentences[sentences.length - 1] || ''
    );

  if (sentenceCount >= 5 && hasIntroOpener && hasConclusionCloser) {
    structureScore = 5;
  } else if (sentenceCount >= 4 && (hasIntroOpener || hasConclusionCloser)) {
    structureScore = 4;
  } else if (sentenceCount >= 3) {
    structureScore = 3;
  } else if (sentenceCount >= 2) {
    structureScore = 2;
  } else if (sentenceCount >= 1) {
    structureScore = 1;
  }

  // 4. Topic Relevance & Vocabulary Score (Max 3 marks)
  const defaultRelevanceKeywords = [
    'goal',
    'goals',
    'future',
    'career',
    'aim',
    'dream',
    'aspire',
    'achieve',
    'become',
    'engineer',
    'doctor',
    'teacher',
    'officer',
    'developer',
    'business',
    'hard work',
    'study',
    'effort',
    'success',
    'successful',
    'skills',
    'dedication',
    'passion',
    'life',
    'parents',
    'family',
    'learn',
    'practice',
  ];

  const stopWords = new Set([
    'what', 'when', 'where', 'which', 'how', 'why', 'who', 'does', 'have', 'has', 'had',
    'your', 'you', 'they', 'their', 'them', 'with', 'from', 'into', 'about', 'that', 'this',
    'there', 'many', 'most', 'ways', 'should', 'can', 'could', 'are', 'the', 'and', 'for',
  ]);

  const customKeywords = isCustomTopic
    ? Array.from(
        new Set(
          [topicTitle, ...(options?.guidingQuestions ?? [])]
            .join(' ')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter((w) => w.length >= 3 && !stopWords.has(w))
        )
      )
    : [];

  const activeKeywords = isCustomTopic && customKeywords.length > 0 ? customKeywords : defaultRelevanceKeywords;

  let keywordHits = 0;
  activeKeywords.forEach((kw) => {
    if (new RegExp(`\\b${kw}\\b`, 'i').test(lowerText)) {
      keywordHits++;
    }
  });

  let topicRelevanceScore = 0;
  if (keywordHits >= (isCustomTopic ? 3 : 4)) {
    topicRelevanceScore = 3;
  } else if (keywordHits >= 2) {
    topicRelevanceScore = 2;
  } else if (keywordHits >= 1 || (isCustomTopic && wordCount >= minWords)) {
    topicRelevanceScore = 1;
  }

  // 5. Mechanics, Capitalization & Punctuation (Max 3 marks)
  let mechanicsScore = 0;
  const properlyCapitalized = sentences.filter((s) => /^[A-Z]/.test(s)).length;
  const hasPunctuation = /[.!?]/.test(trimmed);

  if (properlyCapitalized >= Math.min(3, sentenceCount) && hasPunctuation && wordCount >= 30) {
    mechanicsScore = 3;
  } else if (properlyCapitalized >= 1 && hasPunctuation) {
    mechanicsScore = 2;
  } else if (wordCount > 0) {
    mechanicsScore = 1;
  }

  const totalScore = Math.min(
    20,
    wordCountScore + structureScore + connectingWordsScore + topicRelevanceScore + mechanicsScore
  );

  // Grade Assignment
  let grade: 'A+' | 'A' | 'B' | 'C' | 'D' = 'C';
  let gradeLabel = 'Good Effort (अच्छा प्रयास!)';
  if (totalScore >= 18) {
    grade = 'A+';
    gradeLabel = 'Exceptional & Fluent (उत्कृष्ट प्रदर्शन!)';
  } else if (totalScore >= 15) {
    grade = 'A';
    gradeLabel = 'Very Good (बहुत अच्छा प्रदर्शन!)';
  } else if (totalScore >= 12) {
    grade = 'B';
    gradeLabel = 'Good Foundation (संतोषजनक कार्य!)';
  } else if (totalScore >= 8) {
    grade = 'C';
    gradeLabel = 'Needs Revision (पुनः अभ्यास करें!)';
  } else {
    grade = 'D';
    gradeLabel = 'Incomplete (अधूरा प्रयास!)';
  }

  // Constructive Feedback
  const strengths: string[] = [];
  const improvements: string[] = [];

  if (wordCount >= minWords && wordCount <= maxWords) {
    strengths.push(`Perfect word limit compliance (${wordCount} words within ${minWords}–${maxWords} range).`);
  } else if (wordCount < minWords) {
    improvements.push(`Paragraph is currently ${wordCount} words. Expand with 2–3 more explanatory sentences to hit the ${minWords}–${maxWords} target.`);
  } else {
    improvements.push(`Paragraph is slightly long (${wordCount} words). Condense minor details to stay within ${minWords}–${maxWords} words.`);
  }

  if (connectingWordsCount >= 3) {
    strengths.push(`Excellent use of transitions: used ${connectingWordsCount} connecting words (${detectedConnectingWords.slice(0, 4).join(', ')}).`);
  } else {
    improvements.push(`Include at least three connecting words (such as "Firstly", "Moreover", "Because", "Therefore", "In conclusion").`);
  }

  if (hasIntroOpener && hasConclusionCloser) {
    strengths.push('Strong three-tier structure with recognizable introductory opening and concluding reflection.');
  } else if (!hasIntroOpener) {
    improvements.push(`Add a clear introductory sentence at the beginning introducing "${topicTitle}".`);
  } else if (!hasConclusionCloser) {
    improvements.push('End your paragraph with a decisive conclusion or final thought summarizing your main point.');
  }

  if (topicRelevanceScore === 3) {
    strengths.push(`High thematic relevance to "${topicTitle}" with strong topic vocabulary.`);
  }

  let hindiSummary = '';
  if (totalScore >= 16) {
    hindiSummary = 'शानदार! आपने विषय, संरचना और connecting words का बहुत प्रभावशाली और सटीक उपयोग किया है।';
  } else if (totalScore >= 12) {
    hindiSummary = 'अच्छा प्रयास! आपके विचार स्पष्ट हैं, बस शब्दों की संख्या और कम से कम 3 connecting words जोड़ने पर ध्यान दें।';
  } else {
    hindiSummary = `अनुच्छेद को 3 भागों (परिचय, मुख्य भाग और निष्कर्ष) में लिखें और ${minWords}–${maxWords} शब्दों के लक्ष्य को पूरा करें।`;
  }

  return {
    totalScore,
    wordCount,
    targetMet: wordCount >= minWords && wordCount <= maxWords,
    scoreBreakdown: {
      wordCountScore,
      structureScore,
      connectingWordsScore,
      topicRelevanceScore,
      mechanicsScore,
    },
    detectedConnectingWords,
    connectingWordsCount,
    sentenceCount,
    feedback: {
      strengths,
      improvements,
      hindiSummary,
    },
    grade,
    gradeLabel,
  };
}

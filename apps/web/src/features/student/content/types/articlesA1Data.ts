// Types only, copied from apps/web/src/features/student/articlesA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface ArticleExample {
  en: string;
  hi: string;
}

export interface ArticleCategory {
  article: string;
  hindiMeaning: string;
  badgeColor: string;
  explanationHi: string;
  words: {
    en: string;
    hi: string;
  }[];
  sentences: {
    en: string;
    hi: string;
  }[];
}

export interface SoundRuleItem {
  phrase: string;
  hindiMeaning: string;
  soundType: 'consonant' | 'vowel';
  ruleHi: string;
}

export interface ArticleComparisonItem {
  article: string;
  whenToUse: string;
  example: string;
  hindiMeaning: string;
}

export interface ArticleQuizQuestion {
  id: number;
  questionEn: string;
  questionHi?: string;
  options: {
    id: string; // 'A' | 'B' | 'C' | 'D'
    text: string;
  }[];
  correctAnswer: string; // 'A' | 'B' | 'C' | 'D'
  explanationEn: string;
  explanationHi: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ArticlesA1DataContent {
  ARTICLES_VIDEO: { title: string; hindiTitle: string; duration: string; instructor: string; videoUrl: string; description: string; };
  ARTICLE_CATEGORIES: ArticleCategory[];
  SOUND_RULES: SoundRuleItem[];
  ARTICLE_COMPARISONS: ArticleComparisonItem[];
  EASY_TRICK: { article: string; meaning: string; condition: string; }[];
  ARTICLES_QUIZ_QUESTIONS: ArticleQuizQuestion[];
}

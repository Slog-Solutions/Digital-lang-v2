/**
 * Where every piece of learning content comes from and which lesson it
 * belongs to. Keys and file names only: no lesson content lives here.
 *
 * Paths are relative to the repository root. A lesson's content is read
 * from one or more sources:
 * - `file`: a data module; each runtime export becomes one block named after
 *   the export (functions are code, not content, and are skipped).
 * - `component` + `constants`: literal constants written inside a lesson
 *   component (top level or inside the component body); they are read with
 *   the TypeScript parser, never executed.
 */

export interface ContentSource {
  file?: string;
  /** Only these exports of `file` (default: every non-function export). */
  exports?: string[];
  component?: string;
  constants?: string[];
  /** Folders (site paths, in the order the screen tries them) for relative media names like "04.mp3". */
  mediaFolders?: { audio?: string[]; image?: string[] };
}

export interface LessonContentDef {
  /** Syllabus node id that owns the content. */
  lessonKey: string;
  /** Other syllabus nodes that show the same content (same screen). */
  sharedBy?: string[];
  sources: ContentSource[];
}

const WEB = 'apps/web/src/features/student/';
const w = (file: string) => WEB + file;
const data = (file: string, exports?: string[]): ContentSource => ({ file: w(file), ...(exports ? { exports } : {}) });
/** Constants that used to be written inside a lesson component; they were moved, unchanged,
 * to content-source/<Component>.content.ts (git-ignored) when the screens switched to the database. */
const inline = (component: string, constants: string[], extra: Partial<ContentSource> = {}): ContentSource => ({
  component: w('content-source/' + component.replace(/\.tsx$/, '.content.ts')),
  constants,
  ...extra,
});

// ------------------------------------------------------------------ languages

export const LANGUAGES = [
  {
    code: 'en',
    slug: 'english',
    name: 'English',
    nativeName: 'English',
    flagCode: 'en',
    description: 'Pre-A1 to C1 English Lab, CEFR skill tracks, listening, pronunciation and quizzes.',
    sortOrder: 0,
  },
  {
    code: 'de',
    slug: 'german',
    name: 'German',
    nativeName: 'Deutsch',
    flagCode: 'de',
    description: 'Structured German syllabus with interactive beginner lessons.',
    sortOrder: 1,
  },
] as const;

export const COURSES = [
  { key: 'english-lab', languageCode: 'en', title: 'English Lab', description: 'The student portal Language Lab syllabus.', isDefault: true, sortOrder: 0 },
  {
    key: 'english-course',
    languageCode: 'en',
    title: 'English Course',
    description: 'The built-in English Course (pronunciation, rhythm, listening, reading, grammar, writing tracks).',
    isDefault: false,
    sortOrder: 1,
  },
  { key: 'german-lab', languageCode: 'de', title: 'German Lab', description: 'The German Language Lab syllabus.', isDefault: true, sortOrder: 0 },
] as const;

// ---------------------------------------------------------------- English Lab

export const ENGLISH_LAB = {
  courseKey: 'english-lab',
  syllabusFile: w('syllabus-data.ts'),
  /** space id -> URL code, kind and CEFR level */
  levels: {
    pre_a1: { code: 'pre-a1', kind: 'CEFR', cefr: 'PRE_A1' },
    '02_level_a1_foundation': { code: 'a1', kind: 'CEFR', cefr: 'A1' },
    '03_level_a2_elementary': { code: 'a2', kind: 'CEFR', cefr: 'A2' },
    '04_level_b1_intermediate': { code: 'b1', kind: 'CEFR', cefr: 'B1' },
    '05_level_b2_upper_intermediate': { code: 'b2', kind: 'CEFR', cefr: 'B2' },
    '06_level_c1_advanced': { code: 'c1', kind: 'CEFR', cefr: 'C1' },
    '07_pronunciation_lab': { code: 'pronunciation-lab', kind: 'SKILL_LAB', cefr: null },
    '08_rhythm_from_rain_land': { code: 'rhythm-lab', kind: 'SKILL_LAB', cefr: null },
    '09_reading_and_listening_lab': { code: 'reading-listening-lab', kind: 'SKILL_LAB', cefr: null },
    '10_grammar_and_test_bank': { code: 'grammar-test-bank', kind: 'ASSESSMENT', cefr: null },
    '13_scores_and_progress': { code: 'scores-progress', kind: 'RESOURCE', cefr: null },
  } as Record<string, { code: string; kind: string; cefr: string | null }>,
  /** Screens LingoWorkspace opens for a node (its is…Lesson checks). */
  renderers: {
    '07_back_chaining': 'BackChainingLessonView',
    '07_word_stress': 'WordPhrasalStressLessonView',
    '07_minimal_pairs': 'MinimalPairsLessonView',
    '07_ipa_alphabet': 'IpaPhonemicLessonView',
    '08_jokes': 'RhythmJokesLessonView',
    '08_poems': 'RhythmPoemsLessonView',
    b2_u01_presentations: 'PresentationLessonView',
    b2_u02_grammar: 'B2GrammarLessonView',
    b2_u03_authentic_listening: 'AuthenticListeningB2LessonView',
    b2_u04_critical_reading: 'CriticalReadingB2LessonView',
    b2_u05_formal_writing: 'FormalWritingB2LessonView',
    b2_u06_connected_speech: 'ConnectedSpeechB2LessonView',
    b2_u07_debates: 'DebatesDiscussionsB2LessonView',
    c1_u01_prof_comm: 'ProfessionalCommC1LessonView',
    c1_u02_adv_vocab: 'AdvVocabC1LessonView',
    c1_u03_adv_listening_reading: 'AdvListeningReadingC1LessonView',
    c1_u04_reports_proposals: 'ReportsProposalsC1LessonView',
    c1_u05_negotiation_debate: 'NegotiationDebateC1LessonView',
    c1_u06_intonation: 'IntonationC1LessonView',
    b1_u01_narration: 'NarrationExperiencesLessonView',
    b1_u03_group_discussion: 'GroupDiscussionLessonView',
    b1_u04_interviews_listening: 'InterviewListeningLessonView',
    b1_u05_reading_comp: 'ReadingComprehensionB1LessonView',
    b1_u06_essay_writing: 'EssayWritingLessonView',
    b1_u07_stress_rhythm: 'StressRhythmLessonView',
    a2_u01_daily_routines: 'DailyRoutinesLessonView',
    a2_verb_and_its_forms: 'VerbFormsLessonView',
    a2_u02_tenses_grammar: 'TensesGrammarLessonView',
    a2_u03_describing_people: 'DescribingPeoplePlacesLessonView',
    a2_u04_shopping_travel: 'ShoppingTravelLessonView',
    a2_u05_conversation_roleplay: 'ConversationRoleplayLessonView',
    a2_u06_listening_reading: 'ListeningReadingLessonView',
    a2_u07_paragraph_writing: 'ParagraphWritingLessonView',
    a2_u08_revision_assessment: 'WritingAssessmentView',
    '10_lis_bank': 'ListeningQuestionBankView',
    '10_rd_bank': 'ReadingQuestionBankView',
    '10_spk_tasks': 'SpeakingAssessmentView',
    '10_vocab_bank': 'VocabularyBankDictionaryView',
    '10_wr_tasks': 'WritingAssessmentView',
    '10_attempt_history': 'AttemptHistoryBankView',
    a1_u04_sp_singular: 'SubjectPronounsA1LessonView',
    a1_u04_sp_plural: 'SubjectPronounsA1LessonView',
    a1_u07_have_has: 'HaveAndHasA1LessonView',
    a1_u06_self_intro: 'FirstConversationsA1LessonView',
    a1_u06_greetings_goodbyes: 'FirstConversationsA1LessonView',
    a1_u06_dialogues: 'FirstConversationsA1LessonView',
    a1_u06_listening_spoken: 'FirstConversationsA1LessonView',
    a1_u10_short_messages: 'ShortMessagesA1LessonView',
    a1_u10_letter_writing: 'LetterWritingA1LessonView',
    a1_u10_sentence_writing: 'SentenceWritingA1LessonView',
    a1_u10_personal_details: 'PersonalDetailsA1LessonView',
    a1_u05_asking_info: 'AskingInfoA1LessonView',
    a1_u05_yes_no_questions: 'YesNoQuestionsA1LessonView',
    a1_u05_what_who_where: 'WhatWhoWhereA1LessonView',
    a1_u07_grammar_practice: 'GrammarPracticeA1LessonView',
    a1_u07_prep_place: 'PrepositionsPlaceA1LessonView',
    a1_u07_basic_adjectives: 'BasicAdjectivesA1LessonView',
    a1_u07_singular_plural: 'SingularPluralA1LessonView',
    a1_u07_there_is_are: 'ThereIsAreA1LessonView',
    a1_u04_am_is_are: 'AmIsAreA1LessonView',
    a1_u04_articles: 'ArticlesA1LessonView',
    a1_u04_demonstratives: 'DemonstrativesA1LessonView',
    a1_u02_interactive_exercises: 'InteractiveExercisesA1LessonView',
    a1_u02_listening_practice: 'ListeningPracticeA1LessonView',
    a1_u02_picture_word_matching: 'PictureWordMatchingLessonView',
    a1_u02_word_recognition: 'WordRecognitionLessonView',
    a1_u02_simple_word_reading: 'SimpleWordReadingLessonView',
    a1_u01_basic_phonics: 'BasicPhonicsLessonView',
    a1_u01_vowels_consonants: 'VowelsConsonantsLessonView',
    a1_u01_letter_names_sounds: 'LetterNamesSoundsLessonView',
    a1_u01_uppercase_lowercase: 'UppercaseLowercaseLessonView',
  } as Record<string, string>,
  /** Renderer for nodes LingoWorkspace draws itself, by action type. */
  actionRenderers: {
    story_reading: 'LingoWorkspace:story_reading',
    sentence_reading: 'LingoWorkspace:sentence_reading',
    read_up_speed_up: 'LingoWorkspace:read_up_speed_up',
    active_listening: 'LingoWorkspace:active_listening',
    tense_wise_quiz: 'LingoWorkspace:tense_wise_quiz',
  } as Record<string, string>,
  content: [
    // Pre-A1 and labs LingoWorkspace draws itself
    {
      lessonKey: 'story_tortoise_and_hare',
      sharedBy: ['story_lion_and_mouse', 'story_thirsty_crow', 'story_boy_cried_wolf', 'story_king_midas'],
      sources: [data('syllabus-data.ts', ['PRE_A1_STORIES'])],
    },
    { lessonKey: '01_pt_reading', sources: [data('syllabus-data.ts', ['SENTENCE_READING_DATA'])] },
    { lessonKey: '09_read_up_speed_up', sources: [data('reading-listening-data.ts', ['READ_UP_SPEED_UP_DATA'])] },
    {
      lessonKey: '09_active_listening',
      sources: [data('reading-listening-data.ts', ['ACTIVE_LISTENING_LAB_DATA']), data('activeListeningExtendedData.ts')],
    },
    { lessonKey: '10_tense_quizzes', sources: [data('syllabus-data.ts', ['TENSE_WISE_QUIZZES_DATA', 'TENSES_DATABASE'])] },
    // A1
    { lessonKey: 'a1_u01_uppercase_lowercase', sources: [data('uppercaseLowercaseData.ts'), inline('UppercaseLowercaseLessonView.tsx', ['QUICK_QUESTIONS'])] },
    { lessonKey: 'a1_u01_letter_names_sounds', sources: [data('letterNamesSoundsData.ts')] },
    {
      lessonKey: 'a1_u01_vowels_consonants',
      sources: [
        data('vowelsConsonantsData.ts'),
        inline('VowelsConsonantsLessonView.tsx', ['VOWEL_PRACTICE_WORDS', 'CONSONANT_PRACTICE_WORDS', 'FILL_BLANK_QUESTIONS']),
      ],
    },
    { lessonKey: 'a1_u01_basic_phonics', sources: [data('basicPhonicsData.ts')] },
    { lessonKey: 'a1_u02_simple_word_reading', sources: [data('simpleWordReadingData.ts')] },
    { lessonKey: 'a1_u02_word_recognition', sources: [data('wordRecognitionData.ts')] },
    { lessonKey: 'a1_u02_picture_word_matching', sources: [data('pictureWordMatchingData.ts')] },
    { lessonKey: 'a1_u02_listening_practice', sources: [data('listeningPracticeA1Data.ts')] },
    { lessonKey: 'a1_u02_interactive_exercises', sources: [data('interactiveExercisesA1Data.ts')] },
    { lessonKey: 'a1_u04_sp_singular', sharedBy: ['a1_u04_sp_plural'], sources: [data('subjectPronounsA1Data.ts')] },
    { lessonKey: 'a1_u04_am_is_are', sources: [data('amIsAreA1Data.ts')] },
    { lessonKey: 'a1_u04_demonstratives', sources: [data('demonstrativesA1Data.ts')] },
    { lessonKey: 'a1_u04_articles', sources: [data('articlesA1Data.ts')] },
    { lessonKey: 'a1_u05_what_who_where', sources: [data('whatWhoWhereA1Data.ts')] },
    { lessonKey: 'a1_u05_yes_no_questions', sources: [data('yesNoQuestionsA1Data.ts')] },
    { lessonKey: 'a1_u05_asking_info', sources: [data('askingInfoA1Data.ts')] },
    {
      lessonKey: 'a1_u06_self_intro',
      sharedBy: ['a1_u06_greetings_goodbyes', 'a1_u06_dialogues', 'a1_u06_listening_spoken'],
      sources: [inline('FirstConversationsA1LessonView.tsx', ['LESSON_CONFIGS'])],
    },
    { lessonKey: 'a1_u07_have_has', sources: [data('haveAndHasA1Data.ts')] },
    { lessonKey: 'a1_u07_there_is_are', sources: [data('thereIsAreA1Data.ts')] },
    { lessonKey: 'a1_u07_singular_plural', sources: [data('singularPluralA1Data.ts')] },
    { lessonKey: 'a1_u07_basic_adjectives', sources: [data('basicAdjectivesA1Data.ts')] },
    { lessonKey: 'a1_u07_prep_place', sources: [data('prepositionsPlaceA1Data.ts')] },
    { lessonKey: 'a1_u07_grammar_practice', sources: [data('grammarPracticeA1Data.ts')] },
    {
      lessonKey: 'a1_u10_letter_writing',
      sources: [
        inline('LetterWritingA1LessonView.tsx', [
          'FORMAL_LETTER_EXAMPLES',
          'FORMAL_FORMAT_STEPS',
          'INFORMAL_LETTER_EXAMPLES',
          'INFORMAL_FORMAT_STEPS',
          'SAMPLE_FORMAL_LETTER',
          'SAMPLE_INFORMAL_LETTER',
          'DIFFERENCE_ROWS',
          'VOCABULARY_ITEMS',
          'QUIZ_QUESTIONS',
        ]),
      ],
    },
    { lessonKey: 'a1_u10_sentence_writing', sources: [data('sentenceWritingA1Data.ts')] },
    {
      lessonKey: 'a1_u10_personal_details',
      sources: [inline('PersonalDetailsA1LessonView.tsx', ['PERSONAL_DETAILS_ITEMS', 'INTRO_SENTENCES', 'PRACTICE_QUESTIONS', 'SPEAKING_POINTS'])],
    },
    {
      lessonKey: 'a1_u10_short_messages',
      sources: [
        inline('ShortMessagesA1LessonView.tsx', ['MESSAGE_TYPES', 'FORMAT_PARTS', 'MODEL_EXAMPLES', 'PRACTICE_EXERCISES', 'IMPORTANT_TIPS', 'QUIZ_QUESTIONS']),
      ],
    },
    // A2
    { lessonKey: 'a2_u01_daily_routines', sources: [data('dailyRoutinesData.ts')] },
    { lessonKey: 'a2_verb_and_its_forms', sources: [data('verbFormsData.ts')] },
    { lessonKey: 'a2_u02_tenses_grammar', sources: [data('tensesGrammarData.ts')] },
    { lessonKey: 'a2_u03_describing_people', sources: [data('describingPeoplePlacesData.ts')] },
    { lessonKey: 'a2_u04_shopping_travel', sources: [data('shoppingTravelData.ts')] },
    { lessonKey: 'a2_u05_conversation_roleplay', sources: [data('conversationRoleplayData.ts')] },
    { lessonKey: 'a2_u06_listening_reading', sources: [data('listeningReadingData.ts')] },
    { lessonKey: 'a2_u07_paragraph_writing', sources: [data('paragraphWritingData.ts')] },
    // B1
    { lessonKey: 'b1_u01_narration', sources: [data('narrationExperiencesData.ts')] },
    { lessonKey: 'b1_u03_group_discussion', sources: [data('groupDiscussionData.ts'), inline('GroupDiscussionLessonView.tsx', ['targetPhrases', 'tips'])] },
    { lessonKey: 'b1_u04_interviews_listening', sources: [data('interviewListeningData.ts')] },
    { lessonKey: 'b1_u05_reading_comp', sources: [data('readingComprehensionB1Data.ts')] },
    { lessonKey: 'b1_u06_essay_writing', sources: [data('essayWritingB1Data.ts')] },
    { lessonKey: 'b1_u07_stress_rhythm', sources: [data('stressRhythmB1Data.ts')] },
    // B2
    { lessonKey: 'b2_u01_presentations', sources: [data('presentationB2Data.ts')] },
    { lessonKey: 'b2_u02_grammar', sources: [data('b2GrammarData.ts')] },
    { lessonKey: 'b2_u03_authentic_listening', sources: [data('authenticListeningB2Data.ts')] },
    { lessonKey: 'b2_u04_critical_reading', sources: [data('criticalReadingB2Data.ts')] },
    { lessonKey: 'b2_u05_formal_writing', sources: [data('formalWritingB2Data.ts')] },
    { lessonKey: 'b2_u06_connected_speech', sources: [data('connectedSpeechB2Data.ts')] },
    { lessonKey: 'b2_u07_debates', sources: [data('debatesDiscussionsB2Data.ts')] },
    // C1
    { lessonKey: 'c1_u01_prof_comm', sources: [data('professionalCommC1Data.ts')] },
    { lessonKey: 'c1_u02_adv_vocab', sources: [data('advVocabC1Data.ts')] },
    { lessonKey: 'c1_u03_adv_listening_reading', sources: [data('advListeningReadingC1Data.ts'), data('hollywoodReadingC1Data.ts')] },
    { lessonKey: 'c1_u04_reports_proposals', sources: [data('reportsProposalsC1Data.ts'), inline('ReportsProposalsC1LessonView.tsx', ['c1VocabWords'])] },
    { lessonKey: 'c1_u05_negotiation_debate', sources: [data('negotiationDebateC1Data.ts')] },
    { lessonKey: 'c1_u06_intonation', sources: [data('intonationC1Data.ts')] },
    // Pronunciation and rhythm labs
    {
      lessonKey: '07_ipa_alphabet',
      sources: [inline('IpaPhonemicLessonView.tsx', ['ipaExamples', 'vowelSounds', 'consonantSounds', 'diphthongSounds'])],
    },
    {
      lessonKey: '07_minimal_pairs',
      sources: [inline('MinimalPairsLessonView.tsx', ['vowelPairs', 'consonantPairs', 'importanceItems', 'classroomPracticeList'])],
    },
    {
      lessonKey: '07_word_stress',
      sources: [inline('WordPhrasalStressLessonView.tsx', ['wordStressExamples', 'phrasalStressExamples', 'differenceItems', 'quickDrillItems'])],
    },
    {
      lessonKey: '07_back_chaining',
      sources: [
        inline('BackChainingLessonView.tsx', ['ex1Steps', 'ex2Steps', 'ex3Steps', 'pronunciationPracticeItems', 'importanceList', 'classroomPracticeList']),
      ],
    },
    { lessonKey: '08_jokes', sources: [inline('RhythmJokesLessonView.tsx', ['JOKES_DATA'])] },
    { lessonKey: '08_poems', sources: [inline('RhythmPoemsLessonView.tsx', ['POEMS_COLLECTION'])] },
    // Grammar & Test Bank
    { lessonKey: '10_vocab_bank', sources: [inline('VocabularyBankDictionaryView.tsx', ['CURATED_EXPLORER_WORDS', 'QUICK_TOPICS'])] },
    { lessonKey: '10_lis_bank', sources: [data('listeningQuestionBankData.ts')] },
    { lessonKey: '10_rd_bank', sources: [data('readingQuestionBankData.ts')] },
    { lessonKey: '10_spk_tasks', sources: [data('speakingAssessmentData.ts'), inline('SpeakingAssessmentView.tsx', ['tips'])] },
    { lessonKey: '10_wr_tasks', sharedBy: ['a2_u08_revision_assessment'], sources: [data('writingAssessmentData.ts')] },
  ] as LessonContentDef[],
  /** Exports deliberately left in the source files. */
  skippedExports: {
    [w('syllabus-data.ts')]: ['STUDENT_SCORE_RECORDS (sample score history, not learning content)'],
  } as Record<string, string[]>,
};

// ----------------------------------------------------------------- German Lab

const GERMAN_AUDIO = (folder: string) => ({ audio: [`/assets/${folder}/audio/`, '/assets/audio/'] });

export const GERMAN_LAB = {
  courseKey: 'german-lab',
  syllabusFile: w('german-syllabus-data.ts'),
  /** Images the syllabus file imports through the bundler, copied to this site folder. */
  importedAssetFolder: 'apps/web/src/assets/german/',
  importedAssetSitePath: '/assets/german/',
  levels: {
    '00_COURSE_INTRODUCTION': { code: 'introduction', kind: 'INTRO', cefr: null },
    '01_A1_BEGINNER': { code: 'a1', kind: 'CEFR', cefr: 'A1' },
    '02_A2_ELEMENTARY': { code: 'a2', kind: 'CEFR', cefr: 'A2' },
    '03_B1_INTERMEDIATE': { code: 'b1', kind: 'CEFR', cefr: 'B1' },
    '04_B2_UPPER_INTERMEDIATE': { code: 'b2', kind: 'CEFR', cefr: 'B2' },
    '05_C1_ADVANCED': { code: 'c1', kind: 'CEFR', cefr: 'C1' },
    '06_C2_PROFICIENCY': { code: 'c2', kind: 'CEFR', cefr: 'C2' },
    '07_GENERAL_LANGUAGE_RESOURCES': { code: 'resources', kind: 'RESOURCE', cefr: null },
    '08_EXAM_PREPARATION': { code: 'exam-preparation', kind: 'ASSESSMENT', cefr: null },
    '09_MEDIA_LIBRARY': { code: 'media-library', kind: 'RESOURCE', cefr: null },
    '10_TEACHER_RESOURCES': { code: 'teacher-resources', kind: 'RESOURCE', cefr: null },
    '11_STUDENT_RESOURCES': { code: 'student-resources', kind: 'RESOURCE', cefr: null },
  } as Record<string, { code: string; kind: string; cefr: string | null }>,
  content: [
    {
      lessonKey: '01__01_Alphabet_and_Pronunciation',
      sources: [inline('GermanAlphabetWidget.tsx', ['GERMAN_ALPHABET_DATA'], { mediaFolders: { audio: ['/assets/audio/'] } })],
    },
    {
      lessonKey: '01__02_Greetings_and_Basic_Expressions',
      sources: [
        inline('GermanGreetingsLessonView.tsx', ['GREETINGS_ROWS', 'SHORTENED_GREETINGS', 'YES_NO_ROWS', 'FOOD_CARDS', 'PLEASE_THANK_ROWS'], {
          mediaFolders: GERMAN_AUDIO('german-greetings'),
        }),
      ],
    },
    {
      lessonKey: '01__03_Self_Introduction',
      sources: [
        inline('GermanSelfIntroLessonView.tsx', ['SEIN_ROWS', 'HEISSEN_ROWS', 'KOMMEN_ROWS', 'GERN_EXAMPLES', 'JENS_ATTRIBUTES', 'LADIES_DATES'], {
          mediaFolders: GERMAN_AUDIO('german-self-intro'),
        }),
      ],
    },
    {
      lessonKey: '01__04_Numbers_Dates_and_Time',
      sources: [
        inline(
          'GermanNumbersLessonView.tsx',
          ['NUMBERS_0_10', 'NUMBERS_11_19', 'NUMBERS_TENS', 'NUMBERS_COMPOUND', 'NUMBERS_HUNDREDS', 'NUMBERS_THOUSANDS', 'NUMBERS_LARGE', 'BASEMENT_ITEMS'],
          {
            mediaFolders: {
              audio: [
                '/assets/german-numbers/audio/lessons/14/',
                '/assets/german-numbers/audio/14/',
                '/assets/german-numbers/audio/',
                '/assets/audio/lessons/14/',
              ],
            },
          },
        ),
      ],
    },
    {
      lessonKey: '01__07_German_Nouns_and_Gender',
      sources: [
        inline('GermanNounsLessonView.tsx', ['GENDER_INTRO_ROWS', 'MASCULINE_CARDS', 'FEMININE_CARDS', 'NEUTRAL_CARDS', 'PLURAL_CARDS', 'PLURAL_GROUPS'], {
          mediaFolders: {
            audio: ['/assets/german-nouns/audio/', '/assets/audio/'],
            // the screen loads card images from these folders (the files are actually under pictures/)
            image: ['/assets/german-nouns/images/', '/assets/german-numbers/images/'],
          },
        }),
      ],
    },
  ] as LessonContentDef[],
};

// ------------------------------------------------------------- English Course

export const ENGLISH_COURSE = {
  courseKey: 'english-course',
  catalogFile: 'apps/server/src/modules/english-course/catalog/index.ts',
};

// ---------------------------------------------------------------- Assessments

export const ASSESSMENTS = [
  { languageCode: 'en', key: 'en-pre-a1-placement-reading', title: 'Pre-A1 Placement: 60 Progressive Sentences', kind: 'placement', courseKey: 'english-lab', lessonKey: '01_pt_reading' },
  { languageCode: 'en', key: 'en-tense-wise-quizzes', title: 'Tense Wise Quizzes (50 Diagnostic MCQs)', kind: 'question-bank', courseKey: 'english-lab', lessonKey: '10_tense_quizzes' },
  { languageCode: 'en', key: 'en-listening-question-bank', title: 'Listening Question Bank', kind: 'question-bank', courseKey: 'english-lab', lessonKey: '10_lis_bank' },
  { languageCode: 'en', key: 'en-reading-question-bank', title: 'Reading Question Bank', kind: 'question-bank', courseKey: 'english-lab', lessonKey: '10_rd_bank' },
  { languageCode: 'en', key: 'en-speaking-assessment-tasks', title: 'Speaking Assessment Tasks', kind: 'speaking-tasks', courseKey: 'english-lab', lessonKey: '10_spk_tasks' },
  { languageCode: 'en', key: 'en-writing-assessment-tasks', title: 'Writing Assessment Tasks', kind: 'writing-tasks', courseKey: 'english-lab', lessonKey: '10_wr_tasks' },
  { languageCode: 'en', key: 'en-a2-revision-assessment', title: 'A2 Revision and Assessment', kind: 'unit-test', courseKey: 'english-lab', lessonKey: 'a2_u08_revision_assessment' },
] as const;

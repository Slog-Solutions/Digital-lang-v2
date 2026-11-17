import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  Search,
  Volume2,
  BookOpen,
  Sparkles,
  Clock,
  RotateCcw,
  CheckCircle2,
  HelpCircle,
  X,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  Database,
  Layers,
  Award,
  BookCheck,
  Info,
} from 'lucide-react';
import type { DictionaryLookupResult, DictionaryEntry } from '@lab/shared';
import { stationApi } from '../../lib/station-api';

interface VocabularyBankDictionaryViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  studentId?: string;
  studentName?: string;
  stationToken?: string | null;
}

interface CuratedWord {
  word: string;
  pos: string;
  definition: string;
  example: string;
  level: string;
}

// High-frequency curated starter words
const CURATED_EXPLORER_WORDS: CuratedWord[] = [
  {
    word: 'resilience',
    pos: 'noun',
    definition: 'The capacity to recover quickly from difficulties; toughness or elasticity.',
    example: 'Her remarkable resilience helped the team overcome every obstacle.',
    level: 'B2 Academic',
  },
  {
    word: 'eloquent',
    pos: 'adjective',
    definition: 'Fluent or persuasive in speaking or writing; clearly expressing feelings.',
    example: 'The student gave an eloquent presentation to the entire class.',
    level: 'B2 Advanced',
  },
  {
    word: 'magnificent',
    pos: 'adjective',
    definition: 'Impressively beautiful, elaborate, or extravagant; striking.',
    example: 'The view of the Himalayas was truly magnificent in the morning light.',
    level: 'B1 Intermediate',
  },
  {
    word: 'persevere',
    pos: 'verb',
    definition: 'Continue in a course of action even in the face of difficulty or with little prospect of success.',
    example: 'If you persevere through daily practice, speaking English becomes natural.',
    level: 'B2 Academic',
  },
  {
    word: 'diligent',
    pos: 'adjective',
    definition: 'Having or showing care and conscientiousness in one’s work or duties.',
    example: 'He is a diligent student who practices pronunciation every afternoon.',
    level: 'B1 Intermediate',
  },
  {
    word: 'collaborate',
    pos: 'verb',
    definition: 'Work jointly on an activity or project to produce or create something.',
    example: 'The soldiers collaborated effectively during the communications exercise.',
    level: 'B1 Core',
  },
  {
    word: 'courageous',
    pos: 'adjective',
    definition: 'Not deterred by danger or pain; brave and resolute.',
    example: 'The team made a courageous decision during the emergency drill.',
    level: 'A2 Foundation',
  },
  {
    word: 'knowledge',
    pos: 'noun',
    definition: 'Facts, information, and skills acquired through experience or education.',
    example: 'Reading books is the most effective way to expand your practical knowledge.',
    level: 'A2 Foundation',
  },
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const QUICK_TOPICS = [
  { label: '🌟 Word of the Day', query: 'resilience' },
  { label: '🎓 Academic Verbs', query: 'analyze' },
  { label: '💡 Innovation & Tech', query: 'technology' },
  { label: '🤝 Leadership & Duty', query: 'integrity' },
  { label: '🌿 Nature & Science', query: 'environment' },
  { label: '🗣️ Communication', query: 'dialogue' },
];

export function VocabularyBankDictionaryView({
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
  stationToken,
}: VocabularyBankDictionaryViewProps) {
  // Search state
  const [searchQuery, setSearchQuery] = useState('resilience');
  const [activeWord, setActiveWord] = useState<DictionaryLookupResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isSuggestOpen, setIsSuggestOpen] = useState(false);
  const [searchMode, setSearchMode] = useState<'headword' | 'definition'>('headword');

  // History & Bookmarks
  const [searchHistory, setSearchHistory] = useState<string[]>([
    'resilience',
    'eloquent',
    'collaborate',
    'diligent',
  ]);
  const [savedWords, setSavedWords] = useState<string[]>(['resilience', 'eloquent']);

  // TTS audio speed
  const [audioSpeed, setAudioSpeed] = useState<number>(1.0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Tab view: Dictionary Explorer vs Mini Quiz
  const [viewTab, setViewTab] = useState<'explorer' | 'quiz' | 'browse'>('explorer');

  // Mini quiz state
  const [quizScore, setQuizScore] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState<string | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const suggestTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Perform dictionary lookup from database
  const performLookup = useCallback(
    async (wordToLookup: string) => {
      const trimmed = wordToLookup.trim();
      if (!trimmed) return;

      setIsLoading(true);
      setErrorMessage(null);
      setIsSuggestOpen(false);

      try {
        const result = await stationApi.dictionaryLookup(stationToken ?? null, trimmed);
        setActiveWord(result);

        if (result.found) {
          setSearchHistory((prev) => {
            const next = prev.filter((w) => w.toLowerCase() !== trimmed.toLowerCase());
            return [trimmed, ...next].slice(0, 12);
          });
        }
      } catch (err: any) {
        console.error('Dictionary lookup error:', err);
        setErrorMessage(
          err?.message || 'Could not fetch definition from database. Please check connection.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [stationToken]
  );

  // Initial lookup on mount
  useEffect(() => {
    void performLookup('resilience');
  }, [performLookup]);

  // Handle live suggestions
  const handleInputChange = (val: string) => {
    setSearchQuery(val);
    if (suggestTimerRef.current) clearTimeout(suggestTimerRef.current);

    const trimmed = val.trim();
    if (!trimmed || trimmed.length < 2) {
      setSuggestions([]);
      setIsSuggestOpen(false);
      return;
    }

    suggestTimerRef.current = setTimeout(async () => {
      try {
        if (searchMode === 'headword') {
          const list = await stationApi.dictionarySuggest(stationToken ?? null, trimmed, 8);
          setSuggestions(list);
          setIsSuggestOpen(list.length > 0);
        } else {
          const list = await stationApi.dictionarySearch(stationToken ?? null, trimmed, 8);
          setSuggestions(list);
          setIsSuggestOpen(list.length > 0);
        }
      } catch {
        setSuggestions([]);
        setIsSuggestOpen(false);
      }
    }, 150);
  };

  // Text to speech
  const speakWord = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setIsPlayingAudio(true);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = audioSpeed;
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    window.speechSynthesis.speak(utterance);
  };

  const toggleBookmark = (word: string) => {
    setSavedWords((prev) =>
      prev.includes(word) ? prev.filter((w) => w !== word) : [...prev, word]
    );
  };

  // Curated 5-question mini quiz data
  const QUIZ_ITEMS = [
    {
      word: 'Resilience',
      question: 'What is the most accurate definition of "Resilience"?',
      options: [
        'The capacity to recover quickly from difficulties and adapt to hardship',
        'The ability to run fast in a sports competition',
        'A formal agreement between two nations',
        'A device used to measure atmospheric pressure',
      ],
      correct: 'The capacity to recover quickly from difficulties and adapt to hardship',
      explanation:
        'Resilience is the psychological and physical strength to rebound from adversity.',
    },
    {
      word: 'Eloquent',
      question: 'A speaker who is "eloquent" is known for being:',
      options: [
        'Hesitant and slow in conversation',
        'Fluent, articulate, and persuasive in speech or writing',
        'Extremely quiet and shy in public gatherings',
        'Unable to organize clear arguments',
      ],
      correct: 'Fluent, articulate, and persuasive in speech or writing',
      explanation:
        'Eloquent describes language that is powerfully expressive and graceful.',
    },
    {
      word: 'Diligent',
      question: 'A "diligent" student is one who:',
      options: [
        'Rarely attends lectures and skips study time',
        'Works with steady, conscientious care and persistent effort',
        'Acts impulsively without considering the outcome',
        'Frequently changes their major subject',
      ],
      correct: 'Works with steady, conscientious care and persistent effort',
      explanation:
        'Diligent signifies persevering application and meticulous attention to detail.',
    },
    {
      word: 'Collaborate',
      question: 'When multiple individuals "collaborate", they:',
      options: [
        'Work together jointly towards a common goal',
        'Argue intensely over petty differences',
        'Perform identical tasks in complete isolation',
        'Cancel their collective membership',
      ],
      correct: 'Work together jointly towards a common goal',
      explanation:
        'Collaborate originates from Latin "collaborare", meaning to work together.',
    },
    {
      word: 'Persevere',
      question: 'To "persevere" in an endeavor means to:',
      options: [
        'Surrender immediately when obstacles appear',
        'Continue steadfastly despite obstacles, fatigue, or delays',
        'Delay starting work until conditions are ideal',
        'Avoid taking any calculated initiative',
      ],
      correct: 'Continue steadfastly despite obstacles, fatigue, or delays',
      explanation:
        'Persevere implies enduring determination in the pursuit of a worthy goal.',
    },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f8f9fb] text-[#202438] overflow-hidden">
      {/* ── TOP HEADER ── */}
      <header className="bg-white border-b border-[#e7e9ef] px-6 py-4 flex items-center justify-between shrink-0 shadow-2xs">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="flex items-center gap-2 rounded-xl border border-[#e7e9ef] bg-[#f8f9fb] px-3.5 py-2 text-xs font-bold text-[#4c5166] hover:bg-[#eeedff] hover:text-[#5555d9] transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Dashboard</span>
          </button>

          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eeedff] text-[#5555d9]">
                <BookOpen className="h-4 w-4" />
              </div>
              <h1 className="text-base font-extrabold text-[#111322] tracking-tight">
                Vocabulary Question Bank & Dictionary
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Database (135,275 Words)
              </span>
            </div>
            <p className="text-xs text-[#73798b] mt-0.5">
              Open English WordNet lexical repository · Senses, synonyms, definitions, and audio pronunciation
            </p>
          </div>
        </div>

        {/* View Switcher Tabs & Audio Speed */}
        <div className="flex items-center gap-3">
          {/* Audio rate toggle */}
          <div className="flex items-center gap-1 bg-[#f1f3f7] p-1 rounded-xl border border-[#e2e5ec]">
            <button
              type="button"
              onClick={() => setAudioSpeed(0.75)}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                audioSpeed === 0.75 ? 'bg-white text-[#5555d9] shadow-2xs' : 'text-[#73798b]'
              }`}
            >
              Slow 0.75x
            </button>
            <button
              type="button"
              onClick={() => setAudioSpeed(1.0)}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                audioSpeed === 1.0 ? 'bg-white text-[#5555d9] shadow-2xs' : 'text-[#73798b]'
              }`}
            >
              Normal 1.0x
            </button>
          </div>

          {/* Tab buttons */}
          <div className="flex items-center bg-[#f1f3f7] p-1 rounded-xl border border-[#e2e5ec]">
            <button
              type="button"
              onClick={() => setViewTab('explorer')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                viewTab === 'explorer'
                  ? 'bg-[#5555d9] text-white shadow-2xs'
                  : 'text-[#62687f] hover:text-[#202438]'
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              <span>Lexicon Search</span>
            </button>
            <button
              type="button"
              onClick={() => setViewTab('browse')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                viewTab === 'browse'
                  ? 'bg-[#5555d9] text-white shadow-2xs'
                  : 'text-[#62687f] hover:text-[#202438]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Browse A-Z</span>
            </button>
            <button
              type="button"
              onClick={() => setViewTab('quiz')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                viewTab === 'quiz'
                  ? 'bg-[#5555d9] text-white shadow-2xs'
                  : 'text-[#62687f] hover:text-[#202438]'
              }`}
            >
              <BookCheck className="h-3.5 w-3.5" />
              <span>Diagnostic Quiz ({quizScore}/5)</span>
            </button>
          </div>

          {onSaveAndExit && (
            <button
              type="button"
              onClick={onSaveAndExit}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors shadow-2xs shrink-0 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Save &amp; Exit</span>
            </button>
          )}
        </div>
      </header>

      {/* ── MAIN CONTENT AREA ── */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
        {/* ── SEARCH BANNER & CONTROLS ── */}
        <div className="bg-white rounded-2xl border border-[#e7e9ef] p-5 shadow-xs relative">
          <div className="flex flex-col md:flex-row items-center gap-3">
            {/* Search Input Box */}
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#8c93a8] pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    void performLookup(searchQuery);
                  }
                }}
                placeholder="Search any English word in database (e.g., resilience, apple, analyze, study)..."
                className="w-full h-12 pl-11 pr-24 rounded-xl border border-[#d8dce6] bg-[#f8f9fb] text-sm font-semibold text-[#1f2336] focus:bg-white focus:border-[#5555d9] focus:ring-3 focus:ring-[#eeedff] transition-all outline-hidden"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSuggestions([]);
                    setIsSuggestOpen(false);
                    inputRef.current?.focus();
                  }}
                  className="absolute right-24 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#8c93a8] hover:text-[#202438] hover:bg-[#eaedf5] transition-all"
                  title="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              {/* Submit button inside input */}
              <button
                type="button"
                onClick={() => void performLookup(searchQuery)}
                disabled={isLoading}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 rounded-lg bg-[#5555d9] text-white text-xs font-bold hover:bg-[#4343c4] active:scale-95 transition-all shadow-xs disabled:opacity-50"
              >
                {isLoading ? 'Searching...' : 'Search'}
              </button>

              {/* Real-time suggestions dropdown */}
              {isSuggestOpen && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-[52px] z-30 bg-white border border-[#d8dce6] rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3.5 py-2 bg-[#f8f9fb] border-b border-[#e7e9ef] text-[11px] font-bold text-[#73798b] uppercase tracking-wider flex items-center justify-between">
                    <span>Database Suggestions</span>
                    <span>{suggestions.length} matches</span>
                  </div>
                  <ul className="max-h-60 overflow-y-auto divide-y divide-[#f1f3f7]">
                    {suggestions.map((sug) => (
                      <li key={sug}>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery(sug);
                            void performLookup(sug);
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#2b2f42] hover:bg-[#eeedff] hover:text-[#5555d9] flex items-center justify-between transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <Search className="h-3.5 w-3.5 text-[#8c93a8]" />
                            <span className="font-bold">{sug}</span>
                          </span>
                          <span className="text-[11px] text-[#8c93a8]">Look up &rarr;</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Mode switch */}
            <div className="flex items-center gap-1.5 shrink-0 bg-[#f1f3f7] p-1 rounded-xl border border-[#e2e5ec]">
              <button
                type="button"
                onClick={() => setSearchMode('headword')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  searchMode === 'headword'
                    ? 'bg-white text-[#5555d9] shadow-2xs'
                    : 'text-[#73798b] hover:text-[#202438]'
                }`}
                title="Search base words and inflected forms"
              >
                Headword Search
              </button>
              <button
                type="button"
                onClick={() => setSearchMode('definition')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  searchMode === 'definition'
                    ? 'bg-white text-[#5555d9] shadow-2xs'
                    : 'text-[#73798b] hover:text-[#202438]'
                }`}
                title="Search full-text definitions"
              >
                Definition Search
              </button>
            </div>
          </div>

          {/* Quick topic pills */}
          <div className="mt-3 flex flex-wrap items-center gap-2 pt-3 border-t border-[#f1f3f7]">
            <span className="text-[11px] font-bold text-[#8c93a8] uppercase tracking-wider mr-1">
              Curated Topics:
            </span>
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic.label}
                type="button"
                onClick={() => {
                  setSearchQuery(topic.query);
                  void performLookup(topic.query);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#f4f5f8] text-[#494e63] hover:bg-[#eeedff] hover:text-[#5555d9] text-xs font-semibold transition-all border border-[#e6e9f0]"
              >
                {topic.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── TAB 1: LEXICON EXPLORER VIEW ── */}
        {viewTab === 'explorer' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* LEFT / CENTER: Active Definition Result (2 cols) */}
            <div className="lg:col-span-2 flex flex-col gap-5">
              {isLoading && (
                <div className="bg-white rounded-2xl border border-[#e7e9ef] p-12 text-center flex flex-col items-center justify-center gap-3">
                  <div className="h-10 w-10 border-4 border-[#5555d9] border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm font-bold text-[#202438]">
                    Querying Open English WordNet database...
                  </p>
                  <p className="text-xs text-[#8c93a8]">
                    Looking up headwords, parts of speech, and semantic relations
                  </p>
                </div>
              )}

              {errorMessage && !isLoading && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-red-800">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <span>Lookup Error</span>
                  </h3>
                  <p className="text-xs mt-1 text-red-700">{errorMessage}</p>
                </div>
              )}

              {activeWord && !isLoading && activeWord.found && (
                <div className="bg-white rounded-2xl border border-[#e7e9ef] p-6 shadow-xs flex flex-col gap-6">
                  {/* Word Header */}
                  <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#f1f3f7]">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-3xl font-black text-[#111322] tracking-tight capitalize">
                          {activeWord.headword}
                        </h2>

                        {/* Speech Pronunciation Button */}
                        <button
                          type="button"
                          onClick={() => speakWord(activeWord.headword || activeWord.query)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                            isPlayingAudio
                              ? 'bg-[#5555d9] text-white border-[#5555d9] shadow-xs animate-pulse'
                              : 'bg-[#eeedff] text-[#5555d9] border-[#d8d6fc] hover:bg-[#5555d9] hover:text-white'
                          }`}
                          title="Listen to native audio pronunciation"
                        >
                          <Volume2 className="h-4 w-4" />
                          <span>Pronounce ({audioSpeed}x)</span>
                        </button>

                        {/* Favorite / Bookmark toggle */}
                        <button
                          type="button"
                          onClick={() => toggleBookmark(activeWord.headword || activeWord.query)}
                          className={`p-2 rounded-xl border transition-all ${
                            savedWords.includes(activeWord.headword || activeWord.query)
                              ? 'bg-amber-50 text-amber-600 border-amber-200'
                              : 'bg-[#f8f9fb] text-[#8c93a8] border-[#e7e9ef] hover:text-amber-600'
                          }`}
                          title="Save to My Words"
                        >
                          {savedWords.includes(activeWord.headword || activeWord.query) ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {/* Resolved inflection notice if applicable */}
                      {activeWord.resolvedFrom && (
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
                          <Info className="h-3.5 w-3.5" />
                          <span>
                            Derived from form: <strong>&ldquo;{activeWord.resolvedFrom}&rdquo;</strong> &rarr; Base form: <strong>&ldquo;{activeWord.headword}&rdquo;</strong>
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Entry Badge */}
                    <span className="shrink-0 rounded-xl bg-[#f4f5f8] border border-[#e2e5ec] px-3 py-1 text-xs font-extrabold text-[#4f556b]">
                      {activeWord.entries.length} Part{activeWord.entries.length > 1 ? 's' : ''} of Speech
                    </span>
                  </div>

                  {/* Entries grouped by Part of Speech */}
                  <div className="flex flex-col gap-6">
                    {activeWord.entries.map((entry: DictionaryEntry, entryIdx: number) => (
                      <div
                        key={`${entry.pos}-${entryIdx}`}
                        className="rounded-xl border border-[#eceef4] bg-[#fafbfc] p-5 flex flex-col gap-4"
                      >
                        {/* Part of Speech Label */}
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
                              entry.pos === 'noun'
                                ? 'bg-sky-100 text-sky-800 border border-sky-200'
                                : entry.pos === 'verb'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : entry.pos === 'adj'
                                ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {entry.pos === 'adj'
                              ? 'Adjective'
                              : entry.pos === 'adv'
                              ? 'Adverb'
                              : entry.pos}
                          </span>
                          <span className="text-xs text-[#8c93a8] font-semibold">
                            {entry.senses.length} definition{entry.senses.length > 1 ? 's' : ''}
                          </span>
                        </div>

                        {/* Senses list */}
                        <div className="flex flex-col gap-3.5 divide-y divide-[#eceef4]">
                          {entry.senses.map((sense, senseIdx) => (
                            <div
                              key={senseIdx}
                              className={`flex flex-col gap-2 ${senseIdx > 0 ? 'pt-3.5' : ''}`}
                            >
                              <div className="flex items-start gap-2.5">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#5555d9] text-white text-[11px] font-bold mt-0.5">
                                  {senseIdx + 1}
                                </span>
                                <p className="text-sm font-semibold text-[#202438] leading-relaxed">
                                  {sense.definition}
                                </p>
                              </div>

                              {/* Example usage if available */}
                              {sense.example && (
                                <div className="ml-7 rounded-lg bg-white border border-[#e8ebf2] p-2.5 text-xs text-[#4b5166] italic">
                                  <span className="font-bold text-[#5555d9] not-italic mr-1.5">
                                    Example:
                                  </span>
                                  &ldquo;{sense.example}&rdquo;
                                </div>
                              )}

                              {/* Synonyms tags */}
                              {sense.synonyms && sense.synonyms.length > 0 && (
                                <div className="ml-7 flex flex-wrap items-center gap-1.5 mt-1">
                                  <span className="text-[11px] font-bold text-[#8c93a8] uppercase">
                                    Synonyms:
                                  </span>
                                  {sense.synonyms.map((syn) => (
                                    <button
                                      key={syn}
                                      type="button"
                                      onClick={() => {
                                        setSearchQuery(syn);
                                        void performLookup(syn);
                                      }}
                                      className="px-2 py-0.5 rounded-md bg-white border border-[#d8dce6] text-[11px] font-bold text-[#5555d9] hover:bg-[#5555d9] hover:text-white transition-all shadow-2xs"
                                    >
                                      {syn}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Attribution tag */}
                  <div className="pt-4 border-t border-[#f1f3f7] flex items-center justify-between text-[11px] text-[#8c93a8]">
                    <span>{activeWord.attribution}</span>
                    <button
                      type="button"
                      onClick={() => setViewTab('quiz')}
                      className="font-bold text-[#5555d9] hover:underline flex items-center gap-1"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Take Diagnostic Quiz on this Word</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Not Found View */}
              {activeWord && !isLoading && !activeWord.found && (
                <div className="bg-white rounded-2xl border border-[#e7e9ef] p-8 text-center flex flex-col items-center justify-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
                    <HelpCircle className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-bold text-[#202438]">
                    Word &ldquo;{activeWord.query}&rdquo; not found
                  </h3>
                  <p className="text-xs text-[#73798b] max-w-md">
                    We could not find an exact match in the dictionary database. Check spelling or try one of the suggestions below.
                  </p>

                  {/* Did you mean suggestions */}
                  {activeWord.suggestions && activeWord.suggestions.length > 0 && (
                    <div className="mt-4 flex flex-col items-center gap-2">
                      <span className="text-xs font-bold text-[#8c93a8]">
                        Did you mean:
                      </span>
                      <div className="flex flex-wrap justify-center gap-2">
                        {activeWord.suggestions.map((sug) => (
                          <button
                            key={sug}
                            type="button"
                            onClick={() => {
                              setSearchQuery(sug);
                              void performLookup(sug);
                            }}
                            className="px-3.5 py-1.5 rounded-xl bg-[#eeedff] text-[#5555d9] border border-[#d8d6fc] text-xs font-bold hover:bg-[#5555d9] hover:text-white transition-all shadow-2xs"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT SIDEBAR: History & Quick Curated Words (1 col) */}
            <div className="flex flex-col gap-5">
              {/* Recent Search History Card */}
              <div className="bg-white rounded-2xl border border-[#e7e9ef] p-5 shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-[#f1f3f7]">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#73798b] flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>Recent Searches</span>
                  </h3>
                  {searchHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSearchHistory([])}
                      className="text-[11px] font-bold text-[#8c93a8] hover:text-red-600 transition-colors"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {searchHistory.length === 0 ? (
                    <p className="text-xs text-[#8c93a8] italic py-2">
                      No recent searches yet.
                    </p>
                  ) : (
                    searchHistory.map((hist) => (
                      <button
                        key={hist}
                        type="button"
                        onClick={() => {
                          setSearchQuery(hist);
                          void performLookup(hist);
                        }}
                        className={`px-3 py-1 rounded-xl text-xs font-bold transition-all border ${
                          activeWord?.headword?.toLowerCase() === hist.toLowerCase()
                            ? 'bg-[#5555d9] text-white border-[#5555d9] shadow-xs'
                            : 'bg-[#f8f9fb] text-[#4c5166] border-[#e7e9ef] hover:bg-[#eeedff] hover:text-[#5555d9]'
                        }`}
                      >
                        {hist}
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Saved Bookmarks Card */}
              <div className="bg-white rounded-2xl border border-[#e7e9ef] p-5 shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-[#f1f3f7]">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#73798b] flex items-center gap-2">
                    <Bookmark className="h-4 w-4 text-amber-500" />
                    <span>My Saved Words ({savedWords.length})</span>
                  </h3>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {savedWords.length === 0 ? (
                    <p className="text-xs text-[#8c93a8] italic py-2">
                      Click the bookmark icon on any word to save it here.
                    </p>
                  ) : (
                    savedWords.map((word) => (
                      <button
                        key={word}
                        type="button"
                        onClick={() => {
                          setSearchQuery(word);
                          void performLookup(word);
                        }}
                        className="px-3 py-1 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-all shadow-2xs"
                      >
                        ★ {word}
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Essential Curated Lexicon List */}
              <div className="bg-white rounded-2xl border border-[#e7e9ef] p-5 shadow-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#73798b] pb-3 border-b border-[#f1f3f7] flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#5555d9]" />
                  <span>Curated High-Yield Words</span>
                </h3>

                <div className="mt-3 flex flex-col gap-2.5">
                  {CURATED_EXPLORER_WORDS.slice(0, 6).map((item) => (
                    <button
                      key={item.word}
                      type="button"
                      onClick={() => {
                        setSearchQuery(item.word);
                        void performLookup(item.word);
                      }}
                      className="text-left p-2.5 rounded-xl border border-[#eaedf4] hover:border-[#5555d9] hover:bg-[#fafbff] transition-all flex items-start justify-between gap-2 group"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#1f2336] group-hover:text-[#5555d9] capitalize">
                            {item.word}
                          </span>
                          <span className="text-[10px] uppercase font-bold text-[#8c93a8]">
                            {item.pos}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#73798b] line-clamp-1 mt-0.5">
                          {item.definition}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#8c93a8] group-hover:text-[#5555d9] shrink-0 mt-1" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: BROWSE A-Z VIEW ── */}
        {viewTab === 'browse' && (
          <div className="bg-white rounded-2xl border border-[#e7e9ef] p-6 shadow-xs flex flex-col gap-6">
            <div>
              <h2 className="text-base font-extrabold text-[#111322]">
                Browse Lexicon Alphabetically
              </h2>
              <p className="text-xs text-[#73798b] mt-1">
                Select any letter below to explore database headwords starting with that letter.
              </p>
            </div>

            {/* A-Z Pills */}
            <div className="flex flex-wrap gap-2">
              {ALPHABET.map((char) => (
                <button
                  key={char}
                  type="button"
                  onClick={() => {
                    const sample = char.toLowerCase();
                    setSearchQuery(sample);
                    void performLookup(sample);
                    setViewTab('explorer');
                  }}
                  className="h-10 w-10 rounded-xl border border-[#d8dce6] bg-[#f8f9fb] font-black text-sm text-[#3b4055] hover:bg-[#5555d9] hover:text-white hover:border-[#5555d9] transition-all shadow-2xs flex items-center justify-center"
                >
                  {char}
                </button>
              ))}
            </div>

            {/* Curated Grid for exploration */}
            <div className="pt-4 border-t border-[#f1f3f7]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#73798b] mb-4">
                Recommended Lexicon Foundations
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {CURATED_EXPLORER_WORDS.map((item) => (
                  <div
                    key={item.word}
                    className="p-4 rounded-xl border border-[#e7e9ef] bg-[#fafbfc] flex flex-col justify-between gap-3 hover:shadow-xs transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-black text-[#111322] capitalize">
                          {item.word}
                        </h4>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                          {item.level}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-[#5555d9] uppercase mt-0.5 block">
                        {item.pos}
                      </span>
                      <p className="text-xs text-[#52576b] mt-2 line-clamp-2">
                        {item.definition}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery(item.word);
                        void performLookup(item.word);
                        setViewTab('explorer');
                      }}
                      className="w-full py-1.5 rounded-lg bg-white border border-[#d8dce6] text-xs font-bold text-[#5555d9] hover:bg-[#5555d9] hover:text-white transition-all shadow-2xs flex items-center justify-center gap-1.5"
                    >
                      <span>Explore in Dictionary</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 3: DIAGNOSTIC QUIZ VIEW ── */}
        {viewTab === 'quiz' && (
          <div className="bg-white rounded-2xl border border-[#e7e9ef] p-6 shadow-xs flex flex-col gap-6 max-w-3xl mx-auto w-full">
            <div className="flex items-center justify-between pb-4 border-b border-[#f1f3f7]">
              <div>
                <span className="text-[11px] font-bold text-[#5555d9] uppercase tracking-wider">
                  Question {quizIdx + 1} of {QUIZ_ITEMS.length}
                </span>
                <h2 className="text-lg font-black text-[#111322] mt-0.5">
                  Vocabulary Mastery Diagnostic
                </h2>
              </div>
              <span className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black">
                Score: {quizScore} / {QUIZ_ITEMS.length}
              </span>
            </div>

            {/* Quiz Question */}
            <div className="flex flex-col gap-4">
              <div className="p-4 rounded-xl bg-[#fafbfc] border border-[#e7e9ef]">
                <span className="text-xs font-bold text-[#8c93a8] uppercase">Target Lexicon:</span>
                <h3 className="text-xl font-black text-[#5555d9] mt-0.5">
                  {QUIZ_ITEMS[quizIdx].word}
                </h3>
                <p className="text-sm font-semibold text-[#202438] mt-2">
                  {QUIZ_ITEMS[quizIdx].question}
                </p>
              </div>

              {/* Options */}
              <div className="flex flex-col gap-2.5">
                {QUIZ_ITEMS[quizIdx].options.map((opt, optIdx) => {
                  const isSelected = quizSelectedOption === opt;
                  const isCorrect = opt === QUIZ_ITEMS[quizIdx].correct;

                  let optClass =
                    'border-[#e7e9ef] bg-white text-[#202438] hover:border-[#5555d9] hover:bg-[#fafbff]';

                  if (quizSubmitted) {
                    if (isCorrect) {
                      optClass = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                    } else if (isSelected && !isCorrect) {
                      optClass = 'border-red-500 bg-red-50 text-red-900';
                    }
                  } else if (isSelected) {
                    optClass = 'border-[#5555d9] bg-[#eeedff] text-[#5555d9] font-bold';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={quizSubmitted}
                      onClick={() => setQuizSelectedOption(opt)}
                      className={`text-left p-3.5 rounded-xl border text-xs font-medium transition-all flex items-start gap-3 ${optClass}`}
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-bold mt-0.5">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Explanation on submit */}
              {quizSubmitted && (
                <div
                  className={`p-4 rounded-xl text-xs font-medium border ${
                    quizSelectedOption === QUIZ_ITEMS[quizIdx].correct
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  <p className="font-bold flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {quizSelectedOption === QUIZ_ITEMS[quizIdx].correct
                        ? 'Correct Answer!'
                        : 'Review Explanation:'}
                    </span>
                  </p>
                  <p>{QUIZ_ITEMS[quizIdx].explanation}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-[#f1f3f7]">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery(QUIZ_ITEMS[quizIdx].word);
                    void performLookup(QUIZ_ITEMS[quizIdx].word);
                    setViewTab('explorer');
                  }}
                  className="text-xs font-bold text-[#5555d9] hover:underline flex items-center gap-1"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Inspect &ldquo;{QUIZ_ITEMS[quizIdx].word}&rdquo; in Dictionary</span>
                </button>

                {!quizSubmitted ? (
                  <button
                    type="button"
                    disabled={!quizSelectedOption}
                    onClick={() => {
                      if (!quizSelectedOption) return;
                      setQuizSubmitted(true);
                      if (quizSelectedOption === QUIZ_ITEMS[quizIdx].correct) {
                        setQuizScore((prev) => prev + 1);
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#5555d9] text-white text-xs font-bold hover:bg-[#4343c4] disabled:opacity-50 transition-all shadow-xs"
                  >
                    Submit Answer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (quizIdx + 1 < QUIZ_ITEMS.length) {
                        setQuizIdx((prev) => prev + 1);
                        setQuizSelectedOption(null);
                        setQuizSubmitted(false);
                      } else {
                        // Reset quiz
                        setQuizIdx(0);
                        setQuizSelectedOption(null);
                        setQuizSubmitted(false);
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#5555d9] text-white text-xs font-bold hover:bg-[#4343c4] transition-all shadow-xs"
                  >
                    {quizIdx + 1 < QUIZ_ITEMS.length ? 'Next Question →' : 'Retake Quiz ↺'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  Volume2,
  Sparkles,
  BookOpen,
  Video as VideoIcon,
  CheckCircle2,
  Headphones,
  Lightbulb,
  Check,
  Award,
  Layers,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import languageLabImg from '../../assets/language-lab.jpg';

interface BackChainingLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

export function BackChainingLessonView({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
}: BackChainingLessonViewProps) {
  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [activeSpeed, setActiveSpeed] = useState<number>(1);

  // ── Audio Speech Synthesis State ──
  const [activeSpeakingText, setActiveSpeakingText] = useState<string | null>(null);

  // ── Classroom Practice Interactive Accordion State ──
  const [expandedPracticeId, setExpandedPracticeId] = useState<number | null>(1);

  // ── Timer State ──
  const [studyElapsedSeconds, setStudyElapsedSeconds] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStudyElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format elapsed time (MM:SS)
  const formattedStudyTime = useMemo(() => {
    const mins = Math.floor(studyElapsedSeconds / 60);
    const secs = studyElapsedSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, [studyElapsedSeconds]);

  // Offline TTS Speech function
  const speakText = (text: string, rate = 0.85) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rate;
      utterance.lang = 'en-US';
      utterance.onstart = () => setActiveSpeakingText(text);
      utterance.onend = () => setActiveSpeakingText(null);
      utterance.onerror = () => setActiveSpeakingText(null);
      window.speechSynthesis.speak(utterance);
    } catch {
      setActiveSpeakingText(null);
    }
  };

  const handleVideoSpeedChange = (speed: number) => {
    setActiveSpeed(speed);
    setVideoPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  // Section 3: Example 1 Steps
  const ex1Steps = [
    { step: 1, text: 'English', note: 'सबसे आखिरी शब्द बोलें।' },
    { step: 2, text: 'Learn English', note: 'एक शब्द पहले जोड़ें।' },
    { step: 3, text: 'To learn English', note: 'अगला शब्द जोड़ें।' },
    { step: 4, text: 'Want to learn English', note: 'मुख्य क्रिया जोड़ें।' },
    { step: 5, text: 'I want to learn English.', note: 'Complete sentence (पूरा वाक्य)।' },
  ];

  // Section 3: Example 2 Steps
  const ex2Steps = [
    { step: 1, text: 'Market' },
    { step: 2, text: 'The market' },
    { step: 3, text: 'To the market' },
    { step: 4, text: 'Going to the market' },
    { step: 5, text: 'Am going to the market' },
    { step: 6, text: 'I am going to the market.' },
  ];

  // Section 3: Example 3 Steps
  const ex3Steps = [
    { step: 1, text: 'Skills' },
    { step: 2, text: 'Speaking skills' },
    { step: 3, text: 'English speaking skills' },
    { step: 4, text: 'My English speaking skills' },
    { step: 5, text: 'Improve my English speaking skills' },
    { step: 6, text: 'To improve my English speaking skills' },
    { step: 7, text: 'Like to improve my English speaking skills' },
    { step: 8, text: 'Would like to improve my English speaking skills' },
    { step: 9, text: 'I would like to improve my English speaking skills.' },
  ];

  // Section 4: Connected Speech / Difficult Sounds Data
  const pronunciationPracticeItems = [
    {
      phrase: 'Good morning everyone',
      steps: ['Everyone', 'Morning everyone', 'Good morning everyone'],
      display: 'Everyone → Morning everyone → Good morning everyone',
    },
    {
      phrase: 'How are you doing?',
      steps: ['Doing', 'You doing', 'Are you doing', 'How are you doing?'],
      display: 'Doing → You doing → Are you doing → How are you doing?',
    },
    {
      phrase: 'Thank you very much',
      steps: ['Much', 'Very much', 'You very much', 'Thank you very much'],
      display: 'Much → Very much → You very much → Thank you very much',
    },
    {
      phrase: 'Have a nice day',
      steps: ['Day', 'Nice day', 'A nice day', 'Have a nice day'],
      display: 'Day → Nice day → A nice day → Have a nice day',
    },
    {
      phrase: 'I am proud of you',
      steps: ['You', 'Of you', 'Proud of you', 'Am proud of you', 'I am proud of you'],
      display: 'You → Of you → Proud of you → Am proud of you → I am proud of you',
    },
  ];

  // Section 5: Why Is Back Chaining Important?
  const importanceList = [
    { en: 'Improves pronunciation', hi: 'उच्चारण सुधारता है' },
    { en: 'Develops speaking fluency', hi: 'बोलने की धाराप्रवाह क्षमता बढ़ाता है' },
    { en: 'Improves sentence formation', hi: 'वाक्य बनाने में मदद करता है' },
    { en: 'Builds speaking confidence', hi: 'बोलने का आत्मविश्वास बढ़ाता है' },
    { en: 'Helps with difficult sentences', hi: 'कठिन वाक्यों को बोलना आसान बनाता है' },
    { en: 'Improves speech rhythm', hi: 'बोलने की लय सुधारता है' },
  ];

  // Section 6: Classroom Practice 10 Exercises Data
  const classroomPracticeList = [
    {
      no: 1,
      sentence: 'I love learning English.',
      hindi: 'मुझे अंग्रेज़ी सीखना पसंद है।',
      chain: ['English.', 'Learning English.', 'Love learning English.', 'I love learning English.'],
    },
    {
      no: 2,
      sentence: 'She is reading a book.',
      hindi: 'वह एक किताब पढ़ रही है।',
      chain: ['A book.', 'Reading a book.', 'Is reading a book.', 'She is reading a book.'],
    },
    {
      no: 3,
      sentence: 'We are going to school.',
      hindi: 'हम स्कूल जा रहे हैं।',
      chain: ['School.', 'To school.', 'Going to school.', 'Are going to school.', 'We are going to school.'],
    },
    {
      no: 4,
      sentence: 'He wants to become a doctor.',
      hindi: 'वह डॉक्टर बनना चाहता है।',
      chain: ['A doctor.', 'Become a doctor.', 'To become a doctor.', 'Wants to become a doctor.', 'He wants to become a doctor.'],
    },
    {
      no: 5,
      sentence: 'I wake up early every morning.',
      hindi: 'मैं हर सुबह जल्दी उठता हूँ।',
      chain: ['Every morning.', 'Early every morning.', 'Up early every morning.', 'Wake up early every morning.', 'I wake up early every morning.'],
    },
    {
      no: 6,
      sentence: 'They are playing football in the park.',
      hindi: 'वे पार्क में फुटबॉल खेल रहे हैं।',
      chain: ['In the park.', 'Football in the park.', 'Playing football in the park.', 'Are playing football in the park.', 'They are playing football in the park.'],
    },
    {
      no: 7,
      sentence: 'My father works in a big company.',
      hindi: 'मेरे पिता एक बड़ी कंपनी में काम करते हैं।',
      chain: ['A big company.', 'In a big company.', 'Works in a big company.', 'My father works in a big company.'],
    },
    {
      no: 8,
      sentence: 'I want to improve my communication skills.',
      hindi: 'मैं अपने संचार कौशल में सुधार करना चाहता हूँ।',
      chain: ['Skills.', 'Communication skills.', 'My communication skills.', 'Improve my communication skills.', 'To improve my communication skills.', 'Want to improve my communication skills.', 'I want to improve my communication skills.'],
    },
    {
      no: 9,
      sentence: 'She is preparing for her English examination.',
      hindi: 'वह अपनी अंग्रेज़ी परीक्षा की तैयारी कर रही है।',
      chain: ['Examination.', 'English examination.', 'Her English examination.', 'For her English examination.', 'Preparing for her English examination.', 'Is preparing for her English examination.', 'She is preparing for her English examination.'],
    },
    {
      no: 10,
      sentence: 'We should always respect our teachers.',
      hindi: 'हमें हमेशा अपने शिक्षकों का सम्मान करना चाहिए।',
      chain: ['Our teachers.', 'Respect our teachers.', 'Always respect our teachers.', 'Should always respect our teachers.', 'We should always respect our teachers.'],
    },
  ];

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6 bg-[#f8f9fb]">
      {/* ── Top Subheader Bar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="flex items-center gap-2 text-xs font-semibold text-[#73798b] hover:text-[#202438] transition-colors w-fit"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to dashboard</span>
        </button>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          {/* Study Timer Badge */}
          <div className="flex items-center gap-1.5 rounded-lg border border-[#e7e9ef] bg-white px-3 py-1.5 text-xs text-[#73798b]">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-[#202438]">Study Time: {formattedStudyTime}</span>
          </div>

          {/* Top Save & Exit Button */}
          {onSaveAndExit && (
            <button
              type="button"
              onClick={onSaveAndExit}
              className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-3.5 py-1.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
              title="Save progress and return to dashboard"
            >
              <CheckCircle2 className="h-4 w-4 text-[#5555d9]" />
              <span>Save &amp; Exit</span>
            </button>
          )}

          {/* Top Next Lesson Button */}
          {onNextLesson && (
            <button
              type="button"
              onClick={onNextLesson}
              className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all cursor-pointer"
              title="Save and advance to next lesson"
            >
              <span>Next Lesson</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ── Lesson Title Banner ── */}
      <div className="flex items-center justify-between rounded-2xl border border-[#e7e9ef] bg-white px-6 py-4 shadow-2xs shrink-0">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-[#eeedff] px-2.5 py-0.5 text-[10px] font-bold text-[#5555d9] uppercase tracking-wide">
              MODULE 1 · PRONUNCIATION LAB
            </span>
            <span className="text-xs font-medium text-[#73798b]">
              Module 04 · Back Chaining Technique
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#202438]">
            Back Chaining Technique (बैक चेनिंग तकनीक)
          </h1>
          <p className="text-xs text-[#73798b]">
            Master sentence assembly and native spoken intonation by building sentences from the last word backwards.
          </p>
        </div>

        <div className="hidden sm:flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eeedff] text-[#5555d9]">
          <Headphones className="h-6 w-6" />
        </div>
      </div>

      {/* ── 1. MASTERCLASS VIDEO SECTION (PLACE FOR VIDEO) ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eeedff] text-[#5555d9]">
              <VideoIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#202438]">
                Back Chaining Technique Masterclass (बैक चेनिंग तकनीक - उच्चारण मास्टरक्लास)
              </h3>
              <p className="text-xs text-[#73798b]">
                Watch the instructor demonstrate how backward assembly preserves terminal intonation and speaking rhythm.
              </p>
            </div>
          </div>

          {/* Video Playback Speed Toggle */}
          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            <span className="text-[11px] font-semibold text-[#73798b]">Playback Speed:</span>
            {[0.75, 1, 1.25, 1.5].map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => handleVideoSpeedChange(speed)}
                className={`rounded-md px-2 py-0.5 text-xs font-bold transition-all ${
                  activeSpeed === speed
                    ? 'bg-[#5555d9] text-white'
                    : 'bg-slate-100 text-[#5a6072] hover:bg-slate-200'
                }`}
              >
                {speed}×
              </button>
            ))}
          </div>
        </div>

        {/* Video Player Box with Fallback Poster Container */}
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-inner flex flex-col items-center justify-center text-white">
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            controls
            playsInline
            poster={languageLabImg}
            onPlay={() => setIsVideoPlaying(true)}
            onPause={() => setIsVideoPlaying(false)}
          >
            <source src="/media-assets/back-chaining-masterclass.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>

          {/* Masterclass Overlay Backdrop */}
          {!isVideoPlaying && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950/90 via-slate-900/80 to-indigo-950/90 p-6 text-center pointer-events-none">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5555d9]/40 text-white shadow-lg backdrop-blur-md border border-white/20">
                <VideoIcon className="h-8 w-8 text-[#a5a4ff]" />
              </div>
              <span className="rounded-full bg-[#5555d9] px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white shadow-xs">
                Module 1 · Pronunciation Lab · Masterclass
              </span>
              <h4 className="mt-3 text-xl font-black text-white sm:text-2xl">
                Back Chaining Technique (बैक चेनिंग तकनीक)
              </h4>
              <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">
                Progressive sentence assembly starting from final words to maintain natural sentence cadence.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                  ⏱ Duration: 14 Mins
                </span>
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                  🎓 CEFR Level: All Levels
                </span>
                <span className="rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold backdrop-blur-xs">
                  ✓ Intonation Control + Connected Speech
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Video Favourite / Bookmark Action */}
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-slate-500 font-medium">Pronunciation Lab Masterclass Video</span>
          <VideoFavouriteButton
            video={{
              id: '07_back_chaining_masterclass_video',
              title: 'Back Chaining Technique Masterclass',
              lessonTitle: 'Back Chaining',
              spaceId: '07_pronunciation_lab',
              unitId: '07_back_chaining',
              videoUrl: '/media-assets/back-chaining-masterclass.mp4',
              levelBadge: 'Module 1 · Pronunciation Lab',
            }}
          />
        </div>
      </section>

      {/* ── 2. EXPLANATIONS IN ENGLISH & HINDI ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section 1: Explanation in English */}
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
              1
            </span>
            <h2 className="text-base font-extrabold text-[#202438]">1. Explanation in English</h2>
          </div>

          <div className="space-y-3 text-sm text-[#475569] leading-relaxed">
            <p className="font-medium text-[#202438]">
              Back Chaining is a pronunciation and speaking technique in which we learn to pronounce a long word, phrase, or sentence by starting from the last word or sound and gradually moving backwards.
            </p>
            <p className="text-xs text-[#475569]">
              In this technique, students first practise the last part of a sentence. Then they add the previous word and continue until they can speak the complete sentence fluently.
            </p>
            <div className="bg-[#eeedff]/60 border-l-4 border-[#5555d9] p-3 rounded-r-xl text-xs leading-relaxed text-[#5555d9] font-bold">
              Simple Definition: Start speaking from the end of a sentence and gradually add words towards the beginning.
            </div>
          </div>
        </section>

        {/* Section 2: Explanation in Hindi */}
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-xs font-bold text-emerald-800">
              2
            </span>
            <h2 className="text-base font-extrabold text-[#202438]">2. Explanation in Hindi (हिंदी में व्याख्या)</h2>
          </div>

          <div className="space-y-3 text-sm text-[#475569] leading-relaxed">
            <p className="font-medium text-[#202438]">
              Back Chaining अंग्रेज़ी उच्चारण और बोलने का अभ्यास करने की एक तकनीक है, जिसमें हम किसी लंबे शब्द, वाक्यांश या वाक्य को उसके आखिरी हिस्से से बोलना शुरू करते हैं।
            </p>
            <p className="text-xs text-[#475569]">
              इसके बाद धीरे-धीरे उससे पहले के शब्द जोड़ते जाते हैं, जब तक कि पूरा वाक्य आसानी से और सही तरीके से न बोल सकें।
            </p>
            <div className="bg-emerald-50/70 border-l-4 border-emerald-500 p-3 rounded-r-xl text-xs leading-relaxed text-emerald-900 font-bold">
              आसान भाषा में: किसी वाक्य को अंत से बोलना शुरू करना और धीरे-धीरे शुरुआत की ओर बढ़ना Back Chaining कहलाता है।
            </div>
          </div>
        </section>
      </div>

      {/* ── 3. EXAMPLES OF BACK CHAINING (3 PROGRESSIVE EXAMPLES) ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
            3
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-[#202438]">3. Examples of Back Chaining</h2>
            <p className="text-xs text-[#73798b]">Listen to each step build backwards naturally.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Example 1: Simple Sentence */}
          <div className="rounded-2xl border border-indigo-100 bg-[#fafaff] p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#5555d9] uppercase tracking-wide bg-[#eeedff] px-2 py-0.5 rounded">
                  Example 1: Simple
                </span>
                <button
                  type="button"
                  onClick={() => speakText('I want to learn English.')}
                  className="p-1 rounded text-[#5555d9] hover:bg-white transition-colors"
                  title="Listen Full Sentence"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm font-bold text-[#202438]">"I want to learn English."</p>
              <p className="text-[11px] text-[#73798b]">Practice step by step:</p>
            </div>

            <div className="space-y-1.5 text-xs">
              {ex1Steps.map((s) => (
                <div
                  key={s.step}
                  className="flex items-center justify-between rounded-lg bg-white p-2 border border-[#e7e9ef] hover:border-[#5555d9] transition-all"
                >
                  <div className="space-y-0.5">
                    <span className="font-bold text-[#202438]">{s.step}. {s.text}</span>
                    {s.note && <p className="text-[10px] text-emerald-700 font-medium">{s.note}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(s.text)}
                    className="p-1 text-[#5555d9] hover:bg-slate-100 rounded"
                    title={`Listen ${s.text}`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Example 2: Medium Sentence */}
          <div className="rounded-2xl border border-emerald-100 bg-[#f9fdfa] p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide bg-emerald-100 px-2 py-0.5 rounded">
                  Example 2: Medium
                </span>
                <button
                  type="button"
                  onClick={() => speakText('I am going to the market.')}
                  className="p-1 rounded text-emerald-800 hover:bg-white transition-colors"
                  title="Listen Full Sentence"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm font-bold text-[#202438]">"I am going to the market."</p>
              <p className="text-[11px] text-[#73798b]">Practice step by step:</p>
            </div>

            <div className="space-y-1.5 text-xs">
              {ex2Steps.map((s) => (
                <div
                  key={s.step}
                  className="flex items-center justify-between rounded-lg bg-white p-2 border border-[#e7e9ef] hover:border-emerald-500 transition-all"
                >
                  <span className="font-bold text-[#202438]">{s.step}. {s.text}</span>
                  <button
                    type="button"
                    onClick={() => speakText(s.text)}
                    className="p-1 text-emerald-700 hover:bg-slate-100 rounded"
                    title={`Listen ${s.text}`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Example 3: Long Sentence */}
          <div className="rounded-2xl border border-amber-100 bg-[#fefdfa] p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wide bg-amber-100 px-2 py-0.5 rounded">
                  Example 3: Long
                </span>
                <button
                  type="button"
                  onClick={() => speakText('I would like to improve my English speaking skills.')}
                  className="p-1 rounded text-amber-800 hover:bg-white transition-colors"
                  title="Listen Full Sentence"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs font-bold text-[#202438] leading-snug">
                "I would like to improve my English speaking skills."
              </p>
              <p className="text-[11px] text-[#73798b]">Practice step by step:</p>
            </div>

            <div className="space-y-1 text-[11px]">
              {ex3Steps.map((s) => (
                <div
                  key={s.step}
                  className="flex items-center justify-between rounded-lg bg-white p-1.5 border border-[#e7e9ef] hover:border-amber-400 transition-all"
                >
                  <span className="font-semibold text-[#202438] truncate max-w-[200px]">
                    {s.step}. {s.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(s.text)}
                    className="p-1 text-amber-800 hover:bg-slate-100 rounded shrink-0"
                    title={`Listen ${s.text}`}
                  >
                    <Volume2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. BACK CHAINING FOR PRONUNCIATION & CONNECTED SPEECH ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
            4
          </span>
          <div>
            <h2 className="text-base font-extrabold text-[#202438]">
              4. Back Chaining for Pronunciation &amp; Connected Speech
            </h2>
            <p className="text-xs text-[#73798b]">
              Back chaining can also be used to practise difficult sounds and connected speech.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8f9fb] text-[#64748b] font-semibold uppercase tracking-wider border-b border-[#e7e9ef]">
              <tr>
                <th className="px-4 py-3 min-w-[180px]">Full Phrase</th>
                <th className="px-6 py-3 min-w-[320px]">Back Chaining Practice</th>
                <th className="px-4 py-3 text-right">Listen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
              {pronunciationPracticeItems.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-bold text-sm text-[#202438]">
                    {item.phrase}
                  </td>
                  <td className="px-6 py-3 font-semibold text-xs text-[#5555d9] bg-[#fafaff]">
                    {item.display}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => speakText(item.phrase)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#e7e9ef] bg-white px-2.5 py-1 text-xs font-semibold text-[#5555d9] hover:bg-[#eeedff] transition-colors"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Audio</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 5. WHY IS BACK CHAINING IMPORTANT? ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-xs font-bold text-emerald-800">
            5
          </span>
          <h2 className="text-base font-extrabold text-[#202438]">
            5. Why Is Back Chaining Important? (बैक चेनिंग क्यों महत्वपूर्ण है?)
          </h2>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8f9fb] text-[#64748b] font-semibold uppercase tracking-wider border-b border-[#e7e9ef]">
              <tr>
                <th className="px-4 py-3 w-12 text-center">#</th>
                <th className="px-6 py-3 min-w-[220px] text-sm text-[#202438]">English</th>
                <th className="px-6 py-3 min-w-[220px] text-sm text-emerald-800">हिंदी</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
              {importanceList.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-center text-[#73798b] font-medium">{idx + 1}</td>
                  <td className="px-6 py-3 font-bold text-sm text-[#202438]">{item.en}</td>
                  <td className="px-6 py-3 font-semibold text-sm text-emerald-800">{item.hi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 6. CLASSROOM PRACTICE – 10 EXERCISES (WITH EXPANDABLE BACK CHAINS) ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#eeedff] text-xs font-bold text-[#5555d9]">
            6
          </span>
          <div>
            <h2 className="text-base font-extrabold text-[#202438]">
              6. Classroom Practice – 10 Exercises (कक्षा अभ्यास)
            </h2>
            <p className="text-xs text-[#73798b]">
              Instructions: Students must start with the last word and gradually add words towards the beginning.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {classroomPracticeList.map((item) => {
            const isExpanded = expandedPracticeId === item.no;

            return (
              <div
                key={item.no}
                className="rounded-xl border border-[#e7e9ef] bg-slate-50/40 p-3.5 space-y-2 hover:border-[#5555d9] transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-start sm:items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#eeedff] text-xs font-bold text-[#5555d9] shrink-0">
                      {item.no}
                    </span>
                    <div>
                      <h4 className="font-bold text-sm text-[#202438]">{item.sentence}</h4>
                      <p className="text-xs text-slate-500 font-medium">{item.hindi}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => speakText(item.sentence)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#e7e9ef] bg-white px-2.5 py-1 text-xs font-semibold text-[#5555d9] hover:bg-[#eeedff] transition-colors"
                      title="Speak full sentence"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Listen</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedPracticeId(isExpanded ? null : item.no)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#eeedff] px-2.5 py-1 text-xs font-bold text-[#5555d9] hover:bg-[#e0dfff] transition-colors"
                    >
                      <span>{isExpanded ? 'Hide Chain' : 'View Chain'}</span>
                      {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Back Chain Stepper */}
                {isExpanded && (
                  <div className="pt-2 border-t border-slate-200 mt-2 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Step-by-Step Back Chain:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                      {item.chain.map((stepText, sIdx) => (
                        <div
                          key={sIdx}
                          className="flex items-center justify-between rounded-lg bg-white p-2 border border-slate-200 text-xs shadow-2xs"
                        >
                          <span className="font-semibold text-slate-800 truncate pr-1">
                            {sIdx + 1}. {stepText}
                          </span>
                          <button
                            type="button"
                            onClick={() => speakText(stepText)}
                            className="p-1 text-[#5555d9] hover:bg-slate-100 rounded shrink-0"
                            title={`Listen ${stepText}`}
                          >
                            <Volume2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 7. DIFFERENCE BETWEEN NORMAL CHAINING AND BACK CHAINING ── */}
      <section className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-xs font-bold text-amber-800">
            7
          </span>
          <h2 className="text-base font-extrabold text-[#202438]">
            7. Difference Between Normal Chaining and Back Chaining
          </h2>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e7e9ef]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8f9fb] text-[#64748b] font-semibold uppercase tracking-wider border-b border-[#e7e9ef]">
              <tr>
                <th className="px-6 py-3 min-w-[200px] text-sm text-[#73798b]">Normal Chaining</th>
                <th className="px-6 py-3 min-w-[200px] text-sm text-[#5555d9]">Back Chaining</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e7e9ef] text-[#202438]">
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-3 text-sm font-semibold text-slate-700">
                  Starts from the beginning.
                </td>
                <td className="px-6 py-3 text-sm font-bold text-[#5555d9]">
                  Starts from the end.
                </td>
              </tr>
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-3 text-sm text-slate-600">
                  शुरुआत से अभ्यास करते हैं।
                </td>
                <td className="px-6 py-3 text-sm font-semibold text-emerald-800">
                  अंत से अभ्यास करते हैं।
                </td>
              </tr>
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-3 text-sm font-mono text-slate-600 bg-slate-50/60">
                  I → I want → I want tea.
                </td>
                <td className="px-6 py-3 text-sm font-mono font-bold text-[#5555d9] bg-[#fafaff]">
                  Tea → Want tea → I want tea.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ── FINAL ACTION FOOTER: SAVE & EXIT + NEXT LESSON BUTTONS ── */}
      <div className="rounded-2xl border border-[#e7e9ef] bg-white p-6 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
              <Check className="h-3 w-3" /> Masterclass Ready
            </span>
            <span className="text-xs text-[#73798b]">Module 1 · Pronunciation Lab</span>
          </div>
          <h3 className="text-base font-bold text-[#202438]">
            Finished studying Back Chaining Technique?
          </h3>
          <p className="text-xs text-[#73798b]">
            Save your progress to mark this lesson completed, or advance directly to the next lesson.
          </p>
        </div>

        {/* Action Button Pair: Save & Exit and Next Lesson */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Small button for Save & Exit */}
          {onSaveAndExit && (
            <button
              type="button"
              onClick={onSaveAndExit}
              className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-4 py-2.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
              title="Save progress and return to dashboard"
            >
              <CheckCircle2 className="h-4 w-4 text-[#5555d9]" />
              <span>Save &amp; Exit</span>
            </button>
          )}

          {/* Small button for Next Lesson */}
          {onNextLesson && (
            <button
              type="button"
              onClick={onNextLesson}
              className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all cursor-pointer"
              title="Save progress and advance to next lesson"
            >
              <span>Next Lesson</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

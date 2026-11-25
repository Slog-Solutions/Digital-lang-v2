import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Play,
  Pause,
  Volume2,
  Sparkles,
  BookOpen,
  Video as VideoIcon,
  CheckCircle2,
  Send,
  MessageSquare,
  Copy,
  CheckCheck,
  RotateCcw,
  AlertCircle,
  Building,
  GraduationCap,
  Briefcase,
  Users,
  Heart,
  Clock,
  Lightbulb,
  Check,
  CheckSquare,
  PenTool,
  Eye,
  EyeOff,
  Bell,
  ThumbsUp,
  Smile,
  Search,
} from 'lucide-react';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import languageLabImg from '../../assets/language-lab.jpg';

export interface ShortMessagesA1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

// ── DATA: TYPES OF SHORT MESSAGES ──
const MESSAGE_TYPES = [
  {
    titleEn: 'Personal Message',
    titleHi: 'व्यक्तिगत संदेश',
    descEn: 'Sent to friends or family for casual updates, greetings, or friendly notes.',
    descHi: 'मित्रों या परिवार को अनौपचारिक बातचीत और जानकारी देने के लिए।',
    icon: Users,
    color: 'from-blue-500 to-indigo-600',
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    titleEn: 'Professional Message',
    titleHi: 'व्यावसायिक संदेश',
    descEn: 'Brief official or academic messages to teachers, colleagues, or managers.',
    descHi: 'शिक्षक, सहकर्मी या मैनेजर को औपचारिक कार्य हेतु लिखा जाने वाला संदेश।',
    icon: Briefcase,
    color: 'from-slate-600 to-slate-800',
    badgeBg: 'bg-slate-100 text-slate-800 border-slate-300',
  },
  {
    titleEn: 'Invitation Message',
    titleHi: 'निमंत्रण संदेश',
    descEn: 'Inviting someone to a party, birthday, college festival, or special gathering.',
    descHi: 'किसी को जन्मदिन, पार्टी या कॉलेज कार्यक्रम में आमंत्रित करने के लिए।',
    icon: Sparkles,
    color: 'from-amber-500 to-orange-600',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    titleEn: 'Reminder Message',
    titleHi: 'याद दिलाने वाला संदेश',
    descEn: 'Reminding someone about a scheduled meeting, deadline, or household errand.',
    descHi: 'किसी आवश्यक कार्य, मीटिंग या समय की याद दिलाने के लिए।',
    icon: Bell,
    color: 'from-purple-500 to-violet-600',
    badgeBg: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  {
    titleEn: 'Apology Message',
    titleHi: 'माफी का संदेश',
    descEn: 'Politely saying sorry for delay, missing a call, or unforeseen absence.',
    descHi: 'देर होने, कॉल न उठा पाने या किसी गलती के लिए विनम्र क्षमा याचना।',
    icon: Smile,
    color: 'from-rose-500 to-pink-600',
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  {
    titleEn: 'Thank You Message',
    titleHi: 'धन्यवाद संदेश',
    descEn: 'Expressing genuine gratitude and appreciation for support or guidance.',
    descHi: 'किसी सहायता, मार्गदर्शन या उपहार के लिए कृतज्ञता प्रकट करना।',
    icon: ThumbsUp,
    color: 'from-emerald-500 to-teal-600',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
];

// ── DATA: 4-PART FORMAT ──
const FORMAT_PARTS = [
  {
    step: 1,
    titleEn: 'Date and Time',
    titleHi: 'दिनांक और समय',
    descEn: 'Tells the reader exactly when the message was sent or applies.',
    descHi: 'संदेश भेजने की सटीक तारीख और समय दर्शाता है।',
    sample: '23 Nov, 10:00 AM',
  },
  {
    step: 2,
    titleEn: "Receiver's Name",
    titleHi: 'प्राप्तकर्ता का नाम',
    descEn: 'Friendly or polite greeting with the name/title of the person.',
    descHi: 'जिस व्यक्ति को संदेश भेजा जा रहा है उसका नाम या आदरसूचक संबोधन।',
    sample: 'Hi Rahul, / Dear Sir,',
  },
  {
    step: 3,
    titleEn: 'Main Message',
    titleHi: 'मुख्य संदेश',
    descEn: 'Clear, concise sentence or two stating the core purpose without filler.',
    descHi: 'मुख्य बात जो 1 से 2 वाक्यों में स्पष्ट और सीधे शब्दों में कही जाए।',
    sample: "Don't forget our meeting at 10 AM tomorrow. Please arrive on time.",
  },
  {
    step: 4,
    titleEn: "Sender's Name",
    titleHi: 'भेजने वाले का नाम',
    descEn: 'Your name so the reader immediately identifies who sent the note.',
    descHi: 'संदेश लिखने वाले का नाम ताकि प्राप्तकर्ता पहचान सके।',
    sample: 'Amit / Rahul',
  },
];

// ── DATA: 5 MODEL EXAMPLES ──
const MODEL_EXAMPLES = [
  {
    id: 'ex1',
    categoryEn: 'Meeting Reminder',
    categoryHi: 'मीटिंग की याद दिलाना',
    icon: Bell,
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    en: `Hi Rahul,
Don't forget our meeting at 10 AM tomorrow. Please arrive on time.
Amit`,
    hi: `नमस्ते राहुल,
कल सुबह 10 बजे हमारी मीटिंग है। कृपया समय पर पहुँचना।
अमित`,
    context: 'Reminder to a colleague/classmate about scheduled meeting',
  },
  {
    id: 'ex2',
    categoryEn: 'Leave Information',
    categoryHi: 'अवकाश की सूचना',
    icon: Briefcase,
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    en: `Dear Sir,
I am unable to attend college today due to fever.
Rahul`,
    hi: `आदरणीय सर,
बुखार के कारण मैं आज कॉलेज आने में असमर्थ हूँ।
राहुल`,
    context: 'Official absence notification sent to a teacher or professor',
  },
  {
    id: 'ex3',
    categoryEn: 'Birthday Invitation',
    categoryHi: 'जन्मदिन का निमंत्रण',
    icon: Sparkles,
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    en: `Hi Amit,
I am celebrating my birthday tomorrow. Please join us at 6 PM.
Rahul`,
    hi: `प्रिय अमित,
कल मेरा जन्मदिन है। कृपया शाम 6 बजे पार्टी में जरूर आना।
राहुल`,
    context: 'Friendly celebration invitation to a close friend',
  },
  {
    id: 'ex4',
    categoryEn: 'Thank You Message',
    categoryHi: 'धन्यवाद संदेश',
    icon: ThumbsUp,
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    en: `Thank you for helping me with my project. I really appreciate your support.`,
    hi: `मेरे प्रोजेक्ट में मदद करने के लिए आपका बहुत धन्यवाद। मैं आपके सहयोग की सराहना करता हूँ।`,
    context: 'Expressing gratitude to a project partner or mentor',
  },
  {
    id: 'ex5',
    categoryEn: 'Apology Message',
    categoryHi: 'माफी का संदेश',
    icon: Smile,
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    en: `Sorry, I am late. I got stuck in traffic. I will reach soon.`,
    hi: `माफ कीजिए, मुझे देर हो गई। मैं ट्रैफिक में फँस गया था। मैं जल्द पहुँच रहा हूँ।`,
    context: 'Polite explanation for being held up on the road',
  },
];

// ── DATA: 8 PRACTICE EXERCISES ──
const PRACTICE_EXERCISES = [
  {
    id: 1,
    topicEn: 'Inform your friend that you will be late.',
    topicHi: 'अपने मित्र को सूचित करें कि आपको देर हो जाएगी।',
    hintEn: 'Mention the reason (e.g. traffic) and when you will arrive.',
    modelEn: 'Hi Rohan, I will be late by 20 minutes due to heavy traffic. Please wait for me. - Amit',
    modelHi: 'नमस्ते रोहन, भारी ट्रैफिक के कारण मुझे 20 मिनट की देर हो जाएगी। कृपया मेरा इंतज़ार करना। - अमित',
  },
  {
    id: 2,
    topicEn: 'Invite your friend to a college function.',
    topicHi: 'अपने मित्र को कॉलेज के कार्यक्रम में आमंत्रित करें।',
    hintEn: 'State the event name, date, time, and venue.',
    modelEn: 'Hi Priya, our college annual cultural fest is tomorrow at 5 PM in the auditorium. Please come and join us! - Neha',
    modelHi: 'नमस्ते प्रिया, हमारे कॉलेज का वार्षिक सांस्कृतिक उत्सव कल शाम 5 बजे सभागार में है। कृपया ज़रूर आना! - नेहा',
  },
  {
    id: 3,
    topicEn: 'Inform your teacher that you are absent today.',
    topicHi: 'अपने शिक्षक को सूचित करें कि आप आज अनुपस्थित हैं।',
    hintEn: 'Use respectful formal salutation and state the reason (e.g. sick).',
    modelEn: "Respected Ma'am, I am suffering from stomach ache and cannot attend classes today. Kindly excuse my absence. - Rahul",
    modelHi: "आदरणीय मैम, पेट दर्द के कारण मैं आज कक्षा में उपस्थित नहीं हो सकूँगा। कृपया मेरी अनुपस्थिति क्षमा करें। - राहुल",
  },
  {
    id: 4,
    topicEn: 'Congratulate your friend on getting a new job.',
    topicHi: 'अपने मित्र को नई नौकरी मिलने पर बधाई दें।',
    hintEn: 'Share happy words, company name, and wish future success.',
    modelEn: 'Congratulations Vikash on your new job at Infosys! Wishing you great success and growth. - Suresh',
    modelHi: 'विकास, इंफोसिस में नई नौकरी मिलने पर बहुत-बहुत बधाई! तुम्हारी उज्ज्वल सफलता की कामना करता हूँ। - सुरेश',
  },
  {
    id: 5,
    topicEn: 'Remind your brother to bring groceries.',
    topicHi: 'अपने भाई को राशन/सब्जी लाने की याद दिलाएँ।',
    hintEn: 'List the items clearly and specify when to bring them.',
    modelEn: "Hi Rohit, don't forget to buy milk, bread, and eggs on your way back home this evening. - Pooja",
    modelHi: "रोहित, आज शाम घर आते समय दूध, ब्रेड और अंडे लाना मत भूलना। - पूजा",
  },
  {
    id: 6,
    topicEn: 'Thank your teacher for guidance.',
    topicHi: 'मार्गदर्शन के लिए अपने शिक्षक को धन्यवाद दें।',
    hintEn: 'Express sincere gratitude for their mentorship and time.',
    modelEn: 'Dear Sir, thank you very much for your valuable guidance and encouragement throughout the semester. - Ananya',
    modelHi: 'आदरणीय सर, पूरे सेमेस्टर में आपके बहुमूल्य मार्गदर्शन और प्रोत्साहन के लिए बहुत-बहुत धन्यवाद। - अनन्या',
  },
  {
    id: 7,
    topicEn: 'Inform your parents that you have reached safely.',
    topicHi: 'अपने माता-पिता को सूचित करें कि आप सुरक्षित पहुँच गए हैं।',
    hintEn: 'Reassure them, mention where you reached, and when you will call.',
    modelEn: "Dear Mom and Dad, I have reached my hostel safely and comfortably. Don't worry, will call you at night. - Rahul",
    modelHi: "प्रिय माता-पिता, मैं सुरक्षित और आराम से हॉस्टल पहुँच गया हूँ। चिंता मत करना, रात को कॉल करूँगा। - राहुल",
  },
  {
    id: 8,
    topicEn: 'Apologize to your friend for missing a call.',
    topicHi: 'कॉल न उठा पाने के लिए अपने मित्र से माफी माँगें।',
    hintEn: 'Say sorry, explain why you could not pick up, and say when you will call back.',
    modelEn: "Sorry Ankit, I was in a lecture and couldn't answer your call. Will ring you back in 15 minutes. - Aman",
    modelHi: "माफ करना अंकित, मैं लेक्चर में था इसलिए तुम्हारी कॉल नहीं उठा सका। 15 मिनट में वापस कॉल करता हूँ। - अमन",
  },
];

// ── DATA: 5 IMPORTANT TIPS ──
const IMPORTANT_TIPS = [
  {
    en: 'Keep the message short and clear.',
    hi: 'संदेश छोटा और स्पष्ट रखें।',
    detail: 'Get straight to the point. Most short messages are 1 to 3 sentences.',
  },
  {
    en: 'Use simple language.',
    hi: 'सरल भाषा का प्रयोग करें।',
    detail: 'Avoid complex words. The recipient should understand it instantly on mobile or paper.',
  },
  {
    en: 'Mention important details.',
    hi: 'जरूरी जानकारी दें।',
    detail: 'Always state time, date, place, or action required so there is no ambiguity.',
  },
  {
    en: 'Avoid unnecessary information.',
    hi: 'अनावश्यक जानकारी न लिखें।',
    detail: 'Leave out long background stories; focus only on the actionable message.',
  },
  {
    en: 'Use a polite tone.',
    hi: 'विनम्र भाषा का प्रयोग करें।',
    detail: 'Even in urgent reminders or apologies, words like "Please", "Kindly", and "Thank you" build trust.',
  },
];

// ── DATA: QUICK QUIZ ──
const QUIZ_QUESTIONS = [
  {
    id: 1,
    questionEn: 'How long should a standard short message typically be?',
    questionHi: 'एक सामान्य संक्षिप्त संदेश आमतौर पर कितना लंबा होना चाहिए?',
    options: [
      '1 to 3 sentences (1 से 3 वाक्य)',
      '3 full paragraphs (3 पूरे पैराग्राफ)',
      '10 pages (10 पृष्ठ)',
      'Only 1 word with no details',
    ],
    correctIndex: 0,
    explanation: 'A short message is designed to convey key information swiftly in just 1 to 3 concise sentences.',
  },
  {
    id: 2,
    questionEn: 'Which element is essential to avoid confusion about when an action takes place?',
    questionHi: 'कार्य के समय के संबंध में भ्रम से बचने के लिए कौन सा तत्व आवश्यक है?',
    options: ['Date and Time (दिनांक और समय)', 'Fancy decorations', 'Long greetings', 'Signature stamp'],
    correctIndex: 0,
    explanation: 'Including the date and time informs the recipient exactly when a meeting, event, or note applies.',
  },
  {
    id: 3,
    questionEn: 'Which of the following is an example of an Apology Message?',
    questionHi: 'निम्नलिखित में से कौन सा माफी के संदेश (Apology Message) का उदाहरण है?',
    options: [
      'Sorry, I am late. I got stuck in traffic. I will reach soon.',
      'Happy birthday! Please join my party.',
      'Don’t forget our 10 AM meeting tomorrow.',
      'Thank you for your guidance.',
    ],
    correctIndex: 0,
    explanation: '"Sorry, I am late..." politely acknowledges the delay and states the expected arrival.',
  },
];

export function ShortMessagesA1LessonView({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
}: ShortMessagesA1LessonViewProps) {
  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [activeSpeed, setActiveSpeed] = useState<number>(1);

  // ── Audio Speech Synthesis State ──
  const [activeSpeakingText, setActiveSpeakingText] = useState<string | null>(null);

  // ── Copy to Clipboard State ──
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // ── Examples Language Filter ──
  const [exampleLangFilter, setExampleLangFilter] = useState<'both' | 'en' | 'hi'>('both');

  // ── Practice Interactive State ──
  const [activePracticeIndex, setActivePracticeIndex] = useState<number>(0);
  const [studentPracticeDrafts, setStudentPracticeDrafts] = useState<Record<number, string>>({});
  const [revealedModels, setRevealedModels] = useState<Record<number, boolean>>({});

  // ── Quiz State ──
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showQuizResults, setShowQuizResults] = useState<boolean>(false);

  // ── Timer State ──
  const [studyElapsedSeconds, setStudyElapsedSeconds] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStudyElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedStudyTime = useMemo(() => {
    const mins = Math.floor(studyElapsedSeconds / 60);
    const secs = studyElapsedSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, [studyElapsedSeconds]);

  // Offline TTS Speech function
  const speakText = (text: string, rate = 0.88) => {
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

  const handleCopy = (text: string, key: string) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2500);
    }
  };

  const handleVideoSpeedChange = (speed: number) => {
    setActiveSpeed(speed);
    setVideoPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const toggleVideoPlay = () => {
    if (!videoRef.current) return;
    if (isVideoPlaying) {
      videoRef.current.pause();
      setIsVideoPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsVideoPlaying(true)).catch(() => {});
    }
  };

  const currentExercise = PRACTICE_EXERCISES[activePracticeIndex];

  const quizScore = useMemo(() => {
    let correct = 0;
    QUIZ_QUESTIONS.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    });
    return correct;
  }, [selectedAnswers]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#f7f8fc] pb-16 text-[#202438]">
      {/* ── STICKY TOP NAVIGATION BAR ── */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#e2e4ef] bg-white/95 px-4 py-3 backdrop-blur-md sm:px-8 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e2e4ef] bg-white text-[#5d6377] transition-all hover:border-[#5555d9] hover:text-[#5555d9] active:scale-95 cursor-pointer shadow-xs"
            title="Back to Dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#eeedff] px-2 py-0.5 text-[11px] font-extrabold text-[#5555d9]">
                <BookOpen className="h-3 w-3" />
                Level A1 Foundation
              </span>
              <span className="text-xs text-[#8c92a4] font-medium hidden sm:inline">
                • Basic Writing
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-extrabold text-[#202438] leading-tight">
              Short Message Writing (संक्षिप्त संदेश लेखन)
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Study Timer Badge */}
          <div className="flex items-center gap-1.5 rounded-lg border border-[#e2e4ef] bg-[#f7f8fc] px-3 py-1.5 text-xs font-semibold text-[#5d6377]">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Study Time:</span>
            <span className="font-mono font-bold text-[#202438]">{formattedStudyTime}</span>
          </div>

          <button
            type="button"
            onClick={onSaveAndExit}
            className="rounded-xl border border-[#e2e4ef] bg-white px-3.5 py-1.5 text-xs font-bold text-[#5d6377] hover:border-emerald-500 hover:text-emerald-700 active:scale-95 transition-all shadow-xs cursor-pointer"
          >
            Save & Exit
          </button>
        </div>
      </header>

      {/* ── MAIN CONTENT CONTAINER ── */}
      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 space-y-8">
        {/* ── 1. MASTERCLASS VIDEO SESSION ── */}
        <section className="overflow-hidden rounded-3xl border border-[#e2e4ef] bg-white shadow-sm transition-all hover:shadow-md">
          <div className="flex flex-col lg:flex-row items-stretch">
            {/* Left: Video Area */}
            <div className="relative flex-1 bg-black min-h-[300px] sm:min-h-[360px] flex items-center justify-center overflow-hidden group">
              <video
                ref={videoRef}
                src="/assets/videos/short_messages_masterclass.mp4"
                poster={languageLabImg}
                className="h-full w-full object-cover max-h-[420px]"
                onPlay={() => setIsVideoPlaying(true)}
                onPause={() => setIsVideoPlaying(false)}
                controls={false}
              />

              {/* Video Overlay Gradient & Controls */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 opacity-90 transition-opacity">
                {/* Top Overlay Bar */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-xs font-bold text-white border border-white/20">
                    <VideoIcon className="h-3.5 w-3.5 text-red-400" />
                    Masterclass Video
                  </span>

                  <VideoFavouriteButton
                    video={{
                      id: 'a1_short_messages_video',
                      title: 'Short Message Writing Masterclass',
                      lessonTitle: 'Short Message Writing',
                      spaceId: '02_level_a1_foundation',
                      unitId: 'a1_u10_short_messages',
                      videoUrl: '/assets/videos/short_messages_masterclass.mp4',
                      levelBadge: 'Level A1 Foundation',
                    }}
                  />
                </div>

                {/* Big Center Play/Pause Button */}
                <button
                  type="button"
                  onClick={toggleVideoPlay}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-[#5555d9] shadow-2xl backdrop-blur-md transition-all hover:scale-110 active:scale-95 hover:bg-white cursor-pointer"
                  title={isVideoPlaying ? 'Pause Masterclass' : 'Play Masterclass'}
                >
                  {isVideoPlaying ? (
                    <Pause className="h-7 w-7 fill-current" />
                  ) : (
                    <Play className="h-7 w-7 fill-current ml-1" />
                  )}
                </button>

                {/* Bottom Overlay Controls */}
                <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-white">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold drop-shadow-md">
                      Speed:
                    </span>
                    {[0.75, 1.0, 1.25, 1.5].map((speed) => (
                      <button
                        key={speed}
                        type="button"
                        onClick={() => handleVideoSpeedChange(speed)}
                        className={`rounded-md px-2 py-0.5 text-xs font-bold transition-all ${
                          activeSpeed === speed
                            ? 'bg-[#5555d9] text-white shadow-xs'
                            : 'bg-white/20 text-white/80 hover:bg-white/30'
                        }`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>

                  <span className="text-xs text-white/70">
                    Interactive Video Lecture
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Masterclass Overview & Key Highlights */}
            <div className="w-full lg:w-84 border-t lg:border-t-0 lg:border-l border-[#e2e4ef] p-6 flex flex-col justify-between bg-gradient-to-b from-white to-[#f7f8fc]">
              <div>
                <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-[#5555d9] mb-2">
                  Lesson Overview • पाठ विवरण
                </span>
                <h2 className="text-lg font-black text-[#202438] mb-2">
                  Short Message Writing
                </h2>
                <p className="text-xs text-[#5d6377] leading-relaxed mb-4">
                  Master the art of crafting short, polite, and effective written messages for everyday digital chat, notices, leaves, invitations, reminders, and apologies in English & Hindi.
                </p>

                <div className="space-y-2.5">
                  <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 border border-[#e2e4ef] shadow-xs">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                      <MessageSquare className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#202438]">6 Core Message Categories</h4>
                      <p className="text-[11px] text-[#5d6377]">
                        Personal, Professional, Invitation, Reminder, Apology, and Thank You notes.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 border border-[#e2e4ef] shadow-xs">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#202438]">4-Part Standard Format</h4>
                      <p className="text-[11px] text-[#5d6377]">
                        Date/Time, Receiver, Main Message, and Sender Signature.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[#e2e4ef] flex items-center justify-between text-xs text-[#5d6377]">
                <span>CEFR Level: <strong className="text-[#202438]">A1 Foundation</strong></span>
                <span>Category: <strong className="text-[#202438]">Basic Writing</strong></span>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. INTRODUCTION SECTION ── */}
        <section className="rounded-3xl border border-[#e2e4ef] bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#5555d9] to-indigo-500 text-white shadow-md">
              <Send className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#5555d9]">
                Introduction • परिचय
              </span>
              <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                What is a Short Message? (संक्षिप्त संदेश क्या है?)
              </h2>
            </div>
          </div>

          {/* Bilingual Definition Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-indigo-100 bg-[#fbfbff] p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-[#5555d9] uppercase tracking-wide">
                  English Definition
                </span>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      'A short message is a brief written communication used to share important information with someone.'
                    )
                  }
                  className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#5555d9] border border-indigo-200 hover:bg-[#eeedff] transition-colors cursor-pointer"
                  title="Listen definition"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen</span>
                </button>
              </div>
              <p className="text-sm font-medium text-[#202438] leading-relaxed">
                “A short message is a brief written communication used to share important information with someone.”
              </p>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-[#fffdfa] p-5">
              <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wide block mb-2">
                हिंदी में व्याख्या
              </span>
              <p className="text-sm font-medium text-[#202438] leading-relaxed">
                “संक्षिप्त संदेश एक छोटा लिखित संदेश होता है, जिसका उपयोग किसी व्यक्ति तक महत्वपूर्ण जानकारी पहुँचाने के लिए किया जाता है।”
              </p>
            </div>
          </div>
        </section>

        {/* ── 3. SECTION 1: TYPES OF SHORT MESSAGES ── */}
        <section className="rounded-3xl border border-[#e2e4ef] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-[#e2e4ef] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white font-black text-lg shadow-md">
              1
            </div>
            <div>
              <span className="text-xs font-extrabold text-blue-600 uppercase tracking-wide">
                Classification • वर्गीकरण
              </span>
              <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                Types of Short Messages (संक्षिप्त संदेश के प्रकार)
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {MESSAGE_TYPES.map((type, idx) => {
              const IconComp = type.icon;
              return (
                <div
                  key={idx}
                  className="group rounded-2xl border border-[#e2e4ef] bg-[#fbfbff] p-4.5 hover:border-blue-300 hover:bg-white hover:shadow-xs transition-all space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr ${type.color} text-white shadow-xs`}
                    >
                      <IconComp className="h-4.5 w-4.5" />
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold border ${type.badgeBg}`}
                    >
                      Type {idx + 1}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold text-[#202438]">{type.titleEn}</h3>
                    <p className="text-xs font-bold text-[#5555d9] mt-0.5">{type.titleHi}</p>
                  </div>

                  <p className="text-xs text-[#5d6377] leading-relaxed">
                    {type.descEn} • {type.descHi}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 4. SECTION 2: FORMAT OF A SHORT MESSAGE ── */}
        <section className="rounded-3xl border border-[#e2e4ef] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e2e4ef] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white font-black text-lg shadow-md">
                2
              </div>
              <div>
                <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-wide">
                  Structure • प्रारूप
                </span>
                <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                  Format of a Short Message (संक्षिप्त संदेश का प्रारूप)
                </h2>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
              4 Structural Components
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FORMAT_PARTS.map((part) => (
              <div
                key={part.step}
                className="rounded-2xl border border-[#e2e4ef] bg-[#fbfbff] p-4.5 space-y-2 hover:border-emerald-300 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white text-xs font-black">
                    {part.step}
                  </span>
                  <span className="text-xs font-bold text-emerald-700">{part.titleHi}</span>
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-[#202438]">
                    {part.titleEn}
                  </h3>
                  <p className="text-xs text-[#5d6377] mt-0.5">
                    {part.descEn} • {part.descHi}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-2.5 border border-[#e2e4ef] text-xs font-mono text-[#202438]">
                  <span className="text-[#8c92a4] font-sans text-[11px] block">Example:</span>
                  {part.sample}
                </div>
              </div>
            ))}
          </div>

          {/* Visual Message Card Anatomy */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-emerald-800 tracking-wider">
                Visual Message Anatomy • संदेश संरचना
              </span>
              <span className="text-[11px] text-emerald-700 font-semibold">Standard layout</span>
            </div>

            <div className="rounded-xl bg-white p-4 border border-emerald-300 shadow-xs font-mono text-xs text-[#202438] space-y-2.5">
              <div className="flex justify-between items-center text-[11px] text-[#8c92a4] border-b border-[#e2e4ef] pb-1.5">
                <span>[1. Date & Time] 23 Nov, 10:00 AM</span>
                <span className="text-emerald-600 font-sans font-bold">SMS / Note</span>
              </div>
              <div className="text-blue-700 font-bold">[2. Receiver] Hi Rahul,</div>
              <div className="text-[#202438] pl-2 border-l-2 border-emerald-400">
                [3. Main Message] Don't forget our meeting at 10 AM tomorrow. Please arrive on time.
              </div>
              <div className="text-indigo-700 font-bold text-right">[4. Sender] Amit</div>
            </div>
          </div>
        </section>

        {/* ── 5. SECTION 3: MODEL EXAMPLES (ENGLISH + HINDI) ── */}
        <section className="rounded-3xl border border-[#e2e4ef] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e2e4ef] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#5555d9] to-indigo-600 text-white font-black text-lg shadow-md">
                3
              </div>
              <div>
                <span className="text-xs font-extrabold text-[#5555d9] uppercase tracking-wide">
                  Model Examples • आदर्श उदाहरण
                </span>
                <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                  Examples with English & Hindi (आदर्श संदेश)
                </h2>
              </div>
            </div>

            {/* Language view toggle */}
            <div className="flex rounded-xl bg-[#f0f2fa] p-1 border border-[#e2e4ef]">
              <button
                type="button"
                onClick={() => setExampleLangFilter('both')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  exampleLangFilter === 'both'
                    ? 'bg-[#5555d9] text-white shadow-xs'
                    : 'text-[#5d6377] hover:text-[#202438]'
                }`}
              >
                Both (दोनों)
              </button>
              <button
                type="button"
                onClick={() => setExampleLangFilter('en')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  exampleLangFilter === 'en'
                    ? 'bg-[#5555d9] text-white shadow-xs'
                    : 'text-[#5d6377] hover:text-[#202438]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setExampleLangFilter('hi')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  exampleLangFilter === 'hi'
                    ? 'bg-[#5555d9] text-white shadow-xs'
                    : 'text-[#5d6377] hover:text-[#202438]'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {MODEL_EXAMPLES.map((ex, idx) => {
              const IconComponent = ex.icon;
              return (
                <div
                  key={ex.id}
                  className="rounded-2xl border border-[#e2e4ef] bg-[#fbfbff] p-5 hover:border-indigo-200 transition-all space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#e2e4ef] pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-100 text-[#5555d9]">
                        <IconComponent className="h-4 w-4" />
                      </div>
                      <div>
                        <span className="text-xs font-extrabold text-[#202438]">
                          Example {idx + 1}: {ex.categoryEn}
                        </span>
                        <span className="text-xs text-[#5d6377] font-medium ml-1.5">
                          ({ex.categoryHi})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => speakText(ex.en, 0.9)}
                        className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#5555d9] border border-indigo-200 hover:bg-indigo-50 transition-colors cursor-pointer"
                        title="Listen message"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(`${ex.en}\n\n${ex.hi}`, ex.id)}
                        className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#5d6377] border border-[#e2e4ef] hover:border-[#5555d9] hover:text-[#5555d9] transition-colors cursor-pointer"
                        title="Copy text"
                      >
                        {copiedKey === ex.id ? (
                          <>
                            <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {(exampleLangFilter === 'both' || exampleLangFilter === 'en') && (
                      <div className="rounded-xl border border-blue-200 bg-white p-4 shadow-xs">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase tracking-wide block mb-1.5">
                          English Text
                        </span>
                        <pre className="text-xs font-mono text-[#202438] whitespace-pre-wrap leading-relaxed">
                          {ex.en}
                        </pre>
                      </div>
                    )}

                    {(exampleLangFilter === 'both' || exampleLangFilter === 'hi') && (
                      <div className="rounded-xl border border-amber-200 bg-white p-4 shadow-xs">
                        <span className="text-[11px] font-extrabold text-amber-700 uppercase tracking-wide block mb-1.5">
                          हिंदी अनुवाद (Hindi Translation)
                        </span>
                        <pre className="text-xs font-sans text-[#202438] whitespace-pre-wrap leading-relaxed font-medium">
                          {ex.hi}
                        </pre>
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] text-[#8c92a4] italic">
                    Context: {ex.context}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 6. SECTION 4: PRACTICE EXERCISES ── */}
        <section className="rounded-3xl border border-[#e2e4ef] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e2e4ef] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500 text-white font-black text-lg shadow-md">
                4
              </div>
              <div>
                <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wide">
                  Interactive Practice • अभ्यास कार्य
                </span>
                <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                  Practice Exercises (8 Topics)
                </h2>
              </div>
            </div>
            <span className="text-xs text-[#5d6377]">
              Exercise {activePracticeIndex + 1} of {PRACTICE_EXERCISES.length}
            </span>
          </div>

          {/* Exercise Topic Selector Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {PRACTICE_EXERCISES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePracticeIndex(idx)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  activePracticeIndex === idx
                    ? 'bg-[#5555d9] text-white shadow-sm'
                    : 'bg-[#f0f2fa] text-[#5d6377] hover:bg-[#e2e4ef]'
                }`}
              >
                <span>Task {item.id}</span>
                {studentPracticeDrafts[item.id]?.trim() && (
                  <CheckCircle2 className="h-3 w-3 text-emerald-300" />
                )}
              </button>
            ))}
          </div>

          {/* Active Exercise Card */}
          <div className="rounded-2xl border border-indigo-200 bg-gradient-to-b from-indigo-50/40 to-white p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-[11px] font-black text-white">
                  Topic #{currentExercise.id}
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-[#202438]">
                  {currentExercise.topicEn}
                </h3>
              </div>
              <p className="text-xs font-bold text-[#5555d9]">{currentExercise.topicHi}</p>
              <p className="text-xs text-[#5d6377] italic">💡 Tip: {currentExercise.hintEn}</p>
            </div>

            {/* Student Typing Area */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#5d6377]">
                <label htmlFor="student-msg-draft" className="font-bold text-[#202438]">
                  Write your message here (English or Hindi):
                </label>
                <span>
                  {(studentPracticeDrafts[currentExercise.id] || '').length} characters
                </span>
              </div>
              <textarea
                id="student-msg-draft"
                rows={3}
                value={studentPracticeDrafts[currentExercise.id] || ''}
                onChange={(e) =>
                  setStudentPracticeDrafts((prev) => ({
                    ...prev,
                    [currentExercise.id]: e.target.value,
                  }))
                }
                placeholder="Type your short message (e.g., Hi Rohan, I will be late by 20 minutes...)"
                className="w-full rounded-xl border border-[#e2e4ef] bg-white p-3 text-xs sm:text-sm font-mono text-[#202438] placeholder:text-[#8c92a4] focus:border-[#5555d9] focus:outline-none"
              />
            </div>

            {/* Model Answer Toggle */}
            <div className="flex items-center justify-between pt-2 border-t border-[#e2e4ef]">
              <button
                type="button"
                onClick={() =>
                  setRevealedModels((prev) => ({
                    ...prev,
                    [currentExercise.id]: !prev[currentExercise.id],
                  }))
                }
                className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-[#5555d9] hover:bg-indigo-50 transition-all cursor-pointer"
              >
                {revealedModels[currentExercise.id] ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Hide Model Answer</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>Show Model Answer (आदर्श उत्तर देखें)</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activePracticeIndex === 0}
                  onClick={() => setActivePracticeIndex((prev) => Math.max(0, prev - 1))}
                  className="rounded-xl border border-[#e2e4ef] bg-white px-3 py-1.5 text-xs font-bold text-[#5d6377] hover:bg-[#f7f8fc] disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={activePracticeIndex === PRACTICE_EXERCISES.length - 1}
                  onClick={() =>
                    setActivePracticeIndex((prev) =>
                      Math.min(PRACTICE_EXERCISES.length - 1, prev + 1)
                    )
                  }
                  className="rounded-xl bg-[#5555d9] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-40 cursor-pointer shadow-xs"
                >
                  Next Topic
                </button>
              </div>
            </div>

            {/* Revealed Model Box */}
            {revealedModels[currentExercise.id] && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2.5 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-800 uppercase tracking-wide">
                    Expert Model Answer
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(currentExercise.modelEn)}
                    className="flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200 hover:bg-emerald-50 cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Listen</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="rounded-lg bg-white p-2.5 border border-emerald-200 font-mono text-xs text-[#202438]">
                    <span className="text-[11px] text-emerald-700 font-bold block mb-0.5">
                      English:
                    </span>
                    {currentExercise.modelEn}
                  </div>
                  <div className="rounded-lg bg-white p-2.5 border border-emerald-200 font-sans text-xs text-[#202438]">
                    <span className="text-[11px] text-amber-700 font-bold block mb-0.5">
                      हिंदी:
                    </span>
                    {currentExercise.modelHi}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── 7. SECTION 5: 5 IMPORTANT TIPS ── */}
        <section className="rounded-3xl border border-[#e2e4ef] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-[#e2e4ef] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white font-black text-lg shadow-md">
              5
            </div>
            <div>
              <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-wide">
                Best Practices • महत्वपूर्ण सुझाव
              </span>
              <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                5 Essential Tips for Short Message Writing
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {IMPORTANT_TIPS.map((tip, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-2xl border border-[#e2e4ef] bg-[#fbfbff] p-4 hover:border-indigo-300 hover:bg-white transition-all"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-[#5555d9] font-black text-xs mt-0.5">
                  {idx + 1}
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-[#202438]">{tip.en}</h4>
                  <p className="text-xs font-bold text-[#5555d9] mt-0.5">{tip.hi}</p>
                  <p className="text-[11px] text-[#5d6377] mt-1 leading-relaxed">{tip.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── 8. SECTION 6: QUICK KNOWLEDGE CHECK (QUIZ) ── */}
        <section className="rounded-3xl border border-[#e2e4ef] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e2e4ef] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-600 text-white font-black text-lg shadow-md">
                6
              </div>
              <div>
                <span className="text-xs font-extrabold text-teal-700 uppercase tracking-wide">
                  Quick Check • स्व-मूल्यांकन
                </span>
                <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                  Short Messages Knowledge Quiz
                </h2>
              </div>
            </div>

            {showQuizResults ? (
              <div className="flex items-center gap-2">
                <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-700 border border-emerald-200">
                  Score: {quizScore} / {QUIZ_QUESTIONS.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAnswers({});
                    setShowQuizResults(false);
                  }}
                  className="flex items-center gap-1 rounded-xl border border-[#e2e4ef] bg-white px-2.5 py-1.5 text-xs font-bold text-[#5d6377] hover:bg-[#f7f8fc] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            ) : (
              <span className="text-xs text-[#5d6377] font-medium">
                Answer all 3 questions to check your message-writing basics.
              </span>
            )}
          </div>

          <div className="space-y-4">
            {QUIZ_QUESTIONS.map((q, qIndex) => {
              const selectedOpt = selectedAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[#e2e4ef] bg-[#fbfbff] p-4 sm:p-5 space-y-3"
                >
                  <div>
                    <span className="text-xs font-bold text-teal-700">Question {qIndex + 1} of 3</span>
                    <h3 className="text-sm font-extrabold text-[#202438]">{q.questionEn}</h3>
                    <p className="text-xs text-[#5d6377] mt-0.5">{q.questionHi}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selectedOpt === optIdx;
                      const isCorrect = optIdx === q.correctIndex;

                      let btnStyle =
                        'border-[#e2e4ef] bg-white text-[#202438] hover:border-teal-300';
                      if (showQuizResults) {
                        if (isCorrect) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                        } else if (isSelected && !isCorrect) {
                          btnStyle = 'border-rose-400 bg-rose-50 text-rose-900 line-through';
                        }
                      } else if (isSelected) {
                        btnStyle = 'border-teal-600 bg-teal-50 text-teal-900 font-bold';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={showQuizResults}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`flex items-center gap-2.5 rounded-xl border p-3 text-xs text-left transition-all cursor-pointer ${btnStyle}`}
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black/5 text-[11px] font-black">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {showQuizResults && (
                    <div className="rounded-xl bg-white p-3 border border-[#e2e4ef] text-xs text-[#5d6377] leading-relaxed">
                      <strong className="text-[#202438]">Explanation: </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!showQuizResults && (
            <div className="flex justify-end">
              <button
                type="button"
                disabled={Object.keys(selectedAnswers).length < QUIZ_QUESTIONS.length}
                onClick={() => setShowQuizResults(true)}
                className={`rounded-xl px-5 py-2.5 text-xs font-black transition-all ${
                  Object.keys(selectedAnswers).length === QUIZ_QUESTIONS.length
                    ? 'bg-teal-600 text-white shadow-md hover:bg-teal-700 cursor-pointer'
                    : 'bg-[#e2e4ef] text-[#8c92a4] cursor-not-allowed'
                }`}
              >
                Check Answers
              </button>
            </div>
          )}
        </section>

        {/* ── 9. LESSON SAVE & EXIT FOOTER WITH NEXT LESSON BUTTON ── */}
        <LessonSaveExitFooter
          lessonTitle="Short Message Writing"
          nextLessonTitle="Daily Routines & Hobbies"
          onSaveAndExit={() => {
            if (onSaveAndExit) {
              onSaveAndExit();
            }
          }}
          onNextLesson={() => {
            if (onNextLesson) {
              onNextLesson();
            }
          }}
          buttonLabel="Save & Exit"
        />
      </main>
    </div>
  );
}

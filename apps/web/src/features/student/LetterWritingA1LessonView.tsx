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
  HelpCircle,
  Mail,
  Send,
  FileText,
  Copy,
  CheckCheck,
  RotateCcw,
  AlertCircle,
  Building,
  GraduationCap,
  Briefcase,
  Users,
  Heart,
  MessageSquare,
  Check,
  Search,
} from 'lucide-react';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import languageLabImg from '../../assets/language-lab.jpg';

export interface LetterWritingA1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

// ── DATA: FORMAL LETTER EXAMPLES ──
const FORMAL_LETTER_EXAMPLES = [
  { en: 'Application for sick leave', hi: 'बीमारी के कारण छुट्टी के लिए आवेदन', icon: FileText },
  { en: 'Letter to the Principal', hi: 'प्रधानाचार्य को पत्र', icon: GraduationCap },
  { en: 'Complaint Letter', hi: 'शिकायत पत्र', icon: AlertCircle },
  { en: 'Job Application', hi: 'नौकरी के लिए आवेदन', icon: Briefcase },
  { en: 'Request Letter', hi: 'अनुरोध पत्र', icon: Mail },
  { en: 'Letter to the Manager', hi: 'मैनेजर को पत्र', icon: Building },
];

// ── DATA: FORMAL LETTER 8-STEP FORMAT ──
const FORMAL_FORMAT_STEPS = [
  {
    step: 1,
    titleEn: "Sender's Address",
    titleHi: 'प्रेषक का पता',
    descEn: 'Address of the person writing the letter.',
    descHi: 'पत्र लिखने वाले का पता।',
    example: 'Rahul Sharma\nDehradun, Uttarakhand',
  },
  {
    step: 2,
    titleEn: 'Date',
    titleHi: 'दिनांक',
    descEn: 'Date of writing the letter.',
    descHi: 'पत्र लिखने की तारीख।',
    example: '23 November 2026',
  },
  {
    step: 3,
    titleEn: "Receiver's Address",
    titleHi: 'प्राप्तकर्ता का पता',
    descEn: 'Name/designation and address of the recipient.',
    descHi: 'जिसे पत्र लिखा जा रहा है उसका पद और पता।',
    example: 'To,\nThe Principal,\nABC College, Dehradun',
  },
  {
    step: 4,
    titleEn: 'Subject',
    titleHi: 'विषय',
    descEn: 'The main purpose of writing the letter.',
    descHi: 'पत्र लिखने का मुख्य उद्देश्य।',
    example: 'Subject: Application for Sick Leave',
  },
  {
    step: 5,
    titleEn: 'Salutation',
    titleHi: 'संबोधन',
    descEn: 'Respected Sir/Madam,',
    descHi: 'महोदय / महोदया,',
    example: 'Respected Sir/Madam,',
  },
  {
    step: 6,
    titleEn: 'Body of the Letter',
    titleHi: 'पत्र का मुख्य भाग',
    descEn: '• Introduction\n• Main purpose\n• Request or conclusion',
    descHi: '• परिचय\n• मुख्य विषय\n• अनुरोध या निष्कर्ष',
    example:
      'I am a student of your college. I am suffering from fever and am unable to attend classes.\n\nTherefore, I kindly request you to grant me leave for two days, from 24 November to 25 November 2026.\n\nI shall be grateful for your consideration.',
  },
  {
    step: 7,
    titleEn: 'Complimentary Closing',
    titleHi: 'समापन',
    descEn: 'Yours faithfully / Yours sincerely',
    descHi: 'सधन्यवाद / भवदीय',
    example: 'Yours faithfully,',
  },
  {
    step: 8,
    titleEn: 'Name and Signature',
    titleHi: 'नाम एवं हस्ताक्षर',
    descEn: 'Your name and signature.',
    descHi: 'आपका नाम और हस्ताक्षर।',
    example: 'Rahul Sharma\nClass: MCA',
  },
];

// ── DATA: INFORMAL LETTER EXAMPLES ──
const INFORMAL_LETTER_EXAMPLES = [
  { en: 'Letter to a friend', hi: 'मित्र को पत्र', icon: Users },
  { en: 'Letter to parents', hi: 'माता-पिता को पत्र', icon: Heart },
  { en: 'Letter to a brother or sister', hi: 'भाई या बहन को पत्र', icon: Users },
  { en: 'Invitation Letter', hi: 'निमंत्रण पत्र', icon: Mail },
  { en: 'Thank You Letter', hi: 'धन्यवाद पत्र', icon: CheckCircle2 },
  { en: 'Letter describing a holiday', hi: 'छुट्टियों का वर्णन करने वाला पत्र', icon: Send },
];

// ── DATA: INFORMAL LETTER 6-STEP FORMAT ──
const INFORMAL_FORMAT_STEPS = [
  {
    step: 1,
    titleEn: "Sender's Address",
    titleHi: 'प्रेषक का पता',
    descEn: 'Address of the person writing.',
    descHi: 'पत्र लिखने वाले का पता।',
    example: 'Rahul Sharma\nDehradun, Uttarakhand',
  },
  {
    step: 2,
    titleEn: 'Date',
    titleHi: 'दिनांक',
    descEn: 'Date of writing the letter.',
    descHi: 'पत्र लिखने की तारीख।',
    example: '23 November 2026',
  },
  {
    step: 3,
    titleEn: 'Salutation',
    titleHi: 'संबोधन',
    descEn: 'Dear Rahul / Dear Friend / Dear Brother,',
    descHi: 'प्रिय मित्र / प्रिय भाई / प्रिय बहन,',
    example: 'Dear Amit,',
  },
  {
    step: 4,
    titleEn: 'Body of the Letter',
    titleHi: 'पत्र का मुख्य भाग',
    descEn: '• Opening greetings\n• Main message\n• Personal thoughts and feelings',
    descHi: '• कुशलक्षेम पूछना\n• मुख्य विषय\n• भावनाओं एवं विचारों को व्यक्त करना',
    example:
      'I hope you are doing well. I am also fine here.\n\nI am writing this letter to tell you about my college. My college has a beautiful campus, a good library, and well-equipped computer laboratories. The teachers are very helpful and supportive.\n\nI have made many new friends, and I enjoy participating in different activities. College life is a wonderful experience for me.\n\nI hope you will visit my college soon. Give my regards to your parents.',
  },
  {
    step: 5,
    titleEn: 'Complimentary Closing',
    titleHi: 'समापन',
    descEn: 'Yours lovingly / Your friend / With love',
    descHi: 'तुम्हारा मित्र / तुम्हारा प्रिय / स्नेह सहित',
    example: 'Your loving friend,',
  },
  {
    step: 6,
    titleEn: 'Name',
    titleHi: 'नाम',
    descEn: 'Your first name.',
    descHi: 'आपका नाम।',
    example: 'Rahul',
  },
];

// ── DATA: SAMPLE LETTERS ──
const SAMPLE_FORMAL_LETTER = {
  titleEn: 'Example 1: Application for Sick Leave',
  titleHi: 'उदाहरण 1: बीमारी के कारण अवकाश हेतु आवेदन',
  en: `Rahul Sharma
Dehradun, Uttarakhand

23 November 2026

To,
The Principal,
ABC College, Dehradun

Subject: Application for Sick Leave

Respected Sir/Madam,

I am a student of your college. I am suffering from fever and am unable to attend classes.

Therefore, I kindly request you to grant me leave for two days, from 24 November to 25 November 2026.

I shall be grateful for your consideration.

Yours faithfully,
Rahul Sharma
Class: MCA`,
  hi: `राहुल शर्मा
देहरादून, उत्तराखंड

दिनांक: 23 नवंबर 2026

सेवा में,
प्रधानाचार्य महोदय,
एबीसी कॉलेज, देहरादून।

विषय: बीमारी के कारण अवकाश हेतु आवेदन।

महोदय,

सविनय निवेदन है कि मैं आपके महाविद्यालय का विद्यार्थी हूँ। मुझे बुखार है, जिसके कारण मैं कक्षा में उपस्थित होने में असमर्थ हूँ।

अतः आपसे विनम्र अनुरोध है कि कृपया मुझे 24 नवंबर से 25 नवंबर 2026 तक दो दिनों का अवकाश प्रदान करने की कृपा करें।

इसके लिए मैं आपका आभारी रहूँगा।

धन्यवाद।

भवदीय,
राहुल शर्मा
कक्षा: एमसीए`,
};

const SAMPLE_INFORMAL_LETTER = {
  titleEn: 'Example 2: Letter to a Friend About Your College',
  titleHi: 'उदाहरण 2: मित्र को कॉलेज के बारे में पत्र',
  en: `Rahul Sharma
Dehradun, Uttarakhand

23 November 2026

Dear Amit,

I hope you are doing well. I am also fine here.

I am writing this letter to tell you about my college. My college has a beautiful campus, a good library, and well-equipped computer laboratories. The teachers are very helpful and supportive.

I have made many new friends, and I enjoy participating in different activities. College life is a wonderful experience for me.

I hope you will visit my college soon. Give my regards to your parents.

Your loving friend,
Rahul`,
  hi: `राहुल शर्मा
देहरादून, उत्तराखंड

दिनांक: 23 नवंबर 2026

प्रिय अमित,

सप्रेम नमस्कार!

आशा करता हूँ कि तुम स्वस्थ और खुश होगे। मैं भी यहाँ कुशल हूँ।

मैं तुम्हें अपने कॉलेज के बारे में बताने के लिए यह पत्र लिख रहा हूँ। मेरा कॉलेज बहुत सुंदर है। यहाँ एक अच्छा पुस्तकालय और आधुनिक कंप्यूटर प्रयोगशालाएँ हैं। हमारे शिक्षक बहुत सहयोगी और मददगार हैं।

मेरे कई नए मित्र बन गए हैं और मुझे विभिन्न गतिविधियों में भाग लेना अच्छा लगता है। कॉलेज का जीवन मेरे लिए एक बहुत अच्छा अनुभव है।

आशा है कि तुम जल्द ही मेरे कॉलेज आओगे। अपने माता-पिता को मेरा प्रणाम कहना।

तुम्हारा प्रिय मित्र,
राहुल`,
};

// ── DATA: DIFFERENCE TABLE ──
const DIFFERENCE_ROWS = [
  {
    basisEn: 'Purpose',
    basisHi: 'उद्देश्य',
    formalEn: 'Official work',
    formalHi: 'आधिकारिक कार्य',
    informalEn: 'Personal communication',
    informalHi: 'व्यक्तिगत बातचीत',
  },
  {
    basisEn: 'Language',
    basisHi: 'भाषा',
    formalEn: 'Professional',
    formalHi: 'औपचारिक',
    informalEn: 'Friendly',
    informalHi: 'सरल और आत्मीय',
  },
  {
    basisEn: 'Written to',
    basisHi: 'किसे लिखते हैं',
    formalEn: 'Principal, Manager, Officer',
    formalHi: 'अधिकारी, प्रधानाचार्य',
    informalEn: 'Friends, Family',
    informalHi: 'मित्र, परिवार',
  },
  {
    basisEn: 'Tone',
    basisHi: 'शैली',
    formalEn: 'Respectful',
    formalHi: 'सम्मानजनक',
    informalEn: 'Casual and friendly',
    informalHi: 'मित्रतापूर्ण',
  },
  {
    basisEn: 'Subject',
    basisHi: 'विषय',
    formalEn: 'Usually required',
    formalHi: 'सामान्यतः आवश्यक',
    informalEn: 'Usually not required',
    informalHi: 'सामान्यतः आवश्यक नहीं',
  },
];

// ── DATA: VOCABULARY LIST ──
const VOCABULARY_ITEMS = [
  { en: 'Respected Sir', hi: 'आदरणीय महोदय', note: 'Formal greeting for authority / शिक्षक या अधिकारी हेतु' },
  { en: 'Dear Friend', hi: 'प्रिय मित्र', note: 'Informal greeting for a friend / मित्र हेतु आत्मीय संबोधन' },
  { en: 'Subject', hi: 'विषय', note: 'Summary purpose line / पत्र का मुख्य उद्देश्य' },
  { en: 'Kindly', hi: 'कृपया', note: 'Polite formal word for please / विनम्र निवेदन' },
  { en: 'Request', hi: 'अनुरोध', note: 'Asking politely for action / विनम्र विनती' },
  { en: 'Permission', hi: 'अनुमति', note: 'Official consent / आधिकारिक आज्ञा' },
  { en: 'Leave', hi: 'अवकाश', note: 'Formal time off / काम या कक्षा से छुट्टी' },
  { en: 'Sincerely', hi: 'भवदीय / सादर', note: 'Professional formal closing / औपचारिक समापन' },
  { en: 'Yours faithfully', hi: 'आपका विश्वासी', note: 'Formal sign-off when name is unknown / आधिकारिक अंत' },
  { en: 'Yours lovingly', hi: 'तुम्हारा प्रिय', note: 'Warm informal sign-off / आत्मीय समापन' },
  { en: 'Gratitude', hi: 'आभार', note: 'Thankfulness and appreciation / कृतज्ञता' },
  { en: 'Consideration', hi: 'विचार / ध्यान', note: 'Thoughtful attention to request / ध्यान देना' },
  { en: 'Inform', hi: 'सूचित करना', note: 'To give facts or notice / जानकारी देना' },
  { en: 'Invitation', hi: 'निमंत्रण', note: 'Request to attend or join / बुलावा' },
];

// ── DATA: QUICK KNOWLEDGE CHECK ──
const QUIZ_QUESTIONS = [
  {
    id: 1,
    questionEn: 'Which line is mandatory in a Formal Letter to indicate its purpose?',
    questionHi: 'औपचारिक पत्र में उसका उद्देश्य बताने के लिए कौन सी पंक्ति अनिवार्य होती है?',
    options: ['Subject (विषय)', 'Yours lovingly (तुम्हारा प्रिय)', 'Dear Friend (प्रिय मित्र)', 'Casual emoji'],
    correctIndex: 0,
    explanation: 'A Subject line (विषय) is essential in formal letters so the official recipient immediately knows the exact purpose.',
  },
  {
    id: 2,
    questionEn: 'What is the appropriate complimentary closing for a formal letter to your Principal?',
    questionHi: 'प्रधानाचार्य को लिखे जाने वाले औपचारिक पत्र का उपयुक्त समापन क्या है?',
    options: ['With lots of love', 'Yours faithfully / Yours sincerely', 'See ya later', 'Best buddy'],
    correctIndex: 1,
    explanation: 'Professional complimentary closings like "Yours faithfully" or "Yours sincerely" (भवदीय / आपका विश्वासी) preserve respectful protocol.',
  },
  {
    id: 3,
    questionEn: 'An informal letter is primarily written to:',
    questionHi: 'अनौपचारिक पत्र मुख्यतः किसे लिखा जाता है?',
    options: ['Bank Manager or Police Officer', 'Municipal Commissioner', 'Friends, family members, or relatives', 'Company HR Department'],
    correctIndex: 2,
    explanation: 'Informal letters are written in a personal, affectionate tone to friends, parents, siblings, and relatives.',
  },
];

export function LetterWritingA1LessonView({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
}: LetterWritingA1LessonViewProps) {
  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [activeSpeed, setActiveSpeed] = useState<number>(1);

  // ── Speech Synthesis State ──
  const [activeSpeakingText, setActiveSpeakingText] = useState<string | null>(null);

  // ── Copy to Clipboard State ──
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // ── Letter View Mode (Dual Language Tabs) ──
  const [formalLetterLang, setFormalLetterLang] = useState<'both' | 'en' | 'hi'>('both');
  const [informalLetterLang, setInformalLetterLang] = useState<'both' | 'en' | 'hi'>('both');

  // ── Vocabulary Search ──
  const [vocabSearch, setVocabSearch] = useState<string>('');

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

  const filteredVocab = useMemo(() => {
    if (!vocabSearch.trim()) return VOCABULARY_ITEMS;
    const q = vocabSearch.toLowerCase();
    return VOCABULARY_ITEMS.filter(
      (item) => item.en.toLowerCase().includes(q) || item.hi.toLowerCase().includes(q)
    );
  }, [vocabSearch]);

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
              Formal and Informal Letter Writing (औपचारिक एवं अनौपचारिक पत्र लेखन)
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
                src="/assets/videos/letter_writing_masterclass.mp4"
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
                      id: 'a1_letter_writing_video',
                      title: 'Formal & Informal Letter Writing Masterclass',
                      lessonTitle: 'Formal and Informal Letter Writing',
                      spaceId: '02_level_a1_foundation',
                      unitId: 'a1_u10_letter_writing',
                      videoUrl: '/assets/videos/letter_writing_masterclass.mp4',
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
                  Formal & Informal Letter Writing
                </h2>
                <p className="text-xs text-[#5d6377] leading-relaxed mb-4">
                  Learn how to write professional formal letters (sick leave, principal applications) and warm informal letters to friends and relatives in both English and Hindi.
                </p>

                <div className="space-y-2.5">
                  <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 border border-[#e2e4ef] shadow-xs">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#202438]">8-Step Formal Structure</h4>
                      <p className="text-[11px] text-[#5d6377]">
                        Sender, Date, Receiver, Subject, Salutation, Body, Closing, Signature.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 border border-[#e2e4ef] shadow-xs">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-[#5555d9]">
                      <Heart className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#202438]">6-Step Informal Structure</h4>
                      <p className="text-[11px] text-[#5d6377]">
                        Personal greetings, body, affectionate closings for friends & family.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[#e2e4ef] flex items-center justify-between text-xs text-[#5d6377]">
                <span>CEFR Level: <strong className="text-[#202438]">A1 Foundation</strong></span>
                <span>Category: <strong className="text-[#202438]">Writing Skill</strong></span>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. INTRODUCTION SECTION ── */}
        <section className="rounded-3xl border border-[#e2e4ef] bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#5555d9] to-indigo-500 text-white shadow-md">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#5555d9]">
                Introduction • परिचय
              </span>
              <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                What is Letter Writing? (पत्र लेखन क्या है?)
              </h2>
            </div>
          </div>

          {/* Bilingual Definition Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="rounded-2xl border border-indigo-100 bg-[#fbfbff] p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-[#5555d9] uppercase tracking-wide">
                  English Definition
                </span>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      'Letter writing is a way of communicating our thoughts, information, requests, or feelings to another person through written words.'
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
                “Letter writing is a way of communicating our thoughts, information, requests, or feelings to another person through written words.”
              </p>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-[#fffdfa] p-5">
              <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wide block mb-2">
                हिंदी में व्याख्या
              </span>
              <p className="text-sm font-medium text-[#202438] leading-relaxed">
                “पत्र लेखन एक ऐसा माध्यम है जिसके द्वारा हम अपने विचार, जानकारी, अनुरोध और भावनाओं को लिखित रूप में दूसरे व्यक्ति तक पहुँचाते हैं।”
              </p>
            </div>
          </div>

          {/* Two Main Types Banner */}
          <div className="rounded-2xl border border-[#e2e4ef] bg-[#f7f8fc] p-5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#5d6377] mb-3">
              There are two main types of letters (पत्र मुख्यतः दो प्रकार के होते हैं):
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3.5 rounded-xl bg-white p-4 border border-blue-200 shadow-xs">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 font-black text-base">
                  1
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-[#202438]">Formal Letter</h4>
                  <p className="text-xs text-[#5d6377]">औपचारिक पत्र (Official & Professional)</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-xl bg-white p-4 border border-emerald-200 shadow-xs">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 font-black text-base">
                  2
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-[#202438]">Informal Letter</h4>
                  <p className="text-xs text-[#5d6377]">अनौपचारिक पत्र (Friends & Family)</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 3. SECTION 1: FORMAL LETTER ── */}
        <section className="rounded-3xl border border-[#e2e4ef] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e2e4ef] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white font-black text-lg shadow-md">
                1
              </div>
              <div>
                <span className="text-xs font-extrabold text-blue-600 uppercase tracking-wide">
                  Section 1 • भाग 1
                </span>
                <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                  Formal Letter (औपचारिक पत्र)
                </h2>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 border border-blue-200 self-start sm:self-auto">
              <Briefcase className="h-3.5 w-3.5" />
              Official & Professional Communication
            </span>
          </div>

          {/* English & Hindi Explanations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-extrabold text-blue-700 uppercase tracking-wide">
                  English Explanation
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      'A formal letter is written for official or professional purposes. It is generally written to people with whom we have a professional or official relationship.'
                    )
                  }
                  className="rounded-lg bg-white px-2 py-0.5 text-xs font-bold text-blue-600 border border-blue-200 hover:bg-blue-50 transition-colors flex items-center gap-1 cursor-pointer"
                  title="Listen"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen</span>
                </button>
              </div>
              <p className="text-sm text-[#202438] leading-relaxed">
                A formal letter is written for official or professional purposes. It is generally written to people with whom we have a professional or official relationship.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e2e4ef] bg-[#f7f8fc] p-5">
              <h3 className="text-xs font-extrabold text-[#5d6377] uppercase tracking-wide mb-2">
                Hindi Explanation (हिंदी में व्याख्या)
              </h3>
              <p className="text-sm text-[#202438] leading-relaxed">
                औपचारिक पत्र किसी सरकारी अधिकारी, प्रधानाचार्य, प्रबंधक, शिक्षक या किसी संस्था को आधिकारिक कार्य के लिए लिखा जाता है। इसकी भाषा विनम्र, स्पष्ट और सम्मानजनक होती है।
              </p>
            </div>
          </div>

          {/* Examples of Formal Letters */}
          <div>
            <h3 className="text-sm font-extrabold text-[#202438] mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-600" />
              Examples of Formal Letters (औपचारिक पत्र के उदाहरण):
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {FORMAL_LETTER_EXAMPLES.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-2xl border border-[#e2e4ef] bg-white p-4 hover:border-blue-300 hover:shadow-xs transition-all"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 mt-0.5">
                      <IconComponent className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-[#202438]">{item.en}</h4>
                      <p className="text-xs text-[#5d6377] mt-0.5">{item.hi}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Format of a Formal Letter (8 Steps) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#202438]">
                  Format of a Formal Letter (औपचारिक पत्र का प्रारूप)
                </h3>
                <p className="text-xs text-[#5d6377]">
                  Standard 8-step structure followed in academic and professional correspondence.
                </p>
              </div>
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-extrabold text-blue-700 border border-blue-200">
                8 Essential Steps
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {FORMAL_FORMAT_STEPS.map((step) => (
                <div
                  key={step.step}
                  className="rounded-2xl border border-[#e2e4ef] bg-[#fbfbff] p-4 hover:border-blue-300 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-blue-600 text-white text-xs font-black">
                      {step.step}
                    </span>
                    <span className="text-xs font-bold text-blue-600">{step.titleHi}</span>
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-[#202438]">{step.titleEn}</h4>
                    <p className="text-[11px] text-[#5d6377] mt-0.5 whitespace-pre-line">
                      {step.descEn} • {step.descHi}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 border border-[#e2e4ef] text-[11px] font-mono text-[#202438] whitespace-pre-line">
                    {step.example}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Example 1: Application for Sick Leave */}
          <div className="rounded-3xl border border-blue-200 bg-gradient-to-b from-blue-50/50 to-white p-5 sm:p-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold text-blue-700 uppercase tracking-wide">
                  Model Application • आदर्श पत्र
                </span>
                <h3 className="text-base sm:text-lg font-black text-[#202438]">
                  {SAMPLE_FORMAL_LETTER.titleEn}
                </h3>
                <p className="text-xs text-[#5d6377]">{SAMPLE_FORMAL_LETTER.titleHi}</p>
              </div>

              {/* Language Switch Tabs & Copy */}
              <div className="flex items-center gap-2">
                <div className="flex rounded-xl bg-white p-1 border border-[#e2e4ef] shadow-xs">
                  <button
                    type="button"
                    onClick={() => setFormalLetterLang('both')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      formalLetterLang === 'both'
                        ? 'bg-blue-600 text-white'
                        : 'text-[#5d6377] hover:text-[#202438]'
                    }`}
                  >
                    Both (दोनों)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormalLetterLang('en')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      formalLetterLang === 'en'
                        ? 'bg-blue-600 text-white'
                        : 'text-[#5d6377] hover:text-[#202438]'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormalLetterLang('hi')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      formalLetterLang === 'hi'
                        ? 'bg-blue-600 text-white'
                        : 'text-[#5d6377] hover:text-[#202438]'
                    }`}
                  >
                    हिंदी
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `${SAMPLE_FORMAL_LETTER.en}\n\n---\n\n${SAMPLE_FORMAL_LETTER.hi}`,
                      'formal_letter'
                    )
                  }
                  className="flex items-center gap-1 rounded-xl border border-[#e2e4ef] bg-white px-3 py-1.5 text-xs font-bold text-[#5d6377] hover:border-blue-500 hover:text-blue-700 active:scale-95 transition-all shadow-xs cursor-pointer"
                  title="Copy Sick Leave Letter"
                >
                  {copiedKey === 'formal_letter' ? (
                    <>
                      <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied!</span>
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

            {/* Letter Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {(formalLetterLang === 'both' || formalLetterLang === 'en') && (
                <div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-[#e2e4ef] pb-3 mb-4">
                      <span className="text-xs font-extrabold text-blue-700 uppercase tracking-wide">
                        English Letter (Sick Leave Application)
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(SAMPLE_FORMAL_LETTER.en, 0.9)}
                        className="flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
                        title="Listen to full letter"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen Aloud</span>
                      </button>
                    </div>
                    <pre className="text-xs font-mono text-[#202438] whitespace-pre-wrap leading-relaxed">
                      {SAMPLE_FORMAL_LETTER.en}
                    </pre>
                  </div>
                </div>
              )}

              {(formalLetterLang === 'both' || formalLetterLang === 'hi') && (
                <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-[#e2e4ef] pb-3 mb-4">
                      <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wide">
                        हिंदी पत्र (बीमारी के कारण अवकाश हेतु आवेदन)
                      </span>
                      <span className="text-xs text-[#8c92a4]">मानक प्रारूप</span>
                    </div>
                    <pre className="text-xs font-sans text-[#202438] whitespace-pre-wrap leading-relaxed font-medium">
                      {SAMPLE_FORMAL_LETTER.hi}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── 4. SECTION 2: INFORMAL LETTER ── */}
        <section className="rounded-3xl border border-[#e2e4ef] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e2e4ef] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white font-black text-lg shadow-md">
                2
              </div>
              <div>
                <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-wide">
                  Section 2 • भाग 2
                </span>
                <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                  Informal Letter (अनौपचारिक पत्र)
                </h2>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200 self-start sm:self-auto">
              <Heart className="h-3.5 w-3.5" />
              Friends, Family & Relatives
            </span>
          </div>

          {/* English & Hindi Explanations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-extrabold text-emerald-700 uppercase tracking-wide">
                  English Explanation
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      'An informal letter is written to family members, friends, relatives, or people we know personally. It is written in a friendly and personal style.'
                    )
                  }
                  className="rounded-lg bg-white px-2 py-0.5 text-xs font-bold text-emerald-600 border border-emerald-200 hover:bg-emerald-50 transition-colors flex items-center gap-1 cursor-pointer"
                  title="Listen"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen</span>
                </button>
              </div>
              <p className="text-sm text-[#202438] leading-relaxed">
                An informal letter is written to family members, friends, relatives, or people we know personally. It is written in a friendly and personal style.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e2e4ef] bg-[#f7f8fc] p-5">
              <h3 className="text-xs font-extrabold text-[#5d6377] uppercase tracking-wide mb-2">
                Hindi Explanation (हिंदी में व्याख्या)
              </h3>
              <p className="text-sm text-[#202438] leading-relaxed">
                अनौपचारिक पत्र अपने मित्रों, माता-पिता, भाई-बहन, रिश्तेदारों या परिचितों को लिखा जाता है। इसकी भाषा सरल, आत्मीय और बातचीत जैसी होती है।
              </p>
            </div>
          </div>

          {/* Examples of Informal Letters */}
          <div>
            <h3 className="text-sm font-extrabold text-[#202438] mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              Examples of Informal Letters (अनौपचारिक पत्र के उदाहरण):
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {INFORMAL_LETTER_EXAMPLES.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-2xl border border-[#e2e4ef] bg-white p-4 hover:border-emerald-300 hover:shadow-xs transition-all"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mt-0.5">
                      <IconComponent className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-[#202438]">{item.en}</h4>
                      <p className="text-xs text-[#5d6377] mt-0.5">{item.hi}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Format of an Informal Letter (6 Steps) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#202438]">
                  Format of an Informal Letter (अनौपचारिक पत्र का प्रारूप)
                </h3>
                <p className="text-xs text-[#5d6377]">
                  Clean 6-step layout designed for personal warmth and natural communication.
                </p>
              </div>
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-700 border border-emerald-200">
                6 Simple Steps
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {INFORMAL_FORMAT_STEPS.map((step) => (
                <div
                  key={step.step}
                  className="rounded-2xl border border-[#e2e4ef] bg-[#fbfbff] p-4 hover:border-emerald-300 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-emerald-600 text-white text-xs font-black">
                      {step.step}
                    </span>
                    <span className="text-xs font-bold text-emerald-600">{step.titleHi}</span>
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-[#202438]">{step.titleEn}</h4>
                    <p className="text-[11px] text-[#5d6377] mt-0.5 whitespace-pre-line">
                      {step.descEn} • {step.descHi}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 border border-[#e2e4ef] text-[11px] font-mono text-[#202438] whitespace-pre-line">
                    {step.example}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Example 2: Letter to a Friend About Your College */}
          <div className="rounded-3xl border border-emerald-200 bg-gradient-to-b from-emerald-50/50 to-white p-5 sm:p-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold text-emerald-700 uppercase tracking-wide">
                  Model Informal Letter • आदर्श अनौपचारिक पत्र
                </span>
                <h3 className="text-base sm:text-lg font-black text-[#202438]">
                  {SAMPLE_INFORMAL_LETTER.titleEn}
                </h3>
                <p className="text-xs text-[#5d6377]">{SAMPLE_INFORMAL_LETTER.titleHi}</p>
              </div>

              {/* Language Switch Tabs & Copy */}
              <div className="flex items-center gap-2">
                <div className="flex rounded-xl bg-white p-1 border border-[#e2e4ef] shadow-xs">
                  <button
                    type="button"
                    onClick={() => setInformalLetterLang('both')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      informalLetterLang === 'both'
                        ? 'bg-emerald-600 text-white'
                        : 'text-[#5d6377] hover:text-[#202438]'
                    }`}
                  >
                    Both (दोनों)
                  </button>
                  <button
                    type="button"
                    onClick={() => setInformalLetterLang('en')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      informalLetterLang === 'en'
                        ? 'bg-emerald-600 text-white'
                        : 'text-[#5d6377] hover:text-[#202438]'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setInformalLetterLang('hi')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                      informalLetterLang === 'hi'
                        ? 'bg-emerald-600 text-white'
                        : 'text-[#5d6377] hover:text-[#202438]'
                    }`}
                  >
                    हिंदी
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `${SAMPLE_INFORMAL_LETTER.en}\n\n---\n\n${SAMPLE_INFORMAL_LETTER.hi}`,
                      'informal_letter'
                    )
                  }
                  className="flex items-center gap-1 rounded-xl border border-[#e2e4ef] bg-white px-3 py-1.5 text-xs font-bold text-[#5d6377] hover:border-emerald-500 hover:text-emerald-700 active:scale-95 transition-all shadow-xs cursor-pointer"
                  title="Copy Informal Letter"
                >
                  {copiedKey === 'informal_letter' ? (
                    <>
                      <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied!</span>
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

            {/* Letter Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {(informalLetterLang === 'both' || informalLetterLang === 'en') && (
                <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-[#e2e4ef] pb-3 mb-4">
                      <span className="text-xs font-extrabold text-emerald-700 uppercase tracking-wide">
                        English Letter (Friend / College Experience)
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(SAMPLE_INFORMAL_LETTER.en, 0.9)}
                        className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                        title="Listen to full letter"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen Aloud</span>
                      </button>
                    </div>
                    <pre className="text-xs font-mono text-[#202438] whitespace-pre-wrap leading-relaxed">
                      {SAMPLE_INFORMAL_LETTER.en}
                    </pre>
                  </div>
                </div>
              )}

              {(informalLetterLang === 'both' || informalLetterLang === 'hi') && (
                <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-[#e2e4ef] pb-3 mb-4">
                      <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wide">
                        हिंदी पत्र (मित्र को कॉलेज के बारे में पत्र)
                      </span>
                      <span className="text-xs text-[#8c92a4]">आत्मीय प्रारूप</span>
                    </div>
                    <pre className="text-xs font-sans text-[#202438] whitespace-pre-wrap leading-relaxed font-medium">
                      {SAMPLE_INFORMAL_LETTER.hi}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── 5. SECTION 3: DIFFERENCE BETWEEN FORMAL & INFORMAL ── */}
        <section className="rounded-3xl border border-[#e2e4ef] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3 border-b border-[#e2e4ef] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#5555d9] to-indigo-600 text-white font-black text-lg shadow-md">
              3
            </div>
            <div>
              <span className="text-xs font-extrabold text-[#5555d9] uppercase tracking-wide">
                Comparison • तुलनात्मक अध्ययन
              </span>
              <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                Difference Between Formal and Informal Letters (औपचारिक और अनौपचारिक पत्र में अंतर)
              </h2>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#e2e4ef]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#f0f2fa] border-b border-[#e2e4ef] text-[#202438]">
                <tr>
                  <th className="py-3 px-4 font-black">
                    Basis (आधार)
                  </th>
                  <th className="py-3 px-4 font-black text-blue-700 bg-blue-50/50">
                    Formal Letter (औपचारिक पत्र)
                  </th>
                  <th className="py-3 px-4 font-black text-emerald-700 bg-emerald-50/50">
                    Informal Letter (अनौपचारिक पत्र)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e4ef] bg-white">
                {DIFFERENCE_ROWS.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#fbfbff] transition-colors">
                    <td className="py-3 px-4 font-extrabold text-[#202438]">
                      <div>{row.basisEn}</div>
                      <div className="text-xs text-[#5d6377] font-normal">{row.basisHi}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-blue-900 bg-blue-50/20">
                      <div>{row.formalEn}</div>
                      <div className="text-xs text-blue-600 font-normal">{row.formalHi}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-emerald-900 bg-emerald-50/20">
                      <div>{row.informalEn}</div>
                      <div className="text-xs text-emerald-600 font-normal">{row.informalHi}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── 6. SECTION 4: IMPORTANT VOCABULARY ── */}
        <section className="rounded-3xl border border-[#e2e4ef] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e2e4ef] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500 text-white font-black text-lg shadow-md">
                4
              </div>
              <div>
                <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wide">
                  Key Vocabulary • महत्वपूर्ण शब्दावली
                </span>
                <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                  Important Words & Phrases (पत्र लेखन के महत्वपूर्ण शब्द)
                </h2>
              </div>
            </div>

            {/* Quick search filter */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8c92a4]" />
              <input
                type="text"
                value={vocabSearch}
                onChange={(e) => setVocabSearch(e.target.value)}
                placeholder="Search vocabulary..."
                className="w-full rounded-xl border border-[#e2e4ef] bg-[#f7f8fc] pl-9 pr-3 py-1.5 text-xs font-medium text-[#202438] focus:border-[#5555d9] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredVocab.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#e2e4ef] bg-[#fbfbff] p-3.5 hover:border-[#5555d9] hover:bg-white hover:shadow-xs transition-all"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-mono font-bold text-[#8c92a4]">#{idx + 1}</span>
                    <h4 className="text-sm font-extrabold text-[#202438]">{item.en}</h4>
                  </div>
                  <p className="text-xs font-bold text-[#5555d9] mt-0.5">{item.hi}</p>
                  <p className="text-[11px] text-[#8c92a4] mt-0.5">{item.note}</p>
                </div>

                <button
                  type="button"
                  onClick={() => speakText(item.en)}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                    activeSpeakingText === item.en
                      ? 'border-[#5555d9] bg-[#5555d9] text-white scale-105'
                      : 'border-[#e2e4ef] bg-white text-[#5d6377] hover:border-[#5555d9] hover:text-[#5555d9]'
                  }`}
                  title={`Listen pronunciation of "${item.en}"`}
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* ── 7. SECTION 5: QUICK KNOWLEDGE CHECK (INTERACTIVE QUIZ) ── */}
        <section className="rounded-3xl border border-[#e2e4ef] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e2e4ef] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white font-black text-lg shadow-md">
                5
              </div>
              <div>
                <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-wide">
                  Quick Check • अभ्यास एवं स्व-मूल्यांकन
                </span>
                <h2 className="text-lg sm:text-xl font-black text-[#202438]">
                  Format & Rules Quiz (प्रश्नोत्तरी)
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
                Answer all 3 questions to verify your understanding.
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
                    <span className="text-xs font-bold text-indigo-600">Question {qIndex + 1} of 3</span>
                    <h3 className="text-sm font-extrabold text-[#202438]">{q.questionEn}</h3>
                    <p className="text-xs text-[#5d6377] mt-0.5">{q.questionHi}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selectedOpt === optIdx;
                      const isCorrect = optIdx === q.correctIndex;

                      let btnStyle =
                        'border-[#e2e4ef] bg-white text-[#202438] hover:border-indigo-300';
                      if (showQuizResults) {
                        if (isCorrect) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                        } else if (isSelected && !isCorrect) {
                          btnStyle = 'border-rose-400 bg-rose-50 text-rose-900 line-through';
                        }
                      } else if (isSelected) {
                        btnStyle = 'border-indigo-600 bg-indigo-50 text-indigo-900 font-bold';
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
                    ? 'bg-indigo-600 text-white shadow-md hover:bg-indigo-700 cursor-pointer'
                    : 'bg-[#e2e4ef] text-[#8c92a4] cursor-not-allowed'
                }`}
              >
                Check Answers
              </button>
            </div>
          )}
        </section>

        {/* ── 8. LESSON SAVE & EXIT FOOTER WITH NEXT LESSON BUTTON ── */}
        <LessonSaveExitFooter
          lessonTitle="Formal and Informal Letter Writing"
          nextLessonTitle="Sentence Writing Practice"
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

import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  BookOpen,
  Video as VideoIcon,
  CheckCircle2,
  User,
  Users,
  MapPin,
  Calendar,
  Heart,
  Award,
  Clock,
  Lightbulb,
  Check,
  PenTool,
  Copy,
  Shield,
  GraduationCap,
  Briefcase,
  FileText,
  CheckSquare,
  AlertCircle,
  Phone,
  Mail,
  Globe,
  HelpCircle,
  Mic,
  MicOff,
  MessageSquare,
  Activity,
  Smile,
  Timer,
  Eye,
  EyeOff,
  Send,
  Flag,
} from 'lucide-react';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import languageLabImg from '../../assets/language-lab.jpg';

export interface PersonalDetailsCompletionPayload {
  score: number;
  total: number;
  answers: Record<number, string>;
}

export interface PersonalDetailsA1LessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  onSubmitScores?: (payload: PersonalDetailsCompletionPayload) => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

// ── 1. IMPORTANT PERSONAL DETAILS (22 ITEMS) ──
interface PersonalDetailItem {
  id: number;
  fieldEn: string;
  fieldHi: string;
  category: 'Identity' | 'Contact & Address' | 'Education & Career' | 'Personal & Family';
  exampleEn: string;
  exampleHi: string;
}

const PERSONAL_DETAILS_ITEMS: PersonalDetailItem[] = [
  { id: 1, fieldEn: 'Name', fieldHi: 'नाम', category: 'Identity', exampleEn: 'Rahul', exampleHi: 'राहुल' },
  { id: 2, fieldEn: 'Full Name', fieldHi: 'पूरा नाम', category: 'Identity', exampleEn: 'Rahul Kumar Sharma', exampleHi: 'राहुल कुमार शर्मा' },
  { id: 3, fieldEn: 'Age', fieldHi: 'उम्र', category: 'Identity', exampleEn: '22 years', exampleHi: '22 वर्ष' },
  { id: 4, fieldEn: 'Date of Birth', fieldHi: 'जन्म तिथि', category: 'Identity', exampleEn: '15th August 2004', exampleHi: '15 अगस्त 2004' },
  { id: 5, fieldEn: 'Place of Birth', fieldHi: 'जन्म स्थान', category: 'Identity', exampleEn: 'Dehradun', exampleHi: 'देहरादून' },
  { id: 6, fieldEn: 'Gender', fieldHi: 'लिंग', category: 'Identity', exampleEn: 'Male / Female', exampleHi: 'पुरुष / महिला' },
  { id: 7, fieldEn: "Father's Name", fieldHi: 'पिता का नाम', category: 'Personal & Family', exampleEn: 'Mr. Suresh Sharma', exampleHi: 'श्री सुरेश शर्मा' },
  { id: 8, fieldEn: "Mother's Name", fieldHi: 'माता का नाम', category: 'Personal & Family', exampleEn: 'Mrs. Sunita Sharma', exampleHi: 'श्रीमती सुनीता शर्मा' },
  { id: 9, fieldEn: 'Address', fieldHi: 'पता', category: 'Contact & Address', exampleEn: '124, Rajpur Road', exampleHi: '124, राजपुर रोड' },
  { id: 10, fieldEn: 'City', fieldHi: 'शहर', category: 'Contact & Address', exampleEn: 'Dehradun', exampleHi: 'देहरादून' },
  { id: 11, fieldEn: 'State', fieldHi: 'राज्य', category: 'Contact & Address', exampleEn: 'Uttarakhand', exampleHi: 'उत्तराखंड' },
  { id: 12, fieldEn: 'Country', fieldHi: 'देश', category: 'Contact & Address', exampleEn: 'India', exampleHi: 'भारत' },
  { id: 13, fieldEn: 'Nationality', fieldHi: 'राष्ट्रीयता', category: 'Identity', exampleEn: 'Indian', exampleHi: 'भारतीय' },
  { id: 14, fieldEn: 'Mobile Number', fieldHi: 'मोबाइल नंबर', category: 'Contact & Address', exampleEn: '+91 98765 43210', exampleHi: '+91 98765 43210' },
  { id: 15, fieldEn: 'Email Address', fieldHi: 'ईमेल पता', category: 'Contact & Address', exampleEn: 'rahul.sharma@example.com', exampleHi: 'rahul.sharma@example.com' },
  { id: 16, fieldEn: 'Marital Status', fieldHi: 'वैवाहिक स्थिति', category: 'Personal & Family', exampleEn: 'Unmarried / Single', exampleHi: 'अविवाहित' },
  { id: 17, fieldEn: 'Qualification', fieldHi: 'शैक्षणिक योग्यता', category: 'Education & Career', exampleEn: 'Graduate (B.Sc / B.A / B.Com)', exampleHi: 'स्नातक' },
  { id: 18, fieldEn: 'Occupation', fieldHi: 'व्यवसाय', category: 'Education & Career', exampleEn: 'Student / Service Member', exampleHi: 'विद्यार्थी / सेवारत' },
  { id: 19, fieldEn: 'Hobbies', fieldHi: 'शौक', category: 'Education & Career', exampleEn: 'Reading books, playing football', exampleHi: 'किताबें पढ़ना, फुटबॉल खेलना' },
  { id: 20, fieldEn: 'Languages Known', fieldHi: 'ज्ञात भाषाएँ', category: 'Education & Career', exampleEn: 'Hindi, English, Garhwali', exampleHi: 'हिंदी, अंग्रेजी, गढ़वाली' },
  { id: 21, fieldEn: 'Religion', fieldHi: 'धर्म', category: 'Personal & Family', exampleEn: 'Hinduism / All faiths', exampleHi: 'हिंदू / सर्वधर्म' },
  { id: 22, fieldEn: 'Blood Group', fieldHi: 'रक्त समूह', category: 'Personal & Family', exampleEn: 'O positive (O+)', exampleHi: 'ओ पॉजिटिव (O+)' },
];

// ── 2. INTRODUCING YOURSELF SENTENCES (13 SENTENCES) ──
interface SelfIntroSentence {
  id: number;
  en: string;
  hi: string;
  category: 'Name & Age' | 'Origin & Place' | 'Role & Career' | 'Hobbies & Traits';
}

const INTRO_SENTENCES: SelfIntroSentence[] = [
  { id: 1, en: 'My name is Rahul.', hi: 'मेरा नाम राहुल है।', category: 'Name & Age' },
  { id: 2, en: 'I am 22 years old.', hi: 'मेरी उम्र 22 वर्ष है।', category: 'Name & Age' },
  { id: 3, en: 'I live in Dehradun.', hi: 'मैं देहरादून में रहता हूँ।', category: 'Origin & Place' },
  { id: 4, en: 'I am from Uttarakhand.', hi: 'मैं उत्तराखंड से हूँ।', category: 'Origin & Place' },
  { id: 5, en: 'I am an Indian.', hi: 'मैं भारतीय हूँ।', category: 'Origin & Place' },
  { id: 6, en: 'I am a student.', hi: 'मैं एक विद्यार्थी हूँ।', category: 'Role & Career' },
  { id: 7, en: 'I have completed my graduation.', hi: 'मैंने अपनी स्नातक की पढ़ाई पूरी कर ली है।', category: 'Role & Career' },
  { id: 8, en: 'I am currently working.', hi: 'मैं वर्तमान में काम कर रहा हूँ।', category: 'Role & Career' },
  { id: 9, en: 'My hobby is reading books.', hi: 'मेरा शौक किताबें पढ़ना है।', category: 'Hobbies & Traits' },
  { id: 10, en: 'I enjoy listening to music.', hi: 'मुझे संगीत सुनना पसंद है।', category: 'Hobbies & Traits' },
  { id: 11, en: 'I can speak Hindi and English.', hi: 'मैं हिंदी और अंग्रेजी बोल सकता हूँ।', category: 'Hobbies & Traits' },
  { id: 12, en: 'I am a friendly person.', hi: 'मैं एक मिलनसार व्यक्ति हूँ।', category: 'Hobbies & Traits' },
  { id: 13, en: 'I like learning new things.', hi: 'मुझे नई चीजें सीखना पसंद है।', category: 'Hobbies & Traits' },
];

// ── 3. PRACTICE EXERCISE (10 QUESTIONS) ──
interface PracticeQuestion {
  id: number;
  questionEn: string;
  questionHi: string;
  hintEn: string;
  sampleEn: string;
  sampleHi: string;
}

const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  {
    id: 1,
    questionEn: 'What is your name?',
    questionHi: 'आपका नाम क्या है?',
    hintEn: 'Begin with: My name is... or I am...',
    sampleEn: 'My name is Rahul Sharma.',
    sampleHi: 'मेरा नाम राहुल शर्मा है।',
  },
  {
    id: 2,
    questionEn: 'How old are you?',
    questionHi: 'आपकी उम्र कितनी है?',
    hintEn: 'Begin with: I am [number] years old.',
    sampleEn: 'I am 22 years old.',
    sampleHi: 'मेरी उम्र 22 वर्ष है।',
  },
  {
    id: 3,
    questionEn: 'Where do you live?',
    questionHi: 'आप कहाँ रहते हैं?',
    hintEn: 'Begin with: I live in [city/place].',
    sampleEn: 'I live in Dehradun.',
    sampleHi: 'मैं देहरादून में रहता हूँ।',
  },
  {
    id: 4,
    questionEn: 'Where are you from?',
    questionHi: 'आप कहाँ से हैं?',
    hintEn: 'Begin with: I am from [state/hometown].',
    sampleEn: 'I am from Uttarakhand.',
    sampleHi: 'मैं उत्तराखंड से हूँ।',
  },
  {
    id: 5,
    questionEn: 'What is your qualification?',
    questionHi: 'आपकी शैक्षणिक योग्यता क्या है?',
    hintEn: 'Begin with: I have completed... or I am a...',
    sampleEn: 'I have completed my graduation in Computer Science.',
    sampleHi: 'मैंने कंप्यूटर साइंस में अपनी स्नातक की पढ़ाई पूरी कर ली है।',
  },
  {
    id: 6,
    questionEn: 'What do you do?',
    questionHi: 'आप क्या करते हैं?',
    hintEn: 'Begin with: I am a student / I work as...',
    sampleEn: 'I am currently a student preparing for competitive exams.',
    sampleHi: 'मैं वर्तमान में एक विद्यार्थी हूँ और प्रतियोगी परीक्षाओं की तैयारी कर रहा हूँ।',
  },
  {
    id: 7,
    questionEn: 'What are your hobbies?',
    questionHi: 'आपके शौक क्या हैं?',
    hintEn: 'Begin with: My hobbies are... or I enjoy...',
    sampleEn: 'My hobbies are reading books and playing football.',
    sampleHi: 'मेरे शौक किताबें पढ़ना और फुटबॉल खेलना हैं।',
  },
  {
    id: 8,
    questionEn: 'What is your favourite food?',
    questionHi: 'आपका पसंदीदा भोजन क्या है?',
    hintEn: 'Begin with: My favourite food is...',
    sampleEn: 'My favourite food is dal chawal and fresh green salads.',
    sampleHi: 'मेरा पसंदीदा भोजन दाल चावल और ताजा हरी सलाद है।',
  },
  {
    id: 9,
    questionEn: 'Which languages do you speak?',
    questionHi: 'आप कौन-कौन सी भाषाएँ बोलते हैं?',
    hintEn: 'Begin with: I can speak... or I speak...',
    sampleEn: 'I can speak Hindi, English, and Garhwali fluently.',
    sampleHi: 'मैं हिंदी, अंग्रेजी और गढ़वाली धाराप्रवाह बोल सकता हूँ।',
  },
  {
    id: 10,
    questionEn: 'What is your future goal?',
    questionHi: 'आपका भविष्य का लक्ष्य क्या है?',
    hintEn: 'Begin with: My future goal is to become...',
    sampleEn: 'My future goal is to become a disciplined and successful officer.',
    sampleHi: 'मेरा भविष्य का लक्ष्य एक अनुशासित और सफल अधिकारी बनना है।',
  },
];

// ── 4. SPEAKING ACTIVITY CHECKLIST (8 POINTS) ──
interface SpeakingPoint {
  id: number;
  pointEn: string;
  pointHi: string;
  tip: string;
}

const SPEAKING_POINTS: SpeakingPoint[] = [
  { id: 1, pointEn: 'Name', pointHi: 'नाम', tip: 'State your full name clearly with proper pronunciation.' },
  { id: 2, pointEn: 'Age', pointHi: 'उम्र', tip: 'Say: I am [X] years old without hesitation.' },
  { id: 3, pointEn: 'City', pointHi: 'शहर', tip: 'Mention your hometown and where you currently live.' },
  { id: 4, pointEn: 'Education', pointHi: 'शिक्षा', tip: 'Share your school or college graduation details.' },
  { id: 5, pointEn: 'Family', pointHi: 'परिवार', tip: 'Briefly mention your parents or family background.' },
  { id: 6, pointEn: 'Hobbies', pointHi: 'शौक', tip: 'Express what you enjoy doing in your leisure time.' },
  { id: 7, pointEn: 'Strengths', pointHi: 'खूबियाँ', tip: 'Share positive traits: hardworking, punctual, quick learner.' },
  { id: 8, pointEn: 'Future Goals', pointHi: 'भविष्य के लक्ष्य', tip: 'State your aim or career aspiration confidently.' },
];

export function PersonalDetailsA1LessonView({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  onSubmitScores,
  studentId,
  studentName = 'Student',
  initialMode = 'study',
}: PersonalDetailsA1LessonViewProps) {
  // ── Study Timer State ──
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

  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [activeSpeed, setActiveSpeed] = useState<number>(1);

  const handleVideoSpeedChange = (speed: number) => {
    setActiveSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  // ── Audio Speech State ──
  const [activeSpeakingKey, setActiveSpeakingKey] = useState<string | null>(null);
  const [isParagraphReciting, setIsParagraphReciting] = useState<boolean>(false);
  const [copiedItemKey, setCopiedItemKey] = useState<string | null>(null);

  // Stop speech when unmounting
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text: string, lang: 'en-US' | 'hi-IN' = 'en-US', key?: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      if (key && activeSpeakingKey === key) {
        setActiveSpeakingKey(null);
        setIsParagraphReciting(false);
        return;
      }
      if (key) setActiveSpeakingKey(key);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.88;
      utterance.lang = lang;
      utterance.onend = () => {
        setActiveSpeakingKey(null);
        setIsParagraphReciting(false);
      };
      utterance.onerror = () => {
        setActiveSpeakingKey(null);
        setIsParagraphReciting(false);
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      setActiveSpeakingKey(null);
      setIsParagraphReciting(false);
    }
  };

  const stopAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveSpeakingKey(null);
    setIsParagraphReciting(false);
  };

  const copyToClipboard = (text: string, key: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedItemKey(key);
      setTimeout(() => setCopiedItemKey(null), 2000);
    }
  };

  // ── Filter State for Section 1 (Personal Details Items) ──
  const [detailFilter, setDetailFilter] = useState<'All' | 'Identity' | 'Contact & Address' | 'Education & Career' | 'Personal & Family'>('All');

  const filteredDetails = useMemo(() => {
    if (detailFilter === 'All') return PERSONAL_DETAILS_ITEMS;
    return PERSONAL_DETAILS_ITEMS.filter((item) => item.category === detailFilter);
  }, [detailFilter]);

  // ── Filter State for Section 2 (Sentences) ──
  const [sentenceFilter, setSentenceFilter] = useState<'All' | 'Name & Age' | 'Origin & Place' | 'Role & Career' | 'Hobbies & Traits'>('All');

  const filteredSentences = useMemo(() => {
    if (sentenceFilter === 'All') return INTRO_SENTENCES;
    return INTRO_SENTENCES.filter((s) => s.category === sentenceFilter);
  }, [sentenceFilter]);

  // ── Section 3: Interactive Self-Introduction Builder State ──
  const [builderName, setBuilderName] = useState<string>(studentName || 'Rahul');
  const [builderAge, setBuilderAge] = useState<string>('22');
  const [builderCity, setBuilderCity] = useState<string>('Dehradun');
  const [builderState, setBuilderState] = useState<string>('Uttarakhand');
  const [builderRole, setBuilderRole] = useState<string>('student');
  const [builderHobbies, setBuilderHobbies] = useState<string>('listening to music, playing games, and learning new things');
  const [builderGoal, setBuilderGoal] = useState<string>('become a successful professional');

  const generatedCustomIntro = useMemo(() => {
    const name = builderName.trim() || 'Rahul';
    const age = builderAge.trim() || '22';
    const city = builderCity.trim() || 'Dehradun';
    const state = builderState.trim() || 'Uttarakhand';
    const role = builderRole.trim() || 'student';
    const hobbies = builderHobbies.trim() || 'reading books and learning new things';
    const goal = builderGoal.trim() || 'become a successful professional';

    const en = `Hello! My name is ${name}. I am ${age} years old. I am from ${state}, and I live in ${city}. I am a ${role}. I enjoy ${hobbies}. My goal is to ${goal}. I am friendly, hardworking, and always ready to learn.`;
    const hi = `नमस्ते! मेरा नाम ${name} है। मेरी उम्र ${age} वर्ष है। मैं ${state} से हूँ और ${city} में रहता हूँ। मैं एक ${role === 'student' ? 'विद्यार्थी' : role} हूँ। मुझे ${hobbies} पसंद है। मेरा लक्ष्य ${goal} है। मैं मिलनसार और मेहनती व्यक्ति हूँ तथा हमेशा नई चीजें सीखने के लिए तैयार रहता हूँ।`;

    return { en, hi };
  }, [builderName, builderAge, builderCity, builderState, builderRole, builderHobbies, builderGoal]);

  // ── Section 4: Practice Exercise Answers & Submission State ──
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [showModelHints, setShowModelHints] = useState<Record<number, boolean>>({});
  const [isExerciseSubmitted, setIsExerciseSubmitted] = useState<boolean>(false);
  const [scorePersisted, setScorePersisted] = useState<boolean>(false);

  const handleAnswerChange = (qId: number, val: string) => {
    setPracticeAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const toggleModelHint = (qId: number) => {
    setShowModelHints((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const answeredQuestionsCount = useMemo(() => {
    return Object.values(practiceAnswers).filter((ans) => ans && ans.trim().length > 0).length;
  }, [practiceAnswers]);

  const exerciseScore = useMemo(() => {
    // 1 point for every substantive answer (>= 3 characters)
    let score = 0;
    PRACTICE_QUESTIONS.forEach((q) => {
      const val = (practiceAnswers[q.id] || '').trim();
      if (val.length >= 3) {
        score += 1;
      }
    });
    return score;
  }, [practiceAnswers]);

  const handleExerciseSubmit = () => {
    setIsExerciseSubmitted(true);
    if (onSubmitScores) {
      onSubmitScores({
        score: exerciseScore,
        total: PRACTICE_QUESTIONS.length,
        answers: practiceAnswers,
      });
      setScorePersisted(true);
    }
  };

  const handleNextLesson = () => {
    stopAudio();
    if (onNextLesson) {
      onNextLesson();
    } else if (typeof window !== 'undefined' && (window as any).labLessonNavigation) {
      (window as any).labLessonNavigation.triggerNextLesson();
      if (onSaveAndExit) {
        onSaveAndExit();
      } else {
        onBackToDashboard();
      }
    } else {
      onBackToDashboard();
    }
  };

  const handleSaveAndQuit = () => {
    stopAudio();
    if (onSaveAndExit) {
      onSaveAndExit();
    } else {
      onBackToDashboard();
    }
  };

  // ── Section 5: Speaking Activity Timer State ──
  const [speakingTimerSeconds, setSpeakingTimerSeconds] = useState<number>(120); // 2 minutes countdown
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [checkedPoints, setCheckedPoints] = useState<Record<number, boolean>>({});

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && speakingTimerSeconds > 0) {
      interval = setInterval(() => {
        setSpeakingTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (speakingTimerSeconds === 0) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, speakingTimerSeconds]);

  const togglePointCheck = (pointId: number) => {
    setCheckedPoints((prev) => ({ ...prev, [pointId]: !prev[pointId] }));
  };

  const resetSpeakingTimer = () => {
    setIsTimerRunning(false);
    setSpeakingTimerSeconds(120);
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#f7f8fc] pb-16 text-[#202438]">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* ── TOP HEADER / BREADCRUMBS ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
              title="Return to Space Dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                  Module 1 · Level A1 Foundation
                </span>
                <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-700 flex items-center gap-1">
                  <PenTool className="h-3 w-3" /> Basic Writing · Unit 10
                </span>
              </div>
              <h1 className="mt-1 text-xl sm:text-2xl font-black text-[#202438]">
                Personal Details (व्यक्तिगत जानकारी)
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-2xs text-xs font-semibold text-slate-600">
              <Clock className="h-3.5 w-3.5 text-[#5555d9]" />
              <span>Study Time: {formattedStudyTime}</span>
            </div>
          </div>
        </div>

        {/* ── MASTERCLASS VIDEO SECTION (TOP) ── */}
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eeedff] text-[#5555d9]">
                <VideoIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-[#202438]">
                  Personal Details &amp; Self-Introduction Masterclass (व्यक्तिगत जानकारी मास्टरक्लास)
                </h2>
                <p className="text-xs text-[#73798b]">
                  Learn how to accurately write your personal particulars, bio-data fields, and speak natural self-introductions.
                </p>
              </div>
            </div>

            {/* Playback Speed Toggles */}
            <div className="flex items-center gap-1.5 self-start sm:self-auto">
              <span className="text-[11px] font-semibold text-[#73798b]">Speed:</span>
              {[0.75, 1, 1.25, 1.5].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => handleVideoSpeedChange(speed)}
                  className={`rounded-lg px-2 py-0.5 text-xs font-bold transition-all cursor-pointer ${
                    activeSpeed === speed
                      ? 'bg-[#5555d9] text-white shadow-2xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Video Player Box with Fallback Poster Container */}
          <div className="relative aspect-video w-full max-h-[560px] overflow-hidden rounded-xl bg-slate-950 shadow-inner group">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              controls
              poster={languageLabImg}
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
            >
              <source src="/media-assets/a1_u10_personal_details_masterclass.mp4" type="video/mp4" />
              Your browser does not support HTML5 video streaming.
            </video>

            {/* Video Overlay Backdrop */}
            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950/90 via-slate-900/80 to-indigo-950/90 p-6 text-center pointer-events-none">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5555d9]/40 text-white shadow-lg backdrop-blur-md border border-white/20">
                  <User className="h-8 w-8 text-[#a5a4ff]" />
                </div>
                <span className="rounded-full bg-[#5555d9] px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white shadow-xs">
                  Level A1 Foundation · Basic Writing
                </span>
                <h3 className="mt-3 text-xl font-black text-white sm:text-2xl">
                  Personal Details &amp; Self-Introduction (व्यक्तिगत जानकारी)
                </h3>
                <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">
                  Identity terms, address formatting, 13 core self-introduction sentences, bio-data builder, and 2-minute speaking drill.
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    ⏱ Duration: 14 Mins
                  </span>
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    🎯 22 Core Fields + 13 Sentences
                  </span>
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    🗣 2-Minute Speaking Activity
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between px-1">
            <span className="text-xs text-slate-500 font-medium">A1 Foundation Basic Writing Masterclass Video</span>
            <VideoFavouriteButton
              video={{
                id: 'a1_u10_personal_details_video',
                title: 'Personal Details Masterclass',
                lessonTitle: 'Personal Details',
                spaceId: '02_level_a1_foundation',
                unitId: 'a1_u10_personal_details',
                videoUrl: '/media-assets/a1_u10_personal_details_masterclass.mp4',
                levelBadge: 'Module 1 · Level A1 Foundation',
              }}
            />
          </div>
        </section>

        {/* ── OVERVIEW & CORE CONCEPT CARD ── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-100 text-blue-700 font-black text-xs">
              ★
            </span>
            <div>
              <h2 className="text-lg font-black text-[#202438]">
                What are Personal Details? (व्यक्तिगत जानकारी क्या है?)
              </h2>
              <p className="text-xs text-slate-500">
                Core definition, real-world utility, and key usage scenarios.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 space-y-2">
              <span className="text-[11px] font-bold text-blue-800 uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" /> English Definition:
              </span>
              <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                Personal details are basic information about yourself. We use them when introducing ourselves, filling out forms, attending interviews, or communicating with others.
              </p>
            </div>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 space-y-2">
              <span className="text-[11px] font-bold text-indigo-800 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" /> हिंदी अर्थ एवं व्याख्या:
              </span>
              <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                व्यक्तिगत जानकारी का अर्थ है अपने बारे में सामान्य जानकारी। इसका उपयोग अपना परिचय देने, फॉर्म भरने, इंटरव्यू देने और दूसरों से बातचीत करने में किया जाता है।
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[
              { icon: User, title: 'Introducing Yourself', hi: 'अपना परिचय देना' },
              { icon: FileText, title: 'Filling Out Forms', hi: 'फॉर्म भरना' },
              { icon: Briefcase, title: 'Attending Interviews', hi: 'इंटरव्यू देना' },
              { icon: MessageSquare, title: 'Communicating', hi: 'दूसरों से संवाद' },
            ].map((sc, i) => (
              <div key={i} className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#5555d9] shadow-2xs border border-slate-200/60">
                  <sc.icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">{sc.title}</div>
                  <div className="text-[11px] text-slate-500 font-medium">{sc.hi}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── 1. IMPORTANT PERSONAL DETAILS (22 ITEMS) ── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-purple-100 text-purple-700 font-black text-xs">
                1
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#202438]">
                  1. Important Personal Details (महत्वपूर्ण व्यक्तिगत जानकारी)
                </h3>
                <p className="text-xs text-slate-500">
                  Key terms and fields used in identity verification, bank accounts, admission, and official forms.
                </p>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Identity', 'Contact & Address', 'Education & Career', 'Personal & Family'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setDetailFilter(cat)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                      detailFilter === cat
                        ? 'bg-[#5555d9] text-white shadow-2xs'
                        : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          {/* 22 Items Responsive Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {filteredDetails.map((item) => {
              const isSpeaking = activeSpeakingKey === `detail-${item.id}`;
              const isCopied = copiedItemKey === `detail-${item.id}`;

              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3.5 transition-all space-y-2 bg-white ${
                    isSpeaking
                      ? 'border-[#5555d9] bg-indigo-50/40 ring-2 ring-[#5555d9]/30'
                      : 'border-slate-200 hover:border-slate-300 hover:shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                      #{item.id}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => speakText(`${item.fieldEn}. ${item.exampleEn}`, 'en-US', `detail-${item.id}`)}
                        className="rounded p-1 text-slate-500 hover:text-[#5555d9] hover:bg-slate-100 transition-all cursor-pointer"
                        title={`Listen pronunciation for ${item.fieldEn}`}
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(`${item.fieldEn} - ${item.fieldHi} (e.g. ${item.exampleEn})`, `detail-${item.id}`)}
                        className="rounded p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-all cursor-pointer"
                        title="Copy field"
                      >
                        {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-black text-slate-900 flex items-center justify-between">
                      <span>{item.fieldEn}</span>
                      <span className="text-xs font-bold text-indigo-700 font-sans">{item.fieldHi}</span>
                    </h4>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-2 text-xs border border-slate-100 space-y-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Sample Value:
                    </span>
                    <div className="font-semibold text-slate-800">{item.exampleEn}</div>
                    <div className="text-[11px] text-slate-500">{item.exampleHi}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 2. INTRODUCING YOURSELF (13 SENTENCES) ── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 font-black text-xs">
                2
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#202438]">
                  2. Introducing Yourself – Sentences (अपना परिचय देना)
                </h3>
                <p className="text-xs text-slate-500">
                  13 fundamental English sentences with Hindi translation to describe who you are confidently.
                </p>
              </div>
            </div>

            {/* Sentence Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Name & Age', 'Origin & Place', 'Role & Career', 'Hobbies & Traits'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSentenceFilter(cat)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                    sentenceFilter === cat
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredSentences.map((s) => {
              const isSpeaking = activeSpeakingKey === `sentence-${s.id}`;
              const isCopied = copiedItemKey === `sentence-${s.id}`;

              return (
                <div
                  key={s.id}
                  className={`rounded-xl border p-4 transition-all flex items-start justify-between gap-3 bg-white ${
                    isSpeaking
                      ? 'border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-300'
                      : 'border-slate-200 hover:border-slate-300 hover:shadow-2xs'
                  }`}
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-black">
                        {s.id}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 rounded bg-slate-100 px-1.5 py-0.5">
                        {s.category}
                      </span>
                    </div>

                    <p className="text-sm font-bold text-slate-900 leading-snug">
                      {s.en}
                    </p>

                    <p className="text-xs font-medium text-slate-600 font-sans">
                      {s.hi}
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakText(s.en, 'en-US', `sentence-${s.id}`)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-all cursor-pointer ${
                        isSpeaking
                          ? 'bg-emerald-600 text-white border-emerald-600 animate-pulse'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-emerald-700'
                      }`}
                      title="Listen sentence audio"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => copyToClipboard(`${s.en} (${s.hi})`, `sentence-${s.id}`)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
                      title="Copy sentence"
                    >
                      {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 3. SAMPLE PERSONAL INTRODUCTION (MODEL PARAGRAPH + CUSTOM BUILDER) ── */}
        <section className="rounded-2xl border-2 border-indigo-200 bg-white p-5 sm:p-6 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#5555d9] text-white font-black text-xs">
                3
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#202438]">
                  3. Sample Personal Introduction (व्यक्तिगत परिचय का उदाहरण)
                </h3>
                <p className="text-xs text-slate-500">
                  Read Rahul's model introduction, listen to its fluent recitation, and then build your own personalized intro!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  const sampleText =
                    'Hello! My name is Rahul. I am 22 years old. I am from Uttarakhand, and I live in Dehradun. I am a student. I enjoy listening to music, playing games, and learning new things. My goal is to become a successful professional. I am friendly, hardworking, and always ready to learn.';
                  if (isParagraphReciting) {
                    stopAudio();
                  } else {
                    setIsParagraphReciting(true);
                    speakText(sampleText, 'en-US', 'sample-intro');
                  }
                }}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer shadow-2xs ${
                  isParagraphReciting
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-[#5555d9] text-white hover:bg-[#4343c4]'
                }`}
                title="Listen to full introduction recitation"
              >
                {isParagraphReciting ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5" />
                    <span>Stop Audio</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Recite Full Intro (परिचय सुनें)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  const sampleText =
                    'Hello! My name is Rahul. I am 22 years old. I am from Uttarakhand, and I live in Dehradun. I am a student. I enjoy listening to music, playing games, and learning new things. My goal is to become a successful professional. I am friendly, hardworking, and always ready to learn.\n\nनमस्ते! मेरा नाम राहुल है। मेरी उम्र 22 वर्ष है। मैं उत्तराखंड से हूँ और देहरादून में रहता हूँ। मैं एक विद्यार्थी हूँ। मुझे संगीत सुनना, खेल खेलना और नई चीजें सीखना पसंद है। मेरा लक्ष्य एक सफल पेशेवर बनना है। मैं मिलनसार और मेहनती व्यक्ति हूँ तथा हमेशा नई चीजें सीखने के लिए तैयार रहता हूँ।';
                  copyToClipboard(sampleText, 'sample-intro-copy');
                }}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
                title="Copy model paragraph"
              >
                {copiedItemKey === 'sample-intro-copy' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">Copy</span>
              </button>
            </div>
          </div>

          {/* Model Introduction Display (English + Hindi Side-by-Side) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-4 sm:p-5 space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 uppercase tracking-wider">
                <FileText className="h-3.5 w-3.5" /> In English (अंग्रेजी में):
              </span>
              <p className="text-sm sm:text-[15px] font-medium text-slate-800 leading-relaxed">
                Hello! My name is Rahul. I am 22 years old. I am from Uttarakhand, and I live in Dehradun. I am a student. I enjoy listening to music, playing games, and learning new things. My goal is to become a successful professional. I am friendly, hardworking, and always ready to learn.
              </p>
            </div>

            <div className="rounded-xl border border-purple-200/80 bg-purple-50/40 p-4 sm:p-5 space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-purple-700 uppercase tracking-wider">
                <BookOpen className="h-3.5 w-3.5" /> हिंदी में (Hindi Meaning):
              </span>
              <p className="text-sm sm:text-[15px] font-medium text-slate-800 leading-relaxed font-sans">
                नमस्ते! मेरा नाम राहुल है। मेरी उम्र 22 वर्ष है। मैं उत्तराखंड से हूँ और देहरादून में रहता हूँ। मैं एक विद्यार्थी हूँ। मुझे संगीत सुनना, खेल खेलना और नई चीजें सीखना पसंद है। मेरा लक्ष्य एक सफल पेशेवर बनना है। मैं मिलनसार और मेहनती व्यक्ति हूँ तथा हमेशा नई चीजें सीखने के लिए तैयार रहता हूँ।
              </p>
            </div>
          </div>

          {/* ── INTERACTIVE "BUILD MY OWN INTRODUCTION" GENERATOR ── */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 text-slate-800 font-extrabold text-sm border-b border-slate-200/70 pb-2">
              <Sparkles className="h-4 w-4 text-[#5555d9]" />
              <span>Interactive Generator: Create Your Personalized Introduction</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Your Name (नाम):</label>
                <input
                  type="text"
                  value={builderName}
                  onChange={(e) => setBuilderName(e.target.value)}
                  placeholder="e.g. Rahul"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs focus:border-[#5555d9] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-600 block mb-1">Your Age (उम्र):</label>
                <input
                  type="text"
                  value={builderAge}
                  onChange={(e) => setBuilderAge(e.target.value)}
                  placeholder="e.g. 22"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs focus:border-[#5555d9] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-600 block mb-1">Your City (शहर):</label>
                <input
                  type="text"
                  value={builderCity}
                  onChange={(e) => setBuilderCity(e.target.value)}
                  placeholder="e.g. Dehradun"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs focus:border-[#5555d9] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-600 block mb-1">Your State (राज्य):</label>
                <input
                  type="text"
                  value={builderState}
                  onChange={(e) => setBuilderState(e.target.value)}
                  placeholder="e.g. Uttarakhand"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs focus:border-[#5555d9] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-600 block mb-1">Your Role / Occupation:</label>
                <input
                  type="text"
                  value={builderRole}
                  onChange={(e) => setBuilderRole(e.target.value)}
                  placeholder="e.g. student"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs focus:border-[#5555d9] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-slate-600 block mb-1">Your Hobbies (शौक):</label>
                <input
                  type="text"
                  value={builderHobbies}
                  onChange={(e) => setBuilderHobbies(e.target.value)}
                  placeholder="e.g. reading books, playing football"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs focus:border-[#5555d9] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-600 block mb-1">Future Goal (लक्ष्य):</label>
                <input
                  type="text"
                  value={builderGoal}
                  onChange={(e) => setBuilderGoal(e.target.value)}
                  placeholder="e.g. become an army officer"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs focus:border-[#5555d9] focus:outline-none"
                />
              </div>
            </div>

            {/* Generated Output Preview Box */}
            <div className="rounded-xl border border-indigo-200 bg-white p-4 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" /> Your Custom Self-Introduction:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakText(generatedCustomIntro.en, 'en-US', 'custom-intro')}
                    className="flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-[#5555d9] hover:bg-indigo-100 transition-all cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Listen</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(generatedCustomIntro.en, 'custom-intro-copy')}
                    className="flex items-center gap-1 rounded-md border border-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
                  >
                    {copiedItemKey === 'custom-intro-copy' ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedItemKey === 'custom-intro-copy' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                {generatedCustomIntro.en}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed font-sans">
                {generatedCustomIntro.hi}
              </p>
            </div>
          </div>
        </section>

        {/* ── 4. PRACTICE EXERCISE (10 QUESTIONS) ── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-100 text-amber-800 font-black text-xs">
                4
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#202438]">
                  4. Practice Exercise – 10 Questions (अभ्यास)
                </h3>
                <p className="text-xs text-slate-500">
                  Answer these questions in English. (इन प्रश्नों के उत्तर अंग्रेजी में दीजिए।)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-800">
                {answeredQuestionsCount} of 10 Answered
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {PRACTICE_QUESTIONS.map((q) => {
              const currentVal = practiceAnswers[q.id] || '';
              const isHintVisible = Boolean(showModelHints[q.id]);
              const isFilled = currentVal.trim().length > 0;

              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-4 transition-all space-y-3 bg-white ${
                    isFilled ? 'border-indigo-200 bg-indigo-50/20' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-slate-700 text-xs font-black">
                        {q.id}
                      </span>
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900">
                          {q.questionEn}
                        </h4>
                        <span className="text-xs font-medium text-slate-500 font-sans">
                          {q.questionHi}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => speakText(q.questionEn, 'en-US', `q-${q.id}`)}
                        className="flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold text-slate-500 hover:text-[#5555d9] hover:bg-slate-100 transition-all cursor-pointer"
                        title="Listen to question"
                      >
                        <Volume2 className="h-3 w-3" />
                        <span>Listen</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleModelHint(q.id)}
                        className="flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                      >
                        {isHintVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        <span>{isHintVisible ? 'Hide Hint' : 'Show Hint'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Student Answer Input Box */}
                  <div>
                    <input
                      type="text"
                      value={currentVal}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                      placeholder={q.hintEn}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800 shadow-2xs focus:border-[#5555d9] focus:outline-none"
                    />
                  </div>

                  {/* Model Answer Hint Container */}
                  {isHintVisible && (
                    <div className="rounded-lg bg-emerald-50 border border-emerald-200/80 p-3 text-xs space-y-1">
                      <span className="font-bold text-emerald-800 uppercase tracking-wider text-[10px]">
                        Model Answer / उत्तर का उदाहरण:
                      </span>
                      <p className="font-semibold text-emerald-900">{q.sampleEn}</p>
                      <p className="text-[11px] text-emerald-700 font-sans">{q.sampleHi}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Action Footer for Practice Exercise */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
              <span>Fill in complete English sentences for all 10 questions to submit your score.</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleExerciseSubmit}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-xs sm:text-sm font-black text-white hover:from-emerald-700 hover:to-teal-700 active:scale-95 transition-all shadow-md cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Submit Answers ({answeredQuestionsCount}/10)</span>
              </button>
            </div>
          </div>

          {/* Submission Result Card */}
          {isExerciseSubmitted && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-base font-black text-emerald-900">
                    Exercise Submitted Successfully!
                  </h4>
                  <p className="text-xs text-emerald-700">
                    Score: <strong>{exerciseScore} of 10</strong> ({Math.round((exerciseScore / 10) * 100)}%)
                    {scorePersisted && ' · Saved to Scores & Progress'}
                  </p>
                </div>
              </div>

              {/* 2 Small Buttons: Save & Quit and Next Lesson */}
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleSaveAndQuit}
                  className="flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
                  title="Save progress and return to dashboard"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Save &amp; Quit</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextLesson}
                  className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all cursor-pointer"
                  title="Mark lesson done and proceed to next lesson"
                >
                  <span>Next Lesson</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* ── 5. SPEAKING ACTIVITY (2-MINUTE DRILL) ── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-rose-100 text-rose-700 font-black text-xs">
                5
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#202438]">
                  5. Speaking Activity: Introduce Yourself (बोलने का अभ्यास)
                </h3>
                <p className="text-xs text-slate-500">
                  Speak about yourself for 1–2 minutes using the 8 essential bullet points below.
                </p>
              </div>
            </div>

            {/* Stopwatch / 2-Minute Timer Box */}
            <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50/60 px-3.5 py-1.5">
              <Timer className="h-4 w-4 text-rose-600 animate-pulse" />
              <div className="text-xs font-mono font-black text-rose-800">
                {formatTimer(speakingTimerSeconds)}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-bold text-white transition-all cursor-pointer ${
                    isTimerRunning ? 'bg-amber-600 hover:bg-amber-700' : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {isTimerRunning ? 'Pause' : 'Start'}
                </button>
                <button
                  type="button"
                  onClick={resetSpeakingTimer}
                  className="rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-[11px] font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                  title="Reset timer to 2 minutes"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Classroom Task Instruction Banner */}
          <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 flex items-start gap-3">
            <Shield className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-900">
                Classroom Task (कक्षा कार्य):
              </h4>
              <p className="text-xs sm:text-sm font-semibold text-rose-950 font-sans">
                प्रत्येक विद्यार्थी को बिना पढ़े अपना परिचय अंग्रेजी में देना है। (Every student must introduce themselves in English fluently without reading from paper).
              </p>
            </div>
          </div>

          {/* 8 Points Interactive Checklist */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-700">
              Interactive Checklist (Check off each point as you speak):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {SPEAKING_POINTS.map((pt) => {
                const isChecked = Boolean(checkedPoints[pt.id]);

                return (
                  <div
                    key={pt.id}
                    onClick={() => togglePointCheck(pt.id)}
                    className={`rounded-xl border p-3.5 transition-all cursor-pointer space-y-1.5 select-none ${
                      isChecked
                        ? 'border-emerald-500 bg-emerald-50/60 shadow-2xs ring-1 ring-emerald-300'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[10px] font-black">
                          {pt.id}
                        </span>
                        <span>{pt.pointEn}</span>
                      </span>
                      <div
                        className={`flex h-4 w-4 items-center justify-center rounded border ${
                          isChecked ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </div>

                    <div className="text-[11px] font-bold text-indigo-700 font-sans">
                      {pt.pointHi}
                    </div>

                    <p className="text-[11px] text-slate-500 leading-tight">
                      {pt.tip}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── AT LAST (PAGE END): 2 SMALL BUTTONS (SAVE & QUIT + NEXT LESSON) ONCE SUBMITTED ── */}
        {isExerciseSubmitted && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              <div>
                <p className="text-xs font-bold text-[#202438]">
                  Practice Exercise Submitted ({exerciseScore}/10) · Topic Studied: Personal Details
                </p>
                <p className="text-[11px] text-slate-500">
                  Click Save &amp; Quit to return to dashboard, or Next Lesson to mark done and proceed.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleSaveAndQuit}
                className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
                title="Save progress and return to dashboard"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Save &amp; Quit</span>
              </button>

              <button
                type="button"
                onClick={handleNextLesson}
                className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all cursor-pointer"
                title="Mark lesson done and proceed to next lesson"
              >
                <span>Next Lesson</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

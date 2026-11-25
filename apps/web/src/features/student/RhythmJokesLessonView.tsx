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
  Headphones,
  Lightbulb,
  Check,
  Award,
  Layers,
  Smile,
  Copy,
  Search,
  Filter,
  MessageSquare,
  Clock,
  Sparkle,
  Laugh,
  Flame,
} from 'lucide-react';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import languageLabImg from '../../assets/language-lab.jpg';

interface RhythmJokesLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

interface DialogueLine {
  speaker: string;
  text: string;
  isPunchline?: boolean;
}

interface HindiLine {
  speaker: string;
  text: string;
}

interface JokeItem {
  id: number; // 1 to 22
  type: 'joke' | 'conversation';
  subCategory: 'School & Study' | 'Doctor & Health' | 'Everyday Tech' | 'Money & Shopping' | 'Lifestyle & Habit' | 'Work & Interview';
  titleEn: string;
  titleHi: string;
  lines: DialogueLine[];
  hindiLines: HindiLine[];
  humorTip: string;
}

const JOKES_DATA: JokeItem[] = [
  // ── SECTION 1: SHORT ENGLISH JOKES (1 to 15) ──
  {
    id: 1,
    type: 'joke',
    subCategory: 'School & Study',
    titleEn: 'The Lazy Student',
    titleHi: 'आलसी विद्यार्थी',
    lines: [
      { speaker: 'Teacher', text: 'Why are you late?' },
      { speaker: 'Student', text: 'Because of the sign.' },
      { speaker: 'Teacher', text: 'What sign?' },
      { speaker: 'Student', text: 'The sign said, "School Ahead, Go Slow!"', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'शिक्षक', text: 'तुम देर से क्यों आए?' },
      { speaker: 'विद्यार्थी', text: 'रास्ते में लगे बोर्ड की वजह से।' },
      { speaker: 'शिक्षक', text: 'कौन-सा बोर्ड?' },
      { speaker: 'विद्यार्थी', text: 'उस पर लिखा था, "आगे स्कूल है, धीरे चलें!"' },
    ],
    humorTip: 'Comedic pause right before saying the punchline: "School Ahead, Go Slow!"',
  },
  {
    id: 2,
    type: 'joke',
    subCategory: 'Doctor & Health',
    titleEn: 'At the Doctor',
    titleHi: 'डॉक्टर के पास',
    lines: [
      { speaker: 'Doctor', text: 'Do you exercise regularly?' },
      { speaker: 'Patient', text: 'Yes, I run every day.' },
      { speaker: 'Doctor', text: "That's great! How far?" },
      { speaker: 'Patient', text: 'From my bed to the refrigerator!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'डॉक्टर', text: 'क्या आप नियमित रूप से व्यायाम करते हैं?' },
      { speaker: 'मरीज', text: 'हाँ, मैं रोज दौड़ता हूँ।' },
      { speaker: 'डॉक्टर', text: 'बहुत अच्छा! कितनी दूर?' },
      { speaker: 'मरीज', text: 'अपने बिस्तर से फ्रिज तक!' },
    ],
    humorTip: 'Stress the contrast words: "From my bed... to the refrigerator!"',
  },
  {
    id: 3,
    type: 'joke',
    subCategory: 'Everyday Tech',
    titleEn: 'The Smart Phone',
    titleHi: 'स्मार्टफोन',
    lines: [
      { speaker: 'Father', text: 'Why are you always on your phone?' },
      { speaker: 'Son', text: 'Because it never ignores me!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'पिता', text: 'तुम हमेशा फोन पर क्यों रहते हो?' },
      { speaker: 'बेटा', text: 'क्योंकि यह मुझे कभी नजरअंदाज नहीं करता!' },
    ],
    humorTip: 'Emphasize "never ignores me" with a humorous sad expression.',
  },
  {
    id: 4,
    type: 'joke',
    subCategory: 'School & Study',
    titleEn: 'The Exam',
    titleHi: 'परीक्षा',
    lines: [
      { speaker: 'Teacher', text: 'Did you study for the exam?' },
      { speaker: 'Student', text: 'Yes, sir.' },
      { speaker: 'Teacher', text: 'Then why are all your answers wrong?' },
      { speaker: 'Student', text: 'Because the questions were different!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'शिक्षक', text: 'क्या तुमने परीक्षा की तैयारी की थी?' },
      { speaker: 'विद्यार्थी', text: 'जी सर।' },
      { speaker: 'शिक्षक', text: 'फिर तुम्हारे सारे जवाब गलत क्यों हैं?' },
      { speaker: 'विद्यार्थी', text: 'क्योंकि प्रश्न अलग-अलग थे!' },
    ],
    humorTip: 'Shift blame with a confident tone: "Because the questions were different!"',
  },
  {
    id: 5,
    type: 'joke',
    subCategory: 'School & Study',
    titleEn: 'The English Teacher',
    titleHi: 'अंग्रेज़ी शिक्षक',
    lines: [
      { speaker: 'Teacher', text: 'Make a sentence using the word "Dull".' },
      { speaker: 'Student', text: 'My teacher is dull.' },
      { speaker: 'Teacher', text: 'How dare you!' },
      { speaker: 'Student', text: 'But you asked me to make a sentence!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'शिक्षक', text: 'Dull शब्द का प्रयोग करके वाक्य बनाओ।' },
      { speaker: 'विद्यार्थी', text: 'मेरे शिक्षक बोरिंग हैं।' },
      { speaker: 'शिक्षक', text: 'तुम्हारी हिम्मत कैसे हुई!' },
      { speaker: 'विद्यार्थी', text: 'लेकिन आपने ही वाक्य बनाने को कहा था!' },
    ],
    humorTip: 'Sound completely innocent on the last line for maximum comedic effect.',
  },
  {
    id: 6,
    type: 'joke',
    subCategory: 'School & Study',
    titleEn: 'The Homework',
    titleHi: 'गृहकार्य (होमवर्क)',
    lines: [
      { speaker: 'Teacher', text: 'Where is your homework?' },
      { speaker: 'Student', text: 'At home, sir.' },
      { speaker: 'Teacher', text: 'Why?' },
      { speaker: 'Student', text: 'Because you told us to do it at home!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'शिक्षक', text: 'तुम्हारा होमवर्क कहाँ है?' },
      { speaker: 'विद्यार्थी', text: 'घर पर, सर।' },
      { speaker: 'शिक्षक', text: 'क्यों?' },
      { speaker: 'विद्यार्थी', text: 'क्योंकि आपने इसे घर पर करने को कहा था!' },
    ],
    humorTip: 'Take literal meaning of "home" - English puns often rely on literal interpretations.',
  },
  {
    id: 7,
    type: 'joke',
    subCategory: 'School & Study',
    titleEn: 'The Sleepy Student',
    titleHi: 'नींद में विद्यार्थी',
    lines: [
      { speaker: 'Teacher', text: 'Why are you sleeping in class?' },
      { speaker: 'Student', text: 'I am not sleeping, sir. I am just resting my eyes.', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'शिक्षक', text: 'तुम कक्षा में क्यों सो रहे हो?' },
      { speaker: 'विद्यार्थी', text: 'मैं सो नहीं रहा हूँ सर, बस अपनी आँखों को आराम दे रहा हूँ।' },
    ],
    humorTip: 'Deliver "just resting my eyes" softly and sleepy-sounding.',
  },
  {
    id: 8,
    type: 'joke',
    subCategory: 'Everyday Tech',
    titleEn: 'The Computer',
    titleHi: 'कंप्यूटर',
    lines: [
      { speaker: 'Father', text: 'Why are you talking to your computer?' },
      { speaker: 'Son', text: 'Because it listens to me.' },
      { speaker: 'Father', text: 'Does it answer you?' },
      { speaker: 'Son', text: "No, that's why I like it!", isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'पिता', text: 'तुम कंप्यूटर से बात क्यों कर रहे हो?' },
      { speaker: 'बेटा', text: 'क्योंकि यह मेरी बात सुनता है।' },
      { speaker: 'पिता', text: 'क्या यह तुम्हें जवाब भी देता है?' },
      { speaker: 'बेटा', text: 'नहीं, इसलिए तो मुझे यह पसंद है!' },
    ],
    humorTip: 'Short decisive punchline: "No, that\'s why I like it!"',
  },
  {
    id: 9,
    type: 'joke',
    subCategory: 'Lifestyle & Habit',
    titleEn: 'The Alarm Clock',
    titleHi: 'अलार्म घड़ी',
    lines: [
      { speaker: 'Friend 1', text: 'Do you wake up early?' },
      { speaker: 'Friend 2', text: 'Yes, every morning.' },
      { speaker: 'Friend 1', text: "That's great! At what time?" },
      { speaker: 'Friend 2', text: 'At 7 AM, but I sleep again!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'मित्र 1', text: 'क्या तुम सुबह जल्दी उठते हो?' },
      { speaker: 'मित्र 2', text: 'हाँ, हर सुबह।' },
      { speaker: 'मित्र 1', text: 'बहुत बढ़िया! कितने बजे?' },
      { speaker: 'मित्र 2', text: 'सुबह 7 बजे, लेकिन फिर से सो जाता हूँ!' },
    ],
    humorTip: 'Build expectation with "Yes, every morning", then pop the bubble with "but I sleep again!"',
  },
  {
    id: 10,
    type: 'joke',
    subCategory: 'Doctor & Health',
    titleEn: 'The Forgetful Man',
    titleHi: 'भुलक्कड़ आदमी',
    lines: [
      { speaker: 'Man', text: 'Doctor, I forget everything.' },
      { speaker: 'Doctor', text: 'Since when?' },
      { speaker: 'Man', text: 'Since when what?', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'आदमी', text: 'डॉक्टर, मैं सब कुछ भूल जाता हूँ।' },
      { speaker: 'डॉक्टर', text: 'कब से?' },
      { speaker: 'आदमी', text: 'कब से क्या?' },
    ],
    humorTip: 'Ultra-quick response on "Since when what?" showing immediate forgetfulness!',
  },
  {
    id: 11,
    type: 'joke',
    subCategory: 'School & Study',
    titleEn: 'The Rich Student',
    titleHi: 'अमीर विद्यार्थी',
    lines: [
      { speaker: 'Teacher', text: "What is your father's occupation?" },
      { speaker: 'Student', text: 'He is a magician.' },
      { speaker: 'Teacher', text: 'Really? What does he do?' },
      { speaker: 'Student', text: 'He makes money disappear!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'शिक्षक', text: 'तुम्हारे पिता क्या काम करते हैं?' },
      { speaker: 'विद्यार्थी', text: 'वे जादूगर हैं।' },
      { speaker: 'शिक्षक', text: 'सच में? वे क्या करते हैं?' },
      { speaker: 'विद्यार्थी', text: 'वे पैसे गायब कर देते हैं!' },
    ],
    humorTip: 'Dramatic inflection on "He makes money disappear!"',
  },
  {
    id: 12,
    type: 'joke',
    subCategory: 'School & Study',
    titleEn: 'The Short Answer',
    titleHi: 'छोटा जवाब',
    lines: [
      { speaker: 'Teacher', text: 'Why did you come to school?' },
      { speaker: 'Student', text: 'To study, sir.' },
      { speaker: 'Teacher', text: 'Then why are you sleeping?' },
      { speaker: 'Student', text: 'I am dreaming about my studies!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'शिक्षक', text: 'तुम स्कूल क्यों आए हो?' },
      { speaker: 'विद्यार्थी', text: 'पढ़ाई करने, सर।' },
      { speaker: 'शिक्षक', text: 'फिर सो क्यों रहे हो?' },
      { speaker: 'विद्यार्थी', text: 'मैं पढ़ाई के सपने देख रहा हूँ!' },
    ],
    humorTip: 'Wordplay linking "studying" to "dreaming about studying".',
  },
  {
    id: 13,
    type: 'joke',
    subCategory: 'School & Study',
    titleEn: 'The Hungry Student',
    titleHi: 'भूखा विद्यार्थी',
    lines: [
      { speaker: 'Friend', text: 'Why are you looking at the clock?' },
      { speaker: 'Student', text: 'Because I am waiting for lunch.' },
      { speaker: 'Friend', text: "But it's only 9 AM!" },
      { speaker: 'Student', text: "My stomach doesn't know the time!", isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'मित्र', text: 'तुम घड़ी क्यों देख रहे हो?' },
      { speaker: 'विद्यार्थी', text: 'क्योंकि मैं लंच का इंतजार कर रहा हूँ।' },
      { speaker: 'मित्र', text: 'लेकिन अभी तो सुबह के 9 बजे हैं!' },
      { speaker: 'विद्यार्थी', text: 'मेरे पेट को समय का पता नहीं है!' },
    ],
    humorTip: 'Personify the stomach with an exaggerated shrug: "My stomach doesn\'t know the time!"',
  },
  {
    id: 14,
    type: 'joke',
    subCategory: 'Everyday Tech',
    titleEn: 'The Mobile Phone',
    titleHi: 'मोबाइल फोन',
    lines: [
      { speaker: 'Mother', text: 'Put your phone down and study!' },
      { speaker: 'Son', text: 'I am studying, Mom.' },
      { speaker: 'Mother', text: 'What are you studying?' },
      { speaker: 'Son', text: 'How to use my phone!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'माँ', text: 'फोन नीचे रखो और पढ़ाई करो!' },
      { speaker: 'बेटा', text: 'मैं पढ़ाई ही कर रहा हूँ, माँ।' },
      { speaker: 'माँ', text: 'क्या पढ़ रहे हो?' },
      { speaker: 'बेटा', text: 'फोन चलाना!' },
    ],
    humorTip: 'Classic double meaning of the verb "study" applied to technology.',
  },
  {
    id: 15,
    type: 'joke',
    subCategory: 'Work & Interview',
    titleEn: 'The Interview',
    titleHi: 'साक्षात्कार (इंटरव्यू)',
    lines: [
      { speaker: 'Interviewer', text: 'What is your biggest weakness?' },
      { speaker: 'Candidate', text: 'Honesty.' },
      { speaker: 'Interviewer', text: "I don't think honesty is a weakness." },
      { speaker: 'Candidate', text: "I don't care what you think!", isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'इंटरव्यू लेने वाला', text: 'तुम्हारी सबसे बड़ी कमजोरी क्या है?' },
      { speaker: 'उम्मीदवार', text: 'ईमानदारी।' },
      { speaker: 'इंटरव्यू लेने वाला', text: 'मुझे नहीं लगता कि ईमानदारी कमजोरी है।' },
      { speaker: 'उम्मीदवार', text: 'मुझे परवाह नहीं कि आप क्या सोचते हैं!' },
    ],
    humorTip: 'Delivering blunt honesty in an interview produces immediate dramatic irony!',
  },

  // ── SECTION 2: FUNNY TWO-PERSON CONVERSATIONS (16 to 22) ──
  {
    id: 16,
    type: 'conversation',
    subCategory: 'Lifestyle & Habit',
    titleEn: 'At the Restaurant',
    titleHi: 'रेस्टोरेंट में बातचीत',
    lines: [
      { speaker: 'A', text: 'Waiter, is the food fresh?' },
      { speaker: 'B', text: 'Yes, sir. It was running in the morning!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'A', text: 'वेटर, क्या खाना ताजा है?' },
      { speaker: 'B', text: 'जी सर, सुबह तक तो यह दौड़ रहा था!' },
    ],
    humorTip: 'Unexpected meaning of "running in the morning" hinting at live poultry/animals!',
  },
  {
    id: 17,
    type: 'conversation',
    subCategory: 'Money & Shopping',
    titleEn: 'About Money',
    titleHi: 'पैसों के बारे में',
    lines: [
      { speaker: 'A', text: 'Are you rich?' },
      { speaker: 'B', text: 'Yes, very rich!' },
      { speaker: 'A', text: 'How much money do you have?' },
      { speaker: 'B', text: 'I have a lot of experience in spending money!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'A', text: 'क्या तुम अमीर हो?' },
      { speaker: 'B', text: 'हाँ, बहुत अमीर!' },
      { speaker: 'A', text: 'तुम्हारे पास कितने पैसे हैं?' },
      { speaker: 'B', text: 'मेरे पास पैसे खर्च करने का बहुत अनुभव है!' },
    ],
    humorTip: 'Surprise twist replacing monetary wealth with "spending experience"!',
  },
  {
    id: 18,
    type: 'conversation',
    subCategory: 'Lifestyle & Habit',
    titleEn: 'At the Library',
    titleHi: 'लाइब्रेरी में',
    lines: [
      { speaker: 'A', text: 'Why are you whispering?' },
      { speaker: 'B', text: 'Because we are in a library.' },
      { speaker: 'A', text: 'But there is nobody here!' },
      { speaker: 'B', text: "Exactly! I don't want to disturb the books!", isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'A', text: 'तुम धीरे क्यों बोल रहे हो?' },
      { speaker: 'B', text: 'क्योंकि हम लाइब्रेरी में हैं।' },
      { speaker: 'A', text: 'लेकिन यहाँ कोई नहीं है!' },
      { speaker: 'B', text: 'बिल्कुल! मैं किताबों को परेशान नहीं करना चाहता!' },
    ],
    humorTip: 'Absurd logic: treating inanimate books as people who might wake up.',
  },
  {
    id: 19,
    type: 'conversation',
    subCategory: 'Doctor & Health',
    titleEn: 'The Exercise',
    titleHi: 'व्यायाम और जिम',
    lines: [
      { speaker: 'A', text: 'Do you go to the gym?' },
      { speaker: 'B', text: 'Yes, every day.' },
      { speaker: 'A', text: 'How long do you exercise?' },
      { speaker: 'B', text: 'About five minutes.' },
      { speaker: 'A', text: "That's too little!" },
      { speaker: 'B', text: 'Yes, but finding my gym shoes takes four minutes!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'A', text: 'क्या तुम जिम जाते हो?' },
      { speaker: 'B', text: 'हाँ, हर दिन।' },
      { speaker: 'A', text: 'कितनी देर व्यायाम करते हो?' },
      { speaker: 'B', text: 'लगभग पाँच मिनट।' },
      { speaker: 'A', text: 'यह तो बहुत कम है!' },
      { speaker: 'B', text: 'हाँ, लेकिन जिम के जूते ढूँढ़ने में ही चार मिनट लग जाते हैं!' },
    ],
    humorTip: 'Subverting the "workout routine" by counting shoe searching as workout time!',
  },
  {
    id: 20,
    type: 'conversation',
    subCategory: 'Lifestyle & Habit',
    titleEn: 'The Weather',
    titleHi: 'मौसम की बात',
    lines: [
      { speaker: 'A', text: 'Is it cold outside?' },
      { speaker: 'B', text: "I don't know." },
      { speaker: 'A', text: "Why don't you check?" },
      { speaker: 'B', text: 'Because I am too comfortable inside!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'A', text: 'क्या बाहर ठंड है?' },
      { speaker: 'B', text: 'मुझे नहीं पता।' },
      { speaker: 'A', text: 'जाकर क्यों नहीं देखते?' },
      { speaker: 'B', text: 'क्योंकि मैं अंदर बहुत आराम से हूँ!' },
    ],
    humorTip: 'Relatable laziness punchline delivered with complete unbothered calm.',
  },
  {
    id: 21,
    type: 'conversation',
    subCategory: 'Everyday Tech',
    titleEn: 'The Wi-Fi Password',
    titleHi: 'वाई-फाई पासवर्ड',
    lines: [
      { speaker: 'A', text: 'What is your Wi-Fi password?' },
      { speaker: 'B', text: 'Work hard.' },
      { speaker: 'A', text: 'Is that the password?' },
      { speaker: 'B', text: 'Yes.' },
      { speaker: 'A', text: "It doesn't work!" },
      { speaker: 'B', text: 'Because you have to work hard!', isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'A', text: 'तुम्हारे Wi-Fi का पासवर्ड क्या है?' },
      { speaker: 'B', text: 'मेहनत करो।' },
      { speaker: 'A', text: 'क्या यही पासवर्ड है?' },
      { speaker: 'B', text: 'हाँ।' },
      { speaker: 'A', text: 'यह काम नहीं कर रहा!' },
      { speaker: 'B', text: 'क्योंकि तुम्हें मेहनत करनी पड़ेगी!' },
    ],
    humorTip: 'Clever philosophical pun on "Work hard" vs. getting free Internet.',
  },
  {
    id: 22,
    type: 'conversation',
    subCategory: 'Money & Shopping',
    titleEn: 'The Shopping',
    titleHi: 'खरीदारी और नया बटुआ',
    lines: [
      { speaker: 'A', text: 'Did you buy anything?' },
      { speaker: 'B', text: 'Yes, I bought a new wallet.' },
      { speaker: 'A', text: 'Is it expensive?' },
      { speaker: 'B', text: "No, but it's empty!", isPunchline: true },
    ],
    hindiLines: [
      { speaker: 'A', text: 'क्या तुमने कुछ खरीदा?' },
      { speaker: 'B', text: 'हाँ, मैंने नया बटुआ खरीदा।' },
      { speaker: 'A', text: 'क्या वह महँगा है?' },
      { speaker: 'B', text: 'नहीं, लेकिन खाली है!' },
    ],
    humorTip: 'Sad comedic irony: buying a wallet only to have zero money left inside.',
  },
];

export function RhythmJokesLessonView({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
}: RhythmJokesLessonViewProps) {
  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [activeSpeed, setActiveSpeed] = useState<number>(1);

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

  // ── TTS Offline Audio State ──
  const [activeSpeakingJokeId, setActiveSpeakingJokeId] = useState<number | null>(null);
  const [copiedJokeId, setCopiedJokeId] = useState<number | null>(null);

  // ── Student Reactions State (Haha / Got it) ──
  const [laughedJokeIds, setLaughedJokeIds] = useState<Record<number, boolean>>({});

  // ── Filters & Search State ──
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'all' | 'jokes' | 'conversations' | 'School & Study' | 'Tech & Daily'>('all');

  // ── Timing Drill Practice State ──
  const [timingDrillJokeId, setTimingDrillJokeId] = useState<number | null>(null);
  const [isTimingDrillActive, setIsTimingDrillActive] = useState<boolean>(false);
  const [timingDrillStep, setTimingDrillStep] = useState<'setup' | 'pause' | 'punchline'>('setup');

  // Cancel speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleVideoSpeedChange = (speed: number) => {
    setActiveSpeed(speed);
    setVideoPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  // Offline TTS Speech function
  const speakJoke = (joke: JokeItem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      setActiveSpeakingJokeId(joke.id);

      const fullDialogueText = joke.lines
        .map((l) => `${l.speaker} says: ${l.text}`)
        .join('. ');

      const utterance = new SpeechSynthesisUtterance(fullDialogueText);
      utterance.rate = 0.88; // comfortable cadence for comprehension
      utterance.lang = 'en-US';
      utterance.onend = () => setActiveSpeakingJokeId(null);
      utterance.onerror = () => setActiveSpeakingJokeId(null);
      window.speechSynthesis.speak(utterance);
    } catch {
      setActiveSpeakingJokeId(null);
    }
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveSpeakingJokeId(null);
  };

  const handleCopyJoke = (joke: JokeItem) => {
    const textToCopy = `Joke ${joke.id}: ${joke.titleEn}\n\n${joke.lines.map((l) => `${l.speaker}: ${l.text}`).join('\n')}\n\nहिंदी अर्थ:\n${joke.hindiLines.map((h) => `${h.speaker}: ${h.text}`).join('\n')}`;
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(textToCopy);
      setCopiedJokeId(joke.id);
      setTimeout(() => setCopiedJokeId(null), 2000);
    }
  };

  const toggleLaugh = (jokeId: number) => {
    setLaughedJokeIds((prev) => ({
      ...prev,
      [jokeId]: !prev[jokeId],
    }));
  };

  // Run interactive timing drill (Setup -> Comedic Pause -> Punchline)
  const triggerTimingPractice = (joke: JokeItem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setTimingDrillJokeId(joke.id);
    setIsTimingDrillActive(true);
    setTimingDrillStep('setup');

    // 1. Speak setup lines
    const setupLines = joke.lines.filter((l) => !l.isPunchline);
    const setupText = setupLines.map((l) => `${l.speaker}: ${l.text}`).join('. ');
    const setupUtt = new SpeechSynthesisUtterance(setupText);
    setupUtt.rate = 0.9;
    setupUtt.lang = 'en-US';

    setupUtt.onend = () => {
      // 2. Comedic Pause of 1.4 seconds
      setTimingDrillStep('pause');
      setTimeout(() => {
        // 3. Deliver Punchline with emphasis
        setTimingDrillStep('punchline');
        const punchlineLine = joke.lines.find((l) => l.isPunchline) || joke.lines[joke.lines.length - 1];
        const punchUtt = new SpeechSynthesisUtterance(`${punchlineLine.speaker}: ${punchlineLine.text}`);
        punchUtt.rate = 0.82;
        punchUtt.pitch = 1.1; // punchline inflection
        punchUtt.lang = 'en-US';
        punchUtt.onend = () => {
          setTimeout(() => {
            setIsTimingDrillActive(false);
          }, 1500);
        };
        window.speechSynthesis.speak(punchUtt);
      }, 1400);
    };

    window.speechSynthesis.speak(setupUtt);
  };

  // Filtered jokes calculation
  const filteredJokes = useMemo(() => {
    return JOKES_DATA.filter((item) => {
      // Category filter
      if (activeCategoryFilter === 'jokes' && item.type !== 'joke') return false;
      if (activeCategoryFilter === 'conversations' && item.type !== 'conversation') return false;
      if (activeCategoryFilter === 'School & Study' && item.subCategory !== 'School & Study') return false;
      if (
        activeCategoryFilter === 'Tech & Daily' &&
        item.subCategory !== 'Everyday Tech' &&
        item.subCategory !== 'Lifestyle & Habit'
      )
        return false;

      // Search query
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const inTitle = item.titleEn.toLowerCase().includes(q) || item.titleHi.toLowerCase().includes(q);
      const inSubCategory = item.subCategory.toLowerCase().includes(q);
      const inDialogue = item.lines.some((l) => l.text.toLowerCase().includes(q) || l.speaker.toLowerCase().includes(q));
      const inHindi = item.hindiLines.some((h) => h.text.toLowerCase().includes(q) || h.speaker.toLowerCase().includes(q));
      return inTitle || inSubCategory || inDialogue || inHindi;
    });
  }, [activeCategoryFilter, searchQuery]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#f7f8fc] pb-16 text-[#202438]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 space-y-6">
        {/* ── TOP NAVIGATION & HEADER ── */}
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
                <span className="rounded-md bg-purple-100 px-2 py-0.5 text-[11px] font-bold text-purple-700">
                  Module 2 · Rhythm Rain Land
                </span>
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-700 flex items-center gap-1">
                  <Laugh className="h-3 w-3" /> 22 Humorous Items
                </span>
              </div>
              <h1 className="mt-1 text-xl sm:text-2xl font-black text-[#202438]">
                Jokes &amp; Humor Timing (चुटकुले और हास्य समय)
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-2xs text-xs font-semibold text-slate-600">
              <Clock className="h-3.5 w-3.5 text-[#5555d9]" />
              <span>Study Time: {formattedStudyTime}</span>
            </div>
            {onSaveAndExit && (
              <button
                type="button"
                onClick={onSaveAndExit}
                className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-3.5 py-1.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
                title="Save study progress and return to dashboard"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#5555d9]" />
                <span className="hidden sm:inline">Save &amp; Exit</span>
              </button>
            )}
            {onNextLesson && (
              <button
                type="button"
                onClick={onNextLesson}
                className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all cursor-pointer"
                title="Save & go to Poems lesson"
              >
                <span>Next Lesson</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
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
                <h2 className="text-base font-extrabold text-[#202438]">
                  English Humor &amp; Comedic Timing Masterclass (हास्य संवाद एवं समय मास्टरक्लास)
                </h2>
                <p className="text-xs text-[#73798b]">
                  Learn natural joke delivery, punchline pauses, stress-timed rhythm, and comedic inflection.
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
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-950 shadow-inner group">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              controls
              poster={languageLabImg}
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
            >
              <source src="/media-assets/rhythm-jokes-masterclass.mp4" type="video/mp4" />
              Your browser does not support HTML5 video streaming.
            </video>

            {/* Masterclass Overlay Backdrop (when paused or before initial play) */}
            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950/90 via-slate-900/80 to-indigo-950/90 p-6 text-center pointer-events-none">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5555d9]/40 text-white shadow-lg backdrop-blur-md border border-white/20">
                  <VideoIcon className="h-8 w-8 text-[#a5a4ff]" />
                </div>
                <span className="rounded-full bg-[#5555d9] px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white shadow-xs">
                  Module 2 · Rhythm Rain Land · Masterclass
                </span>
                <h3 className="mt-3 text-xl font-black text-white sm:text-2xl">
                  Mastering Comedic Rhythm in Spoken English
                </h3>
                <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">
                  Understand how pause, intonation rise, and punchline drop create wit and humor in native conversations.
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    ⏱ Duration: 15 Mins
                  </span>
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    🎭 22 Clean Jokes &amp; Dialogues
                  </span>
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    🇮🇳 Full Hindi Translations
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Video Favourite / Bookmark Action */}
          <div className="flex items-center justify-between px-1">
            <span className="text-xs text-slate-500 font-medium">Rhythm Rain Land Masterclass Video</span>
            <VideoFavouriteButton
              video={{
                id: '08_jokes_masterclass_video',
                title: 'English Jokes & Comedic Timing Masterclass',
                lessonTitle: 'Jokes',
                spaceId: '08_rhythm_from_rain_land',
                unitId: '08_jokes',
                videoUrl: '/media-assets/rhythm-jokes-masterclass.mp4',
                levelBadge: 'Module 2 · Rhythm Rain Land',
              }}
            />
          </div>
        </section>

        {/* ── 2. EDUCATIONAL OVERVIEW CARDS (ENGLISH & HINDI) ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
              <Sparkles className="h-4 w-4" />
              <span>Why Study English Jokes &amp; Humor?</span>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
              Humor is one of the ultimate tests of fluent English. Jokes teach us <strong>wordplay</strong>,{' '}
              <strong>stress shifts</strong>, and crucially the <strong>comedic pause</strong> before delivering the punchline. Practicing jokes builds conversational confidence and natural English cadence!
            </p>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
              <Lightbulb className="h-4 w-4 text-amber-600" />
              <span>हास्य और चुटकुलों से अंग्रेज़ी क्यों सीखें? (हिंदी में)</span>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
              अंग्रेज़ी में चुटकुले सीखने से शब्दों के दोहरे अर्थ (Double Meaning) समझ में आते हैं। इसके अलावा सही जगह पर रुकना (Comedic Pause) और स्वाभाविक प्रवाह (Rhythm) में बात करने की क्षमता तेजी से सुधरती है।
            </p>
          </div>
        </div>

        {/* ── 3. SEARCH & CATEGORY FILTER BAR ── */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jokes by keyword (e.g. phone, student, gym, exam, wifi)..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-700 placeholder:text-slate-400 focus:border-[#5555d9] focus:outline-none"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => setActiveCategoryFilter('all')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeCategoryFilter === 'all'
                  ? 'bg-[#5555d9] text-white shadow-2xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              All (22)
            </button>
            <button
              type="button"
              onClick={() => setActiveCategoryFilter('jokes')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeCategoryFilter === 'jokes'
                  ? 'bg-[#5555d9] text-white shadow-2xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Short Jokes (1–15)
            </button>
            <button
              type="button"
              onClick={() => setActiveCategoryFilter('conversations')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeCategoryFilter === 'conversations'
                  ? 'bg-[#5555d9] text-white shadow-2xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Conversations (16–22)
            </button>
            <button
              type="button"
              onClick={() => setActiveCategoryFilter('School & Study')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeCategoryFilter === 'School & Study'
                  ? 'bg-[#5555d9] text-white shadow-2xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              School &amp; Study
            </button>
            <button
              type="button"
              onClick={() => setActiveCategoryFilter('Tech & Daily')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeCategoryFilter === 'Tech & Daily'
                  ? 'bg-[#5555d9] text-white shadow-2xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Tech &amp; Daily Life
            </button>
          </div>
        </div>

        {/* ── 4. COMEDIC TIMING DRILL BOX (IF ACTIVE) ── */}
        {isTimingDrillActive && timingDrillJokeId && (
          <div className="rounded-2xl border-2 border-amber-400 bg-amber-50/80 p-5 shadow-sm space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-white font-bold text-xs">
                  ⏱
                </span>
                <span className="font-extrabold text-amber-900 text-sm">
                  Comedic Timing Practice Mode Active (हास्य समय अभ्यास)
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setIsTimingDrillActive(false);
                }}
                className="text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Close Drill
              </button>
            </div>
            <p className="text-xs text-amber-800">
              Listen carefully to the 1.4-second comedic pause before the punchline is dropped:
            </p>
            <div className="flex items-center gap-3 pt-1">
              <span
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                  timingDrillStep === 'setup'
                    ? 'bg-amber-600 text-white ring-2 ring-amber-400'
                    : 'bg-white/80 text-slate-600'
                }`}
              >
                1. The Setup (स्थिति)
              </span>
              <span
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                  timingDrillStep === 'pause'
                    ? 'bg-red-500 text-white animate-pulse ring-2 ring-red-300'
                    : 'bg-white/80 text-slate-600'
                }`}
              >
                2. Comedic Pause (1.4s) 🤫
              </span>
              <span
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                  timingDrillStep === 'punchline'
                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-400 scale-105'
                    : 'bg-white/80 text-slate-600'
                }`}
              >
                3. The Punchline! 😂
              </span>
            </div>
          </div>
        )}

        {/* ── 5. ALL 22 JOKES LIST (PROPERLY SEQUENCED AND NUMBERED 1 TO 22) ── */}
        <div className="space-y-5">
          {filteredJokes.map((joke) => {
            const isSpeaking = activeSpeakingJokeId === joke.id;
            const hasLaughed = Boolean(laughedJokeIds[joke.id]);
            const isCopied = copiedJokeId === joke.id;

            return (
              <div
                key={joke.id}
                id={`joke_card_${joke.id}`}
                className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-2xs hover:shadow-xs transition-all space-y-4"
              >
                {/* Header with Consecutive Numbering */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#5555d9] font-black text-xs text-white shadow-2xs">
                      #{joke.id}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-black text-[#202438]">
                          {joke.type === 'conversation' ? (
                            <span>
                              Joke {joke.id} · Conversation {joke.id - 15}: {joke.titleEn}
                            </span>
                          ) : (
                            <span>
                              Joke {joke.id}: {joke.titleEn}
                            </span>
                          )}
                        </h3>
                        <span className="text-xs font-semibold text-slate-500">
                          ({joke.titleHi})
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                          {joke.subCategory}
                        </span>
                        <span className="rounded-md bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-700">
                          {joke.type === 'joke' ? 'Short English Joke' : 'Two-Person Conversation'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions for this joke */}
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {/* TTS Audio Speak Button */}
                    <button
                      type="button"
                      onClick={() => (isSpeaking ? stopSpeaking() : speakJoke(joke))}
                      className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        isSpeaking
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-[#5555d9] hover:text-white'
                      }`}
                      title="Listen to this joke in natural spoken English"
                    >
                      {isSpeaking ? (
                        <>
                          <VolumeX className="h-3.5 w-3.5" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Listen (सुनें)</span>
                        </>
                      )}
                    </button>

                    {/* Timing Drill Button */}
                    <button
                      type="button"
                      onClick={() => triggerTimingPractice(joke)}
                      className="hidden sm:flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 transition-all cursor-pointer"
                      title="Practice the comedic pause before the punchline"
                    >
                      <Clock className="h-3 w-3 text-amber-600" />
                      <span>Timing Drill</span>
                    </button>

                    {/* Copy Button */}
                    <button
                      type="button"
                      onClick={() => handleCopyJoke(joke)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
                      title="Copy joke text with Hindi translation"
                    >
                      {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>

                    {/* Haha reaction button */}
                    <button
                      type="button"
                      onClick={() => toggleLaugh(joke.id)}
                      className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        hasLaughed
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-amber-50'
                      }`}
                      title="Mark as understood and funny"
                    >
                      <Smile className="h-3.5 w-3.5 text-amber-600" />
                      <span>{hasLaughed ? 'Haha! 😄' : 'Funny'}</span>
                    </button>
                  </div>
                </div>

                {/* Content: English Dialogue & Hindi Translation */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* English Dialogue Box */}
                  <div className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-4 space-y-2.5">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-200/60">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        English Dialogue (अंग्रेज़ी संवाद)
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {joke.lines.length} lines
                      </span>
                    </div>

                    <div className="space-y-2 pt-1">
                      {joke.lines.map((line, idx) => (
                        <div
                          key={idx}
                          className={`flex items-start gap-2.5 rounded-lg p-2 transition-all ${
                            line.isPunchline
                              ? 'bg-amber-100/70 border border-amber-300/80 text-amber-950 font-semibold'
                              : 'text-slate-800'
                          }`}
                        >
                          <span className="shrink-0 min-w-[65px] font-bold text-xs text-[#5555d9]">
                            {line.speaker}:
                          </span>
                          <div className="flex-1 text-xs sm:text-[13px] leading-relaxed">
                            <span>{line.text}</span>
                            {line.isPunchline && (
                              <span className="ml-2 inline-flex items-center gap-0.5 rounded bg-amber-400/90 px-1.5 py-0.2 text-[9px] font-extrabold text-amber-950 uppercase tracking-wide">
                                Punchline ⭐
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hindi Meaning Box */}
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 space-y-2.5">
                    <div className="flex items-center justify-between pb-1 border-b border-emerald-200/60">
                      <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                        हिंदी अर्थ (Hindi Meaning)
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-600">
                        सरल व्याख्या
                      </span>
                    </div>

                    <div className="space-y-2 pt-1">
                      {joke.hindiLines.map((hLine, hIdx) => (
                        <div key={hIdx} className="flex items-start gap-2.5 rounded-lg p-2 text-slate-800">
                          <span className="shrink-0 min-w-[65px] font-bold text-xs text-emerald-800">
                            {hLine.speaker}:
                          </span>
                          <span className="text-xs sm:text-[13px] leading-relaxed text-slate-700">
                            {hLine.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Comedic Timing Tip */}
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-600 border border-slate-100">
                  <Sparkle className="h-3.5 w-3.5 text-[#5555d9] shrink-0" />
                  <span>
                    <strong className="text-slate-800">Timing Tip:</strong> {joke.humorTip}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── 6. PROSODY & CADENCE SUMMARY CARD ── */}
        <section className="rounded-2xl border border-purple-200 bg-purple-50/60 p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-purple-900 font-extrabold text-base">
            <Award className="h-5 w-5 text-purple-700" />
            <span>Masterclass Recap: Rules of English Comedic Delivery</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="rounded-xl bg-white p-3.5 border border-purple-100 shadow-2xs space-y-1">
              <span className="text-xs font-black text-purple-800">1. Setup Cadence</span>
              <p className="text-[11px] text-slate-600 leading-normal">
                Deliver the question or initial statement in a serious, everyday conversational tone without giving away the joke.
              </p>
            </div>
            <div className="rounded-xl bg-white p-3.5 border border-purple-100 shadow-2xs space-y-1">
              <span className="text-xs font-black text-purple-800">2. The 1-Second Pause</span>
              <p className="text-[11px] text-slate-600 leading-normal">
                Pause briefly (1 to 1.5 seconds) just before the punchline to let the listener build anticipation.
              </p>
            </div>
            <div className="rounded-xl bg-white p-3.5 border border-purple-100 shadow-2xs space-y-1">
              <span className="text-xs font-black text-purple-800">3. Punchline Inflection</span>
              <p className="text-[11px] text-slate-600 leading-normal">
                Slightly stress the unexpected word or double-meaning phrase, followed by an immediate falling tone.
              </p>
            </div>
          </div>
        </section>

        {/* ── 7. FOOTER SAVE & EXIT / NEXT LESSON ── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                <Check className="h-3 w-3" /> 22/22 Jokes Reviewed
              </span>
              <span className="text-xs text-slate-500">Module 2 · Rhythm Rain Land</span>
            </div>
            <h4 className="mt-1 text-base font-bold text-[#202438]">
              Finished studying Jokes &amp; Comedic Timing?
            </h4>
            <p className="text-xs text-slate-500">
              Click Save &amp; Exit below to record your study session and mark this unit completed on your dashboard.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onSaveAndExit && (
              <button
                type="button"
                onClick={onSaveAndExit}
                className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-4 py-2.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
                title="Mark Jokes completed and return to dashboard"
              >
                <CheckCircle2 className="h-4 w-4 text-[#5555d9]" />
                <span>Save &amp; Exit</span>
              </button>
            )}

            {onNextLesson && (
              <button
                type="button"
                onClick={onNextLesson}
                className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all cursor-pointer"
                title="Save progress and advance to next lesson (Poems)"
              >
                <span>Next Lesson</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <LessonSaveExitFooter
          lessonTitle="English Humor & Rhythm Jokes"
          onSaveAndExit={onSaveAndExit || onBackToDashboard}
          onNextLesson={onNextLesson}
          nextLessonTitle="Poems & Meter Recitation"
        />
      </div>
    </div>
  );
}

import { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  PenTool,
  CheckCircle2,
  Clock,
  Clock3,
  Check,
  Send,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
  HelpCircle,
  FileText,
  Volume2,
  Copy,
  ChevronRight,
  ChevronLeft,
  Grid3X3,
  BookOpen,
  Image as ImageIcon,
  Mail,
  UserCheck,
  MessageSquare,
  Award,
  AlertCircle,
  FileCheck2,
  Wand2,
  History,
  Lock,
} from 'lucide-react';
// Lesson content now comes from the database (GET /api/learning/courses/english-lab/lessons/10_wr_tasks).
// Original import, kept for reference:
// import {
//   WRITING_ASSESSMENT_TASKS,
//   type WritingAssessmentTask,
// } from './writingAssessmentData';
import {
  evaluateEnglishText,
  type WritingEvaluationReport,
} from './grammarCheckerEngine';
import { GrammarCheckerModal } from './GrammarCheckerModal';
import {
  buildWrittenSubmissionDetails,
  openGrammarAttemptHistory,
  recordExerciseAttempt,
  getActiveLessonDurationSeconds,
  formatDurationCompact,
} from './resultTracker';
import { LessonContentGate } from './content/LessonContentGate';
import type { WritingAssessmentTask, WritingAssessmentDataContent } from './content/types/writingAssessmentData';

interface WritingAssessmentViewProps {
  onBackToDashboard: () => void;
  onLessonCompleted?: (score: number, total: number) => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
  spaceId?: string;
  spaceName?: string;
  unitName?: string;
  cefrLevel?: string;
}

function WritingAssessmentViewContent({
  onBackToDashboard,
  onLessonCompleted,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
  spaceId = '10_grammar_and_test_bank',
  spaceName = 'Grammar & Test Bank',
  unitName = 'Writing Assessment Tasks',
  cefrLevel = 'B1-B2',
  content,
}: WritingAssessmentViewProps & { content: WritingAssessmentViewBlocks }) {
  const { WRITING_ASSESSMENT_TASKS } = content;
  // Active selected task index (0 to 9, corresponding to Tasks 1 to 10)
  const [selectedTaskIdx, setSelectedTaskIdx] = useState<number>(0);
  const activeTask: WritingAssessmentTask =
    WRITING_ASSESSMENT_TASKS[selectedTaskIdx] || WRITING_ASSESSMENT_TASKS[0];

  // Grid overview toggle
  const [showTasksOverview, setShowTasksOverview] = useState<boolean>(false);

  // Model answer visibility per task
  const [showModelAnswer, setShowModelAnswer] = useState<Record<number, boolean>>({});

  // TTS audio playback for model answers
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [currentAudioText, setCurrentAudioText] = useState<string | null>(null);

  // ── TASK-SPECIFIC USER INPUT STATE ──
  // Task 1: Sentence Formation (record of 5 word sentences)
  const [task1Sentences, setTask1Sentences] = useState<Record<string, string>>({
    School: '',
    Beautiful: '',
    Friendship: '',
    Education: '',
    Environment: '',
  });

  // Task 2: Paragraph Writing
  const [task2SelectedTopic, setTask2SelectedTopic] = useState<string>('p_daily_routine');
  const [task2Text, setTask2Text] = useState<string>('');

  // Task 3: Picture Writing
  const [task3SelectedPic, setTask3SelectedPic] = useState<string>('pic_soccer_kids');
  const [task3Text, setTask3Text] = useState<string>('');

  // Task 4: Letter Writing
  const [task4SelectedTopic, setTask4SelectedTopic] = useState<string>('let_birthday_invitation');
  const [task4Text, setTask4Text] = useState<string>('');

  // Task 5: Email Writing
  const [task5SelectedTopic, setTask5SelectedTopic] = useState<string>('em_assignment_extension');
  const [task5To, setTask5To] = useState<string>('professor.sharma@college.edu');
  const [task5Subject, setTask5Subject] = useState<string>('Request for Assignment Submission Extension');
  const [task5Text, setTask5Text] = useState<string>('');

  // Task 6: Story Writing
  const [task6SelectedPrompt, setTask6SelectedPrompt] = useState<string>('story_box');
  const [task6Title, setTask6Title] = useState<string>('');
  const [task6Text, setTask6Text] = useState<string>('');

  // Task 7: Dialogue Writing
  const [task7SelectedSituation, setTask7SelectedSituation] = useState<string>('dial_exam_prep');
  const [task7Text, setTask7Text] = useState<string>('');

  // Task 8: Report Writing
  const [task8SelectedTopic, setTask8SelectedTopic] = useState<string>('rep_sports_day');
  const [task8Title, setTask8Title] = useState<string>('');
  const [task8Byline, setTask8Byline] = useState<string>('By: Student Reporter | Date: 12 Nov 2026');
  const [task8Text, setTask8Text] = useState<string>('');

  // Task 9: Essay Writing
  const [task9SelectedTopic, setTask9SelectedTopic] = useState<string>('ess_ai_pros_cons');
  const [task9Text, setTask9Text] = useState<string>('');

  // Task 10: Professional Writing (Resume + Job App)
  const [task10Tab, setTask10Tab] = useState<'taskA' | 'taskB'>('taskA');
  const [task10Resume, setTask10Resume] = useState({
    personalDetails: '',
    careerObjective: '',
    education: '',
    technicalSkills: '',
    projects: '',
    certifications: '',
    strengths: '',
  });
  const [task10EmailSubject, setTask10EmailSubject] = useState<string>(
    'Job Application: IT Support Executive – Ashish Kumar'
  );
  const [task10EmailBody, setTask10EmailBody] = useState<string>('');

  // Active lesson duration tracking
  const lessonOpenedAtRef = useRef<number>(Date.now());
  const [liveLessonSeconds, setLiveLessonSeconds] = useState<number>(() => {
    const active = getActiveLessonDurationSeconds();
    return active > 0 ? active : 1;
  });
  useEffect(() => {
    const iv = setInterval(() => {
      const active = getActiveLessonDurationSeconds();
      if (active > 0) {
        setLiveLessonSeconds(active);
      } else {
        setLiveLessonSeconds(Math.max(1, Math.round((Date.now() - lessonOpenedAtRef.current) / 1000)));
      }
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  // Submission tracking
  const [submittedTasks, setSubmittedTasks] = useState<Record<number, boolean>>({});
  const [isAssessmentFinished, setIsAssessmentFinished] = useState<boolean>(false);
  const [copiedTextNotice, setCopiedTextNotice] = useState<string | null>(null);
  const [submissionNotice, setSubmissionNotice] = useState<string | null>(null);
  const writingSessionIdRef = useRef<number>(Date.now());

  const draftStorageKey =
    spaceId === '10_grammar_and_test_bank'
      ? 'lingo_writing_assessment_drafts'
      : `lingo_writing_assessment_drafts_${spaceId}_${studentId || 'default'}`;

  // Sequential task unlock tracking: Tasks open one by one (start with only Task 1 unlocked)
  const [maxUnlockedTaskIdx, setMaxUnlockedTaskIdx] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(draftStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.unlockVersion === 2 && typeof parsed.maxUnlockedTaskIdx === 'number') {
          return Math.max(0, Math.min(WRITING_ASSESSMENT_TASKS.length - 1, parsed.maxUnlockedTaskIdx));
        }
      }
    } catch {
      // ignore
    }
    return 0;
  });

  const isTaskUnlocked = (idx: number): boolean => {
    if (idx === 0) return true;
    if (idx <= maxUnlockedTaskIdx) return true;
    const prevTask = WRITING_ASSESSMENT_TASKS[idx - 1];
    if (!prevTask) return false;
    return Boolean(submittedTasks[prevTask.id]);
  };

  // Load drafts from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(draftStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.task1Sentences) setTask1Sentences(parsed.task1Sentences);
        if (parsed.task2Text) setTask2Text(parsed.task2Text);
        if (parsed.task3Text) setTask3Text(parsed.task3Text);
        if (parsed.task4Text) setTask4Text(parsed.task4Text);
        if (parsed.task5Text) setTask5Text(parsed.task5Text);
        if (parsed.task6Text) setTask6Text(parsed.task6Text);
        if (parsed.task6Title) setTask6Title(parsed.task6Title);
        if (parsed.task7Text) setTask7Text(parsed.task7Text);
        if (parsed.task8Text) setTask8Text(parsed.task8Text);
        if (parsed.task8Title) setTask8Title(parsed.task8Title);
        if (parsed.task9Text) setTask9Text(parsed.task9Text);
        if (parsed.task10Resume) setTask10Resume(parsed.task10Resume);
        if (parsed.task10EmailBody) setTask10EmailBody(parsed.task10EmailBody);
        if (parsed.unlockVersion === 2) {
          if (parsed.submittedTasks) setSubmittedTasks(parsed.submittedTasks);
          if (typeof parsed.maxUnlockedTaskIdx === 'number') {
            setMaxUnlockedTaskIdx(Math.max(0, Math.min(WRITING_ASSESSMENT_TASKS.length - 1, parsed.maxUnlockedTaskIdx)));
          }
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [draftStorageKey]);

  // Autosave to localStorage on changes
  const saveDrafts = () => {
    try {
      const data = {
        unlockVersion: 2,
        task1Sentences,
        task2Text,
        task3Text,
        task4Text,
        task5Text,
        task6Text,
        task6Title,
        task7Text,
        task8Text,
        task8Title,
        task9Text,
        task10Resume,
        task10EmailBody,
        submittedTasks,
        maxUnlockedTaskIdx,
      };
      localStorage.setItem(draftStorageKey, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    saveDrafts();
  }, [
    task1Sentences,
    task2Text,
    task3Text,
    task4Text,
    task5Text,
    task6Text,
    task6Title,
    task7Text,
    task8Text,
    task8Title,
    task9Text,
    task10Resume,
    task10EmailBody,
    submittedTasks,
    maxUnlockedTaskIdx,
  ]);

  // Clean speech synthesis
  const stopAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setCurrentAudioText(null);
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isPlayingAudio && currentAudioText === text) {
      stopAudio();
      return;
    }
    stopAudio();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.95;
    utterance.onstart = () => {
      setIsPlayingAudio(true);
      setCurrentAudioText(text);
    };
    utterance.onend = () => {
      setIsPlayingAudio(false);
      setCurrentAudioText(null);
    };
    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setCurrentAudioText(null);
    };
    window.speechSynthesis.speak(utterance);
  };

  // Helper: word count
  const countWords = (text: string): number => {
    if (!text || !text.trim()) return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
  };

  // Helper: sentence count
  const countSentences = (text: string): number => {
    if (!text || !text.trim()) return 0;
    const matches = text.match(/[^.!?]+[.!?]+/g);
    return matches ? matches.length : text.trim().length > 0 ? 1 : 0;
  };

  // Check if a task is marked completed/submitted
  const isTaskCompleted = (taskId: number): boolean => {
    if (submittedTasks[taskId]) return true;
    switch (taskId) {
      case 1:
        return Object.values(task1Sentences).every((s) => s.trim().length > 5);
      case 2:
        return countWords(task2Text) >= 30;
      case 3:
        return countWords(task3Text) >= 30;
      case 4:
        return countWords(task4Text) >= 30;
      case 5:
        return countWords(task5Text) >= 25;
      case 6:
        return countWords(task6Text) >= 30;
      case 7:
        return countWords(task7Text) >= 30;
      case 8:
        return countWords(task8Text) >= 30;
      case 9:
        return countWords(task9Text) >= 40;
      case 10:
        return (
          countWords(task10Resume.careerObjective) >= 10 && countWords(task10EmailBody) >= 20
        );
      default:
        return false;
    }
  };

  const totalActiveTasks = WRITING_ASSESSMENT_TASKS.length;

  const totalCompletedTasks = useMemo(() => {
    return WRITING_ASSESSMENT_TASKS.filter((t) => isTaskCompleted(t.id)).length;
  }, [
    submittedTasks,
    task1Sentences,
    task2Text,
    task3Text,
    task4Text,
    task5Text,
    task6Text,
    task7Text,
    task8Text,
    task9Text,
    task10Resume,
    task10EmailBody,
  ]);

  // Get selected prompt label for a given task
  const getTaskPrompt = (taskId: number): string => {
    const task = WRITING_ASSESSMENT_TASKS.find((t) => t.id === taskId);
    if (!task) return '';
    switch (taskId) {
      case 1:
        return `${task.instructions} (Words: School, Beautiful, Friendship, Education, Environment)`;
      case 2: {
        const t = task.topics?.find((x) => x.id === task2SelectedTopic) || task.topics?.[0];
        return t ? `${t.title} — ${t.promptText}` : task.instructions;
      }
      case 3: {
        const p = task.pictures?.find((x) => x.id === task3SelectedPic) || task.pictures?.[0];
        return p ? `Picture: ${p.title}` : task.instructions;
      }
      case 4: {
        const t = task.topics?.find((x) => x.id === task4SelectedTopic) || task.topics?.[0];
        return t ? `${t.title} — ${t.promptText}` : task.instructions;
      }
      case 5: {
        const t = task.topics?.find((x) => x.id === task5SelectedTopic) || task.topics?.[0];
        return `Subject: ${task5Subject} | To: ${task5To}${t ? ` — ${t.title}` : ''}`;
      }
      case 6: {
        const s = task.storyBeginnings?.find((x) => x.id === task6SelectedPrompt) || task.storyBeginnings?.[0];
        return s ? `Story Prompt: "${s.prompt}"` : task.instructions;
      }
      case 7: {
        const d = task.dialogueSituations?.find((x) => x.id === task7SelectedSituation) || task.dialogueSituations?.[0];
        return d ? `Dialogue Situation: ${d.title}` : task.instructions;
      }
      case 8: {
        const t = task.topics?.find((x) => x.id === task8SelectedTopic) || task.topics?.[0];
        return t ? `${t.title} — ${t.promptText}` : task.instructions;
      }
      case 9: {
        const t = task.topics?.find((x) => x.id === task9SelectedTopic) || task.topics?.[0];
        return t ? `${t.title} — ${t.promptText}` : task.instructions;
      }
      case 10:
        return `IT Support Executive Resume & Job Application (${task10EmailSubject})`;
      default:
        return task.instructions;
    }
  };

  // Persist an individual written task with full details into Attempt History
  const recordWrittenTaskAttempt = (taskId: number): boolean => {
    const content = getTaskContent(taskId).trim();
    if (!content) return false;
    const task = WRITING_ASSESSMENT_TASKS.find((t) => t.id === taskId);
    if (!task) return false;

    const details = buildWrittenSubmissionDetails({
      taskType: `${task.title} (${task.category})`,
      prompt: getTaskPrompt(taskId),
      submittedText: content,
    });

    const pct = details.report.overallScore;
    const scoreOutOf20 = Math.max(1, Math.min(20, Math.round((pct / 100) * 20)));
    setTaskAccuracyScores((prev) => ({ ...prev, [taskId]: details.report.accuracyPercentage }));

    recordExerciseAttempt({
      attemptId: `wr_${spaceId}_task_${taskId}_${writingSessionIdRef.current}`,
      spaceId,
      spaceName,
      unitName,
      topicName: `Task ${task.taskNumber}: ${task.title}`,
      category: 'Writing Task',
      score: scoreOutOf20,
      total: 20,
      percentage: pct,
      grade: details.report.grade,
      difficulty: spaceId === '03_level_a2_elementary' ? 'A2 Elementary' : 'Writing Studio',
      cefrLevel,
      timeSpentSeconds: Math.max(60, details.report.stats.wordCount * 3),
      paperType: 'comprehension',
      errors: details.errors,
      weakAreas: details.writtenSubmission.improvements?.slice(0, 4) || [],
      recommendations:
        details.writtenSubmission.strengths?.join(' ') ||
        'Review flagged grammar and clarity tips to polish your writing.',
      teacherNotes: `${unitName} — Task ${task.taskNumber} (${task.title}) submitted: ${details.report.stats.wordCount} words, ${details.report.accuracyPercentage}% accuracy, score ${scoreOutOf20}/20.`,
      writtenSubmission: details.writtenSubmission,
    });

    return true;
  };

  // Submit current task
  const handleMarkTaskComplete = (taskId: number) => {
    const content = getTaskContent(taskId).trim();
    if (!content) {
      alert('Please write your response before submitting this task.');
      return;
    }
    setSubmittedTasks((prev) => ({ ...prev, [taskId]: true }));
    const taskIdx = WRITING_ASSESSMENT_TASKS.findIndex((t) => t.id === taskId);
    if (taskIdx >= 0 && taskIdx < WRITING_ASSESSMENT_TASKS.length - 1) {
      setMaxUnlockedTaskIdx((prev) => Math.max(prev, taskIdx + 1));
    }
    saveDrafts();
    if (recordWrittenTaskAttempt(taskId)) {
      const tTitle = WRITING_ASSESSMENT_TASKS.find((t) => t.id === taskId)?.title || `Task ${taskId}`;
      setSubmissionNotice(`"${tTitle}" saved & stored in Grammar & Test Bank → Attempt History.`);
      setTimeout(() => setSubmissionNotice(null), 4000);
    }
  };

  // Copy model answer helper
  const handleCopyText = (text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedTextNotice('Copied to clipboard!');
      setTimeout(() => setCopiedTextNotice(null), 2000);
    }
  };

  // Switch task
  const handleSelectTask = (idx: number) => {
    if (!isTaskUnlocked(idx)) {
      alert(`Task ${idx + 1} is locked! Complete Task ${idx} to unlock it.`);
      return;
    }
    stopAudio();
    setSelectedTaskIdx(idx);
    setShowTasksOverview(false);
  };

  // Final submission
  const handleFinishAssessment = () => {
    stopAudio();
    let recordedCount = 0;
    const newlySubmitted: Record<number, boolean> = { ...submittedTasks };
    for (const task of WRITING_ASSESSMENT_TASKS) {
      if (getTaskContent(task.id).trim().length > 0) {
        if (recordWrittenTaskAttempt(task.id)) {
          newlySubmitted[task.id] = true;
          recordedCount++;
        }
      }
    }
    if (recordedCount > 0) {
      setSubmittedTasks(newlySubmitted);
      saveDrafts();
      setSubmissionNotice(
        `${recordedCount} written task${recordedCount > 1 ? 's' : ''} saved & stored in Grammar & Test Bank → Attempt History.`
      );
      setTimeout(() => setSubmissionNotice(null), 5000);
    }
    setIsAssessmentFinished(true);
    setShowTasksOverview(false);
  };

  const handleSaveAndQuit = () => {
    stopAudio();
    for (const task of WRITING_ASSESSMENT_TASKS) {
      if (getTaskContent(task.id).trim().length > 0) {
        recordWrittenTaskAttempt(task.id);
      }
    }
    if (onSaveAndExit) {
      onSaveAndExit();
    } else if (onLessonCompleted) {
      onLessonCompleted(Math.max(totalCompletedTasks * 10, 80), 100);
    } else {
      onBackToDashboard();
    }
  };

  const handleNextLesson = () => {
    stopAudio();
    for (const task of WRITING_ASSESSMENT_TASKS) {
      if (getTaskContent(task.id).trim().length > 0) {
        recordWrittenTaskAttempt(task.id);
      }
    }
    if (onNextLesson) {
      onNextLesson();
    } else if (onSaveAndExit) {
      onSaveAndExit();
    } else if (onLessonCompleted) {
      onLessonCompleted(Math.max(totalCompletedTasks * 10, 80), 100);
    } else {
      onBackToDashboard();
    }
  };

  // ── GRAMMAR & ACCURACY CHECKER ENGINE CONTROLLER ──
  const [isCheckerOpen, setIsCheckerOpen] = useState<boolean>(false);
  const [activeReport, setActiveReport] = useState<WritingEvaluationReport | null>(null);
  const [checkerTargetTaskId, setCheckerTargetTaskId] = useState<number>(1);
  const [taskAccuracyScores, setTaskAccuracyScores] = useState<Record<number, number>>({});

  // Helper to extract the text content of any task
  const getTaskContent = (taskId: number): string => {
    switch (taskId) {
      case 1:
        return Object.entries(task1Sentences)
          .map(([w, s]) => (s.trim() ? `${w}: ${s.trim()}` : ''))
          .filter(Boolean)
          .join('\n');
      case 2:
        return task2Text;
      case 3:
        return task3Text;
      case 4:
        return task4Text;
      case 5:
        return task5Text.trim()
          ? `To: ${task5To}\nSubject: ${task5Subject}\n\n${task5Text.trim()}`
          : '';
      case 6:
        return (task6Title ? task6Title + '\n\n' : '') + task6Text;
      case 7:
        return task7Text;
      case 8:
        return (task8Title ? task8Title + '\n' : '') + (task8Byline ? task8Byline + '\n\n' : '') + task8Text;
      case 9:
        return task9Text;
      case 10: {
        const parts: string[] = [];
        if (task10Resume.personalDetails.trim()) {
          parts.push(`PERSONAL DETAILS:\n${task10Resume.personalDetails.trim()}`);
        }
        if (task10Resume.careerObjective.trim()) {
          parts.push(`CAREER OBJECTIVE:\n${task10Resume.careerObjective.trim()}`);
        }
        if (task10Resume.education.trim()) {
          parts.push(`EDUCATIONAL QUALIFICATIONS:\n${task10Resume.education.trim()}`);
        }
        if (task10Resume.technicalSkills.trim()) {
          parts.push(`TECHNICAL SKILLS:\n${task10Resume.technicalSkills.trim()}`);
        }
        if (task10Resume.projects.trim()) {
          parts.push(`PROJECTS:\n${task10Resume.projects.trim()}`);
        }
        if (task10Resume.certifications.trim()) {
          parts.push(`CERTIFICATIONS:\n${task10Resume.certifications.trim()}`);
        }
        if (task10Resume.strengths.trim()) {
          parts.push(`STRENGTHS:\n${task10Resume.strengths.trim()}`);
        }
        if (task10EmailBody.trim()) {
          parts.push(
            `JOB APPLICATION EMAIL (Subject: ${task10EmailSubject}):\n${task10EmailBody.trim()}`
          );
        }
        return parts.join('\n\n');
      }
      default:
        return '';
    }
  };

  // Run the grammar and accuracy checker on a task
  const handleCheckGrammar = (taskId?: number) => {
    const id = taskId ?? activeTask.id;
    setCheckerTargetTaskId(id);
    const content = getTaskContent(id);
    if (!content.trim()) {
      alert('Please write your response for this task first before checking grammar.');
      return;
    }
    const report = evaluateEnglishText(content);
    setActiveReport(report);
    setTaskAccuracyScores((prev) => ({ ...prev, [id]: report.accuracyPercentage }));
    setIsCheckerOpen(true);
  };

  // Apply auto-corrections to student draft
  const handleApplyCorrections = (correctedText: string) => {
    switch (checkerTargetTaskId) {
      case 1: {
        const lines = correctedText.split('\n');
        setTask1Sentences((prev) => {
          const updated = { ...prev };
          lines.forEach((line) => {
            const colonIdx = line.indexOf(':');
            if (colonIdx > 0) {
              const word = line.slice(0, colonIdx).trim();
              const sentence = line.slice(colonIdx + 1).trim();
              const matchKey = Object.keys(updated).find(
                (k) => k.toLowerCase() === word.toLowerCase()
              );
              if (matchKey) {
                updated[matchKey] = sentence;
              }
            }
          });
          return updated;
        });
        break;
      }
      case 2:
        setTask2Text(correctedText);
        break;
      case 3:
        setTask3Text(correctedText);
        break;
      case 4:
        setTask4Text(correctedText);
        break;
      case 5:
        setTask5Text(correctedText);
        break;
      case 6:
        setTask6Text(correctedText);
        break;
      case 7:
        setTask7Text(correctedText);
        break;
      case 8:
        setTask8Text(correctedText);
        break;
      case 9:
        setTask9Text(correctedText);
        break;
      default:
        break;
    }
    // Re-evaluate
    const newReport = evaluateEnglishText(correctedText);
    setActiveReport(newReport);
    setTaskAccuracyScores((prev) => ({ ...prev, [checkerTargetTaskId]: newReport.accuracyPercentage }));
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-student-canvas text-student-ink overflow-hidden">
      {/* ── TOP HEADER ── */}
      <header className="dark-nav-bar bg-student-sidebar text-student-sidebar-ink border-b border-student-sidebar-border px-4 sm:px-6 py-3.5 flex items-center justify-between shrink-0 shadow-card z-10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onBackToDashboard();
            }}
            className="flex items-center gap-1.5 rounded-xl border border-student-border bg-student-canvas px-3 py-1.5 text-xs font-bold text-[#4c5166] hover:bg-student-soft hover:text-student-primary transition-all cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-student-soft text-student-primary">
              <PenTool className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold text-student-ink tracking-tight">
                  {spaceId === '03_level_a2_elementary'
                    ? 'A2 Revision & Writing Assessment Studio'
                    : 'Writing Assessment Tasks'}
                </h1>
                <span className="hidden md:inline-flex items-center rounded-full bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary border border-student-primary/25">
                  10 Writing Tasks
                </span>
              </div>
              <p className="text-[11px] text-student-muted hidden sm:block">
                Sentence formation, paragraphs, picture description, formal letters, emails, and resume writing
              </p>
            </div>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 rounded-xl border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-primary shadow-card">
            <Clock3 className="h-3.5 w-3.5 text-student-primary" />
            <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
          </div>

          <button
            type="button"
            onClick={() => handleCheckGrammar()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-student-primary text-white text-xs font-bold hover:opacity-90 active:scale-95 transition-all shadow-xs cursor-pointer"
            title="Evaluate grammar, spelling, and accuracy for this writing task"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Check Grammar & Accuracy</span>
            <span className="sm:hidden">Check</span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopAudio();
              setShowTasksOverview(!showTasksOverview);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              showTasksOverview
                ? 'bg-student-primary text-white border-student-primary'
                : 'bg-white text-student-muted border-student-border hover:bg-student-canvas'
            }`}
          >
            <Grid3X3 className="h-3.5 w-3.5" />
            <span>{showTasksOverview ? 'Back to Task' : 'All 10 Tasks'}</span>
          </button>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-student-border bg-white text-xs font-bold text-[#3d4255]">
            <CheckCircle2 className="h-4 w-4 text-student-primary" />
            <span>
              Completed: {totalCompletedTasks} / {totalActiveTasks}
            </span>
          </div>

          {/* Show Submit Assessment ONLY when 10th task (Professional Writing) opens! */}
          {selectedTaskIdx === 9 && !isAssessmentFinished && (
            <button
              type="button"
              onClick={handleFinishAssessment}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-student-primary text-white text-xs font-bold hover:bg-student-primary-hover active:scale-95 transition-all shadow-xs cursor-pointer animate-in fade-in duration-200"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Submit Assessment</span>
            </button>
          )}

          {isAssessmentFinished && (
            <button
              type="button"
              onClick={handleSaveAndQuit}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 active:scale-95 transition-all shadow-xs cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>Save & Quit</span>
            </button>
          )}
        </div>
      </header>

      {/* ── TASK SELECTOR BAR (10 Tasks Tabs) ── */}
      <nav className="bg-white border-b border-student-border px-4 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto shrink-0 scrollbar-thin">
        <span className="text-[11px] font-black uppercase tracking-wider text-student-muted mr-1 shrink-0 flex items-center gap-1">
          <PenTool className="h-3 w-3 text-student-primary" />
          <span>Select Task:</span>
        </span>

        {WRITING_ASSESSMENT_TASKS.map((task, idx) => {
          const isSelected = !showTasksOverview && idx === selectedTaskIdx;
          const completed = isTaskCompleted(task.id);
          const unlocked = isTaskUnlocked(idx);

          return (
            <button
              key={task.id}
              type="button"
              disabled={!unlocked}
              onClick={() => handleSelectTask(idx)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 border ${
                !unlocked
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60'
                  : isSelected
                  ? 'bg-student-primary text-white border-student-primary shadow-xs cursor-pointer'
                  : 'bg-student-canvas text-student-muted border-student-border hover:bg-student-soft hover:text-student-primary cursor-pointer'
              }`}
              title={
                !unlocked
                  ? `Task ${task.taskNumber} is locked. Complete Task ${task.taskNumber - 1} to unlock.`
                  : `Task ${task.taskNumber}: ${task.title} (${task.hindiTitle})`
              }
            >
              {!unlocked && <Lock className="h-3 w-3 text-slate-400 shrink-0" />}
              <span>{task.taskNumber}. {task.title.split(' ')[0]}</span>
              {completed && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                  isSelected ? 'bg-white/25 text-white' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ── MAIN SCROLLABLE CONTENT BODY ── */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-6">
        {submissionNotice && (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900 flex flex-wrap items-center justify-between gap-2 shadow-card shrink-0">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{submissionNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                stopAudio();
                openGrammarAttemptHistory();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-student-primary px-3 py-1.5 text-[11px] font-bold text-white hover:bg-student-primary-hover transition-all cursor-pointer shadow-card"
            >
              <History className="h-3.5 w-3.5" />
              <span>View in Attempt History</span>
            </button>
          </div>
        )}

        {/* Assessment Score / Completion Banner */}
        {isAssessmentFinished && (
          <div className="bg-gradient-to-r from-student-soft via-white to-emerald-50 border border-student-soft rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-student-primary text-white flex items-center justify-center font-black text-2xl shadow-md">
                {Math.round((totalCompletedTasks / Math.max(1, totalActiveTasks)) * 100)}%
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-black text-student-ink">
                    Writing Portfolio Completed: {totalCompletedTasks} / {totalActiveTasks} Tasks
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black border bg-emerald-100 text-emerald-800 border-emerald-300">
                    Grade: A (Comprehensive)
                  </span>
                </div>
                <p className="text-xs text-student-muted mt-0.5">
                  All written responses, paragraphs, dialogues, reports, and resume drafts have been saved to your student record.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  openGrammarAttemptHistory();
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-student-primary text-white text-xs font-bold hover:bg-student-primary-hover transition-all shadow-xs cursor-pointer"
              >
                <History className="h-3.5 w-3.5" />
                <span>View Attempt History</span>
              </button>
              <button
                type="button"
                onClick={() => setIsAssessmentFinished(false)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-student-border bg-white text-xs font-bold text-[#44495e] hover:bg-[#f4f5f8] transition-all shadow-card cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Edit Responses</span>
              </button>
              <button
                type="button"
                onClick={handleSaveAndQuit}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-all shadow-xs cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>Save & Quit (मार्क डन)</span>
              </button>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            MODE A: ALL 10 TASKS OVERVIEW GRID
        ══════════════════════════════════════════════════════════════ */}
        {showTasksOverview ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-student-ink">All 10 Writing Assessment Tasks</h2>
                <p className="text-xs text-student-muted">
                  Select any task below to compose your response and inspect reference model answers.
                </p>
              </div>
              <span className="text-xs font-bold text-student-primary bg-student-soft px-3 py-1 rounded-lg">
                Completed: {totalCompletedTasks} / {totalActiveTasks}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {WRITING_ASSESSMENT_TASKS.map((task, idx) => {
                const completed = isTaskCompleted(task.id);
                const isCurrent = idx === selectedTaskIdx;
                const unlocked = isTaskUnlocked(idx);

                return (
                  <div
                    key={task.id}
                    onClick={() => {
                      if (!unlocked) return;
                      handleSelectTask(idx);
                    }}
                    className={`p-5 rounded-2xl border transition-all flex flex-col justify-between gap-4 ${
                      !unlocked
                        ? 'border-slate-200 bg-slate-50/70 opacity-60 cursor-not-allowed select-none'
                        : isCurrent
                        ? 'border-student-primary bg-gradient-to-br from-white to-[#f4f3ff] ring-2 ring-student-primary/30 hover:shadow-md cursor-pointer'
                        : completed
                        ? 'border-emerald-200 bg-white hover:border-emerald-300 hover:shadow-md cursor-pointer'
                        : 'border-student-border bg-white hover:border-student-primary hover:shadow-md cursor-pointer'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-student-soft text-student-primary">
                          Task 0{task.taskNumber}
                        </span>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            !unlocked
                              ? 'bg-slate-200 text-slate-600'
                              : completed
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {!unlocked ? '🔒 Locked' : completed ? '✓ Completed' : 'Pending'}
                        </span>
                      </div>

                      <h3 className="text-base font-black text-student-ink leading-snug">{task.title}</h3>
                      <p className="text-xs text-student-muted font-medium">{task.hindiTitle}</p>
                      <p className="text-[11px] text-student-muted line-clamp-2">
                        {task.category} · Target: {task.recommendedWords}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-student-border flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-student-muted">
                        Task {task.taskNumber} of 10
                      </span>
                      <button
                        type="button"
                        disabled={!unlocked}
                        className={`flex items-center gap-1 text-xs font-bold ${
                          unlocked ? 'text-student-primary hover:underline cursor-pointer' : 'text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <span>{unlocked ? 'Open Task' : 'Locked 🔒'}</span>
                        {unlocked && <ChevronRight className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* ══════════════════════════════════════════════════════════════
              MODE B: 1 WRITING TASK VISIBLE AT A TIME
          ══════════════════════════════════════════════════════════════ */
          <div className="flex flex-col gap-6">
            {/* ── INSTRUCTIONS IN BLACK LETTERS AT THE TOP ── */}
            <div className="rounded-2xl border-2 border-black/30 bg-white p-4 sm:p-5 shadow-xs flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-black/15 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-black text-white text-xs font-black">
                    ℹ
                  </span>
                  <h3 className="text-sm sm:text-base font-black uppercase tracking-wider text-black">
                    Instructions (महत्वपूर्ण निर्देश)
                  </h3>
                </div>
                <span className="text-[11px] font-bold text-black bg-slate-100 px-2.5 py-0.5 rounded-md border border-black/20">
                  Read before writing (लिखने से पहले ध्यानपूर्वक पढ़ें)
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-black font-semibold leading-relaxed">
                <div className="flex items-start gap-2.5 bg-slate-50/90 p-3 rounded-xl border border-black/15">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black text-white text-[11px] font-black">
                    1
                  </span>
                  <div className="text-black">
                    <span className="font-black text-black">Clear & Grammatical Writing (व्याकरण व शुद्धता):</span>
                    <p className="text-black font-medium mt-0.5">
                      Write complete, meaningful sentences with proper spelling, capitalization, and punctuation (full stops, commas).
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 bg-slate-50/90 p-3 rounded-xl border border-black/15">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black text-white text-[11px] font-black">
                    2
                  </span>
                  <div className="text-black">
                    <span className="font-black text-black">Adhere to Recommended Length (शब्द सीमा):</span>
                    <p className="text-black font-medium mt-0.5">
                      Keep within the suggested word count (e.g. 100–120 words for paragraphs, 150–200 words for reports/stories).
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 bg-slate-50/90 p-3 rounded-xl border border-black/15">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black text-white text-[11px] font-black">
                    3
                  </span>
                  <div className="text-black">
                    <span className="font-black text-black">Automatic Draft Saving (ऑटो-सेव ड्राफ्ट):</span>
                    <p className="text-black font-medium mt-0.5">
                      Your writing is automatically saved in your browser as you type. You can switch between tasks without losing your progress.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 bg-slate-50/90 p-3 rounded-xl border border-black/15">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black text-white text-[11px] font-black">
                    4
                  </span>
                  <div className="text-black">
                    <span className="font-black text-black">Reference Model Answers (आदर्श उत्तर देखें):</span>
                    <p className="text-black font-medium mt-0.5">
                      Use the <strong>"Show Model Answer"</strong> button to inspect expert-written solutions, vocabulary, and sentence structures.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── ACTIVE TASK CARD HEADER & PROMPT ── */}
            <div className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-xs flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-student-border pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-student-primary text-white">
                      TASK 0{activeTask.taskNumber} OF 10
                    </span>
                    <span className="text-xs text-student-primary font-bold bg-student-soft px-2.5 py-0.5 rounded-lg">
                      {activeTask.category}
                    </span>
                    <span className="text-xs text-student-muted font-medium">
                      Target: {activeTask.recommendedWords}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-student-ink mt-1.5 tracking-tight">
                    {activeTask.title}
                  </h2>
                  <p className="text-xs text-student-muted font-medium mt-0.5">
                    {activeTask.hindiTitle}
                  </p>
                </div>

                {/* Model Answer Toggle Button */}
                <button
                  type="button"
                  onClick={() =>
                    setShowModelAnswer((prev) => ({
                      ...prev,
                      [activeTask.id]: !prev[activeTask.id],
                    }))
                  }
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer self-start sm:self-center ${
                    showModelAnswer[activeTask.id]
                      ? 'bg-student-soft text-student-primary border-student-soft'
                      : 'bg-white text-student-muted border-student-border hover:bg-student-canvas'
                  }`}
                >
                  {showModelAnswer[activeTask.id] ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                  <span>
                    {showModelAnswer[activeTask.id] ? 'Hide Model Answer' : 'Show Model Answer'}
                  </span>
                </button>
              </div>

              {/* Specific Task Prompt Box */}
              <div className="bg-student-canvas border border-student-soft p-4 rounded-xl text-xs space-y-1">
                <span className="font-extrabold text-student-primary uppercase tracking-wider text-[11px] block">
                  Task Assignment (कार्य विवरण):
                </span>
                <p className="text-sm font-semibold text-student-ink leading-relaxed">
                  {activeTask.instructions}
                </p>
                <p className="text-xs text-student-muted font-medium">
                  {activeTask.instructionsHindi}
                </p>
              </div>

              {/* ══════════════════════════════════════════════════════════════
                  TASK 1: SENTENCE FORMATION (5 WORDS)
              ══════════════════════════════════════════════════════════════ */}
              {activeTask.id === 1 && (
                <div className="space-y-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 font-medium">
                    💡 <strong>Example:</strong> Education – <em>Education is important for everyone.</em> (शिक्षा सभी के लिए महत्वपूर्ण है।)
                  </div>

                  <div className="space-y-3">
                    {activeTask.wordsList?.map((wItem, wIdx) => {
                      const val = task1Sentences[wItem.word] || '';

                      return (
                        <div
                          key={wItem.word}
                          className="p-4 rounded-xl border border-student-border bg-student-canvas flex flex-col gap-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-student-primary text-white text-xs font-black">
                                {wIdx + 1}
                              </span>
                              <span className="text-sm font-extrabold text-student-ink">
                                {wItem.word}
                              </span>
                              <span className="text-xs text-student-muted">
                                ({wItem.hindiMeaning})
                              </span>
                            </div>
                            <span className="text-[11px] text-student-muted italic">
                              e.g., {wItem.example}
                            </span>
                          </div>

                          <input
                            type="text"
                            value={val}
                            onChange={(e) =>
                              setTask1Sentences((prev) => ({
                                ...prev,
                                [wItem.word]: e.target.value,
                              }))
                            }
                            placeholder={`Write your sentence using "${wItem.word}" here...`}
                            className="w-full rounded-xl border border-student-border bg-white px-3.5 py-2.5 text-xs text-student-ink placeholder-student-muted focus:border-student-primary focus:ring-2 focus:ring-student-soft outline-hidden font-medium"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  TASK 2: PARAGRAPH WRITING (5 TOPICS)
              ══════════════════════════════════════════════════════════════ */}
              {activeTask.id === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-student-muted block mb-2">
                      Select Any ONE Topic to Write (कोई एक विषय चुनें):
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {activeTask.topics?.map((top) => {
                        const isChosen = task2SelectedTopic === top.id;
                        return (
                          <button
                            key={top.id}
                            type="button"
                            onClick={() => setTask2SelectedTopic(top.id)}
                            className={`p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                              isChosen
                                ? 'bg-student-primary text-white border-student-primary shadow-xs'
                                : 'bg-student-canvas text-student-muted border-student-border hover:bg-student-soft'
                            }`}
                          >
                            <p className="leading-snug">{top.title}</p>
                            <p className={`text-[10px] mt-0.5 ${isChosen ? 'text-white/80' : 'text-student-muted'}`}>
                              {top.hindiTitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Word Count Meter */}
                  <div className="flex items-center justify-between text-xs font-bold pt-2">
                    <span className="text-student-muted">
                      Writing Space (100–120 Words Target):
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full ${
                        countWords(task2Text) >= 100 && countWords(task2Text) <= 130
                          ? 'bg-emerald-100 text-emerald-800'
                          : countWords(task2Text) > 130
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {countWords(task2Text)} / 100–120 words · {countSentences(task2Text)} sentences
                    </span>
                  </div>

                  <textarea
                    rows={8}
                    value={task2Text}
                    onChange={(e) => setTask2Text(e.target.value)}
                    placeholder="Compose your paragraph here. Ensure clear beginning, detailed body, and meaningful conclusion..."
                    className="w-full rounded-2xl border border-student-border bg-white p-4 text-sm text-student-ink placeholder-student-muted focus:border-student-primary focus:ring-3 focus:ring-student-soft outline-hidden leading-relaxed"
                  />
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  TASK 3: PICTURE-BASED WRITING (8-10 SENTENCES)
              ══════════════════════════════════════════════════════════════ */}
              {activeTask.id === 3 && (
                <div className="space-y-5">
                  {/* Picture Selector Tabs */}
                  <div className="flex items-center gap-2 border-b border-student-border pb-3 overflow-x-auto">
                    <span className="text-xs font-bold text-student-muted shrink-0">Select Image:</span>
                    {activeTask.pictures?.map((pic) => (
                      <button
                        key={pic.id}
                        type="button"
                        onClick={() => setTask3SelectedPic(pic.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                          task3SelectedPic === pic.id
                            ? 'bg-student-primary text-white shadow-card'
                            : 'bg-student-canvas text-student-muted hover:bg-student-border'
                        }`}
                      >
                        {pic.title}
                      </button>
                    ))}
                  </div>

                  {(() => {
                    const currentPic =
                      activeTask.pictures?.find((p) => p.id === task3SelectedPic) ||
                      activeTask.pictures?.[0];
                    if (!currentPic) return null;

                    return (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                        {/* Image Viewer & Checkpoints */}
                        <div className="flex flex-col gap-3">
                          <div className="rounded-2xl border border-student-border overflow-hidden bg-slate-900 shadow-xs relative aspect-4/3 flex items-center justify-center">
                            <img
                              src={currentPic.url}
                              alt={currentPic.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                // Fallback artwork if offline
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                            {/* Fallback visual illustration if offline */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white bg-gradient-to-br from-student-primary via-slate-900 to-student-primary pointer-events-none opacity-90">
                              <ImageIcon className="h-12 w-12 text-student-primary mb-2" />
                              <h4 className="text-base font-extrabold">{currentPic.title}</h4>
                              <p className="text-xs text-slate-300 max-w-sm mt-1">
                                {currentPic.descriptionPrompt}
                              </p>
                            </div>
                          </div>

                          {/* Checkpoint Prompts */}
                          <div className="rounded-xl border border-student-border bg-student-canvas p-3.5 space-y-1.5 text-xs">
                            <span className="font-extrabold uppercase tracking-wider text-student-primary text-[10px]">
                              Key Questions to Address (वर्णन बिंदु):
                            </span>
                            <ul className="space-y-1 text-[#3d4255]">
                              {currentPic.checkpoints.map((cp, idx) => (
                                <li key={idx} className="flex items-center gap-1.5 font-medium">
                                  <span className="h-1.5 w-1.5 rounded-full bg-student-primary" />
                                  <span>{cp}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Writing Area for Picture */}
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-student-muted">
                              Describe the scene (8–10 Sentences):
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full ${
                                countSentences(task3Text) >= 8 && countSentences(task3Text) <= 12
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {countSentences(task3Text)} / 8–10 sentences · {countWords(task3Text)} words
                            </span>
                          </div>

                          <textarea
                            rows={11}
                            value={task3Text}
                            onChange={(e) => setTask3Text(e.target.value)}
                            placeholder="Write your 8 to 10 sentences describing the scene. Include what you see, who is present, what they are doing, the setting, and the background details..."
                            className="w-full rounded-2xl border border-student-border bg-white p-4 text-sm text-student-ink placeholder-student-muted focus:border-student-primary focus:ring-3 focus:ring-student-soft outline-hidden leading-relaxed"
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  TASK 4: LETTER WRITING (3 TOPICS)
              ══════════════════════════════════════════════════════════════ */}
              {activeTask.id === 4 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-student-muted block mb-2">
                      Choose Any ONE Letter Topic:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {activeTask.topics?.map((top) => {
                        const isChosen = task4SelectedTopic === top.id;
                        return (
                          <button
                            key={top.id}
                            type="button"
                            onClick={() => setTask4SelectedTopic(top.id)}
                            className={`p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                              isChosen
                                ? 'bg-student-primary text-white border-student-primary shadow-xs'
                                : 'bg-student-canvas text-student-muted border-student-border hover:bg-student-soft'
                            }`}
                          >
                            <p className="leading-snug">{top.title}</p>
                            <p className={`text-[10px] mt-0.5 ${isChosen ? 'text-white/80' : 'text-student-muted'}`}>
                              {top.hindiTitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold pt-2">
                    <span className="text-student-muted">
                      Letter Format & Body (Address, Date, Salutation, Body, Sign-off):
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800">
                      {countWords(task4Text)} words
                    </span>
                  </div>

                  <textarea
                    rows={12}
                    value={task4Text}
                    onChange={(e) => setTask4Text(e.target.value)}
                    placeholder={`Sender's Address\nDate: 12th November 2026\n\nSalutation (Dear Friend / Respected Sir),\n\nBody Paragraphs...\n\nComplimentary Close (Yours affectionately / Yours obediently),\nYour Name`}
                    className="w-full rounded-2xl border border-student-border bg-white p-4 font-mono text-xs sm:text-sm text-student-ink placeholder-student-muted focus:border-student-primary focus:ring-3 focus:ring-student-soft outline-hidden leading-relaxed"
                  />
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  TASK 5: EMAIL WRITING (3 TOPICS)
              ══════════════════════════════════════════════════════════════ */}
              {activeTask.id === 5 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-student-muted block mb-2">
                      Choose Any ONE Email Topic:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {activeTask.topics?.map((top) => {
                        const isChosen = task5SelectedTopic === top.id;
                        return (
                          <button
                            key={top.id}
                            type="button"
                            onClick={() => {
                              setTask5SelectedTopic(top.id);
                              if (top.id === 'em_assignment_extension') {
                                setTask5To('professor.sharma@college.edu');
                                setTask5Subject('Request for Assignment Submission Extension – [Your Name]');
                              } else if (top.id === 'em_internship_application') {
                                setTask5To('careers@technosolutions.com');
                                setTask5Subject('Application for Web Development Internship – [Your Name]');
                              } else {
                                setTask5To('friend.rohit@gmail.com');
                                setTask5Subject('Memorable Highlights of My Recent Vacation Trip!');
                              }
                            }}
                            className={`p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                              isChosen
                                ? 'bg-student-primary text-white border-student-primary shadow-xs'
                                : 'bg-student-canvas text-student-muted border-student-border hover:bg-student-soft'
                            }`}
                          >
                            <p className="leading-snug">{top.title}</p>
                            <p className={`text-[10px] mt-0.5 ${isChosen ? 'text-white/80' : 'text-student-muted'}`}>
                              {top.hindiTitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Email Composer Fields */}
                  <div className="rounded-2xl border border-student-border bg-student-canvas p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-student-muted w-16">To:</span>
                      <input
                        type="text"
                        value={task5To}
                        onChange={(e) => setTask5To(e.target.value)}
                        className="flex-1 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-medium text-student-ink focus:border-student-primary outline-hidden"
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-student-muted w-16">Subject:</span>
                      <input
                        type="text"
                        value={task5Subject}
                        onChange={(e) => setTask5Subject(e.target.value)}
                        className="flex-1 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-ink focus:border-student-primary outline-hidden"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs font-bold py-1">
                        <span className="text-student-muted">Email Body (80–120 Words Target):</span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                          {countWords(task5Text)} words
                        </span>
                      </div>
                      <textarea
                        rows={8}
                        value={task5Text}
                        onChange={(e) => setTask5Text(e.target.value)}
                        placeholder="Write your email here. Include professional greeting, clear statement of purpose, supporting context, and formal sign-off..."
                        className="w-full rounded-xl border border-student-border bg-white p-3.5 text-sm text-student-ink placeholder-student-muted focus:border-student-primary focus:ring-2 focus:ring-student-soft outline-hidden leading-relaxed"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  TASK 6: STORY WRITING (150-200 WORDS)
              ══════════════════════════════════════════════════════════════ */}
              {activeTask.id === 6 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-student-muted block mb-2">
                      Select Any ONE Story Beginning Prompt:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {activeTask.storyBeginnings?.map((st) => {
                        const isChosen = task6SelectedPrompt === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => {
                              setTask6SelectedPrompt(st.id);
                              if (!task6Title) setTask6Title(st.suggestedTitle);
                            }}
                            className={`p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                              isChosen
                                ? 'bg-student-primary text-white border-student-primary shadow-xs'
                                : 'bg-student-canvas text-student-muted border-student-border hover:bg-student-soft'
                            }`}
                          >
                            <p className="leading-snug italic">"{st.prompt}"</p>
                            <p className={`text-[10px] mt-1 ${isChosen ? 'text-white/80' : 'text-student-muted'}`}>
                              Suggested Title: {st.suggestedTitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <input
                      type="text"
                      value={task6Title}
                      onChange={(e) => setTask6Title(e.target.value)}
                      placeholder="Enter a Suitable Story Title here..."
                      className="w-full rounded-xl border border-student-border bg-white px-4 py-2 text-sm font-black text-student-ink placeholder-student-muted focus:border-student-primary outline-hidden"
                    />

                    <div className="flex items-center justify-between text-xs font-bold pt-1">
                      <span className="text-student-muted">
                        Story Narrative (Target: 150–200 Words · Beginning, Events, Ending):
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full ${
                          countWords(task6Text) >= 150 && countWords(task6Text) <= 220
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {countWords(task6Text)} / 150–200 words
                      </span>
                    </div>

                    <textarea
                      rows={10}
                      value={task6Text}
                      onChange={(e) => setTask6Text(e.target.value)}
                      placeholder="Start with your chosen prompt sentence, build suspense, develop main events with expressive verbs, and resolve with a satisfying conclusion..."
                      className="w-full rounded-2xl border border-student-border bg-white p-4 text-sm text-student-ink placeholder-student-muted focus:border-student-primary focus:ring-3 focus:ring-student-soft outline-hidden leading-relaxed"
                    />
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  TASK 7: DIALOGUE WRITING (AT LEAST 10 EXCHANGES)
              ══════════════════════════════════════════════════════════════ */}
              {activeTask.id === 7 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-student-muted block mb-2">
                      Choose Any ONE Dialogue Situation:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeTask.dialogueSituations?.map((dial) => {
                        const isChosen = task7SelectedSituation === dial.id;
                        return (
                          <button
                            key={dial.id}
                            type="button"
                            onClick={() => setTask7SelectedSituation(dial.id)}
                            className={`p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                              isChosen
                                ? 'bg-student-primary text-white border-student-primary shadow-xs'
                                : 'bg-student-canvas text-student-muted border-student-border hover:bg-student-soft'
                            }`}
                          >
                            <p className="leading-snug">{dial.title}</p>
                            <p className={`text-[10px] mt-0.5 ${isChosen ? 'text-white/80' : 'text-student-muted'}`}>
                              Speakers: {dial.speakers.join(' & ')}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold pt-1">
                    <span className="text-student-muted">
                      Conversation Script (Include at least 10 conversational turns):
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800">
                      {countWords(task7Text)} words
                    </span>
                  </div>

                  <textarea
                    rows={11}
                    value={task7Text}
                    onChange={(e) => setTask7Text(e.target.value)}
                    placeholder={`Speaker A: Good morning! How are you today?\nSpeaker B: Good morning! I am doing well, thank you...\nSpeaker A: ...\nSpeaker B: ...`}
                    className="w-full rounded-2xl border border-student-border bg-white p-4 font-mono text-xs sm:text-sm text-student-ink placeholder-student-muted focus:border-student-primary focus:ring-3 focus:ring-student-soft outline-hidden leading-relaxed"
                  />
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  TASK 8: REPORT WRITING (150-200 WORDS)
              ══════════════════════════════════════════════════════════════ */}
              {activeTask.id === 8 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-student-muted block mb-2">
                      Choose Any ONE Report Topic:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                      {activeTask.topics?.map((top) => {
                        const isChosen = task8SelectedTopic === top.id;
                        return (
                          <button
                            key={top.id}
                            type="button"
                            onClick={() => {
                              setTask8SelectedTopic(top.id);
                              if (!task8Title) setTask8Title(top.title);
                            }}
                            className={`p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                              isChosen
                                ? 'bg-student-primary text-white border-student-primary shadow-xs'
                                : 'bg-student-canvas text-student-muted border-student-border hover:bg-student-soft'
                            }`}
                          >
                            <p className="leading-snug">{top.title}</p>
                            <p className={`text-[10px] mt-0.5 ${isChosen ? 'text-white/80' : 'text-student-muted'}`}>
                              {top.hindiTitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <input
                      type="text"
                      value={task8Title}
                      onChange={(e) => setTask8Title(e.target.value)}
                      placeholder="Report Headline / Title (e.g., Grand Annual Sports Day Celebrated)..."
                      className="w-full rounded-xl border border-student-border bg-white px-4 py-2 text-sm font-black text-student-ink placeholder-student-muted focus:border-student-primary outline-hidden"
                    />

                    <input
                      type="text"
                      value={task8Byline}
                      onChange={(e) => setTask8Byline(e.target.value)}
                      placeholder="Byline (e.g. By: Student Reporter | Date: 12 Nov 2026 | Place: Pune)..."
                      className="w-full rounded-xl border border-student-border bg-student-canvas px-4 py-1.5 text-xs font-semibold text-student-muted placeholder-student-muted focus:border-student-primary outline-hidden"
                    />

                    <div className="flex items-center justify-between text-xs font-bold pt-1">
                      <span className="text-student-muted">
                        Report Body (Target: 150–200 Words · Intro, Main Activities, Conclusion):
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full ${
                          countWords(task8Text) >= 150 && countWords(task8Text) <= 220
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {countWords(task8Text)} / 150–200 words
                      </span>
                    </div>

                    <textarea
                      rows={10}
                      value={task8Text}
                      onChange={(e) => setTask8Text(e.target.value)}
                      placeholder="Write your formal report here. Present factual chronological events, guest speeches, participant excitement, and final remarks..."
                      className="w-full rounded-2xl border border-student-border bg-white p-4 text-sm text-student-ink placeholder-student-muted focus:border-student-primary focus:ring-3 focus:ring-student-soft outline-hidden leading-relaxed"
                    />
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  TASK 9: ESSAY WRITING (200-250 WORDS)
              ══════════════════════════════════════════════════════════════ */}
              {activeTask.id === 9 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-student-muted block mb-2">
                      Choose Any ONE Essay Topic:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {activeTask.topics?.map((top) => {
                        const isChosen = task9SelectedTopic === top.id;
                        return (
                          <button
                            key={top.id}
                            type="button"
                            onClick={() => setTask9SelectedTopic(top.id)}
                            className={`p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                              isChosen
                                ? 'bg-student-primary text-white border-student-primary shadow-xs'
                                : 'bg-student-canvas text-student-muted border-student-border hover:bg-student-soft'
                            }`}
                          >
                            <p className="leading-snug">{top.title}</p>
                            <p className={`text-[10px] mt-0.5 ${isChosen ? 'text-white/80' : 'text-student-muted'}`}>
                              {top.hindiTitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold pt-1">
                    <span className="text-student-muted">
                      Essay Composition (Target: 200–250 Words · Intro, Arguments, Conclusion):
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full ${
                        countWords(task9Text) >= 200 && countWords(task9Text) <= 280
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {countWords(task9Text)} / 200–250 words · {countSentences(task9Text)} sentences
                    </span>
                  </div>

                  <textarea
                    rows={12}
                    value={task9Text}
                    onChange={(e) => setTask9Text(e.target.value)}
                    placeholder="Structure your essay with an engaging Introduction, analytical Body Paragraphs with balanced viewpoints, and a thoughtful Concluding synthesis..."
                    className="w-full rounded-2xl border border-student-border bg-white p-4 text-sm text-student-ink placeholder-student-muted focus:border-student-primary focus:ring-3 focus:ring-student-soft outline-hidden leading-relaxed"
                  />
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  TASK 10: PROFESSIONAL WRITING (RESUME + JOB APPLICATION)
              ══════════════════════════════════════════════════════════════ */}
              {activeTask.id === 10 && activeTask.professionalTask && (
                <div className="space-y-5">
                  {/* Task A / Task B Subtabs */}
                  <div className="flex items-center gap-2 border-b border-student-border pb-3">
                    <button
                      type="button"
                      onClick={() => setTask10Tab('taskA')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        task10Tab === 'taskA'
                          ? 'bg-student-primary text-white shadow-xs'
                          : 'bg-student-canvas text-student-muted hover:bg-student-border'
                      }`}
                    >
                      <UserCheck className="h-4 w-4" />
                      <span>Task A: Resume Writing (Fresher IT Support)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTask10Tab('taskB')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        task10Tab === 'taskB'
                          ? 'bg-student-primary text-white shadow-xs'
                          : 'bg-student-canvas text-student-muted hover:bg-student-border'
                      }`}
                    >
                      <Mail className="h-4 w-4" />
                      <span>Task B: Formal Job Application Email</span>
                    </button>
                  </div>

                  {task10Tab === 'taskA' ? (
                    /* ── RESUME BUILDER FORM ── */
                    <div className="space-y-4">
                      <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl text-xs text-blue-900 font-medium">
                        Fill in all required resume sections for an entry-level <strong>IT Support Executive</strong> position.
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-extrabold text-student-ink">
                            1. Personal Details (नाम, ईमेल, फोन, पता):
                          </label>
                          <textarea
                            rows={3}
                            value={task10Resume.personalDetails}
                            onChange={(e) =>
                              setTask10Resume((prev) => ({ ...prev, personalDetails: e.target.value }))
                            }
                            placeholder="Full Name, Email, Phone Number, Location, LinkedIn URL..."
                            className="w-full rounded-xl border border-student-border p-3 text-xs bg-white focus:border-student-primary outline-hidden"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-extrabold text-student-ink">
                            2. Career Objective (कैरियर उद्देश्य):
                          </label>
                          <textarea
                            rows={3}
                            value={task10Resume.careerObjective}
                            onChange={(e) =>
                              setTask10Resume((prev) => ({ ...prev, careerObjective: e.target.value }))
                            }
                            placeholder="Enthusiastic Diploma graduate seeking to leverage hardware and networking skills..."
                            className="w-full rounded-xl border border-student-border p-3 text-xs bg-white focus:border-student-primary outline-hidden"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-extrabold text-student-ink">
                            3. Educational Qualifications (शैक्षणिक योग्यता):
                          </label>
                          <textarea
                            rows={3}
                            value={task10Resume.education}
                            onChange={(e) =>
                              setTask10Resume((prev) => ({ ...prev, education: e.target.value }))
                            }
                            placeholder="Diploma in Computer Engineering (College, Year, %)..."
                            className="w-full rounded-xl border border-student-border p-3 text-xs bg-white focus:border-student-primary outline-hidden"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-extrabold text-student-ink">
                            4. Technical Skills (तकनीकी कौशल):
                          </label>
                          <textarea
                            rows={3}
                            value={task10Resume.technicalSkills}
                            onChange={(e) =>
                              setTask10Resume((prev) => ({ ...prev, technicalSkills: e.target.value }))
                            }
                            placeholder="OS (Windows, Linux), Hardware troubleshooting, Networking (TCP/IP), Tools..."
                            className="w-full rounded-xl border border-student-border p-3 text-xs bg-white focus:border-student-primary outline-hidden"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-extrabold text-student-ink">
                            5. Academic Projects (प्रोजेक्ट):
                          </label>
                          <textarea
                            rows={3}
                            value={task10Resume.projects}
                            onChange={(e) =>
                              setTask10Resume((prev) => ({ ...prev, projects: e.target.value }))
                            }
                            placeholder="Campus Lab Networking Setup, Hardware Maintenance Project..."
                            className="w-full rounded-xl border border-student-border p-3 text-xs bg-white focus:border-student-primary outline-hidden"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-extrabold text-student-ink">
                            6. Certifications & Strengths (प्रमाणपत्र व ताकत):
                          </label>
                          <textarea
                            rows={3}
                            value={task10Resume.certifications}
                            onChange={(e) =>
                              setTask10Resume((prev) => ({ ...prev, certifications: e.target.value }))
                            }
                            placeholder="CompTIA A+, Cisco Networking, Problem Solving, Quick Learner..."
                            className="w-full rounded-xl border border-student-border p-3 text-xs bg-white focus:border-student-primary outline-hidden"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* ── FORMAL JOB APPLICATION EMAIL COMPOSER ── */
                    <div className="space-y-4">
                      <div className="rounded-2xl border border-student-border bg-student-canvas p-4 space-y-3">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-student-muted w-24">To:</span>
                          <span className="text-xs font-bold text-student-ink">
                            {activeTask.professionalTask.taskB.recipient}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-student-muted w-24">Subject:</span>
                          <input
                            type="text"
                            value={task10EmailSubject}
                            onChange={(e) => setTask10EmailSubject(e.target.value)}
                            className="flex-1 rounded-lg border border-student-border bg-white px-3 py-1.5 text-xs font-bold text-student-ink focus:border-student-primary outline-hidden"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-xs font-bold py-1">
                            <span className="text-student-muted">Formal Application Cover Letter Body:</span>
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                              {countWords(task10EmailBody)} words
                            </span>
                          </div>
                          <textarea
                            rows={10}
                            value={task10EmailBody}
                            onChange={(e) => setTask10EmailBody(e.target.value)}
                            placeholder={`Dear HR Manager,\n\nI am writing to formally apply for the position of IT Support Executive at your company...\n\nHighlight your educational background, key technical skills, project experience, and keen interest in this position...\n\nSincerely,\n[Your Name]`}
                            className="w-full rounded-xl border border-student-border bg-white p-3.5 text-sm text-student-ink placeholder-student-muted focus:border-student-primary focus:ring-2 focus:ring-student-soft outline-hidden leading-relaxed"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── MODEL ANSWER DRAWER (COLLAPSIBLE) ── */}
              {showModelAnswer[activeTask.id] && (
                <div className="rounded-2xl border-2 border-student-primary/25 bg-gradient-to-br from-student-canvas to-student-soft/40 p-5 space-y-3 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between border-b border-student-primary/25 pb-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-student-primary" />
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-student-primary">
                        Reference Model Answer (आदर्श उत्तर)
                      </h4>
                    </div>

                    <div className="flex items-center gap-2">
                      {copiedTextNotice && (
                        <span className="text-[11px] font-bold text-emerald-700 animate-fade-in">
                          {copiedTextNotice}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          let textToSpeak = '';
                          if (activeTask.id === 1) {
                            textToSpeak = activeTask.wordsList?.map((w) => `${w.word}: ${w.modelSentence}`).join('\n') || '';
                          } else if (activeTask.id === 2 || activeTask.id === 4 || activeTask.id === 5 || activeTask.id === 8 || activeTask.id === 9) {
                            const top = activeTask.topics?.[0];
                            textToSpeak = top?.modelAnswer || '';
                          } else if (activeTask.id === 3) {
                            textToSpeak = activeTask.pictures?.[0]?.modelDescription || '';
                          } else if (activeTask.id === 6) {
                            textToSpeak = activeTask.storyBeginnings?.[0]?.modelStory || '';
                          } else if (activeTask.id === 7) {
                            textToSpeak = activeTask.dialogueSituations?.[0]?.modelDialogue.map((d) => `${d.speaker}: ${d.text}`).join('\n') || '';
                          } else if (activeTask.id === 10 && activeTask.professionalTask) {
                            textToSpeak = activeTask.professionalTask.taskB.modelEmail;
                          }
                          speakText(textToSpeak);
                        }}
                        className="p-1.5 rounded-lg border border-student-primary/25 bg-white text-student-primary hover:bg-student-soft cursor-pointer"
                        title="Listen to model answer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Render Model Content */}
                  <div className="text-xs leading-relaxed text-student-ink font-medium bg-white p-4 rounded-xl border border-student-primary/25 shadow-card">
                    {activeTask.id === 1 && (
                      <div className="space-y-2">
                        {activeTask.wordsList?.map((w) => (
                          <div key={w.word} className="pb-1">
                            <strong className="text-student-primary font-bold">{w.word}:</strong> {w.modelSentence}
                          </div>
                        ))}
                      </div>
                    )}

                    {(activeTask.id === 2 || activeTask.id === 4 || activeTask.id === 5 || activeTask.id === 8 || activeTask.id === 9) && (
                      <div className="whitespace-pre-line font-mono text-xs">
                        {activeTask.topics?.find((t) => t.id.includes(activeTask.id === 2 ? task2SelectedTopic : activeTask.id === 4 ? task4SelectedTopic : activeTask.id === 5 ? task5SelectedTopic : activeTask.id === 8 ? task8SelectedTopic : task9SelectedTopic))?.modelAnswer || activeTask.topics?.[0]?.modelAnswer}
                      </div>
                    )}

                    {activeTask.id === 3 && (
                      <div className="whitespace-pre-line leading-loose">
                        {activeTask.pictures?.find((p) => p.id === task3SelectedPic)?.modelDescription || activeTask.pictures?.[0]?.modelDescription}
                      </div>
                    )}

                    {activeTask.id === 6 && (
                      <div className="whitespace-pre-line leading-relaxed">
                        {activeTask.storyBeginnings?.find((s) => s.id === task6SelectedPrompt)?.modelStory || activeTask.storyBeginnings?.[0]?.modelStory}
                      </div>
                    )}

                    {activeTask.id === 7 && (
                      <div className="space-y-1.5 font-mono text-xs">
                        {activeTask.dialogueSituations?.find((d) => d.id === task7SelectedSituation)?.modelDialogue.map((line, idx) => (
                          <div key={idx}>
                            <strong className="text-student-primary">{line.speaker}:</strong> {line.text}
                          </div>
                        ))}
                      </div>
                    )}

                    {activeTask.id === 10 && activeTask.professionalTask && (
                      <div className="space-y-3">
                        <div className="border-b pb-2">
                          <span className="font-bold text-student-primary block">Task A Sample Resume:</span>
                          <p className="font-mono text-[11px] whitespace-pre-line mt-1">
                            {activeTask.professionalTask.taskA.modelResume.personalDetails}
                            {'\n\n'}
                            <strong>Objective:</strong> {activeTask.professionalTask.taskA.modelResume.careerObjective}
                            {'\n\n'}
                            <strong>Education:</strong>{'\n'}{activeTask.professionalTask.taskA.modelResume.education}
                            {'\n\n'}
                            <strong>Technical Skills:</strong>{'\n'}{activeTask.professionalTask.taskA.modelResume.technicalSkills.join('\n')}
                          </p>
                        </div>
                        <div>
                          <span className="font-bold text-student-primary block">Task B Sample Cover Email:</span>
                          <p className="font-mono text-[11px] whitespace-pre-line mt-1">
                            {activeTask.professionalTask.taskB.modelEmail}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── TASK FOOTER NAVIGATION & ACTIONS ── */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-student-border">
                <button
                  type="button"
                  disabled={selectedTaskIdx === 0}
                  onClick={() => handleSelectTask(selectedTaskIdx - 1)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-student-border bg-student-canvas text-xs font-bold text-[#44495e] hover:bg-student-soft hover:text-student-primary disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous Task</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCheckGrammar(activeTask.id)}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-student-primary/25 bg-student-soft/70 text-xs font-bold text-student-primary hover:bg-student-primary hover:text-white transition-all cursor-pointer shadow-card"
                  >
                    <Wand2 className="h-4 w-4" />
                    <span>Check Accuracy & Grammar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMarkTaskComplete(activeTask.id)}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-student-border bg-white text-xs font-bold text-[#3d4255] hover:bg-student-canvas hover:border-student-primary transition-all cursor-pointer"
                  >
                    <FileCheck2 className="h-4 w-4 text-student-primary" />
                    <span>
                      {submittedTasks[activeTask.id]
                        ? `Update Task ${activeTask.taskNumber}`
                        : `Save & Submit Task ${activeTask.taskNumber}`}
                    </span>
                  </button>
                </div>

                {selectedTaskIdx < WRITING_ASSESSMENT_TASKS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const content = getTaskContent(activeTask.id).trim();
                      if (!content && !submittedTasks[activeTask.id]) {
                        alert(`Please write your response for Task ${activeTask.taskNumber} before proceeding to the next task.`);
                        return;
                      }
                      if (content && !submittedTasks[activeTask.id]) {
                        handleMarkTaskComplete(activeTask.id);
                      }
                      const nextIdx = selectedTaskIdx + 1;
                      setMaxUnlockedTaskIdx((prev) => Math.max(prev, nextIdx));
                      handleSelectTask(nextIdx);
                    }}
                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-student-primary text-white text-xs font-bold hover:bg-student-primary-hover transition-all shadow-xs cursor-pointer"
                  >
                    <span>Next: Task {selectedTaskIdx + 2}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinishAssessment}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-student-primary text-white text-xs font-bold hover:bg-student-primary-hover transition-all shadow-xs cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>Submit Assessment</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── END OF PAGE ACTIONS (Shown after assessment is submitted) ── */}
        {isAssessmentFinished && (
          <div className="mt-8 mb-4 flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-student-border">
            <button
              type="button"
              onClick={handleSaveAndQuit}
              className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-card"
              title="Save progress and return to dashboard"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Save &amp; Quit</span>
            </button>

            <button
              type="button"
              onClick={handleNextLesson}
              className="flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-1.5 text-xs font-bold text-white hover:bg-student-primary-hover shadow-xs transition-all cursor-pointer"
              title="Mark lesson done and proceed to next lesson"
            >
              <span>Next Lesson</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* ── GRAMMAR & ACCURACY CHECKER MODAL ── */}
      <GrammarCheckerModal
        isOpen={isCheckerOpen}
        onClose={() => setIsCheckerOpen(false)}
        report={activeReport}
        onApplyCorrection={handleApplyCorrections}
        taskTitle={`Task ${checkerTargetTaskId}: ${
          WRITING_ASSESSMENT_TASKS.find((t) => t.id === checkerTargetTaskId)?.title || ''
        }`}
      />
    </div>
  );
}


type WritingAssessmentViewBlocks = WritingAssessmentDataContent;

/** Loads this lesson's content from the database, then shows the lesson. */
export function WritingAssessmentView(props: WritingAssessmentViewProps) {
  return (
    <LessonContentGate<WritingAssessmentViewBlocks> lessonKey="10_wr_tasks">
      {(content) => <WritingAssessmentViewContent {...props} content={content} />}
    </LessonContentGate>
  );
}

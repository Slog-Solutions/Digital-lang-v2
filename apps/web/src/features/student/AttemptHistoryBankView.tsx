import { useEffect, useMemo, useRef, useState } from 'react';
import { NextLessonButton } from './LessonSaveExitFooter';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  FileText,
  Headphones,
  History,
  Lightbulb,
  Mic,
  PenTool,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Target,
  Volume2,
  Wand2,
  XCircle,
} from 'lucide-react';
import type {
  StoredAttemptRecord,
  WrittenTaskSubmissionDetails,
} from './resultTracker';

export function isA2Attempt(record: StoredAttemptRecord): boolean {
  const sid = (record.spaceId || '').toLowerCase();
  const sname = (record.spaceName || '').toLowerCase();
  return sid.includes('a2_elementary') || sid.includes('03_level_a2') || sname.includes('a2 elementary');
}

export function isWrittenTaskSubmission(record: StoredAttemptRecord): boolean {
  return Boolean(
    record.writtenSubmission?.submittedText?.trim() ||
      (record.writtenSubmission?.voiceResponses && record.writtenSubmission.voiceResponses.length > 0)
  );
}

interface WrittenSubmissionDetailsCardProps {
  written: WrittenTaskSubmissionDetails;
}

/** Shared inspection card showing the submitted written response, prompt, rubric & grammar diagnostics. */
export function WrittenSubmissionDetailsCard({
  written,
}: WrittenSubmissionDetailsCardProps) {
  const [copied, setCopied] = useState(false);
  const [showCorrected, setShowCorrected] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(written.submittedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleListen = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(written.submittedText);
    utter.lang = 'en-US';
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="rounded-2xl border border-student-primary/25 bg-gradient-to-br from-student-canvas via-white to-[#f6fdf9] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-student-border pb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-student-primary px-2.5 py-1 text-[11px] font-bold text-white">
            <PenTool className="h-3 w-3" />
            <span>{written.taskType}</span>
          </span>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-student-ink">
            {written.wordCount} words
          </span>
          {written.sentenceCount !== undefined && (
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-student-ink">
              {written.sentenceCount} sentences
            </span>
          )}
          {written.grammarAccuracy !== undefined && (
            <span
              className={`rounded-md px-2.5 py-1 text-[11px] font-bold border ${
                written.grammarAccuracy >= 85
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : written.grammarAccuracy >= 70
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              Grammar Accuracy: {written.grammarAccuracy}%
            </span>
          )}
          {written.cefrEstimate && (
            <span className="rounded-md bg-student-soft px-2.5 py-1 text-[11px] font-bold text-student-primary">
              CEFR: {written.cefrEstimate}
            </span>
          )}
          {written.voiceResponses && written.voiceResponses.some((v) => v.audioDataUrl || v.isSimulated) && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              <Mic className="h-3 w-3" />
              <span>
                Voice Saved ({written.voiceResponses.filter((v) => v.audioDataUrl || v.isSimulated).length})
              </span>
            </span>
          )}
        </div>

        {written.submittedText.trim() && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleListen}
              className="inline-flex items-center gap-1 rounded-lg border border-student-border bg-white px-2.5 py-1 text-[11px] font-bold text-student-ink hover:border-student-primary hover:text-student-primary transition-colors cursor-pointer"
            >
              <Volume2 className="h-3 w-3" />
              <span>Listen</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-lg border border-student-border bg-white px-2.5 py-1 text-[11px] font-bold text-student-ink hover:border-student-primary hover:text-student-primary transition-colors cursor-pointer"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'Copied' : 'Copy Text'}</span>
            </button>
          </div>
        )}
      </div>

      {written.prompt && (
        <div className="rounded-xl border border-student-border bg-slate-50 px-3.5 py-2.5 text-xs">
          <span className="font-bold uppercase tracking-wider text-[10px] text-student-muted block mb-0.5">
            Task Prompt
          </span>
          <p className="font-semibold text-student-ink">{written.prompt}</p>
        </div>
      )}

      {/* Routine Relevance Verification Verdict */}
      {written.routineCheck && (
        <div
          className={`rounded-xl border p-3.5 space-y-2 text-xs ${
            written.routineCheck.isRoutine
              ? 'border-emerald-200 bg-emerald-50/75'
              : 'border-rose-200 bg-rose-50/80'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`font-extrabold flex items-center gap-1.5 ${
                written.routineCheck.isRoutine ? 'text-emerald-900' : 'text-rose-900'
              }`}
            >
              {written.routineCheck.isRoutine ? (
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              ) : (
                <ShieldAlert className="h-4 w-4 text-rose-600" />
              )}
              <span>Routine Check Verdict: {written.routineCheck.verdict}</span>
            </span>
            <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-[#4b5165] border border-slate-200/80">
              Routine Confidence: {written.routineCheck.confidenceScore}%
            </span>
          </div>

          <p className="text-[11px] text-student-ink leading-relaxed">{written.routineCheck.reason}</p>

          {written.routineCheck.detectedActivities.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-emerald-800">Routine Actions:</span>
              {written.routineCheck.detectedActivities.map((act) => (
                <span
                  key={act}
                  className="rounded-md bg-white border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-800"
                >
                  {act}
                </span>
              ))}
            </div>
          )}

          {written.routineCheck.detectedTimeExpressions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-student-primary">Time Cues:</span>
              {written.routineCheck.detectedTimeExpressions.map((cue) => (
                <span
                  key={cue}
                  className="rounded-md bg-white border border-student-primary/25 px-2 py-0.5 text-[10px] font-semibold text-student-primary-hover"
                >
                  {cue}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Full Submitted Written Text */}
      {written.submittedText.trim() && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-student-primary">
              Submitted Written Response
            </span>
            {written.correctedText &&
              written.correctedText.trim() !== written.submittedText.trim() && (
                <button
                  type="button"
                  onClick={() => setShowCorrected(!showCorrected)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  <Wand2 className="h-3 w-3" />
                  <span>{showCorrected ? 'Hide Auto-Corrected Draft' : 'Compare Auto-Corrected Draft'}</span>
                </button>
              )}
          </div>
          <div className="rounded-xl border border-student-border bg-white p-4 text-xs sm:text-sm text-student-ink leading-relaxed whitespace-pre-line font-sans shadow-card">
            {written.submittedText}
          </div>
          {showCorrected && written.correctedText && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs sm:text-sm text-emerald-950 leading-relaxed whitespace-pre-line font-sans">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 block mb-1">
                Suggested Corrected Draft
              </span>
              {written.correctedText}
            </div>
          )}
        </div>
      )}

      {/* Voice Responses & Audio Playback (Speaking Assessment & Interview Q&A) */}
      {written.voiceResponses && written.voiceResponses.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-student-border pb-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-student-primary flex items-center gap-1.5">
              <Mic className="h-3.5 w-3.5 text-student-primary" />
              <span>
                {(written.taskType || '').toLowerCase().includes('speaking') ||
                (written.taskType || '').toLowerCase().includes('oral')
                  ? 'Speaking Assessment · Recorded Task Voice & Speech Analysis'
                  : `Interview Written & Voice Responses (${written.voiceResponses.length})`}
              </span>
            </span>
            <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              {written.voiceResponses.filter((v) =>
                Boolean(
                  v.audioDataUrl &&
                    (v.audioDataUrl.startsWith('data:') ||
                      v.audioDataUrl.startsWith('blob:') ||
                      v.audioDataUrl.startsWith('http'))
                )
              ).length > 0
                ? 'Audio Recording Available'
                : 'Spoken Response Recorded'}
            </span>
          </div>

          <div className="space-y-3">
            {written.voiceResponses.map((vr) => {
              const dur =
                typeof vr.durationSeconds === 'number'
                  ? `${String(Math.floor(vr.durationSeconds / 60)).padStart(2, '0')}:${String(
                      vr.durationSeconds % 60
                    ).padStart(2, '0')}`
                  : null;
              const isSpeaking =
                (written.taskType || '').toLowerCase().includes('speaking') ||
                (written.taskType || '').toLowerCase().includes('oral');
              const hasPlayableAudio = Boolean(
                vr.audioDataUrl &&
                  (vr.audioDataUrl.startsWith('data:') ||
                    vr.audioDataUrl.startsWith('blob:') ||
                    vr.audioDataUrl.startsWith('http'))
              );

              return (
                <div
                  key={vr.questionIndex}
                  className="rounded-2xl border border-student-soft/80 bg-gradient-to-b from-white to-student-canvas p-4 space-y-3 text-xs shadow-card"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <span className="font-extrabold text-student-ink text-sm">
                      {vr.questionPrompt.startsWith('Task')
                        ? vr.questionPrompt
                        : `Q${vr.questionIndex}. ${vr.questionPrompt}`}
                    </span>
                    {vr.score !== undefined && (
                      <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-black text-emerald-800">
                        Score: {vr.score} {isSpeaking ? '/ 10' : '/ 20'}{' '}
                        {vr.grade ? `· ${vr.grade}` : ''}
                      </span>
                    )}
                  </div>

                  {/* Playable Voice Recording Box */}
                  <div className="rounded-xl border border-student-primary/25 bg-[#f5f5ff] p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-black uppercase tracking-wider text-student-primary flex items-center gap-1.5">
                        <Headphones className="h-3.5 w-3.5" />
                        <span>Student's Recorded Task Voice</span>
                      </span>
                      {dur && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-white border border-student-primary/80 px-2 py-0.5 text-[11px] font-bold text-student-primary shadow-3xs">
                          <Clock className="h-3 w-3 text-student-primary" />
                          <span>Duration: {dur}</span>
                        </span>
                      )}
                    </div>

                    {hasPlayableAudio ? (
                      <div className="space-y-1.5 pt-1">
                        <audio
                          controls
                          src={vr.audioDataUrl}
                          className="w-full h-9 rounded-lg"
                          preload="metadata"
                        />
                        <div className="flex items-center justify-between text-[10px] text-student-muted px-1">
                          <span>✓ Verified voice take recorded on student station</span>
                          <a
                            href={vr.audioDataUrl}
                            download={`task_${vr.questionIndex}_voice.webm`}
                            className="font-bold text-student-primary hover:underline"
                          >
                            Download Voice (.webm)
                          </a>
                        </div>
                      </div>
                    ) : vr.isSimulated ? (
                      <p className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 p-2 rounded-lg">
                        Voice recording captured (lab microphone simulation mode
                        {dur ? ` · ${dur}` : ''}).
                      </p>
                    ) : (
                      <p className="text-[11px] text-student-muted italic">
                        No voice audio track submitted for this question.
                      </p>
                    )}
                  </div>

                  {/* Transcribed Speech / Written Answer */}
                  {vr.writtenAnswer !== undefined && (
                    <div className="rounded-xl border border-student-border bg-student-canvas p-3 space-y-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-student-muted block">
                        {isSpeaking
                          ? 'Spoken English Transcript (Speech-to-Text)'
                          : 'Written Answer'}
                      </span>
                      <p className="text-xs text-student-ink whitespace-pre-line leading-relaxed">
                        {vr.writtenAnswer?.trim()
                          ? vr.writtenAnswer
                          : 'No transcribed speech captured.'}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sequence Connectors & Rubric Breakdown */}
      {((written.connectorsUsed && written.connectorsUsed.length > 0) ||
        (written.rubricBreakdown && written.rubricBreakdown.length > 0)) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {written.rubricBreakdown && written.rubricBreakdown.length > 0 && (
            <div className="rounded-xl border border-student-border bg-white p-3.5 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-student-muted block">
                Rubric Evaluation Breakdown
              </span>
              <div className="space-y-2">
                {written.rubricBreakdown.map((item, idx) => {
                  const barPct = item.maxScore > 0 ? Math.round((item.score / item.maxScore) * 100) : 0;
                  return (
                    <div key={idx} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-student-ink">{item.label}</span>
                        <span className="font-bold text-student-primary">
                          {item.score} / {item.maxScore}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-student-primary"
                          style={{ width: `${Math.min(100, barPct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {written.connectorsUsed && written.connectorsUsed.length > 0 && (
            <div className="rounded-xl border border-student-border bg-white p-3.5 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-student-muted block">
                Detected Sequence &amp; Linking Words ({written.connectorsUsed.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {written.connectorsUsed.map((c, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg bg-student-soft border border-student-primary/25 px-2.5 py-0.5 text-xs font-bold text-student-primary"
                  >
                    ✓ {c}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Flagged Grammar & Task Errors */}
      {written.issues && written.issues.length > 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 space-y-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 text-amber-700" />
            <span>Errors Detected &amp; Grammar Suggestions ({written.issueCount ?? written.issues.length})</span>
          </span>
          <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
            {written.issues.map((iss, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-white border border-amber-200/80 px-3 py-2 text-xs space-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-student-ink">
                    {idx + 1}. {iss.ruleName}
                  </span>
                  <span className="text-[10px] font-bold uppercase text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                    {iss.category}
                  </span>
                </div>
                <div className="text-[11px] text-student-muted">
                  <span className="text-rose-600 line-through mr-2">{iss.original}</span>
                  <span className="text-emerald-700 font-bold">→ {iss.suggestion}</span>
                </div>
                <p className="text-[11px] text-slate-600">{iss.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        (written.routineCheck || written.grammarAccuracy !== undefined) && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>0 Errors Detected — Grammar, spelling, and formatting look clean.</span>
          </div>
        )
      )}
    </div>
  );
}

interface AttemptHistoryBankViewProps {
  attempts: StoredAttemptRecord[];
  studentId: string;
  studentName?: string;
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onOpenTopic?: (record: StoredAttemptRecord) => void;
  onSwitchGrammarModule?: (target: 'wr_tasks' | 'spk_tasks' | 'lis_bank' | 'rd_bank' | 'vocab_bank' | 'quiz' | 'guide') => void;
}

type WritingUnitFilter =
  | 'all'
  | 'speaking_tasks'
  | 'a2_all'
  | 'daily_routines'
  | 'describing'
  | 'paragraph'
  | 'revision_studio'
  | 'other_levels';

export function AttemptHistoryBankView({
  attempts,
  studentId,
  studentName,
  onBackToDashboard,
  onSaveAndExit,
  onOpenTopic,
  onSwitchGrammarModule,
}: AttemptHistoryBankViewProps) {
  // Strict scope: ONLY submitted writing tasks (no MCQs, no quizzes)
  const writtenTasks = useMemo(
    () => attempts.filter(isWrittenTaskSubmission),
    [attempts]
  );

  const [filter, setFilter] = useState<WritingUnitFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string | null>(
    () => writtenTasks[0]?.attemptId ?? null
  );
  const lastTopAttemptIdRef = useRef<string | null>(writtenTasks[0]?.attemptId ?? null);

  // Auto-expand only when a new top written attempt arrives (never re-open when user collapses manually)
  useEffect(() => {
    const topId = writtenTasks[0]?.attemptId ?? null;
    if (!topId) {
      lastTopAttemptIdRef.current = null;
      return;
    }
    if (topId !== lastTopAttemptIdRef.current) {
      lastTopAttemptIdRef.current = topId;
      setExpandedId(topId);
    }
  }, [writtenTasks]);

  const stats = useMemo(() => {
    const a2Tasks = writtenTasks.filter(isA2Attempt);
    const otherTasks = writtenTasks.filter((a) => !isA2Attempt(a));
    const speakingCount = writtenTasks.filter(
      (a) =>
        (a.unitName || '').toLowerCase().includes('speaking') ||
        (a.topicName || '').toLowerCase().includes('speaking') ||
        (a.category || '').toLowerCase().includes('speaking') ||
        (a.writtenSubmission?.taskType || '').toLowerCase().includes('speaking') ||
        Boolean(a.writtenSubmission?.voiceResponses && a.writtenSubmission.voiceResponses.length > 0)
    ).length;
    const dailyCount = writtenTasks.filter((a) => (a.unitName || '').toLowerCase().includes('daily')).length;
    const descCount = writtenTasks.filter((a) => (a.unitName || '').toLowerCase().includes('describing')).length;
    const paraCount = writtenTasks.filter((a) => (a.unitName || '').toLowerCase().includes('paragraph')).length;
    const studioCount = writtenTasks.filter(
      (a) =>
        (a.unitName || '').toLowerCase().includes('revision') ||
        (a.unitName || '').toLowerCase().includes('writing assessment')
    ).length;

    const totalWords = writtenTasks.reduce(
      (sum, a) => sum + (a.writtenSubmission?.wordCount ?? 0),
      0
    );
    const avgScore =
      writtenTasks.length > 0
        ? Math.round(writtenTasks.reduce((sum, a) => sum + a.percentage, 0) / writtenTasks.length)
        : 0;
    const withAcc = writtenTasks.filter(
      (a) => a.writtenSubmission?.grammarAccuracy !== undefined
    );
    const avgAccuracy =
      withAcc.length > 0
        ? Math.round(
            withAcc.reduce(
              (sum, a) => sum + (a.writtenSubmission?.grammarAccuracy ?? 0),
              0
            ) / withAcc.length
          )
        : avgScore;

    return {
      total: writtenTasks.length,
      a2Count: a2Tasks.length,
      otherCount: otherTasks.length,
      speakingCount,
      dailyCount,
      descCount,
      paraCount,
      studioCount,
      totalWords,
      avgScore,
      avgAccuracy,
    };
  }, [writtenTasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return writtenTasks.filter((a) => {
      const unit = (a.unitName || '').toLowerCase();
      if (filter === 'a2_all' && !isA2Attempt(a)) return false;
      if (filter === 'other_levels' && isA2Attempt(a)) return false;
      if (filter === 'speaking_tasks') {
        const isSpk =
          unit.includes('speaking') ||
          (a.topicName || '').toLowerCase().includes('speaking') ||
          (a.category || '').toLowerCase().includes('speaking') ||
          (a.writtenSubmission?.taskType || '').toLowerCase().includes('speaking') ||
          Boolean(a.writtenSubmission?.voiceResponses && a.writtenSubmission.voiceResponses.length > 0);
        if (!isSpk) return false;
      }
      if (filter === 'daily_routines' && !unit.includes('daily')) return false;
      if (filter === 'describing' && !unit.includes('describing')) return false;
      if (filter === 'paragraph' && !unit.includes('paragraph')) return false;
      if (
        filter === 'revision_studio' &&
        !(unit.includes('revision') || unit.includes('writing assessment'))
      ) {
        return false;
      }

      if (!q) return true;
      return (
        (a.topicName || '').toLowerCase().includes(q) ||
        (a.unitName || '').toLowerCase().includes(q) ||
        (a.spaceName || '').toLowerCase().includes(q) ||
        (a.writtenSubmission?.taskType || '').toLowerCase().includes(q) ||
        (a.writtenSubmission?.prompt || '').toLowerCase().includes(q) ||
        (a.writtenSubmission?.submittedText || '').toLowerCase().includes(q) ||
        (a.writtenSubmission?.voiceResponses || []).some(
          (v) =>
            v.questionPrompt.toLowerCase().includes(q) ||
            (v.writtenAnswer || '').toLowerCase().includes(q)
        )
      );
    });
  }, [writtenTasks, filter, searchQuery]);

  return (
    <main className="flex-1 overflow-hidden p-4 sm:p-6 flex flex-col gap-4 h-full bg-student-canvas">
      {/* Top Subheader */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="flex items-center gap-2 text-xs font-semibold text-student-muted hover:text-student-ink transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Grammar Hub</span>
        </button>

        {onSwitchGrammarModule && (
          <div className="flex items-center rounded-xl bg-white p-1 border border-student-border shadow-card overflow-x-auto">
            <button
              type="button"
              onClick={() => onSwitchGrammarModule('wr_tasks')}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-student-primary hover:bg-student-soft transition-all cursor-pointer shrink-0"
            >
              <PenTool className="h-3.5 w-3.5" />
              <span>Writing Tasks</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchGrammarModule('spk_tasks')}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-student-primary hover:bg-student-soft transition-all cursor-pointer shrink-0"
            >
              <Mic className="h-3.5 w-3.5" />
              <span>Speaking Tasks</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchGrammarModule('lis_bank')}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-student-primary hover:bg-student-soft transition-all cursor-pointer shrink-0"
            >
              <Headphones className="h-3.5 w-3.5" />
              <span>Listening Bank</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchGrammarModule('rd_bank')}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-student-primary hover:bg-student-soft transition-all cursor-pointer shrink-0"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Reading Bank</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchGrammarModule('vocab_bank')}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-student-primary hover:bg-student-soft transition-all cursor-pointer shrink-0"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Vocabulary</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchGrammarModule('quiz')}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-student-muted hover:text-student-ink transition-all cursor-pointer shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Diagnostic Exam</span>
            </button>
            <span className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold bg-student-primary text-white shadow-xs shrink-0">
              <History className="h-3.5 w-3.5" />
              <span>Attempt History ({stats.total})</span>
            </span>
          </div>
        )}

        {onSaveAndExit && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onSaveAndExit}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors shadow-card shrink-0 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Save &amp; Mark Done</span>
            </button>
            <NextLessonButton onBeforeNavigate={onSaveAndExit} />
          </div>
        )}
      </div>

      {/* Main Scrollable Container */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-5 pr-1">
        {/* Header Hero Banner */}
        <div className="rounded-2xl border border-student-border bg-white p-5 sm:p-6 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="rounded-md bg-student-soft px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-student-primary">
                Grammar &amp; Test Bank · Archive
              </span>
              <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                Writing &amp; Speaking Tasks
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-student-ink tracking-tight">
              Written &amp; Speaking Task Attempt History
            </h1>
            <p className="text-xs text-student-muted">
              Student: <strong className="text-student-ink">{studentName || studentId}</strong> ({studentId}) · Stores every submitted written and spoken response, prompt, word count, rubric score, grammar evaluation, and 3-minute recorded task audio.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div className="rounded-xl border border-student-primary/30 bg-student-soft/50 px-3.5 py-2.5 text-center">
              <div className="text-lg font-black text-student-primary">{stats.total}</div>
              <div className="text-[10px] font-bold uppercase text-student-primary">Total Tasks</div>
            </div>
            <div className="rounded-xl border border-student-border bg-student-canvas px-3.5 py-2.5 text-center">
              <div className="text-lg font-black text-student-ink">{stats.speakingCount}</div>
              <div className="text-[10px] font-bold uppercase text-student-muted">Speaking Takes</div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-center">
              <div className="text-lg font-black text-emerald-700">{stats.avgAccuracy}%</div>
              <div className="text-[10px] font-bold uppercase text-emerald-700">Avg Accuracy</div>
            </div>
            <div className="rounded-xl border border-student-border bg-student-canvas px-3.5 py-2.5 text-center">
              <div className="text-lg font-black text-student-ink">{stats.totalWords}</div>
              <div className="text-[10px] font-bold uppercase text-student-muted">Words Captured</div>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="rounded-2xl border border-student-border bg-white p-4 shadow-card flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all' as const, label: `All Tasks (${stats.total})` },
              ...(stats.speakingCount > 0
                ? [{ id: 'speaking_tasks' as const, label: `Speaking & Voice Tasks (${stats.speakingCount})` }]
                : []),
              { id: 'a2_all' as const, label: `A2 Elementary (${stats.a2Count})` },
              { id: 'daily_routines' as const, label: `Daily Routines (${stats.dailyCount})` },
              { id: 'describing' as const, label: `Describing Self (${stats.descCount})` },
              { id: 'paragraph' as const, label: `Paragraph Writing (${stats.paraCount})` },
              { id: 'revision_studio' as const, label: `Revision & Writing Studio (${stats.studioCount})` },
              ...(stats.otherCount > 0
                ? [{ id: 'other_levels' as const, label: `Other Levels (${stats.otherCount})` }]
                : []),
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  filter === tab.id
                    ? 'bg-student-primary text-white shadow-card'
                    : 'bg-slate-100 text-student-muted hover:bg-slate-200 hover:text-student-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search written text, prompt, or topic..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-student-border bg-student-canvas text-xs font-medium text-student-ink focus:bg-white focus:border-student-primary focus:outline-hidden"
            />
          </div>
        </div>

        {/* Written Tasks Timeline List */}
        {filteredTasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-student-border bg-white p-12 text-center space-y-2">
            <FileText className="h-10 w-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-student-ink">
              No written tasks submitted yet
            </h3>
            <p className="text-xs text-student-muted max-w-md mx-auto">
              Submit any written exercise in Level A2 Elementary (Daily Routines, Describing People &amp; Places, Paragraph Writing, or Revision &amp; Assessment) — your full written response, prompt, score, and grammar check results will appear here (MCQs and quizzes are excluded).
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((record) => {
              const isExpanded = expandedId === record.attemptId;
              const isA2 = isA2Attempt(record);
              const written = record.writtenSubmission!;
              const errorCount = written.issueCount ?? written.issues?.length ?? record.errors?.length ?? 0;

              return (
                <div
                  key={record.attemptId}
                  className={`rounded-2xl border bg-white transition-all overflow-hidden shadow-card ${
                    isExpanded ? 'border-student-primary/50 ring-1 ring-student-primary/15' : 'border-student-border'
                  }`}
                >
                  {/* Summary Row Header */}
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedId((prev) =>
                        prev === record.attemptId ? null : record.attemptId
                      )
                    }
                    className="w-full p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                            isA2
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-student-ink'
                          }`}
                        >
                          {record.spaceName}
                        </span>
                        <span className="rounded-md bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary">
                          {record.unitName}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-student-soft border border-student-primary/25 px-2 py-0.5 text-[10px] font-bold text-student-primary">
                          <PenTool className="h-2.5 w-2.5" />
                          <span>{written.taskType}</span>
                        </span>
                        {written.voiceResponses && written.voiceResponses.some((v) => v.audioDataUrl || v.isSimulated) && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            <Mic className="h-2.5 w-2.5" />
                            <span>
                              Voice Recorded ({written.voiceResponses.filter((v) => v.audioDataUrl || v.isSimulated).length})
                            </span>
                          </span>
                        )}
                        {written.routineCheck && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold border ${
                              written.routineCheck.isRoutine
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                          >
                            {written.routineCheck.isRoutine ? (
                              <CheckCircle2 className="h-2.5 w-2.5" />
                            ) : (
                              <XCircle className="h-2.5 w-2.5" />
                            )}
                            <span>{written.routineCheck.verdict}</span>
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold border ${
                            errorCount === 0
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              : 'bg-amber-50 border-amber-200 text-amber-800'
                          }`}
                        >
                          <AlertCircle className="h-2.5 w-2.5" />
                          <span>
                            {errorCount} {errorCount === 1 ? 'Error' : 'Errors'}
                          </span>
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-student-ink truncate">
                        {record.topicName}
                      </h3>

                      <div className="rounded-xl border border-student-border bg-student-canvas px-3 py-2 space-y-0.5">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-student-primary block">
                          {written.voiceResponses?.some((v) => v.audioDataUrl || v.isSimulated) &&
                          !written.voiceResponses.some((v) => v.writtenAnswer?.trim())
                            ? 'Recorded Voice Details:'
                            : 'Answer Written:'}
                        </span>
                        <p className="text-xs text-student-ink line-clamp-3 whitespace-pre-line leading-relaxed">
                          {written.submittedText}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-student-muted font-medium">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {record.formattedDate}
                        </span>
                        <span>·</span>
                        <span className="font-semibold text-student-ink">
                          {written.wordCount} words
                        </span>
                        {written.sentenceCount !== undefined && (
                          <>
                            <span>·</span>
                            <span>{written.sentenceCount} sentences</span>
                          </>
                        )}
                        {written.grammarAccuracy !== undefined && (
                          <>
                            <span>·</span>
                            <span className="font-bold text-emerald-700">
                              Grammar Accuracy: {written.grammarAccuracy}%
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end lg:self-center">
                      <div className="text-right">
                        <div className="text-sm font-black text-student-ink">
                          {record.score} / {record.total}
                        </div>
                        <div className="text-[11px] font-bold text-student-muted">
                          Grade: {record.grade}
                        </div>
                      </div>

                      <span
                        className={`rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                          written.routineCheck && !written.routineCheck.isRoutine
                            ? 'bg-rose-50 text-rose-700'
                            : record.percentage >= 80
                              ? 'bg-student-soft text-student-primary'
                              : record.percentage >= 60
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {record.percentage}%
                      </span>

                      <span
                        title={isExpanded ? 'Collapse details' : 'Expand details'}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-student-border text-student-primary bg-student-canvas"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </span>
                    </div>
                  </button>

                  {/* Expanded Drawer */}
                  {isExpanded && (
                    <div className="border-t border-student-border bg-[#fbfcfe] p-5 space-y-4">
                      <WrittenSubmissionDetailsCard written={written} />

                      {/* Section Breakdown if present */}
                      {record.sectionBreakdown && record.sectionBreakdown.length > 0 && (
                        <div className="rounded-xl border border-student-border bg-white p-4 space-y-2.5">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-student-muted flex items-center gap-1.5">
                            <Target className="h-3.5 w-3.5 text-student-primary" />
                            <span>Section Breakdown</span>
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                            {record.sectionBreakdown.map((sec, idx) => (
                              <div key={idx} className="rounded-lg border border-student-border p-2.5 text-xs">
                                <div className="font-bold text-student-ink truncate">{sec.name}</div>
                                <div className="text-student-primary font-extrabold mt-0.5">
                                  {sec.score}/{sec.total} ({sec.percentage}%)
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Evaluation & Focus Areas */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="rounded-xl border border-student-border bg-white p-3.5 space-y-1.5">
                          <span className="font-bold uppercase tracking-wider text-[10px] text-student-muted flex items-center gap-1.5">
                            <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                            <span>Evaluation &amp; Recommendations</span>
                          </span>
                          <p className="font-medium text-student-ink leading-relaxed">
                            {record.recommendations || 'Written submission verified and stored.'}
                          </p>
                          {record.teacherNotes && (
                            <p className="text-[11px] text-student-muted pt-1 border-t border-slate-100">
                              {record.teacherNotes}
                            </p>
                          )}
                        </div>

                        <div className="rounded-xl border border-student-border bg-white p-3.5 space-y-1.5">
                          <span className="font-bold uppercase tracking-wider text-[10px] text-student-muted flex items-center gap-1.5">
                            <Award className="h-3.5 w-3.5 text-student-primary" />
                            <span>Areas to Improve</span>
                          </span>
                          {record.weakAreas && record.weakAreas.length > 0 ? (
                            <ul className="space-y-1 text-[11px] text-amber-900 list-disc pl-4">
                              {record.weakAreas.map((w, i) => (
                                <li key={i}>{w}</li>
                              ))}
                            </ul>
                          ) : (
                            <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                              <CheckCircle2 className="h-4 w-4" />
                              <span>Clean grammar &amp; strong structure.</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {onOpenTopic && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => onOpenTopic(record)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-2 text-xs font-bold text-white hover:bg-student-primary-hover transition-all cursor-pointer shadow-card"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Open &amp; Practice {record.unitName}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

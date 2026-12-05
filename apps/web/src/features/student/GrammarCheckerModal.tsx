import { useState, useMemo } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Wand2,
  Copy,
  Check,
  RotateCcw,
  BookOpen,
  ArrowRight,
  TrendingUp,
  FileText,
  Volume2,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import {
  type WritingEvaluationReport,
  type GrammarIssue,
} from './grammarCheckerEngine';

interface GrammarCheckerModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: WritingEvaluationReport | null;
  onApplyCorrection?: (correctedText: string) => void;
  taskTitle?: string;
}

export function GrammarCheckerModal({
  isOpen,
  onClose,
  report,
  onApplyCorrection,
  taskTitle,
}: GrammarCheckerModalProps) {
  const [activeTab, setActiveTab] = useState<'issues' | 'corrected' | 'breakdown'>('issues');
  const [copied, setCopied] = useState<boolean>(false);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);

  if (!isOpen || !report) return null;

  const handleCopyCorrected = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(report.correctedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleApplyAll = () => {
    if (onApplyCorrection) {
      onApplyCorrection(report.correctedText);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl rounded-3xl bg-white shadow-2xl border border-student-border overflow-hidden flex flex-col max-h-[90vh]">
        {/* ── MODAL HEADER ── */}
        <div className="bg-gradient-to-r from-student-ink via-[#2a2f4d] to-student-primary px-6 py-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-md">
              <Wand2 className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black tracking-tight">
                  Grammar & English Accuracy Evaluator
                </h3>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-200 backdrop-blur-md">
                  CEFR {report.cefrLevel}
                </span>
              </div>
              <p className="text-xs text-white/80 font-medium">
                {taskTitle ? `Analysis for: ${taskTitle}` : 'Language Lab AI Diagnostic Report'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-white/80 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
            title="Close inspection"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ── TOP SCORE & ACCURACY SUMMARY STRIP ── */}
        <div className="bg-student-canvas border-b border-student-border p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shrink-0">
          {/* Main Accuracy Ring & Grade */}
          <div className="flex items-center gap-4">
            <div
              className={`h-14 w-14 rounded-2xl flex flex-col items-center justify-center font-black text-xl shadow-md border ${
                report.accuracyPercentage >= 85
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : report.accuracyPercentage >= 70
                  ? 'bg-student-primary text-white border-student-primary'
                  : report.accuracyPercentage >= 50
                  ? 'bg-amber-500 text-white border-amber-400'
                  : 'bg-red-500 text-white border-red-400'
              }`}
            >
              <span>{report.accuracyPercentage}%</span>
              <span className="text-[9px] uppercase font-bold tracking-wider -mt-1 opacity-90">
                Accuracy
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-black text-student-ink">
                  Overall Score: {report.overallScore}/100
                </span>
                <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-white border border-student-border text-student-primary">
                  Grade: {report.grade}
                </span>
              </div>
              <p className="text-xs font-semibold text-student-primary mt-0.5">
                {report.gradeLabel} · {report.stats.wordCount} Words Analyzed
              </p>
            </div>
          </div>

          {/* Quick Stats Badges */}
          <div className="flex items-center gap-2 flex-wrap text-xs font-bold">
            <span
              className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                report.stats.grammarErrors === 0
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-red-50 text-red-800 border-red-200'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  report.stats.grammarErrors === 0 ? 'bg-emerald-500' : 'bg-red-500'
                }`}
              />
              <span>{report.stats.grammarErrors} Grammar Issues</span>
            </span>

            <span
              className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                report.stats.spellingErrors === 0
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  report.stats.spellingErrors === 0 ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span>{report.stats.spellingErrors} Spelling Typos</span>
            </span>

            {report.stats.capitalizationErrors > 0 && (
              <span className="px-3 py-1.5 rounded-xl border border-student-primary/25 bg-student-soft text-student-primary flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-student-primary" />
                <span>{report.stats.capitalizationErrors} Capitalization</span>
              </span>
            )}

            {report.stats.punctuationErrors > 0 && (
              <span className="px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-800 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                <span>{report.stats.punctuationErrors} Punctuation</span>
              </span>
            )}

            <span className="px-3 py-1.5 rounded-xl border border-student-border bg-white text-student-muted">
              Vocab Richness: {report.stats.vocabularyRichness}%
            </span>
          </div>
        </div>

        {/* ── NAVIGATION TABS ── */}
        <div className="flex items-center gap-2 border-b border-student-border px-6 py-2.5 bg-white shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('issues')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'issues'
                ? 'bg-student-primary text-white shadow-xs'
                : 'bg-student-canvas text-student-muted hover:bg-student-border'
            }`}
          >
            Issues & Corrections ({report.issues.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('corrected')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'corrected'
                ? 'bg-student-primary text-white shadow-xs'
                : 'bg-student-canvas text-student-muted hover:bg-student-border'
            }`}
          >
            Auto-Corrected Text
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('breakdown')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'breakdown'
                ? 'bg-student-primary text-white shadow-xs'
                : 'bg-student-canvas text-student-muted hover:bg-student-border'
            }`}
          >
            Rubric & Diagnostic Feedback
          </button>
        </div>

        {/* ── SCROLLABLE MODAL BODY ── */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* ══════════════════════════════════════════════════════════════
              TAB 1: ISSUES & CORRECTIONS LIST
          ══════════════════════════════════════════════════════════════ */}
          {activeTab === 'issues' && (
            <div className="space-y-4">
              {report.issues.length === 0 ? (
                <div className="text-center py-12 px-6 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex flex-col items-center justify-center">
                  <div className="h-16 w-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h4 className="text-lg font-black text-emerald-900">
                    Flawless Grammar & Spelling!
                  </h4>
                  <p className="text-xs text-emerald-700 max-w-md mt-1">
                    No grammatical violations, spelling errors, or punctuation issues were detected in this submission.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-student-muted font-bold">
                    <span>
                      Detected {report.issues.length} potential area(s) for improvement:
                    </span>
                    {onApplyCorrection && (
                      <button
                        type="button"
                        onClick={handleApplyAll}
                        className="text-student-primary hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Apply All Corrections</span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {report.issues.map((issue, idx) => (
                      <div
                        key={issue.id}
                        className="p-4 rounded-2xl border border-student-border bg-student-canvas hover:border-student-primary transition-all flex flex-col gap-2.5 shadow-card"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-black text-white ${
                                issue.type === 'grammar'
                                  ? 'bg-red-500'
                                  : issue.type === 'spelling'
                                  ? 'bg-amber-500'
                                  : issue.type === 'punctuation'
                                  ? 'bg-blue-500'
                                  : 'bg-student-primary'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <span className="text-xs font-black uppercase tracking-wider text-student-ink">
                              {issue.title}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                issue.type === 'grammar'
                                  ? 'bg-red-100 text-red-800'
                                  : issue.type === 'spelling'
                                  ? 'bg-amber-100 text-amber-800'
                                  : issue.type === 'punctuation'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-student-soft text-student-primary'
                              }`}
                            >
                              {issue.type}
                            </span>
                          </div>

                          <span className="text-[11px] font-semibold text-student-muted">
                            Snippet: {issue.contextSnippet}
                          </span>
                        </div>

                        {/* Problem & Suggestion Row */}
                        <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-xl border border-[#e9edf5] text-xs">
                          <div className="flex items-center gap-1.5">
                            <span className="text-red-700 font-bold bg-red-50 px-2 py-0.5 rounded-md border border-red-200 line-through">
                              {issue.originalText}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-student-muted" />
                            <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                              {issue.suggestedReplacement}
                            </span>
                          </div>
                        </div>

                        {/* Explanation in English and Hindi */}
                        <div className="text-xs space-y-0.5">
                          <p className="text-[#33374b] font-medium leading-relaxed">
                            {issue.message}
                          </p>
                          <p className="text-student-primary font-semibold text-[11px]">
                            👉 {issue.hindiExplanation}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════
              TAB 2: AUTO-CORRECTED TEXT
          ══════════════════════════════════════════════════════════════ */}
          {activeTab === 'corrected' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-student-ink">
                    Clean Corrected Draft (स्वच्छ संशोधित प्रति)
                  </h4>
                  <p className="text-xs text-student-muted">
                    Review the automatically corrected version with all grammar, spelling, and punctuation fixed.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyCorrected}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-student-border bg-white text-xs font-bold text-[#44495e] hover:bg-student-soft hover:text-student-primary transition-all cursor-pointer shadow-card"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Copied!' : 'Copy Corrected Text'}</span>
                  </button>

                  {onApplyCorrection && (
                    <button
                      type="button"
                      onClick={handleApplyAll}
                      className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-student-primary text-white text-xs font-bold hover:bg-student-primary-hover transition-all shadow-xs cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Apply to My Writing Draft</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-student-soft bg-student-canvas p-5 text-sm text-student-ink leading-relaxed whitespace-pre-wrap font-sans">
                {report.correctedText}
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════
              TAB 3: RUBRIC BREAKDOWN & DIAGNOSTIC FEEDBACK
          ══════════════════════════════════════════════════════════════ */}
          {activeTab === 'breakdown' && (
            <div className="space-y-5">
              {/* Score Breakdown Progress Bars */}
              <div className="rounded-2xl border border-student-border bg-student-canvas p-5 space-y-4">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-student-muted">
                  Detailed Linguistic Rubric Score (100 Marks):
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                  {/* Grammar */}
                  <div className="space-y-1.5 bg-white p-3 rounded-xl border border-[#e9edf5]">
                    <div className="flex justify-between">
                      <span className="text-[#3d4255]">Grammar & Agreement</span>
                      <span className="font-bold text-student-primary">
                        {report.scoreBreakdown.grammarScore} / 25
                      </span>
                    </div>
                    <div className="h-2 w-full bg-student-canvas rounded-full overflow-hidden">
                      <div
                        className="h-2 bg-student-primary rounded-full"
                        style={{ width: `${(report.scoreBreakdown.grammarScore / 25) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Spelling */}
                  <div className="space-y-1.5 bg-white p-3 rounded-xl border border-[#e9edf5]">
                    <div className="flex justify-between">
                      <span className="text-[#3d4255]">Spelling & Orthography</span>
                      <span className="font-bold text-amber-600">
                        {report.scoreBreakdown.spellingScore} / 25
                      </span>
                    </div>
                    <div className="h-2 w-full bg-student-canvas rounded-full overflow-hidden">
                      <div
                        className="h-2 bg-amber-500 rounded-full"
                        style={{ width: `${(report.scoreBreakdown.spellingScore / 25) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Punctuation */}
                  <div className="space-y-1.5 bg-white p-3 rounded-xl border border-[#e9edf5]">
                    <div className="flex justify-between">
                      <span className="text-[#3d4255]">Punctuation & Capitalization</span>
                      <span className="font-bold text-student-primary">
                        {report.scoreBreakdown.punctuationScore} / 20
                      </span>
                    </div>
                    <div className="h-2 w-full bg-student-canvas rounded-full overflow-hidden">
                      <div
                        className="h-2 bg-student-primary rounded-full"
                        style={{ width: `${(report.scoreBreakdown.punctuationScore / 20) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Vocabulary */}
                  <div className="space-y-1.5 bg-white p-3 rounded-xl border border-[#e9edf5]">
                    <div className="flex justify-between">
                      <span className="text-[#3d4255]">Vocabulary Richness</span>
                      <span className="font-bold text-emerald-600">
                        {report.scoreBreakdown.vocabularyScore} / 15
                      </span>
                    </div>
                    <div className="h-2 w-full bg-student-canvas rounded-full overflow-hidden">
                      <div
                        className="h-2 bg-emerald-500 rounded-full"
                        style={{ width: `${(report.scoreBreakdown.vocabularyScore / 15) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Fluency */}
                  <div className="space-y-1.5 bg-white p-3 rounded-xl border border-[#e9edf5] md:col-span-2">
                    <div className="flex justify-between">
                      <span className="text-[#3d4255]">Fluency & Linking Words</span>
                      <span className="font-bold text-student-primary">
                        {report.scoreBreakdown.fluencyScore} / 15
                      </span>
                    </div>
                    <div className="h-2 w-full bg-student-canvas rounded-full overflow-hidden">
                      <div
                        className="h-2 bg-student-primary rounded-full"
                        style={{ width: `${(report.scoreBreakdown.fluencyScore / 15) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Hindi Summary Banner */}
              <div className="rounded-xl border border-student-primary/25 bg-student-soft/60 p-4 text-xs text-student-ink">
                <span className="font-extrabold uppercase text-student-primary text-[10px] block mb-1">
                  हिंदी मूल्यांकन सारांश:
                </span>
                <p className="font-semibold leading-relaxed">{report.hindiSummary}</p>
              </div>

              {/* Strengths & Weak Areas Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Strengths */}
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                  <h5 className="font-extrabold text-emerald-900 uppercase text-[11px] flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Key Strengths (मजबूत पक्ष):</span>
                  </h5>
                  <ul className="space-y-1 text-emerald-950 font-medium">
                    {report.strengths.map((str, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span>•</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weak Areas */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-2">
                  <h5 className="font-extrabold text-amber-900 uppercase text-[11px] flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <span>Areas to Improve (सुधार योग्य बिंदु):</span>
                  </h5>
                  <ul className="space-y-1 text-amber-950 font-medium">
                    {report.weakAreas.map((wk, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span>•</span>
                        <span>{wk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recommendations */}
              <div className="rounded-xl border border-student-border bg-white p-4 space-y-2 text-xs">
                <h5 className="font-extrabold text-student-ink uppercase text-[11px] flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-student-primary" />
                  <span>Teacher's Actionable Tips (शिक्षक के सुझाव):</span>
                </h5>
                <ul className="space-y-1 text-student-muted font-medium">
                  {report.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span>✓</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* ── MODAL FOOTER ── */}
        <div className="bg-student-canvas border-t border-student-border px-6 py-4 flex items-center justify-between shrink-0">
          <div className="text-xs text-student-muted font-medium">
            Language Lab Automated Grammar Analysis Engine · 100% Offline
          </div>

          <div className="flex items-center gap-2.5">
            {onApplyCorrection && (
              <button
                type="button"
                onClick={handleApplyAll}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-student-primary text-white text-xs font-bold hover:bg-student-primary-hover transition-all shadow-xs cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Apply Corrections & Close</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-student-border bg-white text-xs font-bold text-[#44495e] hover:bg-student-canvas transition-all cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


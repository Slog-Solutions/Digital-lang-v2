/**
 * How a Language Game's saved number should be presented. The progress API stores every result as a
 * plain integer `score`; this says what that number means so completion-only or accuracy results are
 * never shown as conventional game points.
 */
export type ScoreDisplayKind = 'points' | 'accuracy' | 'completion';

/** Kind of one reported session, from the `metadata.scoreKind` the runtime adapter put into the envelope. */
export function scoreDisplayKindFromEnvelope(metadata: unknown): ScoreDisplayKind {
  const raw = metadata && typeof metadata === 'object' ? (metadata as Record<string, unknown>).scoreKind : undefined;
  if (typeof raw !== 'string') return 'points';
  if (raw === 'completion-only') return 'completion';
  if (raw.endsWith('accuracy-percent')) return 'accuracy';
  return 'points';
}

/** Kind of a game's stored scores, derived from the imported game metadata (progress adapter configuration). */
export function deriveGameScoreDisplayKind(metadata: unknown): ScoreDisplayKind {
  const root = metadata && typeof metadata === 'object' && !Array.isArray(metadata) ? (metadata as Record<string, unknown>) : null;
  const progress = root?.progress && typeof root.progress === 'object' ? (root.progress as Record<string, unknown>) : null;
  if (!progress) return 'points';
  if (progress.adapter === 'match-save-score') return 'accuracy';
  if (progress.adapter === 'arcade-game-over') {
    const signal = progress.signal && typeof progress.signal === 'object' ? (progress.signal as Record<string, unknown>) : null;
    if (!signal) return 'points';
    if (typeof signal.scoreKind === 'string' && signal.scoreKind.endsWith('accuracy-percent')) return 'accuracy';
    if (!signal.scoreSelector) return 'completion';
  }
  return 'points';
}

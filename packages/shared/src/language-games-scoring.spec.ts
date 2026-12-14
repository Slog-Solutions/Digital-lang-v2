import { describe, expect, it } from 'vitest';
import { deriveGameScoreDisplayKind, scoreDisplayKindFromEnvelope } from './language-games-scoring.js';

describe('language game score display kinds', () => {
  it('derives the kind from the progress adapter configuration', () => {
    expect(deriveGameScoreDisplayKind(null)).toBe('points');
    expect(deriveGameScoreDisplayKind({ source: 'german' })).toBe('points');
    expect(deriveGameScoreDisplayKind({ progress: { supported: true, adapter: 'whichone-save-score' } })).toBe('points');
    expect(deriveGameScoreDisplayKind({ progress: { adapter: 'match-save-score' } })).toBe('accuracy');
    expect(deriveGameScoreDisplayKind({ progress: { adapter: 'arcade-game-over', signal: { scoreSelector: '#s' } } })).toBe('points');
    expect(
      deriveGameScoreDisplayKind({ progress: { adapter: 'arcade-game-over', signal: { scoreSelector: '#a', scoreKind: 'accuracy-percent' } } }),
    ).toBe('accuracy');
    expect(deriveGameScoreDisplayKind({ progress: { adapter: 'arcade-game-over', signal: { completeModalIds: ['m'] } } })).toBe('completion');
    expect(deriveGameScoreDisplayKind([])).toBe('points');
  });

  it('reads the kind of one reported session', () => {
    expect(scoreDisplayKindFromEnvelope({ scoreKind: 'completion-only' })).toBe('completion');
    expect(scoreDisplayKindFromEnvelope({ scoreKind: 'pair-accuracy-percent' })).toBe('accuracy');
    expect(scoreDisplayKindFromEnvelope({ scoreKind: 'on-screen-score' })).toBe('points');
    expect(scoreDisplayKindFromEnvelope(undefined)).toBe('points');
  });
});

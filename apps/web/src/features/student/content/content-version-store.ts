import { create } from 'zustand';

/**
 * Bumped whenever the workspace content is (re)loaded from the server, so
 * memoised values computed from it (course cards, progress, the header's
 * "continue learning") recompute.
 */
interface ContentVersionState {
  version: number;
  bump: () => void;
}

export const useLearningContentVersion = create<ContentVersionState>((set) => ({
  version: 0,
  bump: () => set((s) => ({ version: s.version + 1 })),
}));

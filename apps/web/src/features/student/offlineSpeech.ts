import { base64ToAudioUrl, pronunciationApi, type SpeakVoice } from '../../lib/pronunciation-api';
import { stationApi } from '../../lib/station-api';
import { useAuthStore } from '../../stores/auth-store';
import { useStudentSession } from '../../stores/student-session-store';

export interface OfflineSpeakOptions {
  text: string;
  lang?: 'en' | 'hi';
  rate?: number;
  muted?: boolean;
  stationToken?: string | null;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

const audioUrlCache = new Map<string, Promise<string | null>>();
let activeAudio: HTMLAudioElement | null = null;
let currentRunId = 0;

export function stopOfflineSpeech(): void {
  currentRunId += 1;
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

async function fetchOfflinePiperAudioUrl(
  text: string,
  voice: SpeakVoice,
  stationToken?: string | null,
): Promise<string | null> {
  const normalized = text.trim().replace(/\s+/g, ' ');
  if (!normalized) return null;

  const key = `${voice}|${normalized}`;
  const cached = audioUrlCache.get(key);
  if (cached) return cached;

  const task = (async () => {
    try {
      const hasHumanToken =
        Boolean(useAuthStore.getState().accessToken) || Boolean(useStudentSession.getState().token);
      let res;
      if (stationToken) {
        res = await stationApi.speakPronunciation(stationToken, normalized, voice);
      } else if (hasHumanToken) {
        res = await pronunciationApi.speak(normalized, voice);
      } else {
        return null;
      }
      if (!res.audioBase64) return null;
      return base64ToAudioUrl(res.audioBase64);
    } catch {
      audioUrlCache.delete(key);
      return null;
    }
  })();

  audioUrlCache.set(key, task);
  const url = await task;
  if (!url) audioUrlCache.delete(key);
  return url;
}

function speakWithLocalBrowserFallback(
  text: string,
  lang: 'en' | 'hi',
  rate: number,
  muted: boolean,
  runId: number,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void,
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onStart?.();
    setTimeout(() => {
      if (currentRunId === runId) onEnd?.();
    }, 1200);
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate;
  utterance.volume = muted ? 0 : 1;

  const voices = window.speechSynthesis.getVoices();
  const prefix = lang === 'hi' ? 'hi' : 'en';
  utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-US';

  // Prefer genuine offline OS/local voices (localService === true) over cloud voices.
  const matching = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(prefix));
  const picked =
    matching.find((v) => v.localService) ??
    (lang === 'hi'
      ? voices.find((v) => {
          const n = v.name.toLowerCase();
          return n.includes('hindi') || n.includes('kalpana') || n.includes('hemant');
        })
      : undefined) ??
    matching[0];

  if (picked) {
    utterance.voice = picked;
  }

  utterance.onstart = () => {
    if (currentRunId === runId) onStart?.();
  };
  utterance.onend = () => {
    if (currentRunId === runId) onEnd?.();
  };
  utterance.onerror = () => {
    if (currentRunId === runId) (onError ?? onEnd)?.();
  };

  window.speechSynthesis.speak(utterance);
}

/** Plays English or Hindi speech using offline server-side Piper neural voices
 * (`en_US` / `hi_IN`), falling back to local OS `speechSynthesis` only when the
 * server pipeline is unavailable. */
export async function speakOffline({
  text,
  lang = 'en',
  rate = 1,
  muted = false,
  stationToken,
  onStart,
  onEnd,
  onError,
}: OfflineSpeakOptions): Promise<void> {
  stopOfflineSpeech();
  const runId = currentRunId;
  const trimmed = text.trim();
  if (!trimmed) return;

  onStart?.();

  const voice: SpeakVoice = lang === 'hi' ? 'hi_IN' : 'en_US';
  const audioUrl = await fetchOfflinePiperAudioUrl(trimmed, voice, stationToken);
  if (runId !== currentRunId) return;

  if (audioUrl) {
    const audio = new Audio(audioUrl);
    audio.playbackRate = rate;
    audio.volume = muted ? 0 : 1;
    activeAudio = audio;
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      if (currentRunId === runId) onEnd?.();
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      if (currentRunId === runId) (onError ?? onEnd)?.();
    };
    try {
      await audio.play();
      return;
    } catch {
      if (activeAudio === audio) activeAudio = null;
      if (runId !== currentRunId) return;
    }
  }

  speakWithLocalBrowserFallback(trimmed, lang, rate, muted, runId, onStart, onEnd, onError);
}


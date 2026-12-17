import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LessonContentGate } from './content/LessonContentGate';
import { DesktopGermanAlphabetView } from './desktop/DesktopGermanAlphabetView';

export interface DesktopAlphabetWidgetProps {
  studentId: string;
  onOpenDictionary?: () => void;
  onOpenAllUnits?: () => void;
  onBackHome?: () => void;
}

export interface GermanAlphabetLetter {
  letter: string;
  file: string;
  name: string;
  ipa: string;
  soundsLike: string;
  example: { german: string; english: string };
}

// GERMAN_ALPHABET_DATA: lesson content, now loaded from the database (block "GERMAN_ALPHABET_DATA").
// The original constant is kept on this computer in content-source/GermanAlphabetWidget.content.ts (not in git).

const KEYBOARD_ROWS: Array<Array<{ letter: string; tinted?: boolean }>> = [
  [
    { letter: 'Q' },
    { letter: 'W' },
    { letter: 'E' },
    { letter: 'R' },
    { letter: 'T' },
    { letter: 'Z' },
    { letter: 'U' },
    { letter: 'I' },
    { letter: 'O' },
    { letter: 'P' },
    { letter: 'Ü', tinted: true },
  ],
  [
    { letter: 'A' },
    { letter: 'S' },
    { letter: 'D' },
    { letter: 'F' },
    { letter: 'G' },
    { letter: 'H' },
    { letter: 'J' },
    { letter: 'K' },
    { letter: 'L' },
    { letter: 'Ö', tinted: true },
    { letter: 'Ä', tinted: true },
  ],
  [
    { letter: 'Y' },
    { letter: 'X' },
    { letter: 'C' },
    { letter: 'V' },
    { letter: 'B' },
    { letter: 'N' },
    { letter: 'M' },
    { letter: 'ß', tinted: true },
  ],
];

// Bundled offline MP3s if placed under src/assets/**/audio/*.mp3 (or src/assets/german/mp3/*.mp3)
const BUNDLED_AUDIO_MODULES = import.meta.glob(
  ['/src/assets/**/audio/*.mp3', '/src/assets/**/mp3/*.mp3'],
  { eager: true, query: '?url', import: 'default' }
) as Record<string, string>;

const BUNDLED_AUDIO_BY_KEY: Record<string, string> = Object.entries(BUNDLED_AUDIO_MODULES).reduce(
  (acc, [path, url]) => {
    const match = path.match(/\/([^/]+)\.mp3$/i);
    if (match) acc[match[1].toLowerCase()] = url;
    return acc;
  },
  {} as Record<string, string>
);

function getLocalAudioUrls(fileKey: string): string[] {
  const candidates: string[] = [];
  const bundled = BUNDLED_AUDIO_BY_KEY[fileKey.toLowerCase()];
  if (bundled) candidates.push(bundled);
  candidates.push(`./assets/audio/${fileKey}.mp3`, `./audio/${fileKey}.mp3`);
  return candidates;
}

function calculateTrim(audioBuffer: AudioBuffer): { offset: number; duration: number } {
  const channel = audioBuffer.getChannelData(0);
  let start = 0;
  while (start < channel.length && Math.abs(channel[start]) < 0.01) start++;
  let end = channel.length - 1;
  while (end > start && Math.abs(channel[end]) < 0.01) end--;
  const offset = Math.max(0, start / audioBuffer.sampleRate - 0.02);
  const duration = Math.max(
    0.05,
    Math.min(audioBuffer.duration, end / audioBuffer.sampleRate + 0.02) - offset
  );
  return { offset, duration };
}

interface TypedEntry {
  id: number;
  letterObj: GermanAlphabetLetter;
  fading?: boolean;
}

interface CachedAudio {
  buffer: AudioBuffer;
  offset: number;
  duration: number;
}

function GermanAlphabetWidgetContent({
  content,
  desktopProps,
}: {
  content: GermanAlphabetWidgetBlocks;
  desktopProps?: DesktopAlphabetWidgetProps;
}) {
  const { GERMAN_ALPHABET_DATA } = content;
  const letterMap = useMemo(
    () => new Map(GERMAN_ALPHABET_DATA.map((item) => [item.letter, item])),
    []
  );

  const initialLetterObj =
    (desktopProps ? letterMap.get('Ä') : letterMap.get('ß')) ||
    letterMap.get('ß') ||
    GERMAN_ALPHABET_DATA[0];
  const [heroLetter, setHeroLetter] = useState<GermanAlphabetLetter>(initialLetterObj);
  const [heroAnimKey, setHeroAnimKey] = useState<number>(1);
  const [activeKey, setActiveKey] = useState<string>(initialLetterObj?.letter ?? 'Ä');
  const [typedLetters, setTypedLetters] = useState<TypedEntry[]>([]);
  const [currentSpeakingId, setCurrentSpeakingId] = useState<number | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioCacheRef = useRef<Map<string, CachedAudio>>(new Map());
  const inflightRef = useRef<Map<string, Promise<CachedAudio | null>>>(new Map());
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const currentHtmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const queueRef = useRef<TypedEntry[]>([]);
  const isProcessingRef = useRef<boolean>(false);
  const isPlayingAllRef = useRef<boolean>(false);
  const seqRef = useRef<number>(1);
  const timeoutsRef = useRef<number[]>([]);

  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
      }
    }
    return audioCtxRef.current;
  }, []);

  const loadAudioBuffer = useCallback(
    async (letterObj: GermanAlphabetLetter): Promise<CachedAudio | null> => {
      const cached = audioCacheRef.current.get(letterObj.file);
      if (cached) return cached;
      const inflight = inflightRef.current.get(letterObj.file);
      if (inflight) return inflight;

      const ctx = getAudioContext();
      if (!ctx) return null;

      const paths = getLocalAudioUrls(letterObj.file);
      const promise = (async () => {
        let arrayBuffer: ArrayBuffer | null = null;
        for (const p of paths) {
          try {
            const resp = await fetch(p);
            if (resp.ok) {
              const contentType = resp.headers.get('content-type') || '';
              if (contentType.includes('text/html')) continue;
              arrayBuffer = await resp.arrayBuffer();
              break;
            }
          } catch {
            // Try next local path
          }
        }
        if (!arrayBuffer) return null;
        try {
          const decoded = await ctx.decodeAudioData(arrayBuffer);
          const { offset, duration } = calculateTrim(decoded);
          const result = { buffer: decoded, offset, duration };
          audioCacheRef.current.set(letterObj.file, result);
          return result;
        } catch {
          return null;
        }
      })()
        .catch(() => null)
        .finally(() => {
          inflightRef.current.delete(letterObj.file);
        });

      inflightRef.current.set(letterObj.file, promise);
      return promise;
    },
    [getAudioContext]
  );

  // Preload local audio files
  useEffect(() => {
    for (const item of GERMAN_ALPHABET_DATA) {
      void loadAudioBuffer(item);
    }
    return () => {
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current = [];
      try {
        currentSourceRef.current?.stop();
      } catch {
        // ignore
      }
      if (currentHtmlAudioRef.current) {
        currentHtmlAudioRef.current.pause();
      }
    };
  }, [loadAudioBuffer]);

  const playSingleLetterAudio = useCallback(
    async (letterObj: GermanAlphabetLetter): Promise<void> => {
      try {
        const ctx = getAudioContext();
        if (ctx) {
          if (ctx.state === 'suspended') await ctx.resume();
          const audioData = await loadAudioBuffer(letterObj);
          if (audioData) {
            return new Promise<void>((resolve) => {
              const source = ctx.createBufferSource();
              source.buffer = audioData.buffer;
              source.connect(ctx.destination);
              source.onended = () => {
                if (currentSourceRef.current === source) currentSourceRef.current = null;
                resolve();
              };
              currentSourceRef.current = source;
              source.start(0, audioData.offset, audioData.duration);
            });
          }
        }
      } catch {
        // Fallback to HTML5 Audio below
      }

      const urls = getLocalAudioUrls(letterObj.file);
      for (const url of urls) {
        const played = await new Promise<boolean>((resolve) => {
          const audio = new Audio(url);
          currentHtmlAudioRef.current = audio;
          audio.onended = () => {
            if (currentHtmlAudioRef.current === audio) currentHtmlAudioRef.current = null;
            resolve(true);
          };
          audio.onerror = () => {
            if (currentHtmlAudioRef.current === audio) currentHtmlAudioRef.current = null;
            resolve(false);
          };
          audio.play().catch(() => resolve(false));
        });
        if (played) return;
      }

      // Offline graceful pause if MP3 files are not yet placed in assets
      await new Promise((r) => window.setTimeout(r, 420));
    },
    [getAudioContext, loadAudioBuffer]
  );

  const processQueue = useCallback(async () => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    while (queueRef.current.length > 0) {
      const currentItem = queueRef.current.shift()!;
      setCurrentSpeakingId(currentItem.id);
      setHeroLetter(currentItem.letterObj);
      setHeroAnimKey((k) => k + 1);
      setActiveKey(currentItem.letterObj.letter);

      const letterId = currentItem.id;
      const t1 = window.setTimeout(() => {
        setTypedLetters((prev) =>
          prev.map((item) => (item.id === letterId ? { ...item, fading: true } : item))
        );
      }, 2500);
      const t2 = window.setTimeout(() => {
        setTypedLetters((prev) => prev.filter((item) => item.id !== letterId));
      }, 3100);
      timeoutsRef.current.push(t1, t2);

      await playSingleLetterAudio(currentItem.letterObj);

      if (queueRef.current.length > 0) {
        await new Promise((r) => window.setTimeout(r, 40));
      }
    }

    isProcessingRef.current = false;
    if (isPlayingAllRef.current) {
      isPlayingAllRef.current = false;
      setIsPlayingAll(false);
    }
  }, [playSingleLetterAudio]);

  const enqueueLetter = useCallback(
    (letterObj: GermanAlphabetLetter, force = false): TypedEntry | null => {
      if (!force && queueRef.current.length >= 12) return null;
      const ctx = getAudioContext();
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume();
      }
      const item: TypedEntry = { id: seqRef.current++, letterObj };
      queueRef.current.push(item);
      void processQueue();
      return item;
    },
    [getAudioContext, processQueue]
  );

  const clearAll = useCallback(() => {
    queueRef.current = [];
    try {
      currentSourceRef.current?.stop();
    } catch {
      // ignore
    }
    currentSourceRef.current = null;
    if (currentHtmlAudioRef.current) {
      currentHtmlAudioRef.current.pause();
      currentHtmlAudioRef.current = null;
    }
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
    isProcessingRef.current = false;
    isPlayingAllRef.current = false;
    setIsPlayingAll(false);
    setTypedLetters([]);
    setCurrentSpeakingId(null);
    if (!desktopProps) {
      setActiveKey('');
    }
  }, [desktopProps]);

  const handleInputLetter = useCallback(
    (letterObj: GermanAlphabetLetter) => {
      if (isPlayingAllRef.current) {
        clearAll();
      }
      const item = enqueueLetter(letterObj);
      if (item) {
        setTypedLetters((prev) => [...prev, item].slice(-16));
      }
    },
    [clearAll, enqueueLetter]
  );

  const startPlayAll = useCallback(() => {
    clearAll();
    isPlayingAllRef.current = true;
    setIsPlayingAll(true);
    for (const letterObj of GERMAN_ALPHABET_DATA) {
      enqueueLetter(letterObj, true);
    }
  }, [clearAll, enqueueLetter]);

  // Physical Keyboard Support
  useEffect(() => {
    if (desktopProps) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'Escape') {
        clearAll();
        return;
      }
      const key = e.key === 'ß' ? 'ß' : e.key.toUpperCase();
      const letterObj = letterMap.get(key);
      if (letterObj) {
        e.preventDefault();
        handleInputLetter(letterObj);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [clearAll, desktopProps, handleInputLetter, letterMap]);

  if (desktopProps) {
    return (
      <DesktopGermanAlphabetView
        studentId={desktopProps.studentId}
        letters={GERMAN_ALPHABET_DATA}
        activeKey={activeKey}
        isPlayingAll={isPlayingAll}
        onSelectLetter={(item) => {
          clearAll();
          setHeroLetter(item);
          setActiveKey(item.letter);
          enqueueLetter(item, true);
        }}
        onSpeakLetter={(item) => {
          clearAll();
          setHeroLetter(item);
          setActiveKey(item.letter);
          enqueueLetter(item, true);
        }}
        onTogglePlayAll={() => {
          if (isPlayingAllRef.current) {
            clearAll();
          } else {
            startPlayAll();
          }
        }}
        onOpenDictionary={desktopProps.onOpenDictionary}
        onOpenAllUnits={desktopProps.onOpenAllUnits}
        onBackHome={desktopProps.onBackHome}
      />
    );
  }

  return (
    <div className="w-full flex flex-col items-center gap-6 py-2">
      <div className="w-full max-w-[820px] rounded-[28px] border border-[#E8E2D5] bg-white px-4 py-5 sm:px-8 sm:py-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] select-none text-[#201E1B]">
        {/* Top Row */}
        <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
          <span className="text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-[#98457A]">
            TAP THE KEYS OR TYPE ON YOUR KEYBOARD
          </span>
          <span className="text-xs font-semibold bg-[#EFECE6] text-[#7E7567] px-3 py-1 rounded-full">
            German QWERTZ layout
          </span>
        </div>

        {/* Hero / Active Display Section */}
        <div className="flex items-center justify-center gap-4 sm:gap-6 h-[130px] sm:h-[160px] my-2 text-left">
          <div
            key={heroAnimKey}
            className="w-[80px] h-[80px] sm:w-[104px] sm:h-[104px] shrink-0 flex items-center justify-center rounded-card sm:rounded-[26px] text-5xl sm:text-[4rem] font-extrabold leading-none bg-[#A9548A] text-white transition-transform duration-200 animate-in zoom-in-75"
          >
            {heroLetter.letter}
          </div>
          <div className="min-w-0 max-w-[380px]">
            <h2 className="text-xl sm:text-[1.85rem] font-extrabold leading-[1.15] tracking-tight text-[#98457A]">
              {heroLetter.name}
            </h2>
            <p className="mt-1 text-xs sm:text-[0.96rem] text-[#7E7567]">
              {heroLetter.ipa} · sounds like {heroLetter.soundsLike}
            </p>
            <p className="mt-1.5 text-xs sm:text-[0.94rem] text-[#7E7567]">
              <strong className="text-[#201E1B] font-semibold">
                {heroLetter.example.german}
              </strong>{' '}
              ({heroLetter.example.english})
            </p>
          </div>
        </div>

        {/* Typed Letters Display Strip */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 h-12 bg-[#EFECE6] rounded-[14px] px-4 my-5 overflow-hidden">
          {typedLetters.length === 0 ? (
            <span className="text-sm text-[#7E7567]/70">Your letters show up here</span>
          ) : (
            typedLetters.map((item) => {
              const stateClass =
                currentSpeakingId === item.id
                  ? 'text-[#98457A]'
                  : currentSpeakingId && item.id < currentSpeakingId
                    ? 'text-[#201E1B]'
                    : 'text-[#7E7567]/60';
              return (
                <span
                  key={item.id}
                  className={`text-lg font-bold inline-block transition-opacity duration-500 ${stateClass} ${
                    item.fading ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  {item.letterObj.letter}
                </span>
              );
            })
          )}
        </div>

        {/* Interactive German QWERTZ Keyboard */}
        <div
          className="flex flex-col items-center gap-2 mt-2.5"
          role="group"
          aria-label="German alphabet keyboard"
        >
          {KEYBOARD_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5 w-full">
              {row.map(({ letter, tinted }) => {
                const isSunk = activeKey === letter;
                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => {
                      const obj = letterMap.get(letter);
                      if (obj) handleInputLetter(obj);
                    }}
                    className={`flex items-center justify-center h-[42px] sm:h-[52px] w-[calc(8.6%-4px)] min-w-[28px] max-w-[58px] rounded-[10px] sm:rounded-[14px] text-[0.95rem] sm:text-[1.18rem] font-bold border-2 cursor-pointer outline-none transition-all duration-75 ${
                      isSunk
                        ? 'translate-y-[4px] shadow-none bg-[#A9548A] border-[#87436E] text-white'
                        : tinted
                          ? 'bg-[#F7E9F1] text-[#98457A] border-[#EBD6E3] shadow-[0_4px_0_#D8BDCF] hover:bg-[#F2DEEB]'
                          : 'bg-white text-[#201E1B] border-[#E0DACF] shadow-[0_4px_0_#D3CDC2] hover:bg-[#FAF8F4]'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Controls Bar: Play all & Clear */}
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={() => {
              if (isPlayingAll) clearAll();
              else startPlayAll();
            }}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-[0.96rem] font-bold bg-[#A9548A] text-white border-2 border-[#87436E] shadow-[0_4px_0_#87436E] hover:brightness-105 active:translate-y-[4px] active:shadow-none transition-all cursor-pointer"
          >
            {isPlayingAll ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <rect x="5" y="5" width="14" height="14" rx="2" />
              </svg>
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
            <span>{isPlayingAll ? 'Stop' : 'Play the whole alphabet'}</span>
          </button>

          <button
            type="button"
            disabled={typedLetters.length === 0 && !isPlayingAll}
            onClick={clearAll}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-[0.96rem] font-bold text-[#7E7567] border-2 border-transparent hover:bg-[#EFECE6] hover:text-[#201E1B] disabled:opacity-35 disabled:cursor-default disabled:hover:bg-transparent cursor-pointer transition-colors"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" />
              <path d="M22 21H7" />
              <path d="m5 11 9 9" />
            </svg>
            <span>Clear</span>
          </button>
        </div>

        {/* Caption Note */}
        <p className="text-center text-xs text-[#7E7567] mt-4 leading-relaxed">
          Native German voice. Tinted keys are the four letters English does not have. Z and Y are
          swapped compared to an English keyboard.
        </p>
      </div>

      {/* 30-Letter Reference Table */}
      <div className="w-full max-w-[820px] rounded-[24px] border border-[#E8E2D5] bg-white overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
        <div className="px-6 py-4 border-b border-[#E8E2D5] bg-[#FBF8F2] flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-sm font-extrabold uppercase tracking-[0.08em] text-[#98457A]">
            German Alphabet Reference (30 Letters)
          </h3>
          <span className="text-xs font-medium text-[#7E7567]">Click any row to hear it</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7E9F1]/70 text-[#98457A] text-xs font-extrabold uppercase tracking-wider border-b border-[#E8E2D5]">
              <tr>
                <th className="px-5 py-3">Letter</th>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Sounds like</th>
                <th className="px-5 py-3">Example</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {GERMAN_ALPHABET_DATA.map((item) => {
                const isSpecial = ['Ä', 'Ö', 'Ü', 'ß'].includes(item.letter);
                const isActive = activeKey === item.letter;
                const displayName = item.letter === 'ß' ? 'Eszett' : item.name;
                const displaySoundsLike = item.letter === 'V' ? '"fow"' : item.soundsLike;
                const displayExample =
                  item.letter === 'Y'
                    ? item.example.german
                    : `${item.example.german} (${item.example.english})`;

                return (
                  <tr
                    key={item.letter}
                    onClick={() => handleInputLetter(item)}
                    className={`cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#F7E9F1]/80'
                        : isSpecial
                          ? 'bg-[#FBF8F2]/60 hover:bg-[#F7E9F1]/50'
                          : 'hover:bg-[#FBF8F2]'
                    }`}
                  >
                    <td className="px-5 py-2.5">
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg font-bold text-base ${
                          isActive
                            ? 'bg-[#A9548A] text-white'
                            : isSpecial
                              ? 'bg-[#F7E9F1] text-[#98457A]'
                              : 'bg-[#EFECE6] text-[#201E1B]'
                        }`}
                      >
                        {item.letter}
                      </span>
                    </td>
                    <td className="px-5 py-2.5 font-semibold text-[#201E1B]">{displayName}</td>
                    <td className="px-5 py-2.5 text-[#7E7567]">{displaySoundsLike}</td>
                    <td className="px-5 py-2.5 text-[#201E1B] font-medium">{displayExample}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

type GermanAlphabetWidgetBlocks = { GERMAN_ALPHABET_DATA: GermanAlphabetLetter[] };

/** Loads this lesson's content from the database, then shows the lesson. */
export function GermanAlphabetWidget({
  desktopProps,
}: {
  desktopProps?: DesktopAlphabetWidgetProps;
} = {}) {
  return (
    <LessonContentGate<GermanAlphabetWidgetBlocks> course="german-lab" lessonKey="01__01_Alphabet_and_Pronunciation">
      {(content) => <GermanAlphabetWidgetContent content={content} desktopProps={desktopProps} />}
    </LessonContentGate>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { LessonContentGate } from './content/LessonContentGate';

interface NumberRow {
  num: string;
  german: string;
  note?: string;
  audio: string;
}

// NUMBERS_0_10: lesson content, now loaded from the database (block "NUMBERS_0_10").
// The original constant is kept on this computer in content-source/GermanNumbersLessonView.content.ts (not in git).

// NUMBERS_11_19: lesson content, now loaded from the database (block "NUMBERS_11_19").
// The original constant is kept on this computer in content-source/GermanNumbersLessonView.content.ts (not in git).

// NUMBERS_TENS: lesson content, now loaded from the database (block "NUMBERS_TENS").
// The original constant is kept on this computer in content-source/GermanNumbersLessonView.content.ts (not in git).

// NUMBERS_COMPOUND: lesson content, now loaded from the database (block "NUMBERS_COMPOUND").
// The original constant is kept on this computer in content-source/GermanNumbersLessonView.content.ts (not in git).

// NUMBERS_HUNDREDS: lesson content, now loaded from the database (block "NUMBERS_HUNDREDS").
// The original constant is kept on this computer in content-source/GermanNumbersLessonView.content.ts (not in git).

// NUMBERS_THOUSANDS: lesson content, now loaded from the database (block "NUMBERS_THOUSANDS").
// The original constant is kept on this computer in content-source/GermanNumbersLessonView.content.ts (not in git).

// NUMBERS_LARGE: lesson content, now loaded from the database (block "NUMBERS_LARGE").
// The original constant is kept on this computer in content-source/GermanNumbersLessonView.content.ts (not in git).

// BASEMENT_ITEMS: lesson content, now loaded from the database (block "BASEMENT_ITEMS").
// The original constant is kept on this computer in content-source/GermanNumbersLessonView.content.ts (not in git).

function PlayTriangleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

function GermanNumbersLessonViewContent({ content }: { content: GermanNumbersLessonViewBlocks }) {
  const { NUMBERS_0_10, NUMBERS_11_19, NUMBERS_TENS, NUMBERS_COMPOUND, NUMBERS_HUNDREDS, NUMBERS_THOUSANDS, NUMBERS_LARGE, BASEMENT_ITEMS } = content;
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [revealedCards, setRevealedCards] = useState<Record<string, boolean>>({});
  const [hiddenImages, setHiddenImages] = useState<Record<string, boolean>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopCurrentAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingId(null);
  }, []);

  useEffect(() => {
    return () => {
      stopCurrentAudio();
    };
  }, [stopCurrentAudio]);

  const playAudio = useCallback(
    async (id: string, fileName: string) => {
      if (playingId === id) {
        stopCurrentAudio();
        return;
      }

      stopCurrentAudio();
      setPlayingId(id);

      const candidates = [
        `./assets/german-numbers/audio/lessons/14/${fileName}`,
        `./assets/german-numbers/audio/14/${fileName}`,
        `./assets/german-numbers/audio/${fileName}`,
        `./assets/audio/lessons/14/${fileName}`,
      ];

      for (const url of candidates) {
        const started = await new Promise<boolean>((resolve) => {
          const audio = new Audio(url);
          audioRef.current = audio;
          audio.onended = () => {
            if (audioRef.current === audio) {
              audioRef.current = null;
              setPlayingId(null);
            }
          };
          audio.onerror = () => {
            if (audioRef.current === audio) {
              audioRef.current = null;
            }
            resolve(false);
          };
          audio
            .play()
            .then(() => resolve(true))
            .catch(() => resolve(false));
        });
        if (started) return;
      }

      window.setTimeout(() => {
        setPlayingId((prev) => (prev === id ? null : prev));
      }, 400);
    },
    [playingId, stopCurrentAudio]
  );

  const toggleFlip = (id: string) => {
    setRevealedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const hideImage = (key: string) => {
    setHiddenImages((prev) => ({ ...prev, [key]: true }));
  };

  const renderNumberTable = (prefix: string, rows: NumberRow[]) => (
    <div className="border border-student-border rounded-md overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-student-border">
      {rows.map((row) => {
        const id = `${prefix}-${row.audio}`;
        const isPlaying = playingId === id;
        return (
          <div
            key={id}
            onClick={() => void playAudio(id, row.audio)}
            className={`flex flex-col sm:flex-row sm:items-center cursor-pointer transition-colors ${
              isPlaying ? 'bg-student-soft' : 'hover:bg-student-soft'
            }`}
          >
            <div className="sm:w-44 px-4 py-3 text-center font-bold text-[#333333] bg-white/40">
              {row.num}
            </div>
            <div className="flex-1 px-4 py-3 font-bold text-student-primary-hover flex items-center gap-3 border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border">
              <button
                type="button"
                aria-label={`Play ${row.german}`}
                className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                  isPlaying
                    ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                    : 'bg-student-primary hover:bg-student-primary-hover'
                }`}
              >
                <PlayTriangleIcon />
              </button>
              <div>
                <span>{row.german}</span>
                {row.note && (
                  <span className="block text-[13px] font-normal text-[#7b786f] mt-0.5">
                    {row.note}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="w-full max-w-[880px] mx-auto space-y-6 text-[#333333]">
      <div className="rounded-xl border border-student-border bg-white px-6 py-8 sm:px-12 sm:py-11 shadow-card space-y-6">
        {/* Title & Subhead */}
        <div className="text-center space-y-2.5">
          <span className="inline-block rounded bg-student-primary px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
            Lesson · Numbers, Dates &amp; Time
          </span>
          <h1 className="text-3xl sm:text-[2.2rem] font-bold text-student-primary-hover leading-tight">
            German numbers
          </h1>
          <p className="text-base sm:text-lg text-student-muted max-w-[700px] mx-auto">
            We learn to count from zero to a billion in German (and Jens tries to sell Oma&apos;s
            junk)
          </p>
        </div>

        {/* Hero illustration */}
        {!hiddenImages['hero'] && (
          <div className="text-center py-2">
            <img
              src="./assets/german-numbers/images/jenssells.png"
              alt="Jens with a bicycle with a price tag on it"
              onError={() => hideImage('hero')}
              className="max-w-full h-auto max-h-[350px] inline-block rounded-md"
            />
          </div>
        )}

        {/* Bratwurst Callout */}
        <div
          className="rounded-lg border border-[#92ac49] px-6 py-5 bg-[#a3bf57]/45 bg-no-repeat bg-[right_16px_center] bg-[length:90px_auto]"
          style={{
            backgroundImage: hiddenImages['brat']
              ? undefined
              : "url('./assets/german-greetings/images/brat.png')",
          }}
        >
          <h4 className="text-lg font-bold text-[#233010] mb-2">
            Hold onto your Bratwürste, you&apos;re about to learn...
          </h4>
          <ul className="list-disc ml-5 text-[#2b3815] font-semibold space-y-1 text-sm sm:text-base">
            <li>German numbers!</li>
            <li>How to count from one to one billion in German</li>
            <li>How to ask someone how old they are, and how to say how old you are</li>
            <li>Vocabulary for the junk that Jens found in Oma&apos;s basement</li>
          </ul>
        </div>

        {/* Intro narrative */}
        <div className="space-y-3.5 text-[16px] leading-[1.65] text-student-ink">
          <p>It’s official—Jens is in love.</p>
          <p>
            He doesn&apos;t want his Julia to find out how <em>dead broke</em> he is, so he’s
            decided to sell some of the junk from Oma&apos;s basement to make some extra money.
          </p>
          <p>
            Before you can help Jens out with this noble task, you’re going to need to know basic
            German numbers.
          </p>
        </div>

        {/* 0 - 10 */}
        <section className="space-y-4 pt-2">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5 text-center">
            German numbers: 0 - 10
          </h3>
          {renderNumberTable('n0', NUMBERS_0_10)}
        </section>

        {/* 11 - 19 */}
        <section className="space-y-4 pt-3">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5 text-center">
            German numbers: 11 - 19
          </h3>
          <p className="text-student-ink">
            Eleven and twelve are funny, but 13–19 are easy to remember. It’s the base number plus{' '}
            <strong>zehn</strong>, which means 10. Makes total sense, right?
          </p>
          {renderNumberTable('n11', NUMBERS_11_19)}
        </section>

        {/* Multiples of 10 */}
        <section className="space-y-4 pt-3">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5 text-center">
            German numbers: Multiples of 10
          </h3>
          <p className="text-student-ink">
            The numbers 20, 30, 40, etc. also follow a pattern. They all end in <em>–zig</em>,
            except 30, which ends in -<em>ßig</em>. Still not too difficult, right?
          </p>
          {renderNumberTable('ntens', NUMBERS_TENS)}
        </section>

        {/* 21, 22 etc */}
        <section className="space-y-4 pt-3">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5 text-center">
            Where it gets strange: 21, 22 etc
          </h3>
          <p className="text-student-ink">
            And now this is where the German language starts to mess with your brain.
          </p>
          <p className="text-student-ink">
            If you are an English speaker, you are probably used to saying “twenty one.” However,
            in German, they switch the order and say “one and twenty.” They also run all of it
            together as one giant word.
          </p>
          <p className="text-student-ink">
            Luckily it&apos;s not hard to get the hang of. Here are some examples:
          </p>

          <div className="border border-student-border rounded-md overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-student-border">
            {NUMBERS_COMPOUND.map((row) => {
              const id = `cmp-${row.audio}`;
              const isPlaying = playingId === id;
              return (
                <div
                  key={id}
                  onClick={() => void playAudio(id, row.audio)}
                  className={`flex flex-col sm:flex-row sm:items-center cursor-pointer transition-colors ${
                    isPlaying ? 'bg-student-soft' : 'hover:bg-student-soft'
                  }`}
                >
                  <div className="sm:w-28 px-4 py-3 text-center font-bold text-[#333333] bg-white/40">
                    {row.num}
                  </div>
                  <div className="flex-1 px-4 py-3 text-sm text-student-ink border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border">
                    <div>{row.formula}</div>
                    <div className="italic text-student-muted">{row.literal}</div>
                  </div>
                  <div className="flex-1 px-4 py-3 font-bold text-student-primary-hover flex items-center gap-3 border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border">
                    <button
                      type="button"
                      aria-label={`Play ${row.german}`}
                      className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                        isPlaying
                          ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                          : 'bg-student-primary hover:bg-student-primary-hover'
                      }`}
                    >
                      <PlayTriangleIcon />
                    </button>
                    <span>{row.german}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Hundreds & Thousands */}
        <section className="space-y-4 pt-3">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5 text-center">
            Back to easy: The hundreds
          </h3>
          <p className="text-student-ink">
            After that, it gets easier again because it’s a lot like English.
          </p>
          {renderNumberTable('nhund', NUMBERS_HUNDREDS)}

          <p className="text-student-ink pt-2">And the thousands follow the same pattern.</p>
          {renderNumberTable('nthou', NUMBERS_THOUSANDS)}
        </section>

        {/* Stringing them together */}
        <section className="space-y-4 pt-3">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5 text-center">
            Stringing them together
          </h3>
          <p className="text-student-ink">
            As the numbers keep getting more complex, German speakers just keep stringing them
            together to make longer and longer words, until eventually our fingers go numb from
            writing.
          </p>

          {renderNumberTable('nstr', [
            { num: '202', german: 'zweihundertzwei', audio: '47.mp3' },
            { num: '3627', german: 'dreitausendsechshundert siebenundzwanzig', audio: '49.mp3' },
          ])}

          <p className="text-sm text-[#7b786f]">
            (Note: I&apos;ve put a space in that number so that it&apos;ll fit on your screen!)
          </p>
          <p className="text-student-ink">
            There&apos;s a bit of an exception when you&apos;re talking about years. Instead of
            saying something like <em>&quot;one thousand, eight hundred&quot;</em> for 1800, you
            say <em>&quot;eighteen hundred&quot;</em>.
          </p>

          {renderNumberTable('nyear', [
            {
              num: '1864',
              german: 'achtzehnhundertvierundsechzig',
              note: '(literally eighteen-hundred four and sixty)',
              audio: '50.mp3',
            },
          ])}
        </section>

        {/* 10,000 - 1,000,000,000 */}
        <section className="space-y-4 pt-3">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5 text-center">
            Numbers 10,000 — 1,000,000,000
          </h3>
          <p className="text-student-ink">
            Oh yes, and in case you are planning to go to Germany to make some serious cash, you
            should probably know these numbers:
          </p>
          {renderNumberTable('nlarge', NUMBERS_LARGE)}
        </section>

        {/* Jens sells his (and Oma's) stuff */}
        <section className="space-y-4 pt-3">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5 text-center">
            Jens sells his (and Oma&apos;s) stuff
          </h3>
          <p className="text-student-ink">
            Now that you know the numbers, it&apos;s time to see what Jens has found to sell.
          </p>
          <p className="text-student-ink">
            Here&apos;s a list of the sellable items Jens found in Oma&apos;s basement. See if you
            can guess what the item is, and how many of them Jens found. Then click to see if you
            got it right.
          </p>

          <div className="space-y-4">
            {BASEMENT_ITEMS.map((item) => {
              const isPlaying = playingId === item.id;
              const isRevealed = !!revealedCards[item.id];
              return (
                <div
                  key={item.id}
                  className="bg-[#fafbf6] border border-student-border rounded-lg p-5 flex flex-col sm:flex-row-reverse gap-5 items-center"
                >
                  {!hiddenImages[item.id] && (
                    <div className="w-full sm:w-[200px] shrink-0 text-center">
                      <img
                        src={item.img}
                        alt={item.alt}
                        onError={() => hideImage(item.id)}
                        className="max-h-[160px] w-auto mx-auto object-contain"
                      />
                    </div>
                  )}

                  <div className="flex-1 w-full space-y-2.5">
                    <div
                      onClick={() => void playAudio(item.id, item.audio)}
                      className={`flex items-center gap-3 px-4 py-3 border border-student-border rounded-md cursor-pointer transition-colors ${
                        isPlaying ? 'bg-student-soft' : 'bg-white hover:bg-student-soft'
                      }`}
                    >
                      <button
                        type="button"
                        aria-label={`Play ${item.german}`}
                        className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                          isPlaying
                            ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                            : 'bg-student-primary hover:bg-student-primary-hover'
                        }`}
                      >
                        <PlayTriangleIcon />
                      </button>
                      <span className="font-bold text-student-primary-hover">{item.german}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFlip(item.id)}
                      className="relative w-full text-left rounded-md min-h-[48px] bg-white border border-student-border px-4 py-2.5 cursor-pointer overflow-hidden transition-colors hover:bg-[#fcfdf9]"
                    >
                      <span className="text-sm italic text-student-muted">{item.english}</span>
                      {!isRevealed && (
                        <span className="absolute inset-0 bg-[#f1f5e8] hover:bg-[#e6eed6] border-2 border-dashed border-student-primary rounded-md text-[#556c1d] font-semibold text-sm flex items-center justify-center px-4 text-center">
                          Click for the translation
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-student-ink pt-2">
            That should help Jens pay for at least another couple of dates at McDonalds with Julia,
            don&apos;t you think?
          </p>
        </section>

        {/* How to say your age */}
        <section className="space-y-4 pt-3">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5 text-center">
            How to say your age
          </h3>
          <p className="text-student-ink">
            Finally, let’s give you a very practical reason to learn numbers…. Quick! How old are
            you?
          </p>

          <div className="border border-student-border rounded-md overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-student-border">
            <div
              onClick={() => void playAudio('age-67', '67.mp3')}
              className={`flex flex-col sm:flex-row sm:items-center cursor-pointer transition-colors ${
                playingId === 'age-67' ? 'bg-student-soft' : 'hover:bg-student-soft'
              }`}
            >
              <div className="flex-1 px-4 py-3 font-bold text-student-primary-hover flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Play Wie alt bist du?"
                  className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                    playingId === 'age-67'
                      ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                      : 'bg-student-primary hover:bg-student-primary-hover'
                  }`}
                >
                  <PlayTriangleIcon />
                </button>
                <span>Wie alt bist du?</span>
              </div>
              <div className="flex-1 px-4 py-3 text-student-muted italic border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border bg-white/40">
                How old are you?
              </div>
            </div>

            <div
              onClick={() => void playAudio('age-68', '68.mp3')}
              className={`flex flex-col sm:flex-row sm:items-center cursor-pointer transition-colors ${
                playingId === 'age-68' ? 'bg-student-soft' : 'hover:bg-student-soft'
              }`}
            >
              <div className="flex-1 px-4 py-3 font-bold text-student-primary-hover flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Play Ich bin vierundzwanzig Jahre alt."
                  className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                    playingId === 'age-68'
                      ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                      : 'bg-student-primary hover:bg-student-primary-hover'
                  }`}
                >
                  <PlayTriangleIcon />
                </button>
                <span>
                  Ich bin <span className="border-b-2 border-[#555555] pb-px">vierundzwanzig</span>{' '}
                  Jahre alt.
                </span>
              </div>
              <div className="flex-1 px-4 py-3 text-student-muted italic border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border bg-white/40">
                I&apos;m 24 years old.
              </div>
            </div>
          </div>

          <p className="text-student-ink">Your turn! Wie alt bist du?</p>
          <div className="text-center text-base font-bold text-[#233010] py-1">
            Ich bin ______________ Jahre alt.
          </div>
          <p className="text-student-ink">Oh my! You&apos;re practically a grown-up! :)</p>
        </section>
      </div>
    </div>
  );
}

type GermanNumbersLessonViewBlocks = { NUMBERS_0_10: NumberRow[] } & { NUMBERS_11_19: NumberRow[] } & { NUMBERS_TENS: NumberRow[] } & { NUMBERS_COMPOUND: { num: string; formula: string; literal: string; german: string; audio: string; }[] } & { NUMBERS_HUNDREDS: NumberRow[] } & { NUMBERS_THOUSANDS: NumberRow[] } & { NUMBERS_LARGE: NumberRow[] } & { BASEMENT_ITEMS: { id: string; img: string; alt: string; german: string; english: string; audio: string; }[] };

/** Loads this lesson's content from the database, then shows the lesson. */
export function GermanNumbersLessonView() {
  return (
    <LessonContentGate<GermanNumbersLessonViewBlocks> course="german-lab" lessonKey="01__04_Numbers_Dates_and_Time">
      {(content) => <GermanNumbersLessonViewContent content={content} />}
    </LessonContentGate>
  );
}

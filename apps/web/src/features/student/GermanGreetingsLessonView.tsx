import { useCallback, useEffect, useRef, useState } from 'react';
import { LessonContentGate } from './content/LessonContentGate';

interface VocabRowItem {
  id: string;
  german: string;
  english: string;
  note?: string;
  audio: string;
}

// GREETINGS_ROWS: lesson content, now loaded from the database (block "GREETINGS_ROWS").
// The original constant is kept on this computer in content-source/GermanGreetingsLessonView.content.ts (not in git).

// SHORTENED_GREETINGS: lesson content, now loaded from the database (block "SHORTENED_GREETINGS").
// The original constant is kept on this computer in content-source/GermanGreetingsLessonView.content.ts (not in git).

// YES_NO_ROWS: lesson content, now loaded from the database (block "YES_NO_ROWS").
// The original constant is kept on this computer in content-source/GermanGreetingsLessonView.content.ts (not in git).

// FOOD_CARDS: lesson content, now loaded from the database (block "FOOD_CARDS").
// The original constant is kept on this computer in content-source/GermanGreetingsLessonView.content.ts (not in git).

// PLEASE_THANK_ROWS: lesson content, now loaded from the database (block "PLEASE_THANK_ROWS").
// The original constant is kept on this computer in content-source/GermanGreetingsLessonView.content.ts (not in git).

function PlayTriangleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

function GermanGreetingsLessonViewContent({ content }: { content: GermanGreetingsLessonViewBlocks }) {
  const { GREETINGS_ROWS, SHORTENED_GREETINGS, YES_NO_ROWS, FOOD_CARDS, PLEASE_THANK_ROWS } = content;
  const [playingId, setPlayingId] = useState<string | null>(null);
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
        `./assets/german-greetings/audio/${fileName}`,
        `./assets/audio/${fileName}`,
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

      // If offline audio file is not placed yet, clear active state gracefully
      window.setTimeout(() => {
        setPlayingId((prev) => (prev === id ? null : prev));
      }, 400);
    },
    [playingId, stopCurrentAudio]
  );

  const hideImage = (key: string) => {
    setHiddenImages((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <div className="w-full max-w-[880px] mx-auto space-y-6 text-[#333333]">
      <div className="rounded-xl border border-student-border bg-white px-6 py-8 sm:px-12 sm:py-11 shadow-card space-y-6">
        {/* Title & Subhead */}
        <div className="text-center space-y-2.5">
          <span className="inline-block rounded bg-student-primary px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
            Lesson · Greetings &amp; Essentials
          </span>
          <h1 className="text-3xl sm:text-[2.2rem] font-bold text-student-primary-hover leading-tight">
            German greetings and essentials
          </h1>
          <p className="text-base sm:text-lg text-student-muted max-w-[680px] mx-auto">
            Greetings, yes and no, please and thank you — the bare minimum you need to survive!
          </p>
        </div>

        {/* Hero illustration: Jens waving on tropical island */}
        {!hiddenImages['hero'] && (
          <div className="text-center py-2">
            <img
              src="./assets/german-greetings/images/jensonisland-happy.png"
              alt="Jens sitting on a tropical island with a bottle of schnapps waving happily."
              onError={() => hideImage('hero')}
              className="max-w-full h-auto max-h-[350px] inline-block rounded-md"
            />
          </div>
        )}

        {/* Callout: Hold onto your Bratwürste */}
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
            <li>Basic greetings</li>
            <li>&quot;Yes&quot; and &quot;no&quot;</li>
            <li>&quot;Please&quot; and &quot;thank you&quot;</li>
          </ul>
        </div>

        {/* Intro narrative */}
        <div className="space-y-3.5 text-[16px] leading-[1.65] text-student-ink">
          <p>
            Now that you&apos;ve met your esteemed tour guide, Jens, it&apos;s time for a
            team-building exercise.
          </p>
          <p>
            Imagine you&apos;re stranded on a desert island with nothing but a bottle of schnapps
            and your new friend, Jens.
          </p>
          <p>
            If you&apos;re going to survive, you&apos;ll need to learn some basic German
            communication skills —{' '}
            <em>
              <strong>schnell!</strong> (fast!)
            </em>
          </p>
          <p className="text-sm text-[#6d6a63] italic">
            (Seriously: These skills will also be handy if you&apos;re heading to a German speaking
            region really soon... if you don&apos;t learn anything else, learn these things!)
          </p>
        </div>

        {/* SECTION 1: German greetings */}
        <section className="space-y-4 pt-3">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5">
            German greetings
          </h3>
          <p className="text-student-ink">
            Click any button or phrase to hear a native German speaker pronounce it:
          </p>

          <div className="border border-student-border rounded-md overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-student-border">
            {GREETINGS_ROWS.map((row) => {
              const isPlaying = playingId === row.id;
              return (
                <div
                  key={row.id}
                  onClick={() => void playAudio(row.id, row.audio)}
                  className={`flex flex-col sm:flex-row sm:items-center cursor-pointer transition-colors ${
                    isPlaying ? 'bg-student-soft' : 'hover:bg-student-soft'
                  }`}
                >
                  <div className="flex-1 px-4 py-3 font-bold text-student-primary-hover flex items-center gap-3">
                    <button
                      type="button"
                      aria-label={`Play ${row.german}`}
                      className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow transition-transform cursor-pointer ${
                        isPlaying
                          ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                          : 'bg-student-primary hover:bg-student-primary-hover hover:scale-105'
                      }`}
                    >
                      <PlayTriangleIcon />
                    </button>
                    <span>{row.german}</span>
                  </div>
                  <div className="flex-1 px-4 py-3 text-student-muted italic border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border bg-white/40">
                    <span>{row.english}</span>
                    {row.note && (
                      <span className="block text-[13px] text-[#7b786f] not-italic mt-0.5">
                        {row.note}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-student-ink pt-2">
            Germans are all about efficiency, so they often shorten their greetings to a single
            word. Try some of the shortened greetings:
          </p>

          <div className="flex flex-col gap-2 pl-2">
            {SHORTENED_GREETINGS.map((item) => {
              const isPlaying = playingId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void playAudio(item.id, item.audio)}
                  className={`flex items-center gap-3 text-base font-bold text-student-primary-hover px-3 py-1.5 rounded-md w-fit transition-colors cursor-pointer ${
                    isPlaying ? 'bg-student-soft' : 'hover:bg-[#edf3dc]'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow ${
                      isPlaying ? 'bg-student-primary-hover ring-4 ring-student-primary/40' : 'bg-student-primary'
                    }`}
                  >
                    <PlayTriangleIcon />
                  </span>
                  <span>{item.text}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* SECTION 2: "Yes" and "No" */}
        <section className="space-y-4 pt-4">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5">
            &quot;Yes&quot; and &quot;No&quot;
          </h3>
          <p className="text-student-ink">
            After you and Jens say hello to each other, you&apos;re going to have to work out some
            logistics for survival. For that, you&apos;ll probably need these important little
            words:
          </p>

          <div className="border border-student-border rounded-md overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-student-border">
            {YES_NO_ROWS.map((row) => {
              const isPlaying = playingId === row.id;
              return (
                <div
                  key={row.id}
                  onClick={() => void playAudio(row.id, row.audio)}
                  className={`flex flex-col sm:flex-row sm:items-center cursor-pointer transition-colors ${
                    isPlaying ? 'bg-student-soft' : 'hover:bg-student-soft'
                  }`}
                >
                  <div className="flex-1 px-4 py-3 font-bold text-student-primary-hover flex items-center gap-3">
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
                  <div className="flex-1 px-4 py-3 text-student-muted italic border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border bg-white/40">
                    {row.english}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-student-ink">
            You can get pretty far with just these few words. For instance, you can use them to
            stop Jens from trying to eat something he shouldn&apos;t.
          </p>
          <p className="text-student-ink">Jens is going to ask you the following question:</p>

          {/* Jens Question Audio Box */}
          <div
            onClick={() => void playAudio('20', '20.mp3')}
            className={`border-2 border-student-primary rounded-lg px-5 py-4 flex items-center justify-between gap-4 cursor-pointer transition-colors ${
              playingId === '20' ? 'bg-[#e2ecc6]' : 'bg-[#edf3dc]'
            }`}
          >
            <div>
              <div className="text-xl font-bold text-[#233010]">Ist das Essen?</div>
              <div className="text-sm italic text-student-muted">Is this food?</div>
            </div>
            <button
              type="button"
              aria-label="Play Ist das Essen"
              className={`w-9 h-9 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                playingId === '20'
                  ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                  : 'bg-student-primary hover:bg-student-primary-hover'
              }`}
            >
              <PlayTriangleIcon />
            </button>
          </div>

          <p className="text-student-ink">
            Have a quick think about what your answer would be: <em>ja</em>, <em>nein</em> or{' '}
            <em>vielleicht</em>. Then listen to our suggestion. Do you agree with us?
          </p>

          {/* Interactive Food Game Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {FOOD_CARDS.map((card) => {
              const isPlaying = playingId === card.id;
              return (
                <div
                  key={card.id}
                  className="bg-white border border-student-border rounded-lg p-5 text-center shadow-card flex flex-col items-center justify-between hover:border-student-primary transition-all"
                >
                  {!hiddenImages[card.id] && (
                    <img
                      src={card.img}
                      alt={card.alt}
                      onError={() => hideImage(card.id)}
                      className="h-[120px] w-auto object-contain mb-3.5"
                    />
                  )}
                  <div className="font-bold text-student-primary-hover text-lg mb-1.5">Ist das Essen?</div>
                  <div className="text-sm text-student-muted mb-3">We suggest you say:</div>
                  <button
                    type="button"
                    onClick={() => void playAudio(card.id, card.audio)}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <span
                      className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow ${
                        isPlaying
                          ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                          : 'bg-student-primary hover:bg-student-primary-hover'
                      }`}
                    >
                      <PlayTriangleIcon />
                    </span>
                    <span className="font-bold text-base text-student-primary-hover px-2.5 py-1 bg-[#eef4db] rounded">
                      {card.answer}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: "Please" and "Thank you" */}
        <section className="space-y-4 pt-4">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5">
            &quot;Please&quot; and &quot;Thank you&quot;
          </h3>
          <p className="text-student-ink">
            You never know how long you&apos;re going to be stuck with Jens in this imaginary island
            scenario, so it&apos;s best to be polite. For that, you&apos;re going to need these
            words:
          </p>

          <div className="border border-student-border rounded-md overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-student-border">
            {PLEASE_THANK_ROWS.map((row) => {
              const isPlaying = playingId === row.id;
              return (
                <div
                  key={row.id}
                  onClick={() => void playAudio(row.id, row.audio)}
                  className={`flex flex-col sm:flex-row sm:items-center cursor-pointer transition-colors ${
                    isPlaying ? 'bg-student-soft' : 'hover:bg-student-soft'
                  }`}
                >
                  <div className="flex-1 px-4 py-3 font-bold text-student-primary-hover flex items-center gap-3">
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
                  <div className="flex-1 px-4 py-3 text-student-muted italic border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border bg-white/40">
                    <span>{row.english}</span>
                    {row.note && (
                      <span className="block text-[13px] text-[#7b786f] not-italic mt-0.5">
                        {row.note}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-student-ink">
            The word <strong>bitte</strong> <em>(please)</em> can appear in multiple places in a
            German sentence, just like English:
          </p>

          <div className="bg-[#fafbf5] border border-student-border rounded-md py-3.5 px-5 text-center text-base space-y-1">
            <div>
              <strong>Can you</strong>{' '}
              <em>
                <span className="border-b-2 border-[#555555] pb-px font-bold">please</span>
              </em>{' '}
              <strong>sit down?</strong>
            </div>
            <div>
              <em>
                <span className="border-b-2 border-[#555555] pb-px font-bold">Please</span>
              </em>{' '}
              <strong>sit down.</strong>
            </div>
            <div>
              <strong>Sit down</strong>{' '}
              <em>
                <span className="border-b-2 border-[#555555] pb-px font-bold">please</span>
              </em>
              .
            </div>
          </div>

          <p className="text-student-ink">
            However, in German, the most common place to put the word <strong>bitte</strong> is in
            the middle of the sentence.
          </p>

          <div className="border border-student-border rounded-md overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-student-border">
            <div
              onClick={() => void playAudio('15', '15.mp3')}
              className={`flex flex-col sm:flex-row sm:items-center cursor-pointer transition-colors ${
                playingId === '15' ? 'bg-student-soft' : 'hover:bg-student-soft'
              }`}
            >
              <div className="flex-1 px-4 py-3 font-bold text-student-primary-hover flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Play Finde bitte die Kokosnüsse"
                  className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                    playingId === '15'
                      ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                      : 'bg-student-primary hover:bg-student-primary-hover'
                  }`}
                >
                  <PlayTriangleIcon />
                </button>
                <span>
                  Finde <span className="border-b-2 border-[#555555] pb-px">bitte</span> die
                  Kokosnüsse.
                </span>
              </div>
              <div className="flex-1 px-4 py-3 text-student-muted italic border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border bg-white/40">
                Find (please) the coconuts.
              </div>
            </div>

            <div
              onClick={() => void playAudio('16', '16.mp3')}
              className={`flex flex-col sm:flex-row sm:items-center cursor-pointer transition-colors ${
                playingId === '16' ? 'bg-student-soft' : 'hover:bg-student-soft'
              }`}
            >
              <div className="flex-1 px-4 py-3 font-bold text-student-primary-hover flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Play Fahr bitte das Boot"
                  className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                    playingId === '16'
                      ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                      : 'bg-student-primary hover:bg-student-primary-hover'
                  }`}
                >
                  <PlayTriangleIcon />
                </button>
                <span>
                  Fahr <span className="border-b-2 border-[#555555] pb-px">bitte</span> das Boot.
                </span>
              </div>
              <div className="flex-1 px-4 py-3 text-student-muted italic border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border bg-white/40">
                Drive (please) the boat.
              </div>
            </div>
          </div>

          {/* Jens Climbing Tree Illustration */}
          {!hiddenImages['climb'] && (
            <div className="text-center pt-4">
              <img
                src="./assets/german-greetings/images/jensclimbstree.png"
                alt="Jens climbing a palm tree trying to get a coconut. He looks worried."
                onError={() => hideImage('climb')}
                className="max-w-full h-auto max-h-[350px] inline-block rounded-md"
              />
            </div>
          )}

          <p className="text-student-ink">
            It&apos;s good to know how to sound polite during a conversation. However, after a few
            days on the island, Jens might not be around to converse with if he doesn&apos;t learn
            some survival skills…fast!
          </p>
        </section>
      </div>
    </div>
  );
}

type GermanGreetingsLessonViewBlocks = { GREETINGS_ROWS: VocabRowItem[] } & { SHORTENED_GREETINGS: { id: string; text: string; audio: string; }[] } & { YES_NO_ROWS: VocabRowItem[] } & { FOOD_CARDS: { id: string; img: string; alt: string; answer: string; audio: string; }[] } & { PLEASE_THANK_ROWS: VocabRowItem[] };

/** Loads this lesson's content from the database, then shows the lesson. */
export function GermanGreetingsLessonView() {
  return (
    <LessonContentGate<GermanGreetingsLessonViewBlocks> course="german-lab" lessonKey="01__02_Greetings_and_Basic_Expressions">
      {(content) => <GermanGreetingsLessonViewContent content={content} />}
    </LessonContentGate>
  );
}

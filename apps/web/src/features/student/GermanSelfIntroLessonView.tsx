import { useCallback, useEffect, useRef, useState } from 'react';
import { LessonContentGate } from './content/LessonContentGate';

interface VerbRow {
  id: string;
  englishPre: string;
  englishUnderlined?: string;
  englishPost?: string;
  germanPre: string;
  germanUnderlined: string;
  audio: string;
}

interface GernExampleRow {
  id: string;
  verb: string;
  verbEnglish: string;
  verbAudio: string;
  sentencePre: string;
  sentencePost: string;
  sentenceEnglish: string;
  sentenceAudio: string;
}

interface FlipAudioItem {
  id: string;
  german: string;
  audio: string;
  prompt: string;
  revealVerdict?: string;
  revealText: string;
}

// SEIN_ROWS: lesson content, now loaded from the database (block "SEIN_ROWS").
// The original constant is kept on this computer in content-source/GermanSelfIntroLessonView.content.ts (not in git).

// HEISSEN_ROWS: lesson content, now loaded from the database (block "HEISSEN_ROWS").
// The original constant is kept on this computer in content-source/GermanSelfIntroLessonView.content.ts (not in git).

// KOMMEN_ROWS: lesson content, now loaded from the database (block "KOMMEN_ROWS").
// The original constant is kept on this computer in content-source/GermanSelfIntroLessonView.content.ts (not in git).

// GERN_EXAMPLES: lesson content, now loaded from the database (block "GERN_EXAMPLES").
// The original constant is kept on this computer in content-source/GermanSelfIntroLessonView.content.ts (not in git).

// JENS_ATTRIBUTES: lesson content, now loaded from the database (block "JENS_ATTRIBUTES").
// The original constant is kept on this computer in content-source/GermanSelfIntroLessonView.content.ts (not in git).

// LADIES_DATES: lesson content, now loaded from the database (block "LADIES_DATES").
// The original constant is kept on this computer in content-source/GermanSelfIntroLessonView.content.ts (not in git).

function PlayTriangleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

function GermanSelfIntroLessonViewContent({ content }: { content: GermanSelfIntroLessonViewBlocks }) {
  const { SEIN_ROWS, HEISSEN_ROWS, KOMMEN_ROWS, GERN_EXAMPLES, JENS_ATTRIBUTES, LADIES_DATES } = content;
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
    async (id: string, relPath: string) => {
      if (playingId === id) {
        stopCurrentAudio();
        return;
      }

      stopCurrentAudio();
      setPlayingId(id);

      const fileOnly = relPath.split('/').pop() || relPath;
      const shortSubpath = relPath.replace(/^lessons\//, '');
      const candidates = [
        `./assets/german-self-intro/audio/${relPath}`,
        `./assets/german-self-intro/audio/${shortSubpath}`,
        `./assets/german-self-intro/audio/${fileOnly}`,
        `./assets/audio/${relPath}`,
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

  const renderVerbTable = (rows: VerbRow[]) => (
    <div className="border border-student-border rounded-md overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-student-border">
      {rows.map((row) => {
        const isPlaying = playingId === row.id;
        return (
          <div
            key={row.id}
            onClick={() => void playAudio(row.id, row.audio)}
            className={`flex flex-col sm:flex-row sm:items-center cursor-pointer transition-colors ${
              isPlaying ? 'bg-student-soft' : 'hover:bg-student-soft'
            }`}
          >
            <div className="flex-1 px-4 py-3 text-student-muted italic bg-white/40">
              {row.englishPre}
              {row.englishUnderlined && (
                <span className="border-b-2 border-[#555555] pb-px">{row.englishUnderlined}</span>
              )}
              {row.englishPost}
            </div>
            <div className="flex-1 px-4 py-3 font-bold text-student-primary-hover flex items-center gap-3 border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border">
              <button
                type="button"
                aria-label={`Play ${row.germanPre}${row.germanUnderlined}`}
                className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                  isPlaying
                    ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                    : 'bg-student-primary hover:bg-student-primary-hover'
                }`}
              >
                <PlayTriangleIcon />
              </button>
              <span>
                {row.germanPre}
                <span className="border-b-2 border-[#555555] pb-px">{row.germanUnderlined}</span>
              </span>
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
            Lesson · Self Introduction
          </span>
          <h1 className="text-3xl sm:text-[2.2rem] font-bold text-student-primary-hover leading-tight">
            Smalltalk! Talking about yourself in German
          </h1>
          <p className="text-base sm:text-lg text-student-muted max-w-[700px] mx-auto">
            How to introduce yourself and talk about your hobbies. (And our friend Jens tries
            speed-dating)
          </p>
        </div>

        {/* Hero illustration */}
        {!hiddenImages['hero'] && (
          <div className="text-center py-2">
            <img
              src="./assets/german-self-intro/images/jensthinksofladies.png"
              alt="Jens thinking about three girls"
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
            <li>How to say where you’re from</li>
            <li>Useful verbs for talking about your interests</li>
            <li>How to say you like to do something</li>
          </ul>
        </div>

        {/* Intro narrative */}
        <div className="space-y-3.5 text-[16px] leading-[1.65] text-student-ink">
          <p>
            Poor Jens. It’s half-way through the summer and he still can’t seem to find a
            girlfriend. So his friend suggests he try a local speed-dating event.
          </p>
          <p>
            He just has to show up, talk to each woman for two minutes, and decide if any of them
            seem like a good match.
          </p>
          <p>
            He decides it’s worth a try, but he’s going to need some help planning what to say.
          </p>
        </div>

        {/* SECTION 1: Important verbs */}
        <section className="space-y-4 pt-2">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5 text-center">
            Important verbs for describing yourself
          </h3>
          <p className="text-student-ink">
            To help Jens prepare for the speed-dating event, you’ll need to remember that essential
            verb for “to be.” We&apos;ve seen it a couple of times already, but here’s a refresher:
          </p>
          <h4 className="text-lg font-bold text-[#233010] text-center">
            Verb: <em>sein</em> (to be)
          </h4>
          {renderVerbTable(SEIN_ROWS)}

          <p className="text-student-ink pt-2">
            It will also be important to know how to tell people your name using the verb{' '}
            <strong>heißen</strong>. Watch out! That&apos;s one of those weird ß characters we
            talked about in our Alphabet &amp; Pronunciation lesson.
          </p>
          <h4 className="text-lg font-bold text-[#233010] text-center">
            Verb: <em>heißen</em> (to be called)
          </h4>
          {renderVerbTable(HEISSEN_ROWS)}

          <p className="text-student-ink pt-2">
            You’ll also need to learn this essential verb for describing where you are from.
          </p>
          <h4 className="text-lg font-bold text-[#233010] text-center">
            Verb: <em>aus kommen</em> (to come from)
          </h4>
          {renderVerbTable(KOMMEN_ROWS)}

          <p className="text-student-ink pt-2">
            Did you see that both <strong>heißen</strong> and <strong>aus kommen</strong> use those
            &quot;normal&quot; verb endings? So those endings should be looking pretty familiar by
            now.
          </p>
        </section>

        {/* SECTION 2: Talking about what you like to do */}
        <section className="space-y-4 pt-4">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5 text-center">
            Talking about what you like to do
          </h3>
          <p className="text-student-ink">
            Jens figures an essential part of speed dating should be talking about what he likes to
            do for fun.
          </p>
          <p className="text-student-ink">
            In German, you say you like to do something by using the word “<strong>gern</strong>.”
            (<strong>Gern</strong> literally means <em>with pleasure</em>. So you say you do things{' '}
            <em>with pleasure</em>. Isn&apos;t that charming?)
          </p>
          <p className="text-student-ink">
            When you use the word <strong>gern</strong>, the sentence is structured like this:
          </p>
          <h5 className="text-center text-base font-bold text-[#233010] py-1">
            <span className="border-b-2 border-[#555555] pb-px">subject</span> +{' '}
            <span className="border-b-2 border-[#555555] pb-px">verb</span> (with the correct verb
            ending) +{' '}
            <em>
              <span className="border-b-2 border-[#555555] pb-px">gern</span>
            </em>
          </h5>
          <p className="text-student-ink">Here are some examples:</p>

          <div className="space-y-3">
            {GERN_EXAMPLES.map((item) => {
              const isVerbPlaying = playingId === `${item.id}-v`;
              const isSentPlaying = playingId === `${item.id}-s`;
              return (
                <div
                  key={item.id}
                  className="border border-student-border rounded-md overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row"
                >
                  <div
                    onClick={() => void playAudio(`${item.id}-v`, item.verbAudio)}
                    className={`flex-1 px-4 py-3 flex items-center gap-3 cursor-pointer transition-colors ${
                      isVerbPlaying ? 'bg-student-soft' : 'hover:bg-student-soft'
                    }`}
                  >
                    <button
                      type="button"
                      aria-label={`Play ${item.verb}`}
                      className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                        isVerbPlaying
                          ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                          : 'bg-student-primary hover:bg-student-primary-hover'
                      }`}
                    >
                      <PlayTriangleIcon />
                    </button>
                    <div>
                      <div className="font-bold text-student-primary-hover">{item.verb}</div>
                      <div className="text-sm text-student-muted italic">{item.verbEnglish}</div>
                    </div>
                  </div>

                  <div
                    onClick={() => void playAudio(`${item.id}-s`, item.sentenceAudio)}
                    className={`flex-1 px-4 py-3 flex items-center gap-3 cursor-pointer border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border transition-colors ${
                      isSentPlaying ? 'bg-student-soft' : 'hover:bg-student-soft'
                    }`}
                  >
                    <button
                      type="button"
                      aria-label={`Play ${item.sentencePre} gern ${item.sentencePost}`}
                      className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                        isSentPlaying
                          ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                          : 'bg-student-primary hover:bg-student-primary-hover'
                      }`}
                    >
                      <PlayTriangleIcon />
                    </button>
                    <div>
                      <div className="font-bold text-student-primary-hover">
                        {item.sentencePre}{' '}
                        <span className="border-b-2 border-[#555555] pb-px">gern</span>
                        {item.sentencePost === '.' ? '.' : ` ${item.sentencePost}`}
                      </div>
                      <div className="text-sm text-student-muted italic">{item.sentenceEnglish}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: Jens picks his most impressive attributes */}
        <section className="space-y-4 pt-4">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5 text-center">
            Jens picks his most impressive attributes
          </h3>
          <p className="text-student-ink">
            Jens has two minutes to impress his speed-dates. Which of these lovely factoids should
            Jens tell the ladies?
          </p>
          <p className="text-student-ink">
            Read each one and then say “<strong>Ja!</strong>” “<strong>Nein!</strong>” or “
            <strong>Vielleicht...</strong>” (“<em>Yes”, “No”</em> or “<em>Maybe...”</em>) to help
            Jens figure out which of these things he should and should not say.{' '}
            <em>
              (Bonus round: There are some new words here — see if you can guess what they mean
              before you look at the answer!)
            </em>
          </p>

          <div className="bg-[#fafbf6] border border-student-border rounded-lg p-5 flex flex-col md:flex-row-reverse gap-5 items-start">
            {!hiddenImages['tanzegern'] && (
              <div className="w-full md:w-[220px] shrink-0 text-center">
                <img
                  src="./assets/german-self-intro/images/tanzegern.png"
                  alt='Cartoon of Jens dancing and saying "I dance well!"'
                  onError={() => hideImage('tanzegern')}
                  className="max-h-[260px] w-auto mx-auto rounded-lg shadow-xs"
                />
              </div>
            )}

            <div className="flex-1 w-full space-y-3">
              {JENS_ATTRIBUTES.map((item) => {
                const isPlaying = playingId === item.id;
                const isRevealed = !!revealedCards[item.id];
                return (
                  <div key={item.id} className="space-y-1.5">
                    <div
                      onClick={() => void playAudio(item.id, item.audio)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 border border-student-border rounded-md cursor-pointer transition-colors ${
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
                      <span className="text-sm text-student-ink">
                        {item.revealVerdict && <strong>{item.revealVerdict} </strong>}
                        {item.revealText}
                      </span>
                      {!isRevealed && (
                        <span className="absolute inset-0 bg-[#f1f5e8] hover:bg-[#e6eed6] border-2 border-dashed border-student-primary rounded-md text-[#556c1d] font-semibold text-sm flex items-center justify-center px-4 text-center">
                          {item.prompt}
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-student-ink">
            Great! Now that Jens has figured out his spiel, he just has to show up and try not to
            make a fool out of himself. (Come on Jens, we’re cheering for you!)
          </p>
        </section>

        {/* SECTION 4: Time to meet the ladies! */}
        <section className="space-y-5 pt-4">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5 text-center">
            Time to meet the ladies!
          </h3>
          <p className="text-student-ink">
            It&apos;s time to hear what Jens&apos;s speed-dates have to say about themselves! Listen
            to each one and help Jens decide if any of them seem like a good match.
          </p>

          {LADIES_DATES.map((lady) => (
            <div
              key={lady.id}
              className="bg-[#fafbf6] border border-student-border rounded-lg p-5 flex flex-col md:flex-row-reverse gap-5 items-start"
            >
              {!hiddenImages[lady.id] && (
                <div className="w-full md:w-[220px] shrink-0 text-center">
                  <img
                    src={lady.image}
                    alt={lady.alt}
                    onError={() => hideImage(lady.id)}
                    className="max-h-[260px] w-auto mx-auto rounded-lg shadow-xs"
                  />
                </div>
              )}

              <div className="flex-1 w-full space-y-3">
                {lady.lines.map((line) => {
                  const isPlaying = playingId === line.id;
                  const isRevealed = !!revealedCards[line.id];
                  return (
                    <div key={line.id} className="space-y-1.5">
                      <div
                        onClick={() => void playAudio(line.id, line.audio)}
                        className={`flex items-center gap-3 px-3.5 py-2.5 border border-student-border rounded-md cursor-pointer transition-colors ${
                          isPlaying ? 'bg-student-soft' : 'bg-white hover:bg-student-soft'
                        }`}
                      >
                        <button
                          type="button"
                          aria-label={`Play ${line.german}`}
                          className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                            isPlaying
                              ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                              : 'bg-student-primary hover:bg-student-primary-hover'
                          }`}
                        >
                          <PlayTriangleIcon />
                        </button>
                        <span className="font-bold text-student-primary-hover">{line.german}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleFlip(line.id)}
                        className="relative w-full text-left rounded-md min-h-[46px] bg-white border border-student-border px-4 py-2.5 cursor-pointer overflow-hidden transition-colors hover:bg-[#fcfdf9]"
                      >
                        <span className="text-sm italic text-student-muted">{line.revealText}</span>
                        {!isRevealed && (
                          <span className="absolute inset-0 bg-[#f1f5e8] hover:bg-[#e6eed6] border-2 border-dashed border-student-primary rounded-md text-[#556c1d] font-semibold text-sm flex items-center justify-center px-4 text-center">
                            {line.prompt}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <p className="text-student-ink">
            So what do you think? Should Jens go for the rich cat lady, the friendly chess player,
            or the sports fanatic? Or none of the above?
          </p>
        </section>
      </div>
    </div>
  );
}

type GermanSelfIntroLessonViewBlocks = { SEIN_ROWS: VerbRow[] } & { HEISSEN_ROWS: VerbRow[] } & { KOMMEN_ROWS: VerbRow[] } & { GERN_EXAMPLES: GernExampleRow[] } & { JENS_ATTRIBUTES: FlipAudioItem[] } & { LADIES_DATES: Array<{
  id: string;
  name: string;
  image: string;
  alt: string;
  lines: FlipAudioItem[];
}> };

/** Loads this lesson's content from the database, then shows the lesson. */
export function GermanSelfIntroLessonView() {
  return (
    <LessonContentGate<GermanSelfIntroLessonViewBlocks> course="german-lab" lessonKey="01__03_Self_Introduction">
      {(content) => <GermanSelfIntroLessonViewContent content={content} />}
    </LessonContentGate>
  );
}

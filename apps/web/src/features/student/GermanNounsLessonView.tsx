import { useCallback, useEffect, useRef, useState } from 'react';
import { LessonContentGate } from './content/LessonContentGate';

interface NounCardItem {
  id: string;
  img: string;
  alt: string;
  article: string;
  noun: string;
  english: string;
  audio: string;
}

interface PluralRowItem {
  id: string;
  english: string;
  singular: string;
  singularAudio: string;
  pluralPre: string;
  pluralHighlight?: string;
  pluralMid?: string;
  pluralHighlight2?: string;
  pluralAudio: string;
}

// GENDER_INTRO_ROWS: lesson content, now loaded from the database (block "GENDER_INTRO_ROWS").
// The original constant is kept on this computer in content-source/GermanNounsLessonView.content.ts (not in git).

// MASCULINE_CARDS: lesson content, now loaded from the database (block "MASCULINE_CARDS").
// The original constant is kept on this computer in content-source/GermanNounsLessonView.content.ts (not in git).

// FEMININE_CARDS: lesson content, now loaded from the database (block "FEMININE_CARDS").
// The original constant is kept on this computer in content-source/GermanNounsLessonView.content.ts (not in git).

// NEUTRAL_CARDS: lesson content, now loaded from the database (block "NEUTRAL_CARDS").
// The original constant is kept on this computer in content-source/GermanNounsLessonView.content.ts (not in git).

// PLURAL_CARDS: lesson content, now loaded from the database (block "PLURAL_CARDS").
// The original constant is kept on this computer in content-source/GermanNounsLessonView.content.ts (not in git).

// PLURAL_GROUPS: lesson content, now loaded from the database (block "PLURAL_GROUPS").
// The original constant is kept on this computer in content-source/GermanNounsLessonView.content.ts (not in git).

function PlayTriangleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

function GermanNounsLessonViewContent({ content }: { content: GermanNounsLessonViewBlocks }) {
  const { GENDER_INTRO_ROWS, MASCULINE_CARDS, FEMININE_CARDS, NEUTRAL_CARDS, PLURAL_CARDS, PLURAL_GROUPS } = content;
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [partyRevealed, setPartyRevealed] = useState<boolean>(false);
  const [hiddenImages, setHiddenImages] = useState<Record<string, boolean>>({});
  const [imgFallbacks, setImgFallbacks] = useState<Record<string, boolean>>({});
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
        `./assets/german-nouns/audio/${relPath}`,
        `./assets/german-nouns/audio/${shortSubpath}`,
        `./assets/german-nouns/audio/${fileOnly}`,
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

  const handleImgError = (key: string) => {
    if (!imgFallbacks[key]) {
      setImgFallbacks((prev) => ({ ...prev, [key]: true }));
    } else {
      setHiddenImages((prev) => ({ ...prev, [key]: true }));
    }
  };

  const getImgSrc = (key: string, file: string) =>
    imgFallbacks[key]
      ? `./assets/german-numbers/images/${file}`
      : `./assets/german-nouns/images/${file}`;

  const renderNounGrid = (cards: NounCardItem[]) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {cards.map((card) => {
        const isPlaying = playingId === card.id;
        return (
          <div
            key={card.id}
            onClick={() => void playAudio(card.id, card.audio)}
            className={`border border-student-border rounded-lg p-5 text-center cursor-pointer transition-colors flex flex-col items-center justify-between gap-3 ${
              isPlaying ? 'bg-student-soft' : 'bg-white hover:bg-student-soft'
            }`}
          >
            {!hiddenImages[card.id] && (
              <img
                src={getImgSrc(card.id, card.img)}
                alt={card.alt}
                onError={() => handleImgError(card.id)}
                className="h-[130px] max-w-full object-contain"
              />
            )}
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-2.5 font-bold text-student-primary-hover">
                <button
                  type="button"
                  aria-label={`Play ${card.article} ${card.noun}`}
                  className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                    isPlaying
                      ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                      : 'bg-student-primary hover:bg-student-primary-hover'
                  }`}
                >
                  <PlayTriangleIcon />
                </button>
                <span>
                  <span className="border-b-2 border-[#555555] pb-px">{card.article}</span>{' '}
                  {card.noun}
                </span>
              </div>
              <div className="text-sm italic text-student-muted">{card.english}</div>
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
            Lesson · German Nouns &amp; Gender
          </span>
          <h1 className="text-3xl sm:text-[2.2rem] font-bold text-student-primary-hover leading-tight">
            Introduction to German nouns (and nieces)
          </h1>
          <p className="text-base sm:text-lg text-student-muted max-w-[700px] mx-auto">
            German nouns, noun genders, plural nouns, and all the different ways to say &quot;the&quot;.
          </p>
        </div>

        {/* Hero illustration */}
        {!hiddenImages['hero'] && (
          <div className="text-center py-2">
            <img
              src="./assets/german-nouns/images/jensniece.png"
              alt="Cartoon of Jens in the park with his niece, who is excitedly naming all the nouns in the vicinity."
              onError={() => setHiddenImages((prev) => ({ ...prev, hero: true }))}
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
            <li>Capitalization rules</li>
            <li>The three genders of nouns</li>
            <li>Lots of different ways to say &quot;the&quot;— Yay!</li>
          </ul>
        </div>

        {/* Capitalization */}
        <section className="space-y-4 pt-2">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5">
            Capitalization everywhere!
            <br />
            (No, those aren&apos;t typos)
          </h3>
          <p className="text-student-ink">
            You might have noticed something odd about many of the German words you’ve seen—many of
            them start with capital letters.
          </p>
          <p className="text-student-ink">
            That’s because in German, <strong>all nouns are capitalized</strong>. Yep, every{' '}
            <em>person</em>, <em>place</em>, and <em>thing</em> is capitalized. So not only do you
            have to remember to capitalize every sentence and &quot;proper&quot; noun like we do in
            English, you have to capitalize every other <em>thing</em> as well.
          </p>
          <p className="text-student-ink">
            Want to see a cool party trick? (Jens thought this might come in handy the next time you
            want to impress your friends.) Even though you probably don’t know what this sentence
            says, you can identify all the nouns in it.
          </p>
          <p className="text-student-ink italic">
            (Give it a try. Write down the words you think are nouns and then click the sentence to
            check your answer.)
          </p>

          <div className="border border-student-border rounded-md px-5 py-4 text-center bg-[#fafbf6]">
            <h4 className="text-lg font-bold text-[#233010]">
              Es sind vier Stifte und drei Katzen in meiner Tasche.
            </h4>
          </div>

          <button
            type="button"
            onClick={() => setPartyRevealed((v) => !v)}
            className="relative w-full text-center rounded-md min-h-[76px] bg-white border border-student-border px-5 py-4 cursor-pointer overflow-hidden transition-colors hover:bg-[#fcfdf9]"
          >
            <div className="space-y-1">
              <div className="text-lg font-bold text-[#233010]">
                Es sind vier <span className="border-b-2 border-student-primary-hover pb-px">Stifte</span> und
                drei <span className="border-b-2 border-student-primary-hover pb-px">Katzen</span> in meiner{' '}
                <span className="border-b-2 border-student-primary-hover pb-px">Tasche</span>.
              </div>
              <p className="text-sm text-student-muted italic">
                (There are four{' '}
                <strong className="border-b-2 border-student-primary-hover pb-px">pens</strong> and three{' '}
                <strong className="border-b-2 border-student-primary-hover pb-px">cats</strong> in my{' '}
                <strong className="border-b-2 border-student-primary-hover pb-px">bag</strong>.)
              </p>
            </div>
            {!partyRevealed && (
              <span className="absolute inset-0 bg-[#f1f5e8] hover:bg-[#e6eed6] border-2 border-dashed border-student-primary rounded-md text-[#556c1d] font-semibold text-sm flex items-center justify-center px-4">
                Click for the answer
              </span>
            )}
          </button>

          <p className="text-student-ink">
            Not only is this a great party trick, it’s also helpful when you are trying to figure
            out the meaning of a new sentence in German. The capitalization is a helpful clue that
            tells you you’ve encountered a noun.
          </p>
        </section>

        {/* German noun genders */}
        <section className="space-y-4 pt-2">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5">
            German noun genders
          </h3>
          <p className="text-student-ink">
            German nouns have another strange feature that we don’t have in English—every noun
            (person, place, and thing) has been assigned a gender: feminine, masculine, or neutral.
          </p>
          <p className="text-student-ink">
            How do you know the gender of a word? You have to look at the word for <em>“the”</em>{' '}
            that comes before the noun.
          </p>

          <div className="border border-student-border rounded-md overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-student-border">
            {GENDER_INTRO_ROWS.map((row) => {
              const isPlaying = playingId === row.id;
              return (
                <div
                  key={row.id}
                  onClick={() => void playAudio(row.id, row.audio)}
                  className={`flex flex-col sm:flex-row sm:items-center cursor-pointer transition-colors ${
                    isPlaying ? 'bg-student-soft' : 'hover:bg-student-soft'
                  }`}
                >
                  <div className="sm:w-36 px-4 py-3 font-semibold text-student-ink bg-white/40">
                    {row.label}
                  </div>
                  <div className="flex-1 px-4 py-3 font-bold text-student-primary-hover flex items-center gap-3 border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border">
                    <button
                      type="button"
                      aria-label={`Play ${row.article} ${row.noun}`}
                      className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                        isPlaying
                          ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                          : 'bg-student-primary hover:bg-student-primary-hover'
                      }`}
                    >
                      <PlayTriangleIcon />
                    </button>
                    <span>
                      <span className="border-b-2 border-[#555555] pb-px">{row.article}</span>{' '}
                      {row.noun}
                    </span>
                  </div>
                  <div className="flex-1 px-4 py-3 text-student-muted italic border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border bg-white/40">
                    {row.english}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-student-ink">
            Unfortunately, there aren’t too many rules that determine which kinds of words will have
            which genders. The only rule that is always true is that plural nouns (more than one)
            will always use the word “die.”
          </p>
          <p className="text-student-ink">
            For most other words, you just have to memorize the gender when you learn the word.
          </p>
        </section>

        {/* Jens takes his niece to the park */}
        <section className="space-y-5 pt-2">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5">
            Jens takes his niece to the park
          </h3>
          <p className="text-student-ink">
            Poor Jens has been talked into watching his little niece for the afternoon. To keep her
            occupied, he&apos;s taken her to the park.
          </p>
          <p className="text-student-ink">
            Annoyingly for Jens, she’s at that age where she needs to point out everything in sight.
            It’s driving Jens crazy, but it’s a great chance for us to learn the gender of
            everything within a ten-mile radius of Jens and his niece!
          </p>
          <p className="text-student-ink">Get ready. Get set. Go!</p>

          <div className="space-y-3">
            <h4 className="text-lg font-bold text-[#233010] text-center">Masculine nouns: der</h4>
            {renderNounGrid(MASCULINE_CARDS)}
          </div>

          <div className="space-y-3 pt-2">
            <h4 className="text-lg font-bold text-[#233010] text-center">Feminine nouns: die</h4>
            {renderNounGrid(FEMININE_CARDS)}
          </div>

          <div className="space-y-3 pt-2">
            <h4 className="text-lg font-bold text-[#233010] text-center">Neutral nouns: das</h4>
            {renderNounGrid(NEUTRAL_CARDS)}
          </div>

          <div className="space-y-3 pt-2">
            <h4 className="text-lg font-bold text-[#233010] text-center">Plural nouns: die</h4>
            {renderNounGrid(PLURAL_CARDS)}
          </div>
        </section>

        {/* Plural nouns — things get crazy! */}
        <section className="space-y-4 pt-2">
          <h3 className="text-2xl font-bold text-student-primary-hover border-b border-student-border pb-1.5">
            Plural nouns — things get crazy!
          </h3>
          <p className="text-student-ink">
            In English it&apos;s pretty simple to go from having one of something, to having more
            than one. Often all you need to do is add an -s.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-student-border rounded-lg p-5 text-center space-y-2 bg-[#fafbf6]">
              {!hiddenImages['dog'] && (
                <img
                  src="./assets/german-nouns/images/dog.png"
                  alt="A dog"
                  onError={() => setHiddenImages((prev) => ({ ...prev, dog: true }))}
                  className="h-28 w-auto mx-auto object-contain"
                />
              )}
              <div className="font-bold text-student-primary-hover">dog</div>
            </div>
            <div className="border border-student-border rounded-lg p-5 text-center space-y-2 bg-[#fafbf6]">
              {!hiddenImages['dogs'] && (
                <img
                  src="./assets/german-nouns/images/dogs.png"
                  alt="Three dogs"
                  onError={() => setHiddenImages((prev) => ({ ...prev, dogs: true }))}
                  className="h-28 w-auto mx-auto object-contain"
                />
              )}
              <div className="font-bold text-student-primary-hover">
                dog<span className="border-b-2 border-[#555555] pb-px">s</span>
              </div>
            </div>
          </div>

          <p className="text-student-ink">
            There are a few exceptions, of course. Like <em>puppy/pupp<strong>ies</strong></em> and{' '}
            <em>sheep/sheep</em>. But most of the time, the <em>-s</em> will do the job.
          </p>
          <p className="text-student-ink">
            Unfortunately for those of us learning German, this part of the German language is
            crazy. Prepare yourself.
          </p>
          <p className="text-student-ink">
            In German, plural nouns are formed in a ton of different ways. And there&apos;s not
            really any rule to give you a clue which one you should use, so you have to memorize the
            plural form of each noun as you learn it.
          </p>
          <p className="text-student-ink">
            (It’s a good thing that humans have so many brain cells. It’s also a good thing that
            humans invented flashcards! Use them. Seriously.)
          </p>
          <p className="text-student-ink">Here are some of the ways that plurals are formed in German:</p>
          <ul className="list-disc ml-6 space-y-1 text-student-ink">
            <li>
              By adding an ending to the word: <em>–s, –n, –en, –e, –er</em>
            </li>
            <li>
              By changing the vowel in the word to an umlaut vowel (e.g., <em>a</em> to <em>ä</em>)
            </li>
            <li>Or the double-whammy: By changing the vowel AND adding an ending</li>
          </ul>
          <p className="text-student-ink">
            Take a look at these examples, and you&apos;ll see how truly unpredictable it is:
          </p>
          <p className="text-student-ink">
            (Remember that <em>all</em> plurals will use <strong>die</strong> as the{' '}
            <em>&quot;the&quot;</em> word. Don&apos;t let that throw you!)
          </p>

          <div className="space-y-5">
            {PLURAL_GROUPS.map((group) => (
              <div key={group.title + (group.italicSuffix || '')} className="space-y-2.5">
                <h4 className="text-lg font-bold text-[#233010] text-center">
                  {group.title}{' '}
                  {group.italicSuffix && <em className="italic">{group.italicSuffix}</em>}
                </h4>
                <div className="border border-student-border rounded-md overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)] divide-y divide-student-border">
                  {group.rows.map((row) => {
                    const isSingPlaying = playingId === `${row.id}-s`;
                    const isPlurPlaying = playingId === `${row.id}-p`;
                    return (
                      <div key={row.id} className="flex flex-col sm:flex-row sm:items-center">
                        <div className="flex-1 px-4 py-3 text-student-muted italic bg-white/40">
                          {row.english}
                        </div>
                        <div
                          onClick={() => void playAudio(`${row.id}-s`, row.singularAudio)}
                          className={`flex-1 px-4 py-3 font-bold text-student-primary-hover flex items-center gap-3 cursor-pointer border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border transition-colors ${
                            isSingPlaying ? 'bg-student-soft' : 'hover:bg-student-soft'
                          }`}
                        >
                          <button
                            type="button"
                            aria-label={`Play ${row.singular}`}
                            className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                              isSingPlaying
                                ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                                : 'bg-student-primary hover:bg-student-primary-hover'
                            }`}
                          >
                            <PlayTriangleIcon />
                          </button>
                          <span>{row.singular}</span>
                        </div>
                        <div
                          onClick={() => void playAudio(`${row.id}-p`, row.pluralAudio)}
                          className={`flex-1 px-4 py-3 font-bold text-student-primary-hover flex items-center gap-3 cursor-pointer border-t border-dashed border-student-border sm:border-t-0 sm:border-l sm:border-solid sm:border-student-border transition-colors ${
                            isPlurPlaying ? 'bg-student-soft' : 'hover:bg-student-soft'
                          }`}
                        >
                          <button
                            type="button"
                            aria-label={`Play plural ${row.pluralPre}`}
                            className={`w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 shadow cursor-pointer ${
                              isPlurPlaying
                                ? 'bg-student-primary-hover ring-4 ring-student-primary/40'
                                : 'bg-student-primary hover:bg-student-primary-hover'
                            }`}
                          >
                            <PlayTriangleIcon />
                          </button>
                          <span>
                            {row.pluralPre}
                            {row.pluralHighlight && (
                              <span className="border-b-2 border-[#555555] pb-px">
                                {row.pluralHighlight}
                              </span>
                            )}
                            {row.pluralMid}
                            {row.pluralHighlight2 && (
                              <span className="border-b-2 border-[#555555] pb-px">
                                {row.pluralHighlight2}
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <p className="text-student-ink pt-2">
            Got all that? (Probably not. So use flashcards and make Jens proud!) Also, any good
            German dictionary will tell you the plural of the word when you look it up.
          </p>
        </section>
      </div>
    </div>
  );
}

type GermanNounsLessonViewBlocks = { GENDER_INTRO_ROWS: { id: string; label: string; article: string; noun: string; english: string; audio: string; }[] } & { MASCULINE_CARDS: NounCardItem[] } & { FEMININE_CARDS: NounCardItem[] } & { NEUTRAL_CARDS: NounCardItem[] } & { PLURAL_CARDS: NounCardItem[] } & { PLURAL_GROUPS: Array<{ title: string; italicSuffix?: string; rows: PluralRowItem[] }> };

/** Loads this lesson's content from the database, then shows the lesson. */
export function GermanNounsLessonView() {
  return (
    <LessonContentGate<GermanNounsLessonViewBlocks> course="german-lab" lessonKey="01__07_German_Nouns_and_Gender">
      {(content) => <GermanNounsLessonViewContent content={content} />}
    </LessonContentGate>
  );
}

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookA,
  ChevronLeft,
  ChevronRight,
  Keyboard,
  Plus,
  Volume2,
} from 'lucide-react';
import type { GermanAlphabetLetter } from '../GermanAlphabetWidget';
import {
  readDesktopGermanExplored,
  readDesktopNotes,
  writeDesktopGermanExplored,
  writeDesktopNotes,
  type DesktopNoteEntry,
} from '../useStudentDesktopTheme';
import { DesktopModal } from './DesktopDialogs';

const QWERTZ_ROWS = ['QWERTZUIOPÜ', 'ASDFGHJKLÖÄ', 'YXCVBNMß'] as const;

export function DesktopGermanAlphabetView({
  studentId,
  letters,
  activeKey,
  isPlayingAll,
  onSelectLetter,
  onSpeakLetter,
  onTogglePlayAll,
  onOpenDictionary,
  onOpenAllUnits,
  onBackHome,
}: {
  studentId: string;
  letters: GermanAlphabetLetter[];
  activeKey: string;
  isPlayingAll: boolean;
  onSelectLetter: (item: GermanAlphabetLetter) => void;
  onSpeakLetter: (item: GermanAlphabetLetter) => void;
  onTogglePlayAll: () => void;
  onOpenDictionary?: () => void;
  onOpenAllUnits?: () => void;
  onBackHome?: () => void;
}) {
  const letterMap = useMemo(() => new Map(letters.map((item) => [item.letter, item])), [letters]);
  const letterKeys = useMemo(() => letters.map((l) => l.letter), [letters]);

  const [exploredSet, setExploredSet] = useState<Set<string>>(() => {
    const saved = readDesktopGermanExplored(studentId);
    return new Set(saved);
  });
  const [notes, setNotes] = useState<DesktopNoteEntry[]>(() => readDesktopNotes(studentId, 'german_alphabet'));
  const [noteDraft, setNoteDraft] = useState('');
  const [notesModalOpen, setNotesModalOpen] = useState(false);
  const [finishModalOpen, setFinishModalOpen] = useState(false);

  useEffect(() => {
    setExploredSet(new Set(readDesktopGermanExplored(studentId)));
    setNotes(readDesktopNotes(studentId, 'german_alphabet'));
  }, [studentId]);

  const activeItem = letterMap.get(activeKey) ?? letters[0];
  const activeIdx = activeItem ? letterKeys.indexOf(activeItem.letter) : 0;

  function chooseLetter(key: string): void {
    const item = letterMap.get(key);
    if (!item) return;
    onSelectLetter(item);
    setExploredSet((prev) => {
      if (prev.has(item.letter)) return prev;
      const next = new Set(prev);
      next.add(item.letter);
      writeDesktopGermanExplored(studentId, Array.from(next));
      return next;
    });
  }

  function stepLetter(delta: -1 | 1): void {
    if (!activeItem) return;
    const nextIdx = activeIdx + delta;
    if (delta === 1 && nextIdx >= letters.length) {
      setFinishModalOpen(true);
      return;
    }
    const clamped = Math.max(0, Math.min(letters.length - 1, nextIdx));
    const nextItem = letters[clamped];
    if (nextItem) chooseLetter(nextItem.letter);
  }

  function addNote(): void {
    const clean = noteDraft.trim();
    if (!clean || !activeItem) return;
    const entry: DesktopNoteEntry = {
      id: `${Date.now()}`,
      text: clean,
      createdAt: new Date().toISOString(),
      contextLabel: `${activeItem.letter} · ${activeItem.example.german}`,
    };
    const next = [entry, ...notes];
    setNotes(next);
    writeDesktopNotes(studentId, 'german_alphabet', next);
    setNoteDraft('');
  }

  // Physical keyboard support (including umlauts & ß), safely ignoring form fields and dialogs
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        !target ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) ||
        target.isContentEditable ||
        notesModalOpen ||
        finishModalOpen
      ) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLetter(1);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLetter(-1);
        return;
      }
      if (e.key === 'Escape' && onBackHome) {
        e.preventDefault();
        onBackHome();
        return;
      }
      if (e.key.length === 1) {
        const mapped = e.key.toLowerCase() === 'ß' ? 'ß' : e.key.toUpperCase();
        if (letterMap.has(mapped)) {
          e.preventDefault();
          chooseLetter(mapped);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!activeItem) return null;

  const word = activeItem.example.german;
  const charPos = word.toLowerCase().indexOf(activeItem.letter.toLowerCase());
  const basicKeys = letterKeys.filter((k) => !['Ä', 'Ö', 'Ü', 'ß'].includes(k));
  const umlautKeys = ['Ä', 'Ö', 'Ü'].filter((k) => letterMap.has(k));
  const eszettKeys = ['ß'].filter((k) => letterMap.has(k));

  const groups = [
    { mark: 'A–Z', title: 'Basic letters', keys: basicKeys },
    { mark: 'Ä', title: 'Umlauts', keys: umlautKeys },
    { mark: 'ß', title: 'Eszett', keys: eszettKeys },
  ];

  return (
    <article className="sd-workspace pb-8">
      <div className="sd-lesson-heading">
        <div>
          <small className="sd-lesson-eyebrow">Lesson 1 · Alphabet</small>
          <h2>The German alphabet</h2>
        </div>
        <div className="sd-lesson-tools">
          {onOpenDictionary && (
            <button
              type="button"
              className="sd-btn sd-iconbtn"
              title="Open dictionary (Ctrl+D)"
              aria-label="Open dictionary (Ctrl+D)"
              onClick={onOpenDictionary}
            >
              <BookA className="sd-icon" />
            </button>
          )}
        </div>
      </div>

      <div className="sd-learn-grid">
        <section className="sd-card sd-paper" aria-label="German alphabet trainer">
          <div className="sd-glyph-row">
            <div className="sd-glyph">
              {activeItem.letter}
              <span>{activeItem.letter === 'ß' ? '' : activeItem.letter.toLowerCase()}</span>
            </div>

            <div className="sd-example">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <strong>{activeItem.letter === 'ß' ? 'Eszett (scharfes S)' : activeItem.name}</strong>
                <span>{activeItem.ipa}</span>
              </div>
              <p className="sd-example-ipa">Sounds like {activeItem.soundsLike}</p>
              <div className="sd-word">
                {charPos < 0 ? (
                  word
                ) : (
                  <>
                    {word.slice(0, charPos)}
                    <em>{word[charPos]}</em>
                    {word.slice(charPos + 1)}
                  </>
                )}
                <small>{activeItem.example.english}</small>
              </div>
            </div>

            <button
              type="button"
              className="sd-btn sd-sound"
              aria-label={`Hear ${activeItem.example.german}`}
              onClick={() => onSpeakLetter(activeItem)}
            >
              <Volume2 className="sd-icon" />
            </button>
          </div>

          <div className="sd-keyboard">
            <div className="sd-kb-top">
              <strong>Choose a letter</strong>
              <small className="inline-flex items-center gap-1.5">
                <Keyboard className="sd-icon" />
                <span>Click or type a letter</span>
              </small>
            </div>

            {QWERTZ_ROWS.map((rowChars) => (
              <div key={rowChars} className="sd-keys">
                {[...rowChars].map((ch) => {
                  const isSelected = ch === activeItem.letter;
                  const isSeen = exploredSet.has(ch);
                  return (
                    <button
                      key={ch}
                      type="button"
                      className={`sd-btn ${isSelected ? 'sel' : isSeen ? 'seen' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => chooseLetter(ch)}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="sd-lesson-nav">
            <button
              type="button"
              className="sd-btn sd-secondary"
              disabled={activeIdx <= 0}
              onClick={() => stepLetter(-1)}
            >
              <ChevronLeft className="sd-icon" />
              <span>Previous</span>
            </button>

            <small>{exploredSet.size} of {letters.length} explored</small>

            <button
              type="button"
              className="sd-btn sd-primary"
              onClick={() => stepLetter(1)}
            >
              <span>{activeIdx === letters.length - 1 ? 'Finish lesson' : 'Next letter'}</span>
              <ArrowRight className="sd-icon" />
            </button>
          </div>
        </section>

        <aside className="sd-lesson-aside">
          <section className="sd-card sd-outline" aria-label="Your lesson">
            <div className="sd-panel-top">
              <h2>Your lesson</h2>
              <small>
                {exploredSet.size}/{letters.length}
              </small>
            </div>

            <div>
              {groups.map((grp) => {
                const count = grp.keys.filter((k) => exploredSet.has(k)).length;
                const isHere = grp.keys.includes(activeItem.letter);
                const nextKey = grp.keys.find((k) => !exploredSet.has(k)) ?? grp.keys[0];
                return (
                  <button
                    key={grp.title}
                    type="button"
                    className={`sd-btn sd-group-stat ${isHere ? 'here' : ''}`}
                    onClick={() => nextKey && chooseLetter(nextKey)}
                  >
                    <span className="sd-group-badge">{grp.mark}</span>
                    <span>{grp.title}</span>
                    <small>
                      {count}/{grp.keys.length}
                    </small>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 pt-2.5 border-t border-[#e9eee9] flex items-center justify-between gap-2">
              <button type="button" className="sd-btn sd-text-link" onClick={onTogglePlayAll}>
                <span>{isPlayingAll ? 'Stop audio' : 'Play all letters'}</span>
              </button>
              {onOpenAllUnits && (
                <button type="button" className="sd-btn sd-text-link" onClick={onOpenAllUnits}>
                  <span>All units</span>
                  <ChevronRight className="sd-icon" />
                </button>
              )}
            </div>
          </section>

          <section className="sd-card sd-notebook" aria-label="Notebook">
            <div className="sd-panel-top">
              <h2>Notebook</h2>
              <button
                type="button"
                className="sd-btn sd-text-link"
                onClick={() => setNotesModalOpen(true)}
              >
                <span>{notes.length > 0 ? 'View all' : 'Open'}</span>
                <ArrowUpRight className="sd-icon" />
              </button>
            </div>

            <div className="sd-note-field">
              <textarea
                aria-label="Write a note"
                maxLength={360}
                placeholder="Write a note…"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    addNote();
                  }
                }}
              />
              <div className="sd-note-bar">
                <small>{notes.length > 0 ? `${notes.length} saved` : 'This lesson'}</small>
                <button type="button" className="sd-btn sd-text-link" onClick={addNote}>
                  <Plus className="sd-icon" />
                  <span>Add note</span>
                </button>
              </div>
            </div>

            {notes[0] && <p className="sd-latest-note">{notes[0].text}</p>}
          </section>
        </aside>
      </div>

      {/* Notebook Modal */}
      <DesktopModal open={notesModalOpen} title="German notebook" onClose={() => setNotesModalOpen(false)}>
        {notes.length === 0 ? (
          <p>No notes yet. Add a note alongside the lesson.</p>
        ) : (
          notes.map((entry) => (
            <div key={entry.id} className="sd-saved">
              <small>{entry.contextLabel ?? 'Saved note'}</small>
              <p>{entry.text}</p>
            </div>
          ))
        )}
        <div className="sd-modal-actions">
          <button type="button" className="sd-btn sd-secondary" onClick={() => setNotesModalOpen(false)}>
            Done
          </button>
        </div>
      </DesktopModal>

      {/* Alphabet Summary Modal */}
      <DesktopModal open={finishModalOpen} title="Alphabet practice" onClose={() => setFinishModalOpen(false)}>
        <h2>
          You explored {exploredSet.size} of {letters.length} letters
        </h2>
        <p className="mt-1">
          {exploredSet.size === letters.length
            ? 'You visited every letter in this lesson.'
            : 'Come back to practise the remaining letters at any time.'}
        </p>
        <div className="sd-modal-actions">
          <button type="button" className="sd-btn sd-secondary" onClick={() => setFinishModalOpen(false)}>
            Keep practising
          </button>
          {onBackHome && (
            <button
              type="button"
              className="sd-btn sd-primary"
              onClick={() => {
                setFinishModalOpen(false);
                onBackHome();
              }}
            >
              Home
            </button>
          )}
        </div>
      </DesktopModal>
    </article>
  );
}

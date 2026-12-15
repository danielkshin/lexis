import './Definition.css';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  type Entry,
  type PartOfSpeech,
  PARTS_OF_SPEECH,
  entryStore,
  formatDateKey,
  todayKey,
} from 'lib/entries';

interface Draft {
  word: string;
  partOfSpeech: PartOfSpeech;
  definition: string;
}

const PRONUNCIATION = 'ˈlɛk.sɪs';

const EMPTY_DRAFT: Draft = {
  word: '',
  partOfSpeech: 'noun',
  definition: '',
};

const toDraft = ({ word, partOfSpeech, definition }: Entry) => ({
  word,
  partOfSpeech,
  definition,
});

const Definition = () => {
  const [date] = useState(todayKey);
  const [entry, setEntry] = useState<Entry | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [editing, setEditing] = useState(true);
  const [loading, setLoading] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let cancelled = false;
    void entryStore.getEntry(date).then((saved) => {
      if (cancelled) return;
      if (saved) {
        setEntry(saved);
        setDraft(toDraft(saved));
        setEditing(false);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [date]);

  // Grow the textarea to fit the text.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
  }, [draft.definition, editing, loading]);

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
  };

  const canSave = draft.word.trim() !== '' && draft.definition.trim() !== '';

  const save = async () => {
    if (!canSave) return;
    const saved = await entryStore.saveEntry({
      date,
      word: draft.word.trim(),
      partOfSpeech: draft.partOfSpeech,
      definition: draft.definition.trim(),
    });
    setEntry(saved);
    setDraft(toDraft(saved));
    setEditing(false);
  };

  const cancel = () => {
    if (!entry) return;
    setDraft(toDraft(entry));
    setEditing(false);
  };

  // Runs an action from an <a href="#"> without navigating.
  const action = (fn: () => unknown) => (e: React.MouseEvent) => {
    e.preventDefault();
    fn();
  };

  if (loading) return <div className="definition" />;

  if (!editing && entry) {
    return (
      <div className="definition">
        <h1 className="word">{entry.word}</h1>
        <p>
          <i>{entry.partOfSpeech}</i> | /{PRONUNCIATION}/
        </p>
        <br />
        <p className="text">{entry.definition}</p>
        <br />
        <p className="date">
          <a
            href="#"
            onClick={action(() => setEditing(true))}
          >
            edit
          </a>{' '}
          · {formatDateKey(date)}
        </p>
      </div>
    );
  }

  return (
    <form
      className="definition"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <input
        className="word"
        aria-label="word"
        placeholder="today's word?"
        value={draft.word}
        onChange={(e) => update('word', e.target.value)}
      />
      <p>
        <select
          aria-label="part of speech"
          value={draft.partOfSpeech}
          onChange={(e) =>
            update('partOfSpeech', e.target.value as PartOfSpeech)
          }
        >
          {PARTS_OF_SPEECH.map((pos) => (
            <option key={pos} value={pos}>
              {pos}
            </option>
          ))}
        </select>{' '}
        | /{PRONUNCIATION}/
      </p>
      <br />
      <textarea
        ref={textareaRef}
        className="text"
        aria-label="definition"
        placeholder="Define ...."
        value={draft.definition}
        onChange={(e) => update('definition', e.target.value)}
      />
      <br />
      <p className="date">
        {entry && (
          <>
            <a href="#" onClick={action(cancel)}>
              cancel
            </a>{' '}
            ·{' '}
          </>
        )}
        <a href="#" aria-disabled={!canSave} onClick={action(save)}>
          save
        </a>{' '}
        · {formatDateKey(date)}
      </p>
    </form>
  );
};

export default Definition;

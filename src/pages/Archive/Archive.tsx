import { useEffect, useState } from 'react';
import {
  ClampedText,
  Definition,
  ScrollMenu,
  type ScrollMenuRow,
  WordView,
} from 'components';
import {
  type Entry,
  entryStore,
  formatDateKey,
  formatShortDateKey,
} from 'lib/entries';

const byWord = (a: Entry, b: Entry) =>
  a.word.localeCompare(b.word, undefined, { sensitivity: 'base' }) ||
  a.date.localeCompare(b.date);

const byDate = (a: Entry, b: Entry) => a.date.localeCompare(b.date);

const SORTS = {
  'word-asc': { label: 'word (a–z)', compare: byWord },
  'word-desc': {
    label: 'word (z–a)',
    compare: (a: Entry, b: Entry) => byWord(b, a),
  },
  'date-asc': { label: 'date (oldest first)', compare: byDate },
  'date-desc': {
    label: 'date (newest first)',
    compare: (a: Entry, b: Entry) => byDate(b, a),
  },
};
type Sort = keyof typeof SORTS;

const EMPTY_ENTRY: Entry = {
  date: '',
  word: 'empty',
  partOfSpeech: 'adjective',
  definition: "a lexis with no words yet; define today's to begin",
  updatedAt: '',
};

const ARCHIVE_ENTRY: Entry = {
  date: '',
  word: 'archive',
  partOfSpeech: 'noun',
  definition:
    'scroll to move through your lexis, one word at a time',
  updatedAt: '',
};

const toRow = (
  entry: Entry,
  onOpen?: (entry: Entry) => void,
): ScrollMenuRow => ({
  key: entry.date || entry.word,
  label: entry.word,
  aside: entry.date && formatShortDateKey(entry.date),
  detail: (
    <Definition
      partOfSpeech={entry.partOfSpeech}
      footer={!onOpen && entry.date && formatDateKey(entry.date)}
    >
      {onOpen ? (
        <ClampedText
          footer={formatDateKey(entry.date)}
          onMore={() => onOpen(entry)}
        >
          {entry.definition}
        </ClampedText>
      ) : (
        entry.definition
      )}
    </Definition>
  ),
});

const Archive = () => {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('word-asc');
  const [open, setOpen] = useState<Entry | null>(null);

  useEffect(() => {
    let cancelled = false;
    void entryStore.listEntries().then((all) => {
      if (!cancelled) setEntries(all);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!entries) return null;

  const q = query.trim().toLowerCase();
  const sorted = [...entries].sort(SORTS[sort].compare);
  const matches = q
    ? sorted.filter((e) => e.word.toLowerCase().includes(q))
    : sorted;

  const close = () => {
    setOpen(null);
    window.scrollTo(0, 0);
  };

  return (
    <>
      {open && <WordView entry={open} onBack={close} />}
      <div inert={!!open} style={open ? { visibility: 'hidden' } : undefined}>
        {entries.length === 0 ? (
          <ScrollMenu rows={[toRow(EMPTY_ENTRY)]} />
        ) : (
          <ScrollMenu
            rows={matches.map((entry) => toRow(entry, setOpen))}
            search={{ value: query, onChange: setQuery }}
            sort={{
              value: sort,
              options: Object.entries(SORTS).map(([value, { label }]) => ({
                value,
                label,
              })),
              onChange: (value) => setSort(value as Sort),
            }}
            intro={toRow(ARCHIVE_ENTRY)}
          />
        )}
      </div>
    </>
  );
};

export default Archive;

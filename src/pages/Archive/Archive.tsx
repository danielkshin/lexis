import { useEffect, useState } from 'react';
import { Definition, ScrollMenu, type ScrollMenuRow } from 'components';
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

const toRow = (entry: Entry): ScrollMenuRow => ({
  key: entry.date || entry.word,
  label: entry.word,
  aside: entry.date && formatShortDateKey(entry.date),
  detail: (
    <Definition
      partOfSpeech={entry.partOfSpeech}
      footer={entry.date && formatDateKey(entry.date)}
    >
      {entry.definition}
    </Definition>
  ),
});

const Archive = () => {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('word-asc');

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

  if (entries.length === 0) return <ScrollMenu rows={[toRow(EMPTY_ENTRY)]} />;

  const q = query.trim().toLowerCase();
  const sorted = [...entries].sort(SORTS[sort].compare);
  const matches = q
    ? sorted.filter((e) => e.word.toLowerCase().includes(q))
    : sorted;

  return (
    <ScrollMenu
      rows={matches.map(toRow)}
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
  );
};

export default Archive;

import { useEffect, useState } from 'react';
import { Definition, ScrollMenu, type ScrollMenuRow } from 'components';
import { type Entry, entryStore, formatDateKey } from 'lib/entries';

const byWord = (a: Entry, b: Entry) =>
  a.word.localeCompare(b.word, undefined, { sensitivity: 'base' }) ||
  a.date.localeCompare(b.date);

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
    '1. scroll down to move through your lexis, one word at a time\n2. scroll up to search',
  updatedAt: '',
};

const toRow = (entry: Entry): ScrollMenuRow => ({
  key: entry.date || entry.word,
  label: entry.word,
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

  useEffect(() => {
    let cancelled = false;
    void entryStore.listEntries().then((all) => {
      if (!cancelled) setEntries([...all].sort(byWord));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!entries) return null;

  if (entries.length === 0) return <ScrollMenu rows={[toRow(EMPTY_ENTRY)]} />;

  const q = query.trim().toLowerCase();
  const matches = q
    ? entries.filter((e) => e.word.toLowerCase().includes(q))
    : entries;

  return (
    <ScrollMenu
      rows={matches.map(toRow)}
      search={{ value: query, onChange: setQuery }}
      intro={toRow(ARCHIVE_ENTRY)}
    />
  );
};

export default Archive;

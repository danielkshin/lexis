import './Archive.css';
import { useEffect, useState } from 'react';
import { type Entry, entryStore, formatDateKey } from 'lib/entries';

const byWord = (a: Entry, b: Entry) =>
  a.word.localeCompare(b.word, undefined, { sensitivity: 'base' }) ||
  a.date.localeCompare(b.date);

const Archive = () => {
  const [entries, setEntries] = useState<Entry[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    void entryStore.listEntries().then((all) => {
      if (!cancelled) setEntries([...all].sort(byWord));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!entries) return <div className="archive" />;

  if (entries.length === 0) {
    return (
      <div className="archive">
        <p className="empty">No words yet. <br /><br />Define today's word to begin.</p>
      </div>
    );
  }

  return (
    <div className="archive">
      {entries.map((entry) => (
        <article key={entry.date} className="entry">
          <p>
            <b className="word">{entry.word}</b> <i>{entry.partOfSpeech}</i>
          </p>
          <p className="text">{entry.definition}</p>
          <p className="date">{formatDateKey(entry.date)}</p>
        </article>
      ))}
    </div>
  );
};

export default Archive;

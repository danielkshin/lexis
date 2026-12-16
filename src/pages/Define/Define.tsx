import { useEffect, useState } from 'react';
import { Definition, DefinitionForm } from 'components';
import { action } from 'lib/action';
import { type Entry, entryStore, formatDateKey, todayKey } from 'lib/entries';

const Define = () => {
  const [date] = useState(todayKey);
  const [entry, setEntry] = useState<Entry | null>(null);
  const [editing, setEditing] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void entryStore.getEntry(date).then((saved) => {
      if (cancelled) return;
      if (saved) {
        setEntry(saved);
        setEditing(false);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [date]);

  if (loading) return null;

  if (!editing && entry) {
    return (
      <Definition
        word={entry.word}
        partOfSpeech={entry.partOfSpeech}
        footer={
          <>
            {formatDateKey(date)}
            <br />
            <a href="#" onClick={action(() => setEditing(true))}>
              edit
            </a>
          </>
        }
      >
        {entry.definition}
      </Definition>
    );
  }

  return (
    <DefinitionForm
      date={date}
      initial={entry ?? undefined}
      onSave={async (draft) => {
        setEntry(await entryStore.saveEntry({ date, ...draft }));
        setEditing(false);
      }}
      onCancel={entry ? () => setEditing(false) : undefined}
    />
  );
};

export default Define;

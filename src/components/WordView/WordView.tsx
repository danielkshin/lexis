import Definition from 'components/Definition/Definition';
import { action } from 'lib/action';
import { type Entry, formatDateKey } from 'lib/entries';

interface WordViewProps {
  entry: Entry;
  onBack: () => void;
}

const WordView = ({ entry, onBack }: WordViewProps) => (
  <Definition
    word={entry.word}
    partOfSpeech={entry.partOfSpeech}
    footer={
      <>
        {formatDateKey(entry.date)}
        <br />
        <a href="#" onClick={action(onBack)}>
          back
        </a>
      </>
    }
  >
    {entry.definition}
  </Definition>
);

export default WordView;

import { useLayoutEffect, useRef, useState } from 'react';
import Definition from 'components/Definition/Definition';
import { action } from 'lib/action';
import {
  type DateKey,
  type PartOfSpeech,
  DEFINITION_MAX,
  PARTS_OF_SPEECH,
  WORD_MAX,
  formatDateKey,
} from 'lib/entries';

export interface Draft {
  word: string;
  partOfSpeech: PartOfSpeech;
  definition: string;
}

const EMPTY_DRAFT: Draft = {
  word: '',
  partOfSpeech: 'noun',
  definition: '',
};

interface DefinitionFormProps {
  date: DateKey;
  initial?: Draft;
  onSave: (draft: Draft) => unknown;
  onCancel?: () => void;
}

const DefinitionForm = ({
  date,
  initial,
  onSave,
  onCancel,
}: DefinitionFormProps) => {
  const [draft, setDraft] = useState<Draft>(initial ?? EMPTY_DRAFT);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Grow the textarea to fit the text.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
  }, [draft.definition]);

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
  };

  const canSave = draft.word.trim() !== '' && draft.definition.trim() !== '';

  const save = () => {
    if (!canSave) return;
    return onSave({
      word: draft.word.trim(),
      partOfSpeech: draft.partOfSpeech,
      definition: draft.definition.trim(),
    });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <Definition
        word={
          <input
            className="word"
            aria-label="word"
            placeholder="today's word?"
            maxLength={WORD_MAX}
            value={draft.word}
            onChange={(e) => update('word', e.target.value)}
          />
        }
        partOfSpeech={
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
          </select>
        }
        footer={
          <>
            {formatDateKey(date)}
            <br />
            {onCancel && (
              <>
                <a href="#" onClick={action(onCancel)}>
                  cancel
                </a>{' '}
                ·{' '}
              </>
            )}
            <a href="#" aria-disabled={!canSave} onClick={action(save)}>
              save
            </a>
          </>
        }
      >
        <textarea
          ref={textareaRef}
          className="text"
          aria-label="definition"
          placeholder="Define ...."
          maxLength={DEFINITION_MAX}
          value={draft.definition}
          onChange={(e) => update('definition', e.target.value)}
        />
      </Definition>
    </form>
  );
};

export default DefinitionForm;

import './Definition.css';
import type { ReactNode } from 'react';
import { PRONUNCIATION } from 'lib/entries';

interface DefinitionProps {
  word?: ReactNode;
  partOfSpeech: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

const Definition = ({
  word,
  partOfSpeech,
  children,
  footer,
  className,
}: DefinitionProps) => (
  <div className={className ? `definition ${className}` : 'definition'}>
    {typeof word === 'string' ? <h1 className="word">{word}</h1> : word}
    <p>
      {typeof partOfSpeech === 'string' ? <i>{partOfSpeech}</i> : partOfSpeech}{' '}
      | /{PRONUNCIATION}/
    </p>
    <br />
    {typeof children === 'string' ? (
      <p className="text">{children}</p>
    ) : (
      children
    )}
    {footer && (
      <>
        <br />
        <p className="date">{footer}</p>
      </>
    )}
  </div>
);

export default Definition;

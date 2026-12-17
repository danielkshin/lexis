import './ClampedText.css';
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { action } from 'lib/action';

interface ClampedTextProps {
  children: string;
  footer: ReactNode;
  onMore: () => void;
}

const ClampedText = ({ children, footer, onMore }: ClampedTextProps) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const [clamped, setClamped] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setClamped(el.scrollHeight > el.clientHeight + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children]);

  return (
    <>
      <p ref={ref} className={clamped ? 'text clamped' : 'text'}>
        {children}
      </p>
      <br />
      <p className="date">
        {footer}
        {clamped && (
          <>
            <br />
            <a href="#" onClick={action(onMore)}>
              full definition
            </a>
          </>
        )}
      </p>
    </>
  );
};

export default ClampedText;

import 'components/Definition/Definition.css';
import './Archive.css';
import { useEffect, useRef, useState } from 'react';
import {
  type Entry,
  PRONUNCIATION,
  entryStore,
  formatDateKey,
} from 'lib/entries';

const SETTLE_MS = 700;
const OPEN_THRESHOLD = 0.35;
const GESTURE_GAP_MS = 200;

const isMouseWheel = (e: WheelEvent) => {
  if (e.deltaMode !== WheelEvent.DOM_DELTA_PIXEL) return true;
  const { wheelDeltaY } = e as WheelEvent & { wheelDeltaY?: number };
  return !!wheelDeltaY && wheelDeltaY % 120 === 0 && e.deltaX === 0;
};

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

const SCROLL_ENTRY: Entry = {
  date: '',
  word: 'scroll',
  partOfSpeech: 'verb',
  definition: 'to move through your lexis, one word at a time',
  updatedAt: '',
};

const Archive = () => {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [current, setCurrent] = useState(0);
  const [scrolling, setScrolling] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const wheelTarget = useRef<number | null>(null);
  const settleTimer = useRef<number>(undefined);

  useEffect(() => {
    let cancelled = false;
    void entryStore.listEntries().then((all) => {
      if (!cancelled) setEntries([...all].sort(byWord));
    });
    return () => {
      cancelled = true;
      window.clearTimeout(settleTimer.current);
    };
  }, []);

  // Mouse wheel: one tick moves exactly one word.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !entries) return;
    const count = entries.length + 1;
    let lastTime = -Infinity;
    let mouse = false;

    const onWheel = (e: WheelEvent) => {
      if (e.timeStamp - lastTime > GESTURE_GAP_MS) mouse = isMouseWheel(e);
      lastTime = e.timeStamp;
      if (!mouse || e.deltaY === 0) return;

      e.preventDefault();
      const row =
        listRef.current?.firstElementChild?.getBoundingClientRect().height ??
        1;
      const from = wheelTarget.current ?? Math.round(el.scrollTop / row);
      const to = Math.min(Math.max(from + Math.sign(e.deltaY), 0), count - 1);
      wheelTarget.current = to;
      el.scrollTo({ top: to * row, behavior: 'smooth' });
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
    };
  }, [entries]);

  const items = !entries
    ? []
    : entries.length === 0
      ? [EMPTY_ENTRY]
      : [SCROLL_ENTRY, ...entries];

  const rowHeight = () =>
    listRef.current?.firstElementChild?.getBoundingClientRect().height ?? 1;

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!entries) return;
    const { scrollTop } = e.currentTarget;
    const row = rowHeight();
    if (
      !scrolling &&
      Math.abs(scrollTop - current * row) < row * OPEN_THRESHOLD
    ) {
      return;
    }

    const index = Math.round(scrollTop / row);
    setCurrent(Math.min(Math.max(index, 0), items.length - 1));
    setScrolling(true);

    window.clearTimeout(settleTimer.current);
    const el = e.currentTarget;
    settleTimer.current = window.setTimeout(() => {
      const offset = el.scrollTop % row;
      const aligned = offset < 1 || row - offset < 1;
      if (aligned) {
        wheelTarget.current = null;
        setScrolling(false);
      }
    }, SETTLE_MS);
  };

  if (!entries) return <div className="archive" />;

  return (
    <div
      className={[
        'archive',
        scrolling && 'scrolling',
        entries.length === 0 && 'empty',
      ]
        .filter(Boolean)
        .join(' ')}
      ref={scrollerRef}
      onScroll={onScroll}
    >
      <ul className="list" ref={listRef}>
        {items.map((e, i) => (
          <li
            key={e.date || e.word}
            className={i === current ? 'current' : undefined}
          >
            {e.word}
            {i === current && (
              <div className="definition detail">
                <p>
                  <i>{e.partOfSpeech}</i> | /{PRONUNCIATION}/
                </p>
                <br />
                <p className="text">{e.definition}</p>
                {e.date && (
                  <>
                    <br />
                    <p className="date">{formatDateKey(e.date)}</p>
                  </>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Archive;

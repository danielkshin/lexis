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
const OPEN_THRESHOLD = 0.5;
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

const ARCHIVE_ENTRY: Entry = {
  date: '',
  word: 'archive',
  partOfSpeech: 'noun',
  definition:
    '1. scroll down to move through your lexis, one word at a time\n2. scroll up to search',
  updatedAt: '',
};

const Detail = ({ entry }: { entry: Entry }) => (
  <div className="definition detail">
    <p>
      <i>{entry.partOfSpeech}</i> | /{PRONUNCIATION}/
    </p>
    <br />
    <p className="text">{entry.definition}</p>
    {entry.date && (
      <>
        <br />
        <p className="date">{formatDateKey(entry.date)}</p>
      </>
    )}
  </div>
);

const Archive = () => {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  // Index into the rows: 0 is the search field (when shown), then words.
  const [current, setCurrent] = useState(0);
  const [query, setQuery] = useState('');
  const [scrolling, setScrolling] = useState(false);
  const [intro, setIntro] = useState(true);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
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

  // When the search field replaces "archive" while at the top, focus it.
  useEffect(() => {
    if (!intro && scrollerRef.current?.scrollTop === 0) {
      searchRef.current?.focus({ preventScroll: true });
    }
  }, [intro]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !entries) return;
    let lastTime = -Infinity;
    let mouse = false;
    let touchY = 0;

    const openSearch = () => {
      setIntro(false);
    };

    // Mouse wheel: one tick moves exactly one word. Scrolling up at the top opens search.
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < 0 && el.scrollTop === 0) openSearch();
      if (e.timeStamp - lastTime > GESTURE_GAP_MS) mouse = isMouseWheel(e);
      lastTime = e.timeStamp;
      if (!mouse || e.deltaY === 0) return;

      e.preventDefault();
      const row =
        listRef.current?.firstElementChild?.getBoundingClientRect().height ??
        1;
      const count = listRef.current?.children.length ?? 1;
      const from = wheelTarget.current ?? Math.round(el.scrollTop / row);
      const to = Math.min(Math.max(from + Math.sign(e.deltaY), 0), count - 1);
      wheelTarget.current = to;
      el.scrollTo({ top: to * row, behavior: 'smooth' });
    };

    // Touch: a pull down at the top opens search.
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (el.scrollTop === 0 && e.touches[0].clientY - touchY > 30) {
        openSearch();
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
    };
  }, [entries]);

  const hasSearch = !!entries && entries.length > 0;
  const q = query.trim().toLowerCase();
  const items = !entries
    ? []
    : entries.length === 0
      ? [EMPTY_ENTRY]
      : q
        ? entries.filter((e) => e.word.toLowerCase().includes(q))
        : entries;
  const rowCount = items.length + (hasSearch ? 1 : 0);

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

    const index = Math.min(
      Math.max(Math.round(scrollTop / row), 0),
      rowCount - 1,
    );
    setCurrent(index);
    if (hasSearch && index === 0) {
      searchRef.current?.focus({ preventScroll: true });
    } else if (document.activeElement === searchRef.current) {
      searchRef.current?.blur();
    }
    setScrolling(true);
    setIntro(false);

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
        hasSearch && current === 0 && !intro && 'searching',
        entries.length === 0 && 'empty',
      ]
        .filter(Boolean)
        .join(' ')}
      ref={scrollerRef}
      onScroll={onScroll}
    >
      <ul className="list" ref={listRef}>
        {hasSearch && (
          <li className={current === 0 ? 'search current' : 'search'}>
            {intro ? (
              <>
                {ARCHIVE_ENTRY.word}
                <Detail entry={ARCHIVE_ENTRY} />
              </>
            ) : (
              <input
                ref={searchRef}
                aria-label="search"
                placeholder="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                }}
              />
            )}
          </li>
        )}
        {items.map((e, i) => {
          const row = i + (hasSearch ? 1 : 0);
          return (
            <li
              key={e.date || e.word}
              className={row === current ? 'current' : undefined}
            >
              {e.word}
              {row === current && <Detail entry={e} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default Archive;

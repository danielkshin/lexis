import './ScrollMenu.css';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import Search from 'components/Search/Search';
import Sort from 'components/Sort/Sort';

const SETTLE_MS = 700;
const OPEN_THRESHOLD = 0.5;
const GESTURE_GAP_MS = 200;

const isMouseWheel = (e: WheelEvent) => {
  if (e.deltaMode !== WheelEvent.DOM_DELTA_PIXEL) return true;
  const { wheelDeltaY } = e as WheelEvent & { wheelDeltaY?: number };
  return !!wheelDeltaY && wheelDeltaY % 120 === 0 && e.deltaX === 0;
};

export interface ScrollMenuRow {
  key: string;
  label: ReactNode;
  aside?: ReactNode;
  detail?: ReactNode;
}

interface ScrollMenuProps {
  rows: ScrollMenuRow[];
  search?: { value: string; onChange: (query: string) => void };
  sort?: {
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
  };
  intro?: ScrollMenuRow;
  className?: string;
}

const ScrollMenu = ({
  rows,
  search,
  sort,
  intro,
  className,
}: ScrollMenuProps) => {
  // Index into the rows: 0 is the search field (when shown), then words.
  const [current, setCurrent] = useState(0);
  const [scrolling, setScrolling] = useState(false);
  const [showIntro, setShowIntro] = useState(!!intro);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const wheelTarget = useRef<number | null>(null);
  const settleTimer = useRef<number>(undefined);
  const focusSearch = useRef(false);

  const lead = search ? 1 : 0;
  const count = rows.length + lead;

  useEffect(() => () => window.clearTimeout(settleTimer.current), []);

  // When the search field replaces "archive" while at the top, focus it.
  useEffect(() => {
    if (!showIntro && focusSearch.current) {
      focusSearch.current = false;
      searchRef.current?.focus({ preventScroll: true });
    }
  }, [showIntro]);

  const rowHeight = () =>
    listRef.current?.firstElementChild?.getBoundingClientRect().height ?? 1;

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    let lastTime = -Infinity;
    let mouse = false;
    let touchY = 0;

    const openSearch = () => {
      focusSearch.current = true;
      setShowIntro(false);
    };

    // Mouse wheel: one tick moves exactly one word. Scrolling up at the top opens search.
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < 0 && el.scrollTop === 0) openSearch();
      if (e.timeStamp - lastTime > GESTURE_GAP_MS) mouse = isMouseWheel(e);
      lastTime = e.timeStamp;
      if (!mouse || e.deltaY === 0) return;

      e.preventDefault();
      const row = rowHeight();
      const rows = listRef.current?.children.length ?? 1;
      const from = wheelTarget.current ?? Math.round(el.scrollTop / row);
      const to = Math.min(Math.max(from + Math.sign(e.deltaY), 0), rows - 1);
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
  }, []);

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop } = e.currentTarget;
    const row = rowHeight();
    if (
      !scrolling &&
      Math.abs(scrollTop - current * row) < row * OPEN_THRESHOLD
    ) {
      return;
    }

    const index = Math.min(Math.max(Math.round(scrollTop / row), 0), count - 1);
    setCurrent(index);
    setScrolling(true);
    setShowIntro(false);
    if (search && index === 0) {
      searchRef.current?.focus({ preventScroll: true });
    } else if (document.activeElement === searchRef.current) {
      searchRef.current?.blur();
    }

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

  const item = (row: ScrollMenuRow, isCurrent: boolean) => (
    <>
      <span className="word">{row.label}</span>
      {row.aside && <span className="aside">{row.aside}</span>}
      {isCurrent && row.detail && <div className="detail">{row.detail}</div>}
    </>
  );

  return (
    <div
      className={[
        'scroll-menu',
        scrolling && 'scrolling',
        search && current === 0 && !showIntro && 'searching',
        count <= 1 && 'still',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      ref={scrollerRef}
      onScroll={onScroll}
    >
      <ul className="list" ref={listRef}>
        {search && (
          <li className={current === 0 ? 'search current' : 'search'}>
            {intro && showIntro ? (
              item(intro, current === 0)
            ) : (
              <>
                <Search
                  ref={searchRef}
                  value={search.value}
                  onChange={search.onChange}
                  active={current === 0}
                />
                {sort && (
                  <Sort key={scrolling ? 'scrolling' : 'still'} {...sort} />
                )}
              </>
            )}
          </li>
        )}
        {rows.map((row, i) => (
          <li
            key={row.key}
            className={i + lead === current ? 'current' : undefined}
          >
            {item(row, i + lead === current)}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ScrollMenu;

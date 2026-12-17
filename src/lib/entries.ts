export const PARTS_OF_SPEECH = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'other',
] as const;

/** Longest word and definition allowed. */
export const WORD_MAX = 40;
export const DEFINITION_MAX = 500;

/** Shown on every entry as the app's signature. */
export const PRONUNCIATION = 'ˈlɛk.sɪs';

export type PartOfSpeech = (typeof PARTS_OF_SPEECH)[number];

/** A local calendar date, formatted YYYY-MM-DD. */
export type DateKey = string;

export interface Entry {
  date: DateKey;
  word: string;
  partOfSpeech: PartOfSpeech;
  definition: string;
  updatedAt: string;
}

/**
 * Storage boundary for entries.
 */
export interface EntryStore {
  getEntry(date: DateKey): Promise<Entry | null>;
  saveEntry(entry: Omit<Entry, 'updatedAt'>): Promise<Entry>;
  listEntries(): Promise<Entry[]>;
}

/** Today's date in the user's local time zone. */
export const todayKey = (now = new Date()): DateKey => {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const formatDateKey = (date: DateKey): string => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatShortDateKey = (date: DateKey): string => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const STORAGE_KEY = 'lexis:entries';

const readAll = (): Record<DateKey, Entry> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<DateKey, Entry>) : {};
  } catch {
    return {};
  }
};

const writeAll = (entries: Record<DateKey, Entry>) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
};

export const localEntryStore: EntryStore = {
  getEntry(date) {
    return Promise.resolve(readAll()[date] ?? null);
  },
  saveEntry(input) {
    const entry: Entry = { ...input, updatedAt: new Date().toISOString() };
    writeAll({ ...readAll(), [entry.date]: entry });
    return Promise.resolve(entry);
  },
  listEntries() {
    return Promise.resolve(Object.values(readAll()));
  },
};

export const entryStore: EntryStore = localEntryStore;

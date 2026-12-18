import { alignToWeekday, daysBetween, isISODate, nextOccurrence, weekday } from '@/model/dates';
import { TASK_ICONS, type Draft, type Item, type Kind, type Occurrence, type Repeat, type TaskIcon } from '@/model/types';

const KIND: Kind[] = ['event', 'task'];
const REPEAT: Repeat[] = ['none', 'daily', 'weekly', 'weekdays', 'monthly'];

export function createItem(draft: Draft, id: string): Item {
  const repeat = draft.repeat;
  const date = repeat === 'weekdays' ? alignToWeekday(draft.date) : draft.date;
  const startMinutes = draft.startMinutes;
  let endMinutes = draft.kind === 'event' ? draft.endMinutes : null;
  if (draft.kind === 'event' && startMinutes != null && (endMinutes == null || endMinutes <= startMinutes)) {
    endMinutes = Math.min(1439, startMinutes + 60);
  }
  return {
    id,
    kind: draft.kind,
    title: draft.title.trim(),
    date,
    endDate: cleanEnd(date, draft.endDate, repeat),
    startMinutes,
    endMinutes,
    location: draft.location?.trim() || null,
    repeat,
    alertMinutes: draft.alertMinutes,
    color: cleanColor(draft.color),
    icon: cleanIcon(draft.icon),
    doneDates: [],
  };
}

export function toggleDone(item: Item, occurrenceDate: string, today: string): Item {
  if (item.kind !== 'task') return item;
  if (isSpan(item)) {
    const doneDates = item.doneDates.includes(occurrenceDate)
      ? item.doneDates.filter((date) => date !== occurrenceDate)
      : [...item.doneDates, occurrenceDate];
    return { ...item, doneDates };
  }
  if (item.doneDates.includes(occurrenceDate)) {
    const doneDates = item.doneDates.filter((date) => date !== occurrenceDate);
    const date = item.date > occurrenceDate ? occurrenceDate : item.date;
    return { ...item, doneDates, date };
  }
  if (item.repeat === 'none') {
    const date = occurrenceDate < today ? today : occurrenceDate;
    return { ...item, date, doneDates: [date] };
  }
  const doneDates = [...item.doneDates, occurrenceDate];
  if (occurrenceDate !== item.date) return { ...item, doneDates };
  const finishedToday = occurrenceDate < today && !doneDates.includes(today) ? [...doneDates, today] : doneDates;
  return { ...item, doneDates: finishedToday, date: nextOpenDate(item.date, item.repeat, today) };
}

export function dayOccurrences(items: Item[], date: string): Occurrence[] {
  const found: Occurrence[] = [];
  for (const item of items) {
    if (item.kind === 'task') {
      if (item.doneDates.includes(date)) found.push(occurrence(item, date, true));
      else if (taskOpenOn(item, date)) found.push(occurrence(item, date, false));
      continue;
    }
    if (eventOccurs(item, date)) found.push(occurrence(item, date, false));
  }
  return sortOccurrences(found);
}

export function todayAgenda(items: Item[], today: string): {
  overdue: Occurrence[];
  allday: Occurrence[];
  timed: Occurrence[];
} {
  const overdue = items
    .filter((item) => item.kind === 'task' && !isSpan(item) && item.date < today && !item.doneDates.includes(item.date))
    .map((item) => occurrence(item, item.date, false))
    .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
  const todayItems = dayOccurrences(items, today);
  return {
    overdue,
    allday: todayItems.filter((item) => item.startMinutes == null),
    timed: todayItems.filter((item) => item.startMinutes != null),
  };
}

export function sanitizeItems(value: unknown): Item[] {
  if (!Array.isArray(value)) return [];
  const items: Item[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') continue;
    const raw = entry as Partial<Item>;
    if (typeof raw.id !== 'string' || typeof raw.title !== 'string' || !raw.title.trim()) continue;
    if (typeof raw.date !== 'string' || !isISODate(raw.date)) continue;
    if (!raw.kind || !KIND.includes(raw.kind)) continue;
    if (!raw.repeat || !REPEAT.includes(raw.repeat)) continue;
    items.push({
      id: raw.id,
      kind: raw.kind,
      title: raw.title.trim(),
      date: raw.date,
      endDate: typeof raw.endDate === 'string' && isISODate(raw.endDate) && raw.endDate >= raw.date ? raw.endDate : null,
      startMinutes: minutesOrNull(raw.startMinutes),
      endMinutes: minutesOrNull(raw.endMinutes),
      location: typeof raw.location === 'string' && raw.location.trim() ? raw.location.trim() : null,
      repeat: raw.repeat,
      alertMinutes: typeof raw.alertMinutes === 'number' && raw.alertMinutes > 0 ? raw.alertMinutes : null,
      color: cleanColor(typeof raw.color === 'string' ? raw.color : null),
      icon: cleanIcon(raw.icon),
      doneDates: Array.isArray(raw.doneDates) ? raw.doneDates.filter((date) => typeof date === 'string' && isISODate(date)) : [],
    });
  }
  return items;
}

function nextOpenDate(date: string, repeat: Exclude<Repeat, 'none'>, today: string): string {
  let cursor = nextOccurrence(date, repeat);
  let guard = 0;
  while (cursor <= today && guard < 400) {
    cursor = nextOccurrence(cursor, repeat);
    guard += 1;
  }
  return cursor;
}

function isSpan(item: Item): boolean {
  return item.repeat === 'none' && item.endDate != null && item.endDate > item.date;
}

function taskOpenOn(item: Item, date: string): boolean {
  if (item.repeat !== 'none') return item.date === date;
  const end = item.endDate && item.endDate >= item.date ? item.endDate : item.date;
  return date >= item.date && date <= end;
}

function eventOccurs(item: Item, date: string): boolean {
  if (date < item.date) return false;
  if (item.repeat === 'none') return date === item.date;
  if (item.repeat === 'daily') return true;
  if (item.repeat === 'weekly') return daysBetween(item.date, date) % 7 === 0;
  if (item.repeat === 'weekdays') {
    const day = weekday(date);
    return day >= 1 && day <= 5;
  }
  const anchor = Number(item.date.slice(8, 10));
  const current = Number(date.slice(8, 10));
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return current === Math.min(anchor, last);
}

function occurrence(item: Item, date: string, done: boolean): Occurrence {
  return {
    key: `${item.id}:${date}:${done ? 'done' : 'open'}`,
    itemId: item.id,
    kind: item.kind,
    title: item.title,
    date,
    startMinutes: item.startMinutes,
    endMinutes: item.endMinutes,
    location: item.location,
    repeat: item.repeat,
    alertMinutes: item.alertMinutes,
    color: item.color,
    icon: item.icon,
    done,
  };
}

function cleanIcon(value: unknown): TaskIcon | null {
  if (typeof value !== 'string') return null;
  return TASK_ICONS.find((icon) => icon === value) ?? null;
}

function cleanColor(value: string | null): string | null {
  if (!value || !/^#[0-9a-fA-F]{6}$/.test(value)) return null;
  return value.toLowerCase();
}

function cleanEnd(date: string, end: string | null, repeat: Repeat): string | null {
  if (repeat !== 'none' || !end || !isISODate(end) || end < date) return null;
  return end;
}

function sortOccurrences(items: Occurrence[]): Occurrence[] {
  return [...items].sort((a, b) => {
    if (a.startMinutes == null && b.startMinutes != null) return -1;
    if (a.startMinutes != null && b.startMinutes == null) return 1;
    const start = (a.startMinutes ?? -1) - (b.startMinutes ?? -1);
    if (start !== 0) return start;
    if (a.done !== b.done) return a.done ? 1 : -1;
    return a.title.localeCompare(b.title);
  });
}

function minutesOrNull(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const rounded = Math.round(value);
  if (rounded < 0 || rounded > 1439) return null;
  return rounded;
}

export function newId(now = Date.now()): string {
  return `${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}


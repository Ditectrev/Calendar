export type Civil = { y: number; m: number; d: number };

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function iso(y: number, m: number, d: number): string {
  return `${y}-${pad(m)}-${pad(d)}`;
}

export function parseISO(value: string): Civil {
  const [y, m, d] = value.split('-').map(Number);
  return { y, m, d };
}

export function isISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const { y, m, d } = parseISO(value);
  if (m < 1 || m > 12 || d < 1) return false;
  return d <= daysInMonth(y, m);
}

export function todayISO(now = new Date()): string {
  return iso(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function minutesOfDay(now: Date): number {
  return now.getHours() * 60 + now.getMinutes();
}

export function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function weekday(value: string): number {
  const { y, m, d } = parseISO(value);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function addDays(value: string, days: number): string {
  const { y, m, d } = parseISO(value);
  const next = new Date(Date.UTC(y, m - 1, d + days));
  return iso(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
}

export function daysBetween(start: string, end: string): number {
  const a = parseISO(start);
  const b = parseISO(end);
  const ua = Date.UTC(a.y, a.m - 1, a.d);
  const ub = Date.UTC(b.y, b.m - 1, b.d);
  return Math.round((ub - ua) / 86400000);
}

export function shiftMonth(value: string, delta: number): string {
  const { y, m, d } = parseISO(value);
  const first = new Date(Date.UTC(y, m - 1 + delta, 1));
  const ny = first.getUTCFullYear();
  const nm = first.getUTCMonth() + 1;
  const day = Math.min(d, daysInMonth(ny, nm));
  return iso(ny, nm, day);
}

export function alignToWeekday(value: string): string {
  const day = weekday(value);
  if (day === 6) return addDays(value, 2);
  if (day === 0) return addDays(value, 1);
  return value;
}

export function nextOccurrence(value: string, repeat: 'daily' | 'weekly' | 'weekdays' | 'monthly'): string {
  if (repeat === 'daily') return addDays(value, 1);
  if (repeat === 'weekly') return addDays(value, 7);
  if (repeat === 'weekdays') {
    let cursor = addDays(value, 1);
    while (weekday(cursor) === 0 || weekday(cursor) === 6) cursor = addDays(cursor, 1);
    return cursor;
  }
  const { y, m, d } = parseISO(value);
  const next = new Date(Date.UTC(y, m, 1));
  const ny = next.getUTCFullYear();
  const nm = next.getUTCMonth() + 1;
  return iso(ny, nm, Math.min(d, daysInMonth(ny, nm)));
}

export function upcomingDayOfMonth(now: Date, day: number): string {
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const today = now.getDate();
  if (day >= today && day <= daysInMonth(y, m)) return iso(y, m, day);
  const next = new Date(Date.UTC(y, m, 1));
  const ny = next.getUTCFullYear();
  const nm = next.getUTCMonth() + 1;
  return iso(ny, nm, Math.min(day, daysInMonth(ny, nm)));
}

export function formatLongDate(value: string): string {
  const { y, m, d } = parseISO(value);
  return `${WEEKDAYS[weekday(value)]} ${d} ${MONTHS[m - 1]} ${y}`;
}

export function formatMonthTitle(value: string): string {
  const { y, m } = parseISO(value);
  return `${MONTHS[m - 1].toLowerCase()} ${y}`;
}

export function weekOf(value: string): string[] {
  const lead = (weekday(value) + 6) % 7;
  const start = addDays(value, -lead);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function formatPickerDate(value: string): string {
  const { y, m, d } = parseISO(value);
  return `${d} ${MONTHS[m - 1].slice(0, 3)} ${y}`;
}

export function formatDayMonth(value: string): string {
  const { m, d } = parseISO(value);
  return `${d} ${MONTHS[m - 1]}`;
}

export function formatMinutes(minutes: number): string {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  return `${pad(hour)}:${pad(minute)}`;
}

export function formatRange(start: number | null, end: number | null): string {
  if (start == null) return 'All day';
  if (end == null || end === start) return formatMinutes(start);
  return `${formatMinutes(start)}–${formatMinutes(end)}`;
}

export type MonthCell = { date: string; inMonth: boolean };

export function monthGrid(value: string): MonthCell[] {
  const { y, m } = parseISO(value);
  const first = iso(y, m, 1);
  const lead = (weekday(first) + 6) % 7;
  const start = addDays(first, -lead);
  const cells: MonthCell[] = [];
  for (let i = 0; i < 42; i += 1) {
    const date = addDays(start, i);
    const parsed = parseISO(date);
    cells.push({ date, inMonth: parsed.y === y && parsed.m === m });
  }
  while (cells.length > 28 && !cells[cells.length - 1].inMonth && cells.slice(-7).every((cell) => !cell.inMonth)) {
    cells.splice(-7, 7);
  }
  return cells;
}

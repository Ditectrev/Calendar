import * as chrono from 'chrono-node';
import type { ParsedResult } from 'chrono-node';

import {
  addDays,
  iso,
  minutesOfDay,
  todayISO,
  upcomingDayOfMonth,
} from '@/model/dates';
import type { Draft, Kind, Repeat } from '@/model/types';

const PT_HINT =
  /\b(hoje|amanh[aã]|ontem|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo|depois)\b/i;

const TASK_WORD = /\b(?:task|todo|to-do|tarefa)\b/i;

const REPEAT_PATTERNS: { repeat: Repeat; pattern: RegExp }[] = [
  {
    repeat: 'weekdays',
    pattern: /\b(?:every\s+weekday|on\s+weekdays|weekdays|every\s+workday|dias?\s+[uú]teis|de\s+segunda\s+a\s+sexta)\b/i,
  },
  {
    repeat: 'daily',
    pattern: /\b(?:every\s+day|each\s+day|daily|diariamente|todo\s+dia|todos\s+os\s+dias)\b/i,
  },
  {
    repeat: 'monthly',
    pattern: /\b(?:every\s+month|each\s+month|monthly|mensalmente|todo\s+m[eê]s|todos\s+os\s+meses)\b/i,
  },
  {
    repeat: 'weekly',
    pattern: /\b(?:every\s+week|each\s+week|weekly|semanalmente|toda\s+semana|todas\s+as\s+semanas)\b/i,
  },
];

const EVERY_NAMED_DAY =
  /\bevery\s+(?=monday|tuesday|wednesday|thursday|friday|saturday|sunday|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo)\b/i;

const ALERT_PATTERNS = [
  /(?:remind(?:\s+me)?|alert|aviso|avisar|lembrar)\s+(?:me\s+)?(\d+)\s*(min(?:ute)?s?|minutos?|hours?|hrs?|horas?)\s*(?:before|antes)?/i,
  /(\d+)\s*(min(?:ute)?s?|minutos?|hours?|hrs?|horas?)\s*(?:before|antes)/i,
];

const DURATION = /\b(?:for|durante)\s+(\d+)\s*(hours?|hrs?|horas?|minutes?|mins?|minutos?)\b/i;

const ORDINAL =
  /\b(?:on\s+the\s+|no\s+dia\s+|dia\s+)(\d{1,2})(?:st|nd|rd|th)?\b|\b(\d{1,2})(?:st|nd|rd|th)\b/i;

const NOT_A_PLACE =
  /^(hoje|amanh[aã]|ontem|today|tomorrow|yesterday|monday|tuesday|wednesday|thursday|friday|saturday|sunday|segunda(?:-feira)?|ter[cç]a(?:-feira)?|quarta(?:-feira)?|quinta(?:-feira)?|sexta(?:-feira)?|s[aá]bado|domingo|noon|midnight|weekdays?)$/i;

type Clock = { start: number | null; end: number | null };

export function parseSentence(input: string, reference: Date): Draft {
  const original = input.replace(/\s+/g, ' ').trim();
  const today = todayISO(reference);
  const empty: Draft = {
    kind: 'task',
    title: '',
    date: today,
    endDate: null,
    startMinutes: null,
    endMinutes: null,
    location: null,
    repeat: 'none',
    alertMinutes: null,
    color: null,
  };
  if (!original) return empty;

  let working = original;
  const alertMinutes = pullAlert(working);
  if (alertMinutes.minutes != null) working = alertMinutes.text;

  const repeatPull = pullRepeat(working);
  working = repeatPull.text;

  const duration = pullDuration(working);
  if (duration.minutes != null) working = duration.text;

  const clock = pullClock(working);
  working = clock.text;

  const preferPt = PT_HINT.test(original) || /(?:às|as)\s*\d/i.test(original) || /\d{1,2}h\d{0,2}\b/.test(original);
  const result = bestResult(working, reference, preferPt);

  let date = today;
  let dayExplicit = false;
  let chronoStart: number | null = null;
  let chronoEnd: number | null = null;

  if (result) {
    const year = result.start.get('year');
    const month = result.start.get('month');
    const day = result.start.get('day');
    if (year != null && month != null && day != null) date = iso(year, month, day);
    dayExplicit = result.start.isCertain('day') || result.start.isCertain('weekday');
    if (result.start.isCertain('hour')) {
      const hour = result.start.get('hour');
      const minute = result.start.get('minute') ?? 0;
      if (hour != null) chronoStart = hour * 60 + minute;
    }
    if (result.end?.isCertain('hour')) {
      const hour = result.end.get('hour');
      const minute = result.end.get('minute') ?? 0;
      if (hour != null) chronoEnd = hour * 60 + minute;
    }
    working = blankSpan(working, result.index, result.text.length);
  }

  const ordinal = working.match(ORDINAL);
  if (!dayExplicit && ordinal) {
    const day = Number(ordinal[1] ?? ordinal[2]);
    if (day >= 1 && day <= 31) {
      date = upcomingDayOfMonth(reference, day);
      dayExplicit = true;
      working = blankMatch(working, ordinal);
    }
  }

  if (!dayExplicit && clock.start != null && clock.start <= minutesOfDay(reference)) {
    date = addDays(today, 1);
  }

  const located = pullLocation(working);
  working = located.text;

  const taskWord = TASK_WORD.test(original);
  const startMinutes = clock.start ?? chronoStart;
  const hourKnown = startMinutes != null;
  const kind: Kind = taskWord || !hourKnown ? 'task' : 'event';

  let endMinutes: number | null = null;
  if (kind === 'event' && startMinutes != null) {
    endMinutes = clock.end ?? chronoEnd;
    if (endMinutes == null && duration.minutes != null) endMinutes = startMinutes + duration.minutes;
    if (endMinutes == null) endMinutes = startMinutes + 60;
    if (endMinutes <= startMinutes) endMinutes = Math.min(1439, startMinutes + (duration.minutes ?? 60));
    endMinutes = Math.min(1439, endMinutes);
  }

  return {
    kind,
    title: cleanTitle(working),
    date,
    endDate: null,
    startMinutes,
    endMinutes,
    location: located.location,
    repeat: repeatPull.repeat,
    alertMinutes: alertMinutes.minutes,
    color: null,
  };
}

export function canSave(draft: Draft): boolean {
  return draft.title.trim().length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(draft.date);
}

function bestResult(text: string, reference: Date, preferPt: boolean): ParsedResult | null {
  const options = { forwardDate: true };
  const ranked = [
    ...chrono.en.parse(text, reference, options).map((result) => ({ result, locale: 'en' as const })),
    ...chrono.pt.parse(text, reference, options).map((result) => ({ result, locale: 'pt' as const })),
  ];
  let winner: { result: ParsedResult; score: number } | null = null;
  for (const entry of ranked) {
    if (
      !entry.result.start.isCertain('day') &&
      !entry.result.start.isCertain('weekday') &&
      !entry.result.start.isCertain('hour')
    ) {
      continue;
    }
    let score = entry.result.text.trim().length;
    if (entry.result.start.isCertain('day')) score += 80;
    if (entry.result.start.isCertain('weekday')) score += 70;
    if (entry.result.start.isCertain('hour')) score += 30;
    if (entry.result.end?.isCertain('hour')) score += 15;
    if (preferPt && entry.locale === 'pt') score += 8;
    if (!preferPt && entry.locale === 'en') score += 8;
    if (!winner || score > winner.score) winner = { result: entry.result, score };
  }
  return winner?.result ?? null;
}

function pullRepeat(text: string): { text: string; repeat: Repeat } {
  for (const candidate of REPEAT_PATTERNS) {
    const match = text.match(candidate.pattern);
    if (match) return { text: blankMatch(text, match), repeat: candidate.repeat };
  }
  const every = text.match(EVERY_NAMED_DAY);
  if (every) return { text: blankMatch(text, every), repeat: 'weekly' };
  return { text, repeat: 'none' };
}

function pullAlert(text: string): { text: string; minutes: number | null } {
  for (const pattern of ALERT_PATTERNS) {
    const match = text.match(pattern);
    if (!match) continue;
    const amount = Number(match[1]);
    const unit = match[2].toLowerCase();
    const minutes = /hour|hr|hora/.test(unit) ? amount * 60 : amount;
    if (minutes <= 0 || minutes > 60 * 24 * 14) continue;
    return { text: blankMatch(text, match), minutes };
  }
  return { text, minutes: null };
}

function pullDuration(text: string): { text: string; minutes: number | null } {
  const match = text.match(DURATION);
  if (!match) return { text, minutes: null };
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const minutes = /hour|hr|hora/.test(unit) ? amount * 60 : amount;
  if (minutes <= 0) return { text, minutes: null };
  return { text: blankMatch(text, match), minutes };
}

function pullClock(text: string): { text: string } & Clock {
  const range = text.match(/(\d{1,2})h(\d{2})?\s*[-–]\s*(\d{1,2})h(\d{2})?/);
  if (range?.index != null) {
    const start = asMinutes(Number(range[1]), Number(range[2] ?? 0));
    const end = asMinutes(Number(range[3]), Number(range[4] ?? 0));
    if (start != null && end != null) return { text: blankMatch(text, range), start, end };
  }

  const prefixed = text.match(/(?:às|as)\s*(\d{1,2})(?::(\d{2})|h(\d{2})?)/i);
  if (prefixed?.index != null) {
    const minute = prefixed[2] != null ? Number(prefixed[2]) : Number(prefixed[3] ?? 0);
    const start = asMinutes(Number(prefixed[1]), minute);
    if (start != null) return { text: blankMatch(text, prefixed), start, end: null };
  }

  const bare = /(\d{1,2})h(\d{2})?(?![A-Za-z])/g;
  let match: RegExpExecArray | null;
  while ((match = bare.exec(text))) {
    const before = text.slice(Math.max(0, match.index - 4), match.index);
    if (/(?:in|for|em)\s*$/i.test(before)) continue;
    const start = asMinutes(Number(match[1]), Number(match[2] ?? 0));
    if (start == null) continue;
    return {
      text: blankSpan(text, match.index, match[0].length),
      start,
      end: null,
    };
  }

  return { text, start: null, end: null };
}

function pullLocation(text: string): { text: string; location: string | null } {
  const match = text.match(/(?:^|\s)(?:at|in|@|em|no|na)\s+([A-Za-zÀ-ÿ][\wÀ-ÿ'’ .-]{1,48})$/i);
  if (match?.index == null) return { text, location: null };
  const place = match[1].trim().replace(/[.,]+$/, '');
  if (place.length < 2 || NOT_A_PLACE.test(place)) return { text, location: null };
  return { text: blankMatch(text, match), location: place };
}

function asMinutes(hour: number, minute: number): number | null {
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return hour * 60 + minute;
}

function blankMatch(text: string, match: RegExpMatchArray): string {
  const index = match.index ?? 0;
  return blankSpan(text, index, match[0].length);
}

function blankSpan(text: string, index: number, length: number): string {
  return `${text.slice(0, index)}${' '.repeat(length)}${text.slice(index + length)}`;
}

function cleanTitle(text: string): string {
  return text
    .replace(/\b(?:at|in|on|em|no|na|às|as)\s*$/gi, ' ')
    .replace(/^(?:task|todo|to-do|tarefa)\s*[:\-]?\s*/i, '')
    .replace(/[|,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

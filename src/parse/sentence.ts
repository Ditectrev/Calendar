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

const TASK_WORD = /\b(?:task|todo|to-do)\b/i;

const REPEAT_PATTERNS: { repeat: Repeat; pattern: RegExp }[] = [
  { repeat: 'weekdays', pattern: /\b(?:every\s+weekday|on\s+weekdays|weekdays|every\s+workday)\b/i },
  { repeat: 'daily', pattern: /\b(?:every\s+day|each\s+day|daily)\b/i },
  { repeat: 'monthly', pattern: /\b(?:every\s+month|each\s+month|monthly)\b/i },
  { repeat: 'weekly', pattern: /\b(?:every\s+week|each\s+week|weekly)\b/i },
];

const EVERY_NAMED_DAY =
  /\bevery\s+(?=monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i;

const ALERT_PATTERNS = [
  /(?:remind(?:\s+me)?|alert)\s+(?:me\s+)?(\d+)\s*(min(?:ute)?s?|hours?|hrs?)\s*(?:before)?/i,
  /(\d+)\s*(min(?:ute)?s?|hours?|hrs?)\s*(?:before)/i,
];

const DURATION = /\bfor\s+(\d+)\s*(hours?|hrs?|minutes?|mins?)\b/i;

const ORDINAL = /\b(?:on\s+the\s+)(\d{1,2})(?:st|nd|rd|th)?\b|\b(\d{1,2})(?:st|nd|rd|th)\b/i;

const NOT_A_PLACE =
  /^(today|tomorrow|yesterday|monday|tuesday|wednesday|thursday|friday|saturday|sunday|noon|midnight|weekdays?)$/i;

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
    icon: null,
  };
  if (!original) return empty;

  let working = original;
  const alertMinutes = pullAlert(working);
  if (alertMinutes.minutes != null) working = alertMinutes.text;

  const repeatPull = pullRepeat(working);
  working = repeatPull.text;

  const duration = pullDuration(working);
  if (duration.minutes != null) working = duration.text;

  const result = bestResult(working, reference);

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

  if (!dayExplicit && chronoStart != null && chronoStart < minutesOfDay(reference)) {
    date = addDays(today, 1);
  }

  const located = pullLocation(working);
  working = located.text;

  const taskWord = TASK_WORD.test(original);
  const startMinutes = chronoStart;
  const hourKnown = startMinutes != null;
  const kind: Kind = taskWord || !hourKnown ? 'task' : 'event';

  let endMinutes: number | null = null;
  if (kind === 'event' && startMinutes != null) {
    endMinutes = chronoEnd;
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
    icon: null,
  };
}

export function canSave(draft: Draft): boolean {
  return draft.title.trim().length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(draft.date);
}

function bestResult(text: string, reference: Date): ParsedResult | null {
  const options = { forwardDate: true };
  let winner: { result: ParsedResult; score: number } | null = null;
  for (const result of chrono.en.parse(text, reference, options)) {
    if (!result.start.isCertain('day') && !result.start.isCertain('weekday') && !result.start.isCertain('hour')) {
      continue;
    }
    let score = result.text.trim().length;
    if (result.start.isCertain('day')) score += 80;
    if (result.start.isCertain('weekday')) score += 70;
    if (result.start.isCertain('hour')) score += 30;
    if (result.end?.isCertain('hour')) score += 15;
    if (!winner || score > winner.score) winner = { result, score };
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
    const minutes = /hour|hr/.test(unit) ? amount * 60 : amount;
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
  const minutes = /hour|hr/.test(unit) ? amount * 60 : amount;
  if (minutes <= 0) return { text, minutes: null };
  return { text: blankMatch(text, match), minutes };
}

function pullLocation(text: string): { text: string; location: string | null } {
  const match = text.match(/(?:^|\s)(?:at|in|@)\s+([A-Za-z][\w'’ .-]{1,48})$/i);
  if (match?.index == null) return { text, location: null };
  const place = match[1].trim().replace(/[.,]+$/, '');
  if (place.length < 2 || NOT_A_PLACE.test(place)) return { text, location: null };
  return { text: blankMatch(text, match), location: place };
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
    .replace(/\b(?:at|in|on)\s*$/gi, ' ')
    .replace(/^(?:task|todo|to-do)\s*[:\-]?\s*/i, '')
    .replace(/[|,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

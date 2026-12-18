import { describe, expect, it } from 'vitest';

import { monthGrid, shiftMonth, weekOf } from '@/model/dates';
import { createItem, dayOccurrences, sanitizeItems, todayAgenda, toggleDone } from '@/model/schedule';
import type { Draft } from '@/model/types';

const event = (overrides: Partial<Draft> = {}): Draft => ({
  kind: 'event',
  title: 'Standup',
  date: '2026-12-11',
  startMinutes: 9 * 60,
  endMinutes: 10 * 60,
  endDate: null,
  location: null,
  repeat: 'none',
  alertMinutes: null,
  color: null,
  icon: null,
  ...overrides,
});

describe('schedule', () => {
  it('shows a one-day event only on its date', () => {
    const item = createItem(event(), 'a');
    expect(dayOccurrences([item], '2026-12-11').map((row) => row.title)).toEqual(['Standup']);
    expect(dayOccurrences([item], '2026-12-12')).toEqual([]);
  });

  it('repeats a weekly event seven days later', () => {
    const item = createItem(event({ repeat: 'weekly' }), 'a');
    expect(dayOccurrences([item], '2026-12-18')).toHaveLength(1);
    expect(dayOccurrences([item], '2026-12-12')).toHaveLength(0);
  });

  it('skips weekends for a weekday repeat and moves a Saturday anchor to Monday', () => {
    const item = createItem(event({ date: '2026-12-12', repeat: 'weekdays', title: 'Mail' }), 'a');
    expect(item.date).toBe('2026-12-14');
    expect(dayOccurrences([item], '2026-12-12')).toHaveLength(0);
    expect(dayOccurrences([item], '2026-12-14')).toHaveLength(1);
    expect(dayOccurrences([item], '2026-12-13')).toHaveLength(0);
  });

  it('keeps an unfinished task from yesterday on today', () => {
    const item = createItem(event({ kind: 'task', title: 'Buy milk', date: '2026-12-09', startMinutes: null, endMinutes: null }), 'a');
    const agenda = todayAgenda([item], '2026-12-11');
    expect(agenda.overdue.map((row) => row.title)).toEqual(['Buy milk']);
    expect(agenda.allday).toEqual([]);
  });

  it('strikes a task and, when it repeats, moves the next open day past today', () => {
    const item = createItem(event({ kind: 'task', title: 'Stretch', repeat: 'weekly', startMinutes: null, endMinutes: null }), 'a');
    const done = toggleDone(item, '2026-12-11', '2026-12-11');
    expect(done.doneDates).toEqual(['2026-12-11']);
    expect(done.date).toBe('2026-12-18');
    expect(dayOccurrences([done], '2026-12-11')[0].done).toBe(true);
    expect(todayAgenda([done], '2026-12-11').overdue).toEqual([]);
  });

  it('moves a finished overdue task onto today so the strike stays visible', () => {
    const item = createItem(event({ kind: 'task', title: 'Buy milk', date: '2026-12-09', startMinutes: null, endMinutes: null }), 'a');
    const done = toggleDone(item, '2026-12-09', '2026-12-11');
    expect(done.date).toBe('2026-12-11');
    expect(done.doneDates).toEqual(['2026-12-11']);
    expect(todayAgenda([done], '2026-12-11').overdue).toEqual([]);
    expect(todayAgenda([done], '2026-12-11').allday[0].done).toBe(true);
  });

  it('leaves a finished one-off task on its day with a strike', () => {
    const item = createItem(event({ kind: 'task', title: 'Buy milk', startMinutes: null, endMinutes: null }), 'a');
    const done = toggleDone(item, '2026-12-11', '2026-12-11');
    expect(done.date).toBe('2026-12-11');
    expect(dayOccurrences([done], '2026-12-11')[0].done).toBe(true);
    const again = toggleDone(done, '2026-12-11', '2026-12-11');
    expect(again.doneDates).toEqual([]);
    expect(dayOccurrences([again], '2026-12-11')[0].done).toBe(false);
  });

  it('fills every day of a colored span and stops after the last day', () => {
    const item = createItem(
      event({
        kind: 'task',
        title: 'vacation',
        date: '2026-12-11',
        endDate: '2026-12-13',
        color: '#D3738B',
        startMinutes: null,
        endMinutes: null,
      }),
      'a',
    );
    expect(item.color).toBe('#d3738b');
    expect(item.endDate).toBe('2026-12-13');
    expect(dayOccurrences([item], '2026-12-11')).toHaveLength(1);
    expect(dayOccurrences([item], '2026-12-12')).toHaveLength(1);
    expect(dayOccurrences([item], '2026-12-13')).toHaveLength(1);
    expect(dayOccurrences([item], '2026-12-14')).toHaveLength(0);
  });

  it('strikes one day of a span and leaves the other days open', () => {
    const item = createItem(
      event({
        kind: 'task',
        title: 'vacation',
        date: '2026-12-11',
        endDate: '2026-12-13',
        color: '#d3738b',
        startMinutes: null,
        endMinutes: null,
      }),
      'a',
    );
    const done = toggleDone(item, '2026-12-12', '2026-12-12');
    expect(done.date).toBe('2026-12-11');
    expect(done.endDate).toBe('2026-12-13');
    expect(dayOccurrences([done], '2026-12-12')[0].done).toBe(true);
    expect(dayOccurrences([done], '2026-12-11')[0].done).toBe(false);
    expect(todayAgenda([done], '2026-12-12').overdue).toEqual([]);
  });

  it('keeps a multi-day span on today instead of listing it as overdue', () => {
    const item = createItem(
      event({
        kind: 'task',
        title: 'vacation',
        date: '2026-12-09',
        endDate: '2026-12-12',
        color: '#d3738b',
        startMinutes: null,
        endMinutes: null,
      }),
      'a',
    );
    const agenda = todayAgenda([item], '2026-12-11');
    expect(agenda.overdue).toEqual([]);
    expect(agenda.allday.map((row) => row.title)).toEqual(['vacation']);
  });

  it('keeps a saved color and drops a bad one', () => {
    const items = sanitizeItems([
      {
        id: 'span',
        kind: 'task',
        title: 'walk',
        date: '2026-12-11',
        endDate: '2026-12-12',
        color: '#7186DB',
        repeat: 'none',
        doneDates: [],
      },
      {
        id: 'bad-color',
        kind: 'task',
        title: 'Nope',
        date: '2026-12-11',
        color: 'red',
        repeat: 'none',
        doneDates: [],
      },
    ]);
    expect(items[0].color).toBe('#7186db');
    expect(items[0].endDate).toBe('2026-12-12');
    expect(items[1].color).toBeNull();
  });

  it('drops a corrupt record and keeps a valid one', () => {
    const items = sanitizeItems([
      { id: 'ok', kind: 'task', title: 'Buy milk', date: '2026-12-11', repeat: 'none', doneDates: [] },
      { id: 'bad', title: 'New Event' },
    ]);
    expect(items).toHaveLength(1);
    expect(items[0].title).toBe('Buy milk');
    expect(items[0].icon).toBeNull();
  });

  it('keeps a known task icon and drops anything else', () => {
    const items = sanitizeItems([
      { id: 'ok', kind: 'task', title: 'Rise', date: '2026-12-19', repeat: 'none', icon: 'sun', doneDates: [] },
      { id: 'nope', kind: 'task', title: 'Nope', date: '2026-12-19', repeat: 'none', icon: 'paid', doneDates: [] },
    ]);
    expect(items.map((item) => item.icon)).toEqual(['sun', null]);
  });

  it('starts the week strip on Monday', () => {
    expect(weekOf('2026-12-19')).toEqual([
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
      '2026-12-20',
    ]);
  });

  it('builds December 2026 from the Monday before the 1st', () => {
    const cells = monthGrid('2026-12-11');
    expect(cells[0].date).toBe('2026-11-30');
    expect(cells[1].date).toBe('2026-12-01');
    expect(cells[1].inMonth).toBe(true);
    expect(cells[0].inMonth).toBe(false);
    expect(shiftMonth('2026-12-11', 1)).toBe('2027-01-11');
  });
});

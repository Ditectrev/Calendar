import { describe, expect, it } from 'vitest';

import { parseSentence } from '@/parse/sentence';

const ref = new Date(2026, 11, 11, 9, 0, 0);

describe('parseSentence', () => {
  it('turns a timed English sentence into an event', () => {
    const draft = parseSentence('Call dentist today at 2pm', ref);
    expect(draft).toMatchObject({
      kind: 'event',
      title: 'Call dentist',
      date: '2026-12-11',
      startMinutes: 14 * 60,
      endMinutes: 15 * 60,
      location: null,
      repeat: 'none',
      alertMinutes: null,
    });
  });

  it('saves a dateless sentence as a task today', () => {
    expect(parseSentence('Buy milk', ref)).toMatchObject({
      kind: 'task',
      title: 'Buy milk',
      date: '2026-12-11',
      startMinutes: null,
      endMinutes: null,
    });
  });

  it('treats a date without a clock as a task', () => {
    expect(parseSentence('Dentist tomorrow', ref)).toMatchObject({
      kind: 'task',
      title: 'Dentist',
      date: '2026-12-12',
      startMinutes: null,
    });
  });

  it('keeps a place that is not the time', () => {
    expect(parseSentence('Meet Ria next Thursday at 4pm at Cafe Nero', ref)).toMatchObject({
      kind: 'event',
      title: 'Meet Ria',
      date: '2026-12-17',
      startMinutes: 16 * 60,
      endMinutes: 17 * 60,
      location: 'Cafe Nero',
    });
  });

  it('reads a weekday repeat without turning the repeat word into the only date', () => {
    expect(parseSentence('Standup every weekday at 9am', ref)).toMatchObject({
      kind: 'event',
      title: 'Standup',
      date: '2026-12-11',
      startMinutes: 9 * 60,
      endMinutes: 10 * 60,
      repeat: 'weekdays',
    });
  });

  it('reads an alert lead and leaves the call as a task when it has no clock', () => {
    expect(parseSentence('Call mom tomorrow, remind me 30 minutes before', ref)).toMatchObject({
      kind: 'task',
      title: 'Call mom',
      date: '2026-12-12',
      alertMinutes: 30,
      startMinutes: null,
    });
  });

  it('parses a Portuguese clock that chrono would otherwise treat as a delay', () => {
    expect(parseSentence('Ligar ao dentista hoje às 14h', ref)).toMatchObject({
      kind: 'event',
      title: 'Ligar ao dentista',
      date: '2026-12-11',
      startMinutes: 14 * 60,
      endMinutes: 15 * 60,
    });
  });

  it('parses a Portuguese task for tomorrow', () => {
    expect(parseSentence('Comprar leite amanhã', ref)).toMatchObject({
      kind: 'task',
      title: 'Comprar leite',
      date: '2026-12-12',
      startMinutes: null,
    });
  });

  it('keeps an explicit end time', () => {
    expect(parseSentence('Lunch Friday 12:00-13:00', ref)).toMatchObject({
      kind: 'event',
      title: 'Lunch',
      date: '2026-12-11',
      startMinutes: 12 * 60,
      endMinutes: 13 * 60,
    });
  });

  it('uses a duration when the sentence gives one', () => {
    expect(parseSentence('Call dentist today at 2pm for 90 minutes', ref)).toMatchObject({
      kind: 'event',
      title: 'Call dentist',
      startMinutes: 14 * 60,
      endMinutes: 15 * 60 + 30,
    });
  });

  it('reads a day-of-month that chrono misses', () => {
    expect(parseSentence('Pay rent on the 1st', ref)).toMatchObject({
      kind: 'task',
      title: 'Pay rent',
      date: '2027-01-01',
    });
  });

  it('splits a Portuguese place from the day', () => {
    expect(parseSentence('Consulta no centro amanhã às 15h', ref)).toMatchObject({
      kind: 'event',
      title: 'Consulta',
      date: '2026-12-12',
      startMinutes: 15 * 60,
      location: 'centro',
    });
  });

  it('reads sexta as Friday and a 24-hour clock', () => {
    expect(parseSentence('Reunião na sexta às 10h', ref)).toMatchObject({
      kind: 'event',
      title: 'Reunião',
      date: '2026-12-11',
      startMinutes: 10 * 60,
    });
  });

  it('moves a past clock with no named day to the next day', () => {
    expect(parseSentence('Walk at 8am', ref)).toMatchObject({
      kind: 'event',
      title: 'Walk',
      date: '2026-12-12',
      startMinutes: 8 * 60,
      endMinutes: 9 * 60,
    });
  });

  it('lets a task word win over a clock', () => {
    expect(parseSentence('task: Call dentist today at 2pm', ref)).toMatchObject({
      kind: 'task',
      title: 'Call dentist',
      date: '2026-12-11',
      startMinutes: 14 * 60,
      endMinutes: null,
    });
  });

  it('reads a Saturday range', () => {
    expect(parseSentence('Soccer game on Saturday from 11am to 1pm', ref)).toMatchObject({
      kind: 'event',
      title: 'Soccer game',
      date: '2026-12-12',
      startMinutes: 11 * 60,
      endMinutes: 13 * 60,
    });
  });

  it('reads every Monday as a weekly event', () => {
    expect(parseSentence('Team sync every Monday at 10am', ref)).toMatchObject({
      kind: 'event',
      title: 'Team sync',
      date: '2026-12-14',
      startMinutes: 10 * 60,
      repeat: 'weekly',
    });
  });

  it('does not invent a title', () => {
    expect(parseSentence('today at 2pm', ref).title).toBe('');
    expect(parseSentence('   ', ref).title).toBe('');
  });
});

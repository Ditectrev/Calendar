export type Kind = 'event' | 'task';

export type Repeat = 'none' | 'daily' | 'weekly' | 'weekdays' | 'monthly';

export type ThemeChoice = 'light' | 'dark' | 'system';

export type Draft = {
  kind: Kind;
  title: string;
  date: string;
  endDate: string | null;
  startMinutes: number | null;
  endMinutes: number | null;
  location: string | null;
  repeat: Repeat;
  alertMinutes: number | null;
  color: string | null;
};

export type Item = Draft & {
  id: string;
  doneDates: string[];
};

export type Occurrence = {
  key: string;
  itemId: string;
  kind: Kind;
  title: string;
  date: string;
  startMinutes: number | null;
  endMinutes: number | null;
  location: string | null;
  repeat: Repeat;
  alertMinutes: number | null;
  color: string | null;
  done: boolean;
};

export const REPEATS: Repeat[] = ['none', 'daily', 'weekdays', 'weekly', 'monthly'];

export const ALERT_CHOICES = [null, 5, 15, 30, 60] as const;

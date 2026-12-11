import { sanitizeItems } from '@/model/schedule';
import type { Item, ThemeChoice } from '@/model/types';

const ITEMS_KEY = 'daily-plan.items.v1';
const THEME_KEY = 'daily-plan.theme.v1';

type Driver = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

const memory = new Map<string, string>();
let memoryOnly = false;

export function createStore(driver: () => Driver) {
  const readKey = (key: string): string | null => {
    try {
      return driver().getItem(key);
    } catch {
      memoryOnly = true;
      return memory.get(key) ?? null;
    }
  };

  const writeKey = (key: string, value: string): boolean => {
    try {
      driver().setItem(key, value);
      return true;
    } catch {
      memory.set(key, value);
      memoryOnly = true;
      return false;
    }
  };

  return {
    storageWarning(): string | null {
      return memoryOnly ? "Couldn't save on this phone. This session keeps the calendar until you close it." : null;
    },
    readItems(): Item[] {
      const raw = readKey(ITEMS_KEY);
      if (!raw) return [];
      return sanitizeItems(JSON.parse(raw) as unknown);
    },
    writeItems(items: Item[]): boolean {
      return writeKey(ITEMS_KEY, JSON.stringify(items));
    },
    readTheme(): ThemeChoice {
      const raw = readKey(THEME_KEY);
      if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
      return 'system';
    },
    writeTheme(choice: ThemeChoice): boolean {
      return writeKey(THEME_KEY, choice);
    },
  };
}

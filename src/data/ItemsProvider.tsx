import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { createItem, newId, toggleDone } from '@/model/schedule';
import type { Draft, Item } from '@/model/types';
import { readItems, storageWarning, writeItems } from '@/storage/local';

type ItemsValue = {
  items: Item[];
  warning: string | null;
  addItem: (draft: Draft) => string;
  removeItem: (itemId: string) => void;
  toggleDone: (itemId: string, date: string, today: string) => void;
};

const ItemsContext = createContext<ItemsValue | null>(null);

export function ItemsProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>(() => {
    try {
      return readItems();
    } catch {
      return [];
    }
  });
  const [warning, setWarning] = useState<string | null>(() => storageWarning());

  const api = useMemo<ItemsValue>(() => {
    const commit = (next: Item[]) => {
      setItems(next);
      const saved = writeItems(next);
      setWarning(saved ? null : storageWarning());
    };
    return {
      items,
      warning,
      addItem: (draft) => {
        const item = createItem(draft, newId());
        commit([item, ...items]);
        return item.id;
      },
      removeItem: (itemId) => {
        commit(items.filter((item) => item.id !== itemId));
      },
      toggleDone: (itemId, date, today) => {
        commit(items.map((item) => (item.id === itemId ? toggleDone(item, date, today) : item)));
      },
    };
  }, [items, warning]);

  return <ItemsContext.Provider value={api}>{children}</ItemsContext.Provider>;
}

export function useItems(): ItemsValue {
  const value = useContext(ItemsContext);
  if (!value) throw new Error('useItems must be used inside ItemsProvider');
  return value;
}

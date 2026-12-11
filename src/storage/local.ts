import Storage from 'expo-sqlite/kv-store';

import { createStore } from '@/storage/store';

export const { readItems, writeItems, readTheme, writeTheme, storageWarning } = createStore(() => ({
  getItem: (key) => Storage.getItemSync(key),
  setItem: (key, value) => {
    Storage.setItemSync(key, value);
  },
}));

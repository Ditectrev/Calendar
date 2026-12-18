import { createStore } from '@/storage/store';

export const { readItems, writeItems, readTheme, writeTheme, storageWarning } = createStore(() => {
  if (typeof localStorage === 'undefined') {
    throw new Error('localStorage missing');
  }
  return {
    getItem: (key) => localStorage.getItem(key),
    setItem: (key, value) => localStorage.setItem(key, value),
  };
});

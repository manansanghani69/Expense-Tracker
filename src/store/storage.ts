import {MMKV} from 'react-native-mmkv';

export const storage = new MMKV({
  id: 'expense-tracker-storage',
});

export const setJSON = (key: string, value: unknown) => {
  storage.set(key, JSON.stringify(value));
};

export const getJSON = <T,>(key: string): T | undefined => {
  const raw = storage.getString(key);

  if (!raw) {
    return undefined;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return undefined;
  }
};

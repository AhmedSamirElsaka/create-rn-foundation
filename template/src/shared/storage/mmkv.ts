import { createMMKV } from 'react-native-mmkv';

export const mmkv = createMMKV({
  id: '__STORAGE_ID__',
});

export function getJson(key: string): unknown {
  const raw = mmkv.getString(key);
  if (raw === undefined) {
    return undefined;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function setJson(key: string, value: unknown): void {
  mmkv.set(key, JSON.stringify(value));
}

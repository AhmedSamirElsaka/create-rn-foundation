import type { Storage } from 'redux-persist';
import { mmkv } from '../../shared/storage/mmkv';

export const persistStorage: Storage = {
  setItem: (key, value) => {
    mmkv.set(key, value);
    return Promise.resolve(true);
  },
  getItem: key => Promise.resolve(mmkv.getString(key) ?? null),
  removeItem: key => {
    mmkv.remove(key);
    return Promise.resolve();
  },
};

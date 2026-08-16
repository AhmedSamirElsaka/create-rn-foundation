import { I18nManager } from 'react-native';
import { restartAppAfterDelay } from '../services/appRestart';
import { mmkv } from '../storage/mmkv';
import { storageKeys } from '../storage/storageKeys';

export function isRtlLanguage(language: string): boolean {
  return language.startsWith('ar');
}

export function readPersistedIsRtl(): boolean | undefined {
  return mmkv.getBoolean(storageKeys.isRtl);
}

export function persistLayoutDirection(isRtl: boolean): void {
  mmkv.set(storageKeys.isRtl, isRtl);
}

/**
 * Apply the desired layout direction to the native I18nManager and persist it.
 * Language switches decide whether to restart from the persisted flag, not from
 * I18nManager.isRTL — Android can leave the native flag stale after RNRestart.
 */
export function applyLayoutDirection(language: string): void {
  const isRtl = isRtlLanguage(language);
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(isRtl);
  persistLayoutDirection(isRtl);
}

/**
 * Cold-start sync when the native layout does not yet match the selected
 * language. Guarded so a failed native flip cannot restart forever.
 */
export function ensureLayoutDirection(language: string): void {
  const shouldBeRtl = isRtlLanguage(language);
  applyLayoutDirection(language);

  if (I18nManager.isRTL === shouldBeRtl) {
    mmkv.remove(storageKeys.rtlSyncPending);
    return;
  }

  if (mmkv.getBoolean(storageKeys.rtlSyncPending)) {
    mmkv.remove(storageKeys.rtlSyncPending);
    return;
  }

  mmkv.set(storageKeys.rtlSyncPending, true);
  restartAppAfterDelay();
}

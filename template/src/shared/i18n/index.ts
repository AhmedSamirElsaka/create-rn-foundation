import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as RNLocalize from 'react-native-localize';
import { restartAppAfterDelay } from '../services/appRestart';
import { mmkv } from '../storage/mmkv';
import { storageKeys } from '../storage/storageKeys';
import {
  applyLayoutDirection,
  ensureLayoutDirection,
  isRtlLanguage,
  readPersistedIsRtl,
} from './layoutDirection';
import { ar } from './locales/ar';
import { en } from './locales/en';

const resources = {
  en: { translation: en },
  ar: { translation: ar },
} as const;

export type AppLanguage = keyof typeof resources;

const supportedLanguages = Object.keys(resources) as AppLanguage[];

function isAppLanguage(value: string): value is AppLanguage {
  return value === 'en' || value === 'ar';
}

const configuredDefaultLanguage = '__DEFAULT_LANGUAGE__';
const defaultLanguage: AppLanguage = isAppLanguage(configuredDefaultLanguage)
  ? configuredDefaultLanguage
  : 'ar';

function resolveInitialLanguage(): AppLanguage {
  const storedLanguage = mmkv.getString(storageKeys.language);
  if (storedLanguage === 'en' || storedLanguage === 'ar') {
    return storedLanguage;
  }

  const deviceMatch = RNLocalize.findBestLanguageTag(supportedLanguages);
  if (deviceMatch?.languageTag && isAppLanguage(deviceMatch.languageTag)) {
    return deviceMatch.languageTag;
  }

  return defaultLanguage;
}

const initialLanguage = resolveInitialLanguage();
mmkv.set(storageKeys.language, initialLanguage);
ensureLayoutDirection(initialLanguage);

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: defaultLanguage,
  interpolation: { escapeValue: false },
  compatibilityJSON: 'v4',
});

/**
 * Persist a language change. When layout direction must flip, do not update
 * i18n in the current session — restart first and let boot load MMKV so the
 * new language appears only after relaunch (Milango-style).
 */
export async function setAppLanguage(language: AppLanguage): Promise<void> {
  const currentLanguage: AppLanguage = i18n.language.startsWith('en')
    ? 'en'
    : 'ar';
  if (language === currentLanguage) {
    return;
  }

  const previousIsRtl = readPersistedIsRtl() ?? isRtlLanguage(currentLanguage);
  const nextIsRtl = isRtlLanguage(language);
  const directionChanged = previousIsRtl !== nextIsRtl;

  mmkv.set(storageKeys.language, language);

  if (directionChanged) {
    applyLayoutDirection(language);
    restartAppAfterDelay();
    return;
  }

  await i18n.changeLanguage(language);
  applyLayoutDirection(language);
}

export { i18n };

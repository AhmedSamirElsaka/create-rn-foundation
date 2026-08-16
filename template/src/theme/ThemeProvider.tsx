import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { useColorScheme } from 'react-native';
import { mmkv } from '../shared/storage/mmkv';
import { storageKeys } from '../shared/storage/storageKeys';
import { darkTheme, lightTheme, type AppTheme } from './theme';

export type AppearancePreference = 'system' | 'light' | 'dark';

type ThemeContextValue = {
  theme: AppTheme;
  appearance: AppearancePreference;
  setAppearance: (value: AppearancePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readAppearance(): AppearancePreference {
  const stored = mmkv.getString(storageKeys.appearance);
  return stored === 'light' || stored === 'dark' ? stored : 'system';
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const colorScheme = useColorScheme();
  const [appearance, setAppearanceState] =
    useState<AppearancePreference>(readAppearance);
  const isDark =
    appearance === 'dark' ||
    (appearance === 'system' && colorScheme === 'dark');
  const theme = isDark ? darkTheme : lightTheme;

  const setAppearance = useCallback((value: AppearancePreference) => {
    if (value === 'system') {
      mmkv.remove(storageKeys.appearance);
    } else {
      mmkv.set(storageKeys.appearance, value);
    }
    setAppearanceState(value);
  }, []);

  const value = useMemo(
    () => ({ theme, appearance, setAppearance }),
    [appearance, setAppearance, theme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

function useThemeContext(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useAppTheme must be used within ThemeProvider');
  }
  return value;
}

export function useAppTheme(): AppTheme {
  return useThemeContext().theme;
}

export function useAppearance(): Pick<
  ThemeContextValue,
  'appearance' | 'setAppearance'
> {
  const { appearance, setAppearance } = useThemeContext();
  return { appearance, setAppearance };
}

import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  useAppearance,
  useAppTheme,
  type AppearancePreference,
} from '../../theme/ThemeProvider';
import type { AppTheme } from '../../theme/theme';
import { AppText } from './AppText';

const appearances = [
  { id: 'system', labelKey: 'common.appearanceSystem' },
  { id: 'light', labelKey: 'common.appearanceLight' },
  { id: 'dark', labelKey: 'common.appearanceDark' },
] as const satisfies ReadonlyArray<{
  id: AppearancePreference;
  labelKey:
    | 'common.appearanceSystem'
    | 'common.appearanceLight'
    | 'common.appearanceDark';
}>;

export function AppearanceSwitcher() {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const { appearance, setAppearance } = useAppearance();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View accessibilityLabel={t('common.appearance')} style={styles.root}>
      {appearances.map(option => {
        const selected = option.id === appearance;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => {
              if (!selected) {
                setAppearance(option.id);
              }
            }}
            style={[styles.chip, selected ? styles.selectedChip : undefined]}
          >
            <AppText
              variant="label"
              color={selected ? 'onPrimary' : 'primary'}
            >
              {t(option.labelKey)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    root: {
      flexDirection: 'row',
      alignSelf: 'center',
      gap: theme.spacing.sm,
    },
    chip: {
      minHeight: 42,
      minWidth: 84,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.radii.full,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.surface,
    },
    selectedChip: {
      backgroundColor: theme.colors.primary,
    },
  });
}

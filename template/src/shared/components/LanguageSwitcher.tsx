import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAppTheme } from '../../theme/ThemeProvider';
import type { AppTheme } from '../../theme/theme';
import { setAppLanguage, type AppLanguage } from '../i18n';
import { AppText } from './AppText';

const languages = [
  { id: 'ar', label: 'العربية' },
  { id: 'en', label: 'English' },
] as const satisfies ReadonlyArray<{ id: AppLanguage; label: string }>;

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [pending, setPending] = useState(false);
  const activeLanguage: AppLanguage = i18n.language.startsWith('en')
    ? 'en'
    : 'ar';

  const requestLanguageChange = (language: AppLanguage, label: string) => {
    if (language === activeLanguage || pending) {
      return;
    }

    Alert.alert(
      t('settings.languageConfirmTitle'),
      t('settings.languageConfirmMessage', { language: label }),
      [
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
        {
          text: t('settings.languageConfirmAction'),
          onPress: () => {
            setPending(true);
            setAppLanguage(language).catch(() => {
              setPending(false);
            });
          },
        },
      ],
    );
  };

  return (
    <View accessibilityLabel={t('onboarding.language')} style={styles.root}>
      {languages.map(language => {
        const selected = language.id === activeLanguage;
        return (
          <Pressable
            key={language.id}
            accessibilityRole="radio"
            accessibilityState={{ selected, disabled: pending }}
            disabled={pending}
            onPress={() => requestLanguageChange(language.id, language.label)}
            style={[
              styles.chip,
              selected ? styles.selectedChip : undefined,
              pending ? styles.disabledChip : undefined,
            ]}
          >
            <AppText
              variant="label"
              color={selected ? 'onPrimary' : 'primary'}
            >
              {language.label}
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
    },
    selectedChip: {
      backgroundColor: theme.colors.primary,
    },
    disabledChip: {
      opacity: 0.55,
    },
  });
}

import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAppDispatch } from '../../app/store/hooks';
import { AppearanceSwitcher } from '../../shared/components/AppearanceSwitcher';
import { AppHeader } from '../../shared/components/AppHeader';
import { AppText } from '../../shared/components/AppText';
import { Button } from '../../shared/components/Button';
import { LanguageSwitcher } from '../../shared/components/LanguageSwitcher';
import {
  ScreenWrapper,
  screenEdgePresets,
} from '../../shared/components/ScreenWrapper';
import { useAppTheme } from '../../theme/ThemeProvider';
import type { AppTheme } from '../../theme/theme';
import { setOnboarded } from './model/appSlice';

export function SettingsScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <ScreenWrapper edges={screenEdgePresets.tab} style={styles.screen}>
      <AppHeader title={t('settings.title')} />
      <View style={styles.body}>
        <AppText color="textMuted">{t('settings.description')}</AppText>
        <LanguageSwitcher />
        <AppearanceSwitcher />
        <Button
          label={t('common.resetOnboarding')}
          variant="outline"
          onPress={() => dispatch(setOnboarded(false))}
        />
      </View>
    </ScreenWrapper>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    screen: { paddingBottom: theme.spacing.lg },
    body: {
      flex: 1,
      paddingHorizontal: theme.spacing.lg,
      gap: theme.spacing.lg,
    },
  });
}

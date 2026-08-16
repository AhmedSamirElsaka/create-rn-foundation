import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText } from '../../shared/components/AppText';
import { Icon } from '../../shared/components/Icon';
import {
  ScreenWrapper,
  screenEdgePresets,
} from '../../shared/components/ScreenWrapper';
import { useAppTheme } from '../../theme/ThemeProvider';
import type { AppTheme } from '../../theme/theme';

export function ReadyScreen() {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <ScreenWrapper edges={screenEdgePresets.tab} style={styles.screen}>
      <View style={styles.icon}>
        <Icon
          name="checkmark-circle"
          size={72}
          color={theme.colors.success}
        />
      </View>
      <AppText variant="title" style={styles.center}>
        {t('ready.title')}
      </AppText>
      <AppText color="textMuted" style={styles.description}>
        {t('ready.description')}
      </AppText>
    </ScreenWrapper>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    screen: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.xl,
      gap: theme.spacing.lg,
    },
    icon: {
      width: 128,
      height: 128,
      borderRadius: theme.radii.full,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.primarySoft,
    },
    center: { textAlign: 'center' },
    description: {
      maxWidth: 360,
      textAlign: 'center',
    },
  });
}

import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAppTheme } from '../../theme/ThemeProvider';
import type { AppTheme } from '../../theme/theme';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { AppText } from './AppText';

export function NetworkBanner() {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const { isConnected } = useNetworkStatus();
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (isConnected) {
    return null;
  }

  return (
    <View style={styles.banner}>
      <AppText variant="label" color="onPrimary" style={styles.text}>
        {t('common.offline')}
      </AppText>
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    banner: {
      backgroundColor: theme.colors.danger,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    text: { textAlign: 'center' },
  });
}

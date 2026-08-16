import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useAppTheme } from '../../theme/ThemeProvider';
import type { AppTheme } from '../../theme/theme';
import { useDirectionalIcons } from '../hooks/useDirectionalIcons';
import { AppText } from './AppText';
import { Icon } from './Icon';

type AppHeaderProps = {
  title: string;
  showBack?: boolean;
};

export function AppHeader({ title, showBack = false }: AppHeaderProps) {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const theme = useAppTheme();
  const { backChevron } = useDirectionalIcons();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.root}>
      {showBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          hitSlop={8}
          onPress={() => navigation.goBack()}
          style={styles.iconButton}
        >
          <Icon name={backChevron} color={theme.colors.text} />
        </Pressable>
      ) : (
        <View style={styles.iconButton} />
      )}
      <AppText variant="heading" style={styles.title}>
        {title}
      </AppText>
      <View style={styles.iconButton} />
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    root: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing.md,
    },
    title: { flex: 1, textAlign: 'center' },
    iconButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}

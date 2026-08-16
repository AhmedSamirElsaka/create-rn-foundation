import { useMemo } from 'react';
import {
  StyleSheet,
  Text as NativeText,
  type TextProps as NativeTextProps,
} from 'react-native';
import { useAppTheme } from '../../theme/ThemeProvider';
import type { AppTheme } from '../../theme/theme';

type AppTextProps = NativeTextProps & {
  variant?: keyof AppTheme['typography'];
  color?: keyof AppTheme['colors'];
};

export function AppText({
  variant = 'body',
  color = 'text',
  style,
  ...props
}: AppTextProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <NativeText
      style={[styles.base, styles[variant], styles[color], style]}
      {...props}
    />
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    base: { textAlign: 'left' },
    display: theme.typography.display,
    title: theme.typography.title,
    heading: theme.typography.heading,
    body: theme.typography.body,
    label: theme.typography.label,
    caption: theme.typography.caption,
    background: { color: theme.colors.background },
    surface: { color: theme.colors.surface },
    surfaceMuted: { color: theme.colors.surfaceMuted },
    surfaceRaised: { color: theme.colors.surfaceRaised },
    text: { color: theme.colors.text },
    textMuted: { color: theme.colors.textMuted },
    primary: { color: theme.colors.primary },
    primaryStrong: { color: theme.colors.primaryStrong },
    primarySoft: { color: theme.colors.primarySoft },
    onPrimary: { color: theme.colors.onPrimary },
    border: { color: theme.colors.border },
    inputBackground: { color: theme.colors.inputBackground },
    danger: { color: theme.colors.danger },
    success: { color: theme.colors.success },
  });
}

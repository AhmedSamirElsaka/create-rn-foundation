import { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAppTheme } from '../../theme/ThemeProvider';
import type { AppTheme } from '../../theme/theme';
import { useTextInputAlign } from '../hooks/useTextInputAlign';
import type { IconName } from '../types/icon';
import { AppText } from './AppText';
import { Icon } from './Icon';

export type InputProps = TextInputProps & {
  label?: string;
  error?: string;
  leadingIcon?: IconName;
  isPassword?: boolean;
};

export function Input({
  label,
  error,
  leadingIcon,
  isPassword = false,
  secureTextEntry,
  style,
  ...props
}: InputProps) {
  const theme = useAppTheme();
  const { t } = useTranslation();
  const textAlign = useTextInputAlign();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const hideSecure = isPassword ? !passwordVisible : Boolean(secureTextEntry);

  return (
    <View style={styles.container}>
      {label ? <AppText variant="label">{label}</AppText> : null}
      <View
        style={[styles.inputRow, error ? styles.inputRowError : undefined]}
      >
        {leadingIcon ? (
          <Icon
            name={leadingIcon}
            size={21}
            color={theme.colors.textMuted}
          />
        ) : null}
        <TextInput
          placeholderTextColor={theme.colors.textMuted}
          secureTextEntry={hideSecure}
          style={[styles.input, { textAlign }, style]}
          {...props}
        />
        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              passwordVisible
                ? t('common.hidePassword')
                : t('common.showPassword')
            }
            hitSlop={8}
            onPress={() => setPasswordVisible(current => !current)}
          >
            <Icon
              name={passwordVisible ? 'eye-outline' : 'eye-off-outline'}
              size={21}
              color={theme.colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="label" color="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: { gap: theme.spacing.xs },
    inputRow: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
      backgroundColor: theme.colors.inputBackground,
      borderColor: theme.colors.border,
      borderWidth: 1,
      borderRadius: theme.radii.md,
      paddingHorizontal: theme.spacing.md,
      direction: 'ltr',
    },
    inputRowError: { borderColor: theme.colors.danger },
    input: {
      ...theme.typography.body,
      flex: 1,
      color: theme.colors.text,
      paddingVertical: 0,
      minHeight: 24,
    },
  });
}

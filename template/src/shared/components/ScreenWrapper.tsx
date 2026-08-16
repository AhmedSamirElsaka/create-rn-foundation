import { useMemo, type PropsWithChildren } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useAppTheme } from '../../theme/ThemeProvider';
import type { AppTheme } from '../../theme/theme';

export const screenEdgePresets = {
  all: ['top', 'bottom', 'left', 'right'] as Edge[],
  tab: ['top', 'left', 'right'] as Edge[],
  none: [] as Edge[],
};

type ScreenWrapperProps = PropsWithChildren<{
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  scrollable?: boolean;
  keyboardAvoiding?: boolean;
}>;

export function ScreenWrapper({
  children,
  edges = screenEdgePresets.all,
  style,
  contentContainerStyle,
  scrollable = false,
  keyboardAvoiding = false,
}: ScreenWrapperProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const content = scrollable ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.grow, contentContainerStyle]}
      style={styles.flex}
    >
      {children}
    </ScrollView>
  ) : (
    children
  );

  const body = keyboardAvoiding ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {content}
    </KeyboardAvoidingView>
  ) : (
    content
  );

  return (
    <SafeAreaView edges={edges} style={[styles.root, style]}>
      {body}
    </SafeAreaView>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    flex: { flex: 1 },
    grow: { flexGrow: 1 },
  });
}

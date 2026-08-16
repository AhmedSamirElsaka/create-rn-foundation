import { useMemo, type PropsWithChildren } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { queryClient } from '../../shared/api/queryClient';
import { ErrorBoundary } from '../../shared/components/ErrorBoundary';
import '../../shared/i18n';
import { ThemeProvider, useAppTheme } from '../../theme/ThemeProvider';
import { persistor, store } from '../store/store';

function ThemedNavigationContainer({ children }: PropsWithChildren) {
  const theme = useAppTheme();
  const navigationTheme = useMemo(() => {
    const base = theme.isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
        notification: theme.colors.danger,
      },
    };
  }, [theme]);

  return (
    <NavigationContainer theme={navigationTheme}>{children}</NavigationContainer>
  );
}

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <GestureHandlerRootView style={styles.root}>
      <Provider store={store}>
        <PersistGate
          persistor={persistor}
          loading={
            <View style={styles.loading}>
              <ActivityIndicator />
            </View>
          }
        >
          <QueryClientProvider client={queryClient}>
            <SafeAreaProvider>
              <ThemeProvider>
                <ErrorBoundary>
                  <ThemedNavigationContainer>
                    {children}
                  </ThemedNavigationContainer>
                </ErrorBoundary>
              </ThemeProvider>
            </SafeAreaProvider>
          </QueryClientProvider>
        </PersistGate>
      </Provider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

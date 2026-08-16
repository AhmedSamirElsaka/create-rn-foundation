import { StatusBar } from 'react-native';
import { RootNavigator } from './navigation/RootNavigator';
import { AppProviders } from './providers/AppProviders';
import { useBootSplash } from '../shared/hooks/useBootSplash';
import { useAppTheme } from '../theme/ThemeProvider';

export function App() {
  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}

function AppContent() {
  const theme = useAppTheme();
  useBootSplash();

  return (
    <>
      <StatusBar
        barStyle={theme.isDark ? 'light-content' : 'dark-content'}
      />
      <RootNavigator />
    </>
  );
}

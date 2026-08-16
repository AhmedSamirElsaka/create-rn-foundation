import { StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector } from '../store/hooks';
import { selectIsOnboarded } from '../../features/app/model/selectors';
import { OnboardingScreen } from '../../features/onboarding/OnboardingScreen';
import { NetworkBanner } from '../../shared/components/NetworkBanner';
import { MainTabNavigator } from './MainTabNavigator';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const isOnboarded = useAppSelector(selectIsOnboarded);

  return (
    <View style={styles.root}>
      <NetworkBanner />
      <Stack.Navigator
        key={isOnboarded ? 'main' : 'onboarding'}
        screenOptions={{ headerShown: false }}
      >
        {isOnboarded ? (
          <Stack.Screen name="Main" component={MainTabNavigator} />
        ) : (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        )}
      </Stack.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});

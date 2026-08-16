import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../shared/components/Icon';
import { useScreenInsets } from '../../shared/hooks/useScreenInsets';
import type { IconName } from '../../shared/types/icon';
import { useAppTheme } from '../../theme/ThemeProvider';
import { HomeStackNavigator } from './HomeStackNavigator';
import { SettingsStackNavigator } from './SettingsStackNavigator';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const tabIcons: Record<
  keyof MainTabParamList,
  { idle: IconName; active: IconName }
> = {
  HomeTab: { idle: 'home-outline', active: 'home' },
  SettingsTab: { idle: 'settings-outline', active: 'settings' },
};

function createTabBarIcon(routeName: keyof MainTabParamList) {
  return function TabBarIcon({
    color,
    size,
    focused,
  }: {
    color: string;
    size: number;
    focused: boolean;
  }) {
    const icons = tabIcons[routeName];
    return (
      <Icon
        name={focused ? icons.active : icons.idle}
        size={size}
        color={color}
      />
    );
  };
}

const homeTabBarIcon = createTabBarIcon('HomeTab');
const settingsTabBarIcon = createTabBarIcon('SettingsTab');

export function MainTabNavigator() {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const insets = useScreenInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          minHeight: 56 + insets.bottom,
          paddingTop: theme.spacing.sm,
          paddingBottom: Math.max(insets.bottom, theme.spacing.sm),
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        },
        tabBarLabelStyle: theme.typography.caption,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{ title: t('tabs.home'), tabBarIcon: homeTabBarIcon }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsStackNavigator}
        options={{ title: t('tabs.settings'), tabBarIcon: settingsTabBarIcon }}
      />
    </Tab.Navigator>
  );
}

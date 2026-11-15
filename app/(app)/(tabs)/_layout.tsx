/**
 * Bottom tabs: Home / Activity / More (Figma tab bar 2508:380).
 * Expo Router's JS Tabs, styled to match: white bar, 24px icons, 12px labels,
 * blue when active.
 */
import { Tabs } from 'expo-router';
import { Icon, type IconName } from '@/components';
import { useTheme, fonts } from '@/theme';

function tabIcon(name: IconName) {
  return function TabIcon({ focused }: { focused: boolean }) {
    return <Icon name={name} color={focused ? 'primaryText' : 'textPrimary'} />;
  };
}

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryText,
        tabBarInactiveTintColor: colors.textPrimary,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12, letterSpacing: 0.1, marginTop: 2 },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.divider, paddingTop: 6 },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: tabIcon('home') }} />
      <Tabs.Screen name="activity" options={{ title: 'Activity', tabBarIcon: tabIcon('calendar') }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: tabIcon('menu') }} />
    </Tabs>
  );
}

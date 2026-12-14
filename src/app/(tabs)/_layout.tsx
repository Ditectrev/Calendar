import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CalendarTabIcon, ListTabIcon } from '@/components/TabIcons';
import { ThemeSwitch } from '@/components/ThemeSwitch';
import { useTheme } from '@/theme/ThemeProvider';

export default function TabLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.shell, { backgroundColor: colors.bg }]}>
      <View style={[styles.theme, { paddingTop: insets.top + 10 }]}>
        <ThemeSwitch />
      </View>
      <View style={styles.scenes}>
        <Tabs
          screenOptions={{
            headerShown: false,
            lazy: false,
            tabBarShowLabel: false,
            tabBarActiveTintColor: colors.ink,
            tabBarInactiveTintColor: colors.ink,
            tabBarStyle: {
              backgroundColor: colors.card,
              borderTopWidth: 0,
              height: 64,
              paddingTop: 8,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -2 },
              shadowOpacity: 0.1,
              shadowRadius: 12,
              elevation: 8,
            },
            sceneStyle: { backgroundColor: colors.bg },
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Month',
              tabBarAccessibilityLabel: 'Month',
              tabBarIcon: ({ color, focused }) => (
                <View style={{ opacity: focused ? 1 : 0.6 }}>
                  <CalendarTabIcon color={typeof color === 'string' ? color : colors.ink} />
                </View>
              ),
            }}
          />
          <Tabs.Screen
            name="today"
            options={{
              title: 'Today',
              tabBarAccessibilityLabel: "Today's list",
              tabBarIcon: ({ color, focused }) => (
                <View style={{ opacity: focused ? 1 : 0.6 }}>
                  <ListTabIcon color={typeof color === 'string' ? color : colors.ink} />
                </View>
              ),
            }}
          />
        </Tabs>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
  },
  theme: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  scenes: {
    flex: 1,
  },
});

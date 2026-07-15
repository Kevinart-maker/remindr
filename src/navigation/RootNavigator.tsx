import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import HomeScreen from '@/screens/HomeScreen';
import TasksScreen from '@/screens/TasksScreen';
import SettingsScreen from '@/screens/SettingsScreen';
import { colors } from '@/theme/colors';
import { HomeIcon, ListIcon, SettingsIcon } from '@/theme/icons';

const Tab = createBottomTabNavigator();

const ICONS: Record<string, React.ComponentType<{ size?: number; color?: string; opacity?: number }>> = {
  Home: HomeIcon,
  Tasks: ListIcon,
  Settings: SettingsIcon,
};

function PillTabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.pillWrap}>
      <View style={styles.pill}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const Icon = ICONS[route.name];
          return (
            <TouchableOpacity
              key={route.key}
              onPress={() => navigation.navigate(route.name)}
              style={styles.pillItem}
              activeOpacity={0.7}
            >
              {focused && <View style={styles.activeBubble} />}
              <Icon size={focused ? 26 : 22} color={colors.navIcon} opacity={focused ? 1 : 0.6} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{ headerShown: false }}
        tabBar={(props) => <PillTabBar {...props} />}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Tasks" component={TasksScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  pillWrap: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: colors.navPill,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    // Subtle top sheen to read as glass rather than a flat dark pill.
    shadowColor: '#ffffff',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: -1 },
  },
  pillItem: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  activeBubble: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
});

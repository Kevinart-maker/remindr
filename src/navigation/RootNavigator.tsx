import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '@/screens/HomeScreen';
import TasksScreen from '@/screens/TasksScreen';
import SettingsScreen from '@/screens/SettingsScreen';
import { colors } from '@/theme/colors';

const Tab = createBottomTabNavigator();

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Home: 'home',
  Tasks: 'list',
  Settings: 'settings',
};

function PillTabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.pillWrap}>
      <View style={styles.pill}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          return (
            <TouchableOpacity
              key={route.key}
              onPress={() => navigation.navigate(route.name)}
              style={styles.pillItem}
              activeOpacity={0.7}
            >
              <Ionicons
                name={ICONS[route.name]}
                size={focused ? 26 : 22}
                color={colors.navIcon}
              />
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
    gap: 24,
    backgroundColor: colors.navPill,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 32,
  },
  pillItem: { alignItems: 'center', justifyContent: 'center' },
});

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts } from '@/theme/colors';

export default function TasksScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>All Tasks</Text>
      <Text style={styles.subtitle}>Weekly and monthly task management goes here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: 24, paddingTop: 60, gap: 8 },
  title: { fontFamily: fonts.serif, fontSize: 36, color: colors.text },
  subtitle: { fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted },
});

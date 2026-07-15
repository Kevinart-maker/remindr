import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { colors, fonts } from '@/theme/colors';
import { useSettings } from '@/hooks/useSettings';
import { formatTime12h, parseTime } from '@/lib/settings';
import { syncScheduledNotifications, requestNotificationPermission } from '@/lib/notifications';
import { clearCompletedTasks } from '@/lib/storage';

function timeStringToDate(time: string): Date {
  const { hour, minute } = parseTime(time);
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d;
}

function dateToTimeString(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function SettingsScreen() {
  const { settings, setSettings } = useSettings();
  const [editingField, setEditingField] = useState<'morningReminderTime' | 'eveningRecapTime' | null>(null);
  const [clearing, setClearing] = useState(false);

  const onTimeChange = async (event: { type: string }, selectedDate?: Date) => {
    const field = editingField;
    setEditingField(null);
    if (event.type !== 'set' || !selectedDate || !field) return;
    const next = { ...settings, [field]: dateToTimeString(selectedDate) };
    await setSettings({ [field]: next[field] });
    await syncScheduledNotifications(next);
  };

  const onToggleRollOver = async (value: boolean) => {
    await setSettings({ rollOverUnfinished: value });
  };

  const onToggleNotifications = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert(
          'Notifications blocked',
          'Enable notifications for Remindr in your device settings to turn this on.'
        );
        return;
      }
    }
    const next = { ...settings, notificationsEnabled: value };
    await setSettings({ notificationsEnabled: value });
    await syncScheduledNotifications(next);
  };

  const onClearCompleted = () => {
    Alert.alert('Clear completed tasks', 'This removes every completed task (daily, weekly, and monthly). This can’t be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          setClearing(true);
          await clearCompletedTasks();
          setClearing(false);
        },
      },
    ]);
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.list}>
        <TouchableOpacity
          style={styles.row}
          activeOpacity={0.7}
          onPress={() => setEditingField('morningReminderTime')}
        >
          <Text style={styles.rowLabel}>Morning reminder</Text>
          <Text style={styles.rowValue}>{formatTime12h(settings.morningReminderTime)}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.row}
          activeOpacity={0.7}
          onPress={() => setEditingField('eveningRecapTime')}
        >
          <Text style={styles.rowLabel}>Evening recap</Text>
          <Text style={styles.rowValue}>{formatTime12h(settings.eveningRecapTime)}</Text>
        </TouchableOpacity>

        <View style={styles.row}>
          <Text style={styles.rowLabel}>Roll over unfinished tasks</Text>
          <Switch
            value={settings.rollOverUnfinished}
            onValueChange={onToggleRollOver}
            trackColor={{ false: colors.textMuted, true: colors.accent }}
            thumbColor="#ffffff"
          />
        </View>

        <View style={styles.row}>
          <Text style={styles.rowLabel}>Notifications</Text>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={onToggleNotifications}
            trackColor={{ false: colors.textMuted, true: colors.accent }}
            thumbColor="#ffffff"
          />
        </View>

        <TouchableOpacity style={styles.row} activeOpacity={0.7} onPress={onClearCompleted} disabled={clearing}>
          <Text style={styles.rowLabel}>Clear completed tasks</Text>
          <Text style={styles.clearLabel}>{clearing ? 'Clearing…' : 'Clear'}</Text>
        </TouchableOpacity>
      </View>

      {editingField && (
        <DateTimePicker
          value={timeStringToDate(settings[editingField])}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onTimeChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, marginTop: 56, paddingHorizontal: 15, paddingTop: 21, gap: 32 },
  title: { fontFamily: fonts.serif, fontSize: 48, color: colors.text, letterSpacing: -1.92 },
  list: { gap: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 52,
    paddingHorizontal: 16,
    borderRadius: 32,
    backgroundColor: colors.panel,
  },
  rowLabel: { fontFamily: fonts.sans, fontSize: 16, color: colors.text, letterSpacing: -0.5 },
  rowValue: { fontFamily: fonts.sans, fontSize: 14, color: 'rgba(0,0,0,0.5)' },
  clearLabel: { fontFamily: fonts.sans, fontSize: 14, color: colors.accent },
});

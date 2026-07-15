import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { parseTime, type Settings } from '@/lib/settings';

const MORNING_ID = 'remindr-morning-reminder';
const EVENING_ID = 'remindr-evening-recap';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/** Cancels and reschedules the morning/evening notifications to match current settings. */
export async function syncScheduledNotifications(settings: Settings): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  await Notifications.cancelScheduledNotificationAsync(MORNING_ID).catch(() => {});
  await Notifications.cancelScheduledNotificationAsync(EVENING_ID).catch(() => {});

  if (!settings.notificationsEnabled) return;

  const granted = await requestNotificationPermission();
  if (!granted) return;

  const morning = parseTime(settings.morningReminderTime);
  await Notifications.scheduleNotificationAsync({
    identifier: MORNING_ID,
    content: {
      title: 'Good morning ☀️',
      body: 'Time to check your daily tasks.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: morning.hour,
      minute: morning.minute,
      channelId: 'reminders',
    },
  });

  const evening = parseTime(settings.eveningRecapTime);
  await Notifications.scheduleNotificationAsync({
    identifier: EVENING_ID,
    content: {
      title: 'Evening recap 🌙',
      body: 'See how your day went.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: evening.hour,
      minute: evening.minute,
      channelId: 'reminders',
    },
  });
}

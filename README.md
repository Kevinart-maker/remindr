# Vault

Personal daily / weekly / monthly task tracker. Expo + React Native, on-device storage, Android home screen widget.

## Setup

1. **Install**
   ```
   npm install
   ```

2. **Run** (widgets need a dev build, not Expo Go)
   ```
   npx expo prebuild
   npx expo run:android
   ```
   For iOS-only testing without the widget: `npx expo start` and open in Expo Go.

## Structure

```
index.js                    entry point — registers the widget task handler + root component
App.tsx                     root component, font loading
src/lib/date.ts              local-timezone date helpers (today, week/month ranges, formatting)
src/lib/storage.ts          AsyncStorage-backed task store (CRUD + change subscriptions + widget push)
src/lib/settings.ts          AsyncStorage-backed settings (reminder times, roll-over, notifications toggle)
src/lib/notifications.ts     schedules/cancels the daily morning + evening local notifications
src/hooks/useTasks.ts       daily/weekly/monthly data, streak logic, per-day detail lookup, roll-over merge
src/hooks/useSettings.ts     settings read/write hook, reactive across screens
src/screens/HomeScreen.tsx  Daily Tasks + clickable This Week / This Month cards
src/screens/TasksScreen.tsx All Tasks screen — Daily/Weekly/Monthly segmented list
src/screens/SettingsScreen.tsx  reminder times, roll-over + notifications toggles, clear completed
src/components/DayInsightModal.tsx  tap any day to see that day's task breakdown
src/navigation/             bottom pill nav (Home / Tasks / Settings) with active-tab glass highlight
src/theme/colors.ts         design tokens pulled from Figma
src/widgets/RemindrWidget.tsx      Android home screen widget UI (react-native-android-widget)
src/widgets/widget-task-handler.ts widget click/update handler (tick tasks, re-render)
assets/fonts/                ttf files bundled into the widget's native RemoteViews (no JS font loader there)
```

## Status

Home screen is wired to on-device storage (AsyncStorage) for daily tasks, plus live
week/month completion aggregation and streak calculation — all data stays on the phone,
no backend required. Every day in the "This Week" row and "This Month" heatmap is
tappable and opens a bottom-sheet breakdown of that day's tasks. All Tasks (Daily/Weekly/
Monthly, matching Figma) lets you add and check off tasks per type. Settings is fully
functional: morning/evening reminder times (native time picker) schedule real daily local
notifications, "Roll over unfinished tasks" merges yesterday's incomplete daily tasks into
today's list, "Notifications" is a master on/off switch (requests OS permission when
turned on), and "Clear completed tasks" wipes every done task after a confirm dialog. The
Android home screen widget is implemented: it shows today's tasks, current local time, a
live progress bar, and "N tasks left"; tapping a task ticks/unticks it directly in the
widget (no need to open the app), and tapping "+" opens the app straight into add-task
mode. Still to build: the Add/Edit task modal (currently inline-input only).

Note on "liquid glass": `expo-blur` only renders a real blur on iOS — on Android (this
app's target platform) it falls back to a plain translucent view, so it wasn't worth the
extra native dependency. The nav bar's glass look is instead a hand-tuned translucent
pill with a subtle top sheen and a frosted highlight bubble behind the active tab.

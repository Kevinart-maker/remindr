# Vault

Personal daily / weekly / monthly task tracker. Expo + React Native, Supabase backend, Android home screen widget.

## Setup

1. **Supabase**
   - Create a project at supabase.com
   - Open the SQL editor and run `supabase/schema.sql`
   - Copy your Project URL and anon public key

2. **Env**
   ```
   cp .env.example .env
   # fill in EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY
   ```

3. **Install**
   ```
   npm install
   ```

4. **Run** (widgets need a dev build, not Expo Go)
   ```
   npx expo prebuild
   npx expo run:android
   ```
   For iOS-only testing without the widget: `npx expo start` and open in Expo Go.

## Structure

```
App.tsx                    entry point, font loading
src/lib/supabase.ts         Supabase client
src/hooks/useTasks.ts       daily/weekly/monthly data + streak logic
src/screens/HomeScreen.tsx  Daily Tasks + This Week + This Month cards
src/navigation/             bottom pill nav (Home / Tasks / Settings)
src/theme/colors.ts         design tokens pulled from Figma
supabase/schema.sql         tasks table
```

## Status

Home screen is wired to Supabase for daily tasks, plus live week/month completion
aggregation and streak calculation. Still to build: the Android widget itself
(react-native-android-widget is installed and configured in app.json, but the
widget component/provider isn't written yet), the Add/Edit task modal for
weekly/monthly items, notifications, and the Tasks/Settings screens are stubs.

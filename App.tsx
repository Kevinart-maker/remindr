import React, { useEffect, useState } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, InstrumentSerif_400Regular } from '@expo-google-fonts/instrument-serif';
import { InstrumentSans_400Regular } from '@expo-google-fonts/instrument-sans';
import RootNavigator from '@/navigation/RootNavigator';
import { colors } from '@/theme/colors';

const BRANDED_SPLASH_MS = 900;

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded] = useFonts({
    InstrumentSerif_400Regular,
    InstrumentSans_400Regular,
  });
  const [showBrandedSplash, setShowBrandedSplash] = useState(true);

  useEffect(() => {
    if (!fontsLoaded) return;
    SplashScreen.hideAsync();
    const timer = setTimeout(() => setShowBrandedSplash(false), BRANDED_SPLASH_MS);
    return () => clearTimeout(timer);
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  // The OS-native splash can only show a plain icon (Android 12+ clips anything
  // more), so the "Remindr" wordmark lockup is shown here instead, in JS, once
  // fonts are ready — this is the only place it can render in Instrument Serif.
  if (showBrandedSplash) {
    return (
      <View style={styles.brandedSplash}>
        <Image
          source={require('./assets/splash-icon.png')}
          style={styles.brandedSplashImage}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <RootNavigator />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  brandedSplash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  brandedSplashImage: {
    width: 220,
    height: 220,
  },
});

import '@/global.css';

import { YouVersionProvider } from '@youversion/platform-react-native-expo-ui';
import { PortalHost } from '@rn-primitives/portal';
import { Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Text } from '@/components/ui/text';
import { ReaderNavigationProvider } from '@/lib/reader-navigation';
import { NAV_THEME } from '@/lib/theme';
import { AUTH_REDIRECT_URI } from '@/lib/youversion';
import { AppleAuthProvider } from '@/providers/apple-auth';
import {
  ThemePreferenceProvider,
  useThemePreference,
} from '@/providers/theme-preference';

function MissingAppKey() {
  return (
    <View className="bg-background flex-1 items-center justify-center px-8">
      <Text className="text-foreground text-center text-lg font-bold">Missing YouVersion App Key</Text>
      <Text className="text-muted-foreground mt-3 text-center text-sm leading-5">
        Set EXPO_PUBLIC_YOUVERSION_APP_KEY in .env.local and restart Metro.
      </Text>
    </View>
  );
}

function AppProviders({ appKey }: { appKey: string }) {
  const { preference, colorScheme } = useThemePreference();

  return (
    <YouVersionProvider
      appKey={appKey}
      theme={preference === 'system' ? 'system' : preference}
      auth={{ redirectUri: AUTH_REDIRECT_URI }}
      fallback={
        <View className="bg-background flex-1 items-center justify-center">
          <Text className="text-muted-foreground text-sm">Loading Bible…</Text>
        </View>
      }>
      <AppleAuthProvider>
        <ThemeProvider value={NAV_THEME[colorScheme]}>
          <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
          <AnimatedSplashOverlay />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="callback" options={{ animation: 'none', gestureEnabled: false }} />
            <Stack.Screen name="delete-account" options={{ presentation: 'modal' }} />
          </Stack>
          <PortalHost />
        </ThemeProvider>
      </AppleAuthProvider>
    </YouVersionProvider>
  );
}

export default function RootLayout() {
  const appKey = process.env.EXPO_PUBLIC_YOUVERSION_APP_KEY;

  if (!appKey) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <MissingAppKey />
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemePreferenceProvider>
        <ReaderNavigationProvider>
          <AppProviders appKey={appKey} />
        </ReaderNavigationProvider>
      </ThemePreferenceProvider>
    </GestureHandlerRootView>
  );
}

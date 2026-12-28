import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import {
  YOUVERSION_ACCOUNT_SETTINGS_URL,
  YOUVERSION_DELETE_ACCOUNT_HELP_URL,
} from '@/lib/account-deletion';
import type { AuthState } from '@/lib/auth-state';
import { useAuthState } from '@/providers/apple-auth';

type Step = 'confirm' | 'deleting' | 'done';

function explanationFor(state: AuthState): { title: string; bullets: string[] } {
  if (state.status === 'apple') {
    return {
      title: 'Delete this Apple sign-in from Simple Bible?',
      bullets: [
        'Removes your name, email, and Apple user ID stored on this device for Simple Bible.',
        'Signs you out of Simple Bible on this device.',
        'Does not delete a YouVersion account (use YouVersion sign-in settings for that).',
        'To disconnect Apple from Simple Bible entirely, use Settings → Apple ID → Sign in with Apple on your iPhone.',
      ],
    };
  }
  if (state.status === 'youversion') {
    return {
      title: 'Remove YouVersion from Simple Bible?',
      bullets: [
        'Signs you out and deletes YouVersion tokens, highlight cache, and other session data stored on this device.',
        'Does not delete your YouVersion member account. Permanently deleting your account must be done with YouVersion.',
        'After you continue, we will open YouVersion’s account settings in your browser so you can complete account deletion there if you choose.',
      ],
    };
  }
  return {
    title: 'Delete account',
    bullets: ['You are not signed in.'],
  };
}

export default function DeleteAccountScreen() {
  const { state, isLoading, deleteLocalAccount } = useAuthState();
  const [step, setStep] = useState<Step>('confirm');
  const [error, setError] = useState<string | null>(null);
  const [deletedProvider, setDeletedProvider] = useState<'apple' | 'youversion' | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (state.status === 'signed-out' && step === 'confirm') {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/settings');
      }
    }
  }, [isLoading, state.status, step]);

  const openYouVersionDeletion = useCallback(async () => {
    try {
      await Linking.openURL(YOUVERSION_ACCOUNT_SETTINGS_URL);
    } catch {
      await Linking.openURL(YOUVERSION_DELETE_ACCOUNT_HELP_URL);
    }
  }, []);

  const onConfirmDelete = useCallback(async () => {
    if (state.status === 'signed-out') return;
    setError(null);
    if (state.status === 'apple' || state.status === 'youversion') {
      setDeletedProvider(state.status);
    }
    setStep('deleting');
    try {
      await deleteLocalAccount();
      setStep('done');
    } catch (deleteError) {
      console.error(deleteError);
      setError('Could not finish deleting account data. Try again.');
      setStep('confirm');
    }
  }, [deleteLocalAccount, state.status]);

  const { title, bullets } = explanationFor(state);

  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="border-border flex-row items-center justify-between border-b px-4 py-3">
        <Text className="text-foreground text-lg font-bold">Delete account</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={() => router.back()}
          className="h-11 w-11 items-center justify-center rounded-full active:opacity-70 motion-safe:active:scale-[0.98]">
          <Text className="text-muted-foreground text-2xl leading-none">×</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerClassName="flex-grow px-5 pb-8 pt-6">
        {step === 'deleting' ? (
          <View className="flex-1 items-center justify-center py-16">
            <ActivityIndicator size="large" />
            <Text className="text-muted-foreground mt-4 text-center text-sm">
              Removing account data…
            </Text>
          </View>
        ) : null}

        {step === 'confirm' && isLoading ? (
          <ActivityIndicator accessibilityLabel="Checking sign-in" />
        ) : null}
        {step === 'confirm' && !isLoading && state.status !== 'signed-out' ? (
          <>
            <Text className="text-foreground text-xl font-bold leading-7">{title}</Text>
            <View className="mt-5 gap-3">
              {bullets.map((line) => (
                <View key={line} className="flex-row gap-2">
                  <Text className="text-muted-foreground text-[15px] leading-6">•</Text>
                  <Text className="text-muted-foreground flex-1 text-[15px] leading-6">{line}</Text>
                </View>
              ))}
            </View>
            {error ? (
              <Text className="text-destructive mt-4 text-center text-sm leading-5">{error}</Text>
            ) : null}
            <View className="mt-8 gap-3">
              <Button
                variant="destructive"
                className="h-12 rounded-full"
                onPress={() => {
                  void onConfirmDelete();
                }}>
                <Text>Delete account</Text>
              </Button>
              <Button variant="outline" className="h-12 rounded-full" onPress={() => router.back()}>
                <Text>Cancel</Text>
              </Button>
            </View>
          </>
        ) : null}

        {step === 'done' ? (
          <>
            <Text className="text-foreground text-xl font-bold leading-7">
              Account removed from this app
            </Text>
            <Text className="text-muted-foreground mt-3 text-[15px] leading-6">
              Local sign-in data for Simple Bible has been cleared and you are signed out.
            </Text>
            {deletedProvider === 'youversion' ? (
              <>
                <Text className="text-muted-foreground mt-4 text-[15px] leading-6">
                  To permanently delete your YouVersion member account (highlights, notes, and other
                  data on YouVersion’s servers), use YouVersion’s account settings in your browser.
                </Text>
                <Button
                  variant="outline"
                  className="mt-6 h-12 rounded-full"
                  onPress={() => {
                    void openYouVersionDeletion();
                  }}>
                  <Text>Open YouVersion account settings</Text>
                </Button>
                <Pressable
                  accessibilityRole="link"
                  className="mt-4 active:opacity-70 motion-safe:active:scale-[0.98]"
                  onPress={() => {
                    void Linking.openURL(YOUVERSION_DELETE_ACCOUNT_HELP_URL);
                  }}>
                  <Text className="text-primary text-center text-sm font-medium">
                    YouVersion help: delete your account
                  </Text>
                </Pressable>
              </>
            ) : deletedProvider === 'apple' ? (
              <Text className="text-muted-foreground mt-4 text-[15px] leading-6">
                Apple Sign In for this app is stored only on your device. Revoking the app
                connection requires iOS Settings (Apple ID → Sign in with Apple); Simple Bible has
                no server to complete Apple’s token revocation API.
              </Text>
            ) : null}
            <Button className="mt-8 h-12 rounded-full" onPress={() => router.replace('/settings')}>
              <Text>Back to Settings</Text>
            </Button>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

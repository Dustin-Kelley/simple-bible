import {
  onNotesChanged,
  useNotes,
  useYVAuth,
  type Note,
} from '@youversion/platform-react-native-expo-core';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { Text } from '@/components/ui/text';
import type { AuthState } from '@/lib/auth-state';
import { parseReference } from '@/lib/reference';
import { focusPassage, useReaderNavigation } from '@/lib/reader-navigation';
import {
  noteContentSnippet,
  notePassageLabel,
  sortNotesNewestFirst,
} from '@/lib/youversion-notes';

const HOME_NOTE_LIMIT = 5;
const LIST_PAGE_SIZE = 25;

type LoadState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; notes: Note[] }
  | { status: 'empty' }
  | { status: 'error' };

function canLoadYouVersionNotes(state: AuthState): boolean {
  return state.status === 'youversion';
}

function NotesPrompt({ onSignInPress }: { onSignInPress: () => void }) {
  return (
    <Pressable
      onPress={onSignInPress}
      accessibilityRole="button"
      className="bg-card dark:border-border rounded-[18px] px-[18px] py-4 dark:border active:opacity-70 motion-safe:active:scale-[0.98]">
      <Text className="text-foreground text-[15px] font-semibold leading-5">
        Sign in with YouVersion to see notes you have saved
      </Text>
      <Text className="text-primary mt-1.5 text-[13px] font-semibold">Open Settings</Text>
    </Pressable>
  );
}

export function PreviouslySavedNotes({ authState }: { authState: AuthState }) {
  const router = useRouter();
  const navigation = useReaderNavigation();
  const notesApi = useNotes();
  const { getAccessToken } = useYVAuth();
  const [loadState, setLoadState] = useState<LoadState>({ status: 'idle' });

  const enabled = canLoadYouVersionNotes(authState);

  const loadNotes = useCallback(async () => {
    if (!enabled) {
      setLoadState({ status: 'idle' });
      return;
    }

    // Refresh behind what is already shown, so revisiting Home doesn't swap it for a spinner.
    const hasContent = (state: LoadState) => state.status === 'ready' || state.status === 'empty';
    const fail = () =>
      setLoadState((state) => (hasContent(state) ? state : { status: 'error' }));

    setLoadState((state) => (hasContent(state) ? state : { status: 'loading' }));
    const token = await getAccessToken();
    if (token.status !== 'ok') {
      fail();
      return;
    }

    try {
      const page = await notesApi.list(token.token, { page_size: LIST_PAGE_SIZE });
      const sorted = sortNotesNewestFirst(page.data);
      if (sorted.length === 0) {
        setLoadState({ status: 'empty' });
        return;
      }
      setLoadState({ status: 'ready', notes: sorted });
    } catch {
      fail();
    }
  }, [enabled, getAccessToken, notesApi]);

  useFocusEffect(
    useCallback(() => {
      void loadNotes();
    }, [loadNotes])
  );

  useEffect(() => {
    if (!enabled) return;
    return onNotesChanged(() => {
      void loadNotes();
    });
  }, [enabled, loadNotes]);

  if (!enabled) {
    if (authState.status === 'apple') return null;
    return (
      <NotesPrompt
        onSignInPress={() => {
          router.navigate('/settings');
        }}
      />
    );
  }

  if (loadState.status === 'loading' || loadState.status === 'idle') {
    return (
      <View className="bg-card dark:border-border flex-row items-center justify-center gap-3 rounded-[18px] px-[18px] py-6 dark:border">
        <ActivityIndicator />
        <Text className="text-muted-foreground text-[13px] font-medium">Loading your notes…</Text>
      </View>
    );
  }

  if (loadState.status === 'error') {
    return (
      <Pressable
        onPress={() => {
          void loadNotes();
        }}
        accessibilityRole="button"
        className="bg-card dark:border-border rounded-[18px] px-[18px] py-4 dark:border active:opacity-70 motion-safe:active:scale-[0.98]">
        <Text className="text-foreground text-[15px] font-semibold">Could not load your notes</Text>
        <Text className="text-primary mt-1 text-[13px] font-semibold">Tap to try again</Text>
      </Pressable>
    );
  }

  if (loadState.status === 'empty') {
    return (
      <View className="bg-card dark:border-border rounded-[18px] px-[18px] py-4 dark:border">
        <Text className="text-muted-foreground text-[13px] font-medium leading-5">
          No saved notes yet. Add a note while reading in the YouVersion reader.
        </Text>
      </View>
    );
  }

  const visible = loadState.notes.slice(0, HOME_NOTE_LIMIT);

  const openNote = (note: Note) => {
    const passage = note.passage;
    if (!passage) return;

    const primary = passage.passage_id.split('+')[0]?.trim() ?? passage.passage_id;
    const startUsfm = primary.split('-')[0]?.trim() ?? primary;
    const parsed =
      parseReference(startUsfm) ??
      parseReference(primary);
    if (!parsed) return;

    focusPassage(navigation, {
      book: parsed.book,
      chapter: parsed.chapter,
      verse: parsed.verse,
      versionId: passage.version_id,
      passageId: passage.passage_id,
    });
    router.navigate('/read');
  };

  return (
    <>
      {visible.map((note) => {
        const label = notePassageLabel(note);
        const snippet = note.content.trim();
        return (
          <Pressable
            key={note.id}
            onPress={() => openNote(note)}
            disabled={!note.passage}
            className="bg-card dark:border-border mb-2.5 rounded-[18px] px-[18px] py-4 dark:border active:opacity-70 motion-safe:active:scale-[0.98]">
            <Text className="text-primary text-xs font-semibold">{label}</Text>
            {snippet.length > 0 ? (
              <Text className="text-foreground mt-1.5 text-[13px] font-medium leading-5" numberOfLines={3}>
                {noteContentSnippet(snippet)}
              </Text>
            ) : (
              <Text className="text-muted-foreground mt-1 text-[13px] font-medium">Passage bookmark</Text>
            )}
          </Pressable>
        );
      })}
    </>
  );
}
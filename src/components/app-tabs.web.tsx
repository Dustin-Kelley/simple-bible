import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { BookOpen, House, Settings } from 'lucide-react-native';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabButton } from '@/components/tab-button';
import { THEME } from '@/lib/theme';
import { useThemePreference } from '@/providers/theme-preference';

export default function AppTabs() {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useThemePreference();

  return (
    <Tabs>
      <meta name="theme-color" content={THEME[colorScheme].background} />
      <TabSlot style={{ flexBasis: 0, flexShrink: 1 }} />
      <TabList asChild>
        <View
          className="bg-background border-border flex-row border-t px-1.5 pt-2.5"
          style={{ paddingBottom: insets.bottom + 10, paddingLeft: insets.left + 6, paddingRight: insets.right + 6 }}>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon={House} label="Home" />
          </TabTrigger>
          <TabTrigger name="read" href="/read" asChild>
            <TabButton icon={BookOpen} label="Read" />
          </TabTrigger>
          <TabTrigger name="settings" href="/settings" asChild>
            <TabButton icon={Settings} label="Settings" />
          </TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}

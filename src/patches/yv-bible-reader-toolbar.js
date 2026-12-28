/**
 * App-owned override of @youversion/platform-react-native-expo-ui's reader toolbar.
 * Metro resolves this instead of the package file (see metro.config.js).
 * Reader "more" menu rows wrap icon + label in a horizontal flex row (SDK stacks them vertically).
 */
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useSpreadToolbar } from '../components/reader-pages';
import { ActivityIndicator, Platform, Pressable, StyleSheet, View, useWindowDimensions, } from 'react-native';
import { Button } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/components/ui/button';
import { Popover } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/components/ui/popover';
import { useTheme } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/hooks/use-theme';
import { useTokens } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/hooks/use-tokens';
import { useSdkTranslation } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/i18n/use-sdk-translation';
import { withAlpha } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/lib/color';
import { sansFace } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/theme/fonts';
import { palette } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/theme/palette';
import { AaIcon } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/native/icons/aa-icon';
import { ChevronLeftIcon } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/native/icons/chevron-left-icon';
import { ChevronRightIcon } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/native/icons/chevron-right-icon';
import { MoreIcon } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/native/icons/more-icon';
import { PersonIcon } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/native/icons/person-icon';
import { SearchIcon } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/native/icons/search-icon';
import { TransportPlayIcon } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/native/icons/transport-icons';
// Swift sets the picker labels in `.subheadline` (15/20). Inter ships no
// semibold face, so bold is the closest registered weight.
const LABEL_FONT_SIZE = 15;
const LABEL_LINE_HEIGHT = 20;
const LABEL_INSET = 2;
function boldLabelStyle(tokens) {
    return {
        ...sansFace(tokens.fontFamily.sans, 700),
        fontSize: LABEL_FONT_SIZE,
        lineHeight: LABEL_LINE_HEIGHT,
        textAlign: 'center',
        // Android fits ellipsized text edge to edge and clips bold glyph overhang.
        paddingHorizontal: LABEL_INSET,
    };
}
/** Reader bar labels do not grow past the size in the style. */
const READER_BAR_MAX_FONT_SCALE = 1;
const CHEVRON_HIT = 44;
const CAPSULE_MIN_HEIGHT = 44;
const CAPSULE_GAP = 8;
const TOOLBAR_PADDING_START = 16;
const TOOLBAR_PADDING_END = 12;
const MENU_ICON_SIZE = 20;
/** iOS-style menu: 44pt rows, inset panel, space between items (mobile-native). */
const MENU_ROW_MIN_HEIGHT = 44;
const MENU_WIDTH = 240;
const MENU_INSET = 12;
const MENU_ROW_SPACING = 8;
const MENU_ICON_LABEL_GAP = 10;
const MENU_ITEM_RADIUS = 10;
const TOOLBAR_ICON_SIZE = 24;
const MORE_HIT = 44;
const SEARCH_HIT = 44;
const VERSION_PADDING = 8;
const VERSION_LABEL_MIN = 44;
const VERSION_LABEL_MAX = 80;
const VERSION_LABEL_SHARE = 0.35;
/** Both chevrons, the gap between capsules, and the version padding. */
const PICKER_RESERVED = 2 * CHEVRON_HIT + CAPSULE_GAP + 2 * VERSION_PADDING;
/** Search, More, and the gaps before each, beside the pickers. */
const ACTIONS_WIDTH = SEARCH_HIT + MORE_HIT + 2 * CAPSULE_GAP;
const AUDIO_ACTION_WIDTH = 44 + CAPSULE_GAP;
/**
 * Swift's `ReaderNavigationPickers` gives the version label a fixed share of the
 * picker row, not its text width, so every version capsule is the same size.
 */
export function versionLabelWidth(rowWidth, showsAudio = false) {
    const actions = ACTIONS_WIDTH + (showsAudio ? AUDIO_ACTION_WIDTH : 0);
    const pickerWidth = rowWidth - TOOLBAR_PADDING_START - TOOLBAR_PADDING_END - actions;
    const available = Math.max(0, pickerWidth - PICKER_RESERVED);
    return Math.min(VERSION_LABEL_MAX, Math.max(VERSION_LABEL_MIN, available * VERSION_LABEL_SHARE));
}
function MenuRow({ testID, iconTestID, onPress, icon, label, showSeparator = false, }) {
    const tokens = useTokens();
    const itemStyle = showSeparator
        ? [styles.menuItem, styles.menuItemSeparator, { borderBottomColor: tokens.border }]
        : styles.menuItem;
    return (_jsx(Popover.Close, { onPress: onPress, testID: testID, style: itemStyle, children: _jsxs(View, { style: styles.menuItemRow, children: [_jsx(View, { style: styles.menuItemIcon, testID: iconTestID, children: icon }), _jsx(Popover.Text, { maxFontSizeMultiplier: READER_BAR_MAX_FONT_SCALE, numberOfLines: 1, style: styles.menuItemLabel, children: label })] }) }));
}
/**
 * Figma's capsule shadow: a tight layer and a wide one, centered on the capsule.
 * Fitted to the design export, not taken from Swift.
 */
const CAPSULE_SHADOW = Object.freeze([
    { offsetX: 0, offsetY: 0, blurRadius: 8, color: withAlpha(palette.gray50, 0.22) },
    { offsetX: 0, offsetY: 0, blurRadius: 32, color: withAlpha(palette.gray50, 0.17) },
]);
/** White in light, per Figma, rather than Swift's gray `readerButtonPrimaryColor`. */
function capsuleFill(tokens, theme) {
    if (theme === 'dark') {
        return tokens.muted;
    }
    return tokens.background;
}
function capsuleStyle(tokens, theme) {
    return {
        backgroundColor: capsuleFill(tokens, theme),
        borderRadius: tokens.radius.full,
        boxShadow: [...CAPSULE_SHADOW],
    };
}
function capsuleClipStyle(tokens) {
    return {
        borderRadius: tokens.radius.full,
        overflow: 'hidden',
        flexGrow: 1,
    };
}
function moreHitStyle(tokens) {
    return {
        height: MORE_HIT,
        width: MORE_HIT,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: tokens.radius.full,
    };
}
function ToolbarSpinner({ testID }) {
    const tokens = useTokens();
    const { t } = useSdkTranslation();
    return (_jsx(ActivityIndicator, { size: "small", color: tokens.mutedForeground, accessibilityLabel: t('loading'), testID: testID }));
}
function ChapterContent({ bookLabel, isBookTitleLoading, chapter, }) {
    const tokens = useTokens();
    const bold = boldLabelStyle(tokens);
    if (isBookTitleLoading) {
        return _jsx(ToolbarSpinner, { testID: "reader-toolbar-chapter-loading" });
    }
    if (bookLabel.length > 0) {
        return (_jsx(Button.Text, { maxFontSizeMultiplier: READER_BAR_MAX_FONT_SCALE, numberOfLines: 1, ellipsizeMode: "middle", style: bold, children: `${bookLabel} ${chapter}` }));
    }
    return (_jsx(Button.Text, { maxFontSizeMultiplier: READER_BAR_MAX_FONT_SCALE, numberOfLines: 1, style: bold, children: chapter }));
}
function VersionContent({ versionLabel, isVersionLoading, }) {
    const tokens = useTokens();
    const { t } = useSdkTranslation();
    if (isVersionLoading) {
        return _jsx(ToolbarSpinner, { testID: "reader-toolbar-version-loading" });
    }
    let label = versionLabel;
    if (label.length === 0) {
        label = t('selectVersion');
    }
    return (_jsx(Button.Text, { maxFontSizeMultiplier: READER_BAR_MAX_FONT_SCALE, numberOfLines: 1, ellipsizeMode: "middle", style: boldLabelStyle(tokens), children: label }));
}
function ToolbarSearchAction({ onPress }) {
    const tokens = useTokens();
    const { t } = useSdkTranslation();
    return (_jsx(Pressable, { testID: "reader-toolbar-search", accessibilityRole: "button", accessibilityLabel: t('search'), onPress: onPress, style: ({ pressed }) => [styles.search, pressed && styles.searchPressed], children: _jsx(SearchIcon, { color: tokens.foreground, size: TOOLBAR_ICON_SIZE }) }));
}
function ToolbarMoreMenu({ showAuth, signedIn, onSettingsPress, onSignInPress, onSignOutPress, }) {
    const tokens = useTokens();
    const { t } = useSdkTranslation();
    const settingsHasRowBelow = showAuth;
    return (_jsxs(Popover, { children: [_jsx(Popover.Trigger, { testID: "reader-toolbar-menu", accessibilityLabel: t('moreMenuAriaLabel'), style: moreHitStyle(tokens), children: _jsx(MoreIcon, { color: tokens.foreground, size: TOOLBAR_ICON_SIZE }) }), _jsxs(Popover.Content, { align: "end", style: styles.menu, children: [_jsx(MenuRow, { testID: "reader-toolbar-settings", iconTestID: "reader-toolbar-settings-icon", onPress: onSettingsPress, showSeparator: settingsHasRowBelow, icon: _jsx(AaIcon, { color: tokens.foreground, size: MENU_ICON_SIZE }), label: t('fontAndSettings') }), showAuth && !signedIn ? (_jsx(MenuRow, { testID: "reader-toolbar-sign-in", iconTestID: "reader-toolbar-sign-in-icon", onPress: onSignInPress, icon: _jsx(PersonIcon, { color: tokens.foreground, size: MENU_ICON_SIZE }), label: t('signIn') })) : null, showAuth && signedIn ? (_jsx(MenuRow, { testID: "reader-toolbar-sign-out", iconTestID: "reader-toolbar-sign-out-icon", onPress: onSignOutPress, icon: _jsx(PersonIcon, { color: tokens.foreground, size: MENU_ICON_SIZE }), label: t('signOut') })) : null] })] }));
}
export function BibleReaderToolbar({ bookLabel, isBookTitleLoading, chapter, versionLabel, isVersionLoading, showAuth, signedIn, canGoPrevious, canGoNext, onPreviousChapterPress, onNextChapterPress, onChapterPress, onVersionPress, onSearchPress, onSettingsPress, onSignInPress, onSignOutPress, onOpenAudio, }) {
    const tokens = useTokens();
    const theme = useTheme();
    const { t } = useSdkTranslation();
    let chapterAriaLabel = t('changeBibleBookAndChapterAriaLabel');
    if (isBookTitleLoading) {
        chapterAriaLabel = t('loading');
    }
    let versionAriaLabel = t('changeBibleVersionAriaLabel');
    if (isVersionLoading) {
        versionAriaLabel = t('loadingBibleVersionAriaLabel');
    }
    const capsule = capsuleStyle(tokens, theme);
    const clip = capsuleClipStyle(tokens);
    // Seeded with the window width so a full-width reader is right on its first frame.
    const { width: windowWidth, height } = useWindowDimensions();
    const [{ width: rowWidth, height: rowHeight }, setRow] = useState({ width: windowWidth, height: 0 });
    const spread = useSpreadToolbar(rowWidth, height - rowHeight);
    const versionWidth = versionLabelWidth(rowWidth, onOpenAudio !== undefined) + 2 * VERSION_PADDING;
    const onRowLayout = (event) => {
        setRow(event.nativeEvent.layout);
    };
    return (_jsxs(View, { testID: "reader-toolbar", onLayout: onRowLayout, style: [styles.row, spread?.row, { backgroundColor: tokens.background }], children: [onOpenAudio !== undefined && (_jsx(Pressable, { accessibilityRole: "button", accessibilityLabel: t('audio.play', { defaultValue: 'Play' }), testID: "readerAudioOpenLyrics", onPress: onOpenAudio, style: ({ pressed }) => [styles.audio, capsule, pressed && styles.searchPressed], children: _jsx(TransportPlayIcon, { color: tokens.foreground, size: 16 }) })), _jsx(View, { testID: "reader-toolbar-chapter-capsule", style: [styles.chapterCapsule, spread?.chapter, capsule], children: _jsxs(View, { testID: "reader-toolbar-chapter-clip", style: [styles.chapterClip, clip], children: [_jsx(Button, { variant: "ghost", size: "icon", disabled: !canGoPrevious, onPress: onPreviousChapterPress, accessibilityLabel: t('previousChapterAriaLabel'), testID: "reader-toolbar-previous-chapter", style: styles.chevron, children: _jsx(Button.Icon, { as: ChevronLeftIcon }) }), _jsx(Button, { variant: "ghost", size: "lg", disabled: isBookTitleLoading, onPress: onChapterPress, accessibilityLabel: chapterAriaLabel, accessibilityValue: Platform.OS === 'ios' && !isBookTitleLoading && bookLabel
                                ? { text: `${bookLabel} ${chapter}` }
                                : undefined, testID: "reader-toolbar-chapter", style: styles.chapter, children: _jsx(ChapterContent, { bookLabel: bookLabel, isBookTitleLoading: isBookTitleLoading, chapter: chapter }) }), _jsx(Button, { variant: "ghost", size: "icon", disabled: !canGoNext, onPress: onNextChapterPress, accessibilityLabel: t('nextChapterAriaLabel'), testID: "reader-toolbar-next-chapter", style: styles.chevron, children: _jsx(Button.Icon, { as: ChevronRightIcon }) })] }) }), _jsx(View, { testID: "reader-toolbar-version-capsule", style: capsule, children: _jsx(View, { testID: "reader-toolbar-version-clip", style: clip, children: _jsx(Button, { variant: "ghost", size: "lg", disabled: isVersionLoading, onPress: onVersionPress, accessibilityLabel: versionAriaLabel, testID: "reader-toolbar-version", style: [styles.version, { width: versionWidth }], children: _jsx(VersionContent, { versionLabel: versionLabel, isVersionLoading: isVersionLoading }) }) }) }), _jsx(ToolbarSearchAction, { onPress: onSearchPress }), _jsx(ToolbarMoreMenu, { showAuth: showAuth, signedIn: signedIn, onSettingsPress: onSettingsPress, onSignInPress: onSignInPress, onSignOutPress: onSignOutPress })] }));
}
const styles = StyleSheet.create({
    row: {
        // Above the chapter below, so the capsule shadow falls onto the page.
        zIndex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingStart: TOOLBAR_PADDING_START,
        paddingEnd: TOOLBAR_PADDING_END,
        gap: CAPSULE_GAP,
    },
    audio: {
        width: CHEVRON_HIT,
        height: CAPSULE_MIN_HEIGHT,
        minHeight: CAPSULE_MIN_HEIGHT,
        alignItems: 'center',
        justifyContent: 'center',
    },
    search: {
        width: SEARCH_HIT,
        height: SEARCH_HIT,
        alignItems: 'center',
        justifyContent: 'center',
    },
    searchPressed: {
        opacity: 0.8,
    },
    chapterCapsule: {
        flex: 1,
        minWidth: 0,
        minHeight: CAPSULE_MIN_HEIGHT,
    },
    chapterClip: {
        flexDirection: 'row',
        alignItems: 'center',
        minWidth: 0,
        minHeight: CAPSULE_MIN_HEIGHT,
    },
    chevron: {
        height: CHEVRON_HIT,
        width: CHEVRON_HIT,
    },
    chapter: {
        flex: 1,
        flexShrink: 1,
        minWidth: 0,
        minHeight: CAPSULE_MIN_HEIGHT,
        paddingHorizontal: 0,
    },
    version: {
        minHeight: CAPSULE_MIN_HEIGHT,
        paddingHorizontal: VERSION_PADDING,
    },
    menu: {
        width: MENU_WIDTH,
        padding: MENU_INSET,
        gap: MENU_ROW_SPACING,
        flexDirection: 'column',
        alignItems: 'stretch',
    },
    menuItem: {
        width: '100%',
        minHeight: MENU_ROW_MIN_HEIGHT,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: MENU_ITEM_RADIUS,
    },
    menuItemSeparator: {
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    menuItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: MENU_ICON_LABEL_GAP,
        width: '100%',
    },
    menuItemIcon: {
        width: MENU_ICON_SIZE,
        alignItems: 'center',
        justifyContent: 'center',
    },
    menuItemLabel: {
        flex: 1,
        flexShrink: 1,
    },
});
//# sourceMappingURL=bible-reader-toolbar.js.map
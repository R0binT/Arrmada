import { Tabs, router } from "expo-router";
import { Platform, Pressable, StyleSheet, type PressableProps } from "react-native";

import { useI18n } from "@/i18n";
import { typeRoles } from "@/lib/theme";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useUiSize } from "@/lib/UiSizeProvider";
import { Icon, type IconName } from "@/ui/Icon";

type TabGlyph = {
  readonly focused: IconName;
  readonly unfocused: IconName;
};

/**
 * Ionicons glyphs per tab — filled + accent when focused, outline + muted
 * otherwise. Ionicons ships one cross-platform glyph set, so the old
 * per-platform SymbolView names collapse into a single map.
 */
const TAB_GLYPHS: Record<string, TabGlyph> = {
  index: { focused: "home", unfocused: "home-outline" },
  movies: { focused: "film", unfocused: "film-outline" },
  series: { focused: "tv", unfocused: "tv-outline" },
  upcoming: { focused: "calendar", unfocused: "calendar-outline" },
  queue: { focused: "download", unfocused: "download-outline" },
  settings: { focused: "settings", unfocused: "settings-outline" },
};

/** Contained Android ripple — Expo defaults to borderless, which overflows the tab bar. */
const TabBarButton = ({
  android_ripple: _ignoredRipple,
  style,
  ...props
}: PressableProps) => {
  const { colors } = useTheme();
  const ripple =
    Platform.OS === "android"
      ? { borderless: false as const, color: colors.borderInput }
      : undefined;
  return (
    <Pressable
      {...props}
      android_ripple={ripple}
      style={(state) => [
        styles.tabBarButton,
        typeof style === "function" ? style(state) : style,
      ]}
    />
  );
};

/** Icon applies UiSize scaling internally — pass the base size, not a scaled one. */
const TabIcon = ({
  focused,
  glyph,
}: {
  readonly focused: boolean;
  readonly glyph: TabGlyph;
}) => (
  <Icon
    name={focused ? glyph.focused : glyph.unfocused}
    tone={focused ? "accent" : "muted"}
    size={24}
  />
);

const navigateToTabRoot = (href: "/(tabs)/movies" | "/(tabs)/series") => {
  router.dismissTo(href);
};

export default function TabLayout() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { fontSize, minTouchTarget } = useUiSize();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // Accent tints + accent glyphs mark the active tab; muted marks the rest.
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarButton: TabBarButton,
        // minHeight keeps every tab touch target at the contract minimum (44+ scaled).
        tabBarItemStyle: [styles.tabBarItem, { minHeight: minTouchTarget }],
        // Height is left to the navigator, which folds safe-area insets in.
        tabBarStyle: [
          styles.tabBar,
          { backgroundColor: colors.bgElevated, borderTopColor: colors.borderSubtle },
        ],
        // Labels ride the typeRoles "label" role (Figtree medium, scaled).
        tabBarLabelStyle: {
          fontFamily: typeRoles.label.fontFamily,
          fontSize: fontSize(typeRoles.label.fontSize),
          lineHeight: fontSize(typeRoles.label.lineHeight),
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("tabs.home"),
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} glyph={TAB_GLYPHS.index} />
          ),
        }}
      />
      <Tabs.Screen
        name="movies"
        listeners={{
          tabPress: () => {
            navigateToTabRoot("/(tabs)/movies");
          },
        }}
        options={{
          title: t("tabs.movies"),
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} glyph={TAB_GLYPHS.movies} />
          ),
        }}
      />
      <Tabs.Screen
        name="series"
        listeners={{
          tabPress: () => {
            navigateToTabRoot("/(tabs)/series");
          },
        }}
        options={{
          title: t("tabs.series"),
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} glyph={TAB_GLYPHS.series} />
          ),
        }}
      />
      <Tabs.Screen
        name="upcoming"
        options={{
          title: t("tabs.upcoming"),
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} glyph={TAB_GLYPHS.upcoming} />
          ),
        }}
      />
      <Tabs.Screen
        name="queue"
        options={{
          title: t("tabs.downloads"),
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} glyph={TAB_GLYPHS.queue} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        listeners={{
          tabPress: () => {
            router.dismissTo("/(tabs)/settings");
          },
        }}
        options={{
          title: t("tabs.settings"),
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} glyph={TAB_GLYPHS.settings} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    overflow: "hidden",
    ...(Platform.OS === "ios"
      ? { borderTopWidth: StyleSheet.hairlineWidth }
      : {}),
  },
  tabBarItem: {
    overflow: "hidden",
  },
  tabBarButton: {
    flex: 1,
  },
});
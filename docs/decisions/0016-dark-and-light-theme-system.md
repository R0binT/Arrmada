---
status: accepted
date: 2026-12-28
decision-makers: "Arrmada maintainer"
---

# Dark and light theme system with a user-selectable mode

## Context and Problem Statement

Arrmada shipped dark-only styling: color tokens were module-level constants consumed by `StyleSheet.create`, so every screen, component, and card baked in the dark palette. Users could not switch to a light theme, and the locked dark-theme note in Preferences was a workaround rather than a feature. The "Cool Modern" redesign needs both dark and light themes driven by one source of truth, without new runtime dependencies (ADR-0011) and without scattering hex/rgba literals outside the theme layer.

## Decision

- **Two palettes** in `src/lib/theme/palettes.ts`: `darkPalette` (the design DNA) and `lightPalette`, both satisfying one readonly `Palette` type (29 string keys).
- **Theme mode** in `src/lib/theme/theme-mode.ts`: `"system" | "dark" | "light"`, default `"system"`, persisted in AsyncStorage under `arr.themeMode` via `loadThemeMode` / `saveThemeMode`.
- **ThemeProvider** (`src/lib/theme/ThemeProvider.tsx`) resolves the mode (respecting `useColorScheme()` for `system`) and exposes `{ mode, resolvedMode, colors, isReady, setMode }` through `useTheme()`. It renders `null` until the stored mode is ready, avoiding a flash of the wrong palette.
- **Consumers read colors from `useTheme()`**, never from static imports. Colors move out of `StyleSheet.create` into usage-site inline styles (Pattern A); pure style helpers take `colors: Palette` as their first parameter (colors-first house style). `radii`, `space`, and font tokens stay theme-invariant.
- **Preferences gains a real selector**: `ThemePreferenceCard` (System / Dark / Light radio chips) replaces the locked dark-theme note.

## Consequences

- Good: one palette contract for both themes; the dark look is preserved by default and users can opt into light; no new dependencies.
- Bad: every styled component must thread `colors` through `useTheme()`; `StyleSheet.create` can no longer hold color values.
- Neutral: the barrel keeps a temporary `colors` alias during the migration; it is removed once no consumer imports it.

## Implementation Plan

- **Affected paths**: `src/lib/theme/**` (palettes, theme-mode, ThemeProvider, barrel), `src/components/**`, `src/features/**`, `app/**` screens, `src/offline/OfflineBanner.tsx`, `src/features/verrou/**`
- **Patterns to follow**: colors-first parameters in pure style helpers; `useTheme()` as the first hook in a component; bilingual i18n keys for new labels; touch targets ≥ 44; respect Reduce Motion
- **Patterns to avoid**: hardcoding hex/rgba or font literals outside `src/lib/theme/**`; calling `useTheme()` in module-scope `StyleSheet.create` or Node-only files; adding NativeWind / Paper / Tamagui

### Verification

- [x] `typecheck`, `lint`, and `test:ci` pass
- [x] Theme mode persists across relaunch and defaults to System
- [x] Preferences exposes a System / Dark / Light selector
- [x] All UI reads colors via `useTheme()`; no static-colors consumers remain
- [x] Final hex/rgba sweep outside `src/lib/theme/**` (V5)
- [x] Barrel `colors` alias removed once unused (V5)

## More Information

- Related: ADR-0010 (DRY within two occurrences), ADR-0011 (KISS/YAGNI), ADR-0015 (settings hub and UI size)
- Design system: "Cool Modern" — the dark palette is the DNA; a teal/electric accent replaces amber
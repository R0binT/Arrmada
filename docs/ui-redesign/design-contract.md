# Arrmada — Cinematic Dark Redesign Contract

> Branch `feat/ui-redesign-cinematic-dark`. Complete graphical **and structural** overhaul,
> dark-first immersive (Netflix/Plex spirit). Every agent working on this branch MUST follow
> this contract. When in doubt, the tokens and primitives below win over legacy patterns.

## 0. Ground rules

1. Edit **only** files inside your assigned scope (section 5). Read anything you need.
2. **No hardcoded colors** — always `useTheme().colors.*` (palette tokens, section 1).
   Dark-first; the light palette must also render correctly.
3. **No hardcoded user-facing strings** — use `t("key")`. New keys go ONLY in your area
   fragment: `src/i18n/locales/fragments/<area>-en.ts` + `<area>-fr.ts` (section 4).
   Every EN key needs an FR twin (tsc enforces it). Never edit `en.ts`, `fr.ts`,
   `message-key.ts`, `t.ts`, or `I18nProvider.tsx`.
4. Touch targets >= `minTouchTarget` (44) from `@/lib/theme`.
5. Every animation respects `useReduceMotion()` (fall back to instant / no animation).
6. **Never block first paint**: show skeletons while data loads (providers already render
   children immediately — do not reintroduce `isReady ? children : null` gating).
7. No mutating git commands (no commit/add/checkout/stash/push/branch). Read-only git
   (`status`, `diff`, `log`) is fine. No `npm install` — dependencies are present.
8. Verify before finishing: `npx tsc --noEmit` (fix errors in YOUR files; concurrent agents
   may leave transient errors elsewhere — list them in your report, do not fix them) and
   `npx jest <your paths>` green. Jest, NOT vitest. RTL `renderHook` returns a promise — await it.

## 1. Design tokens (`src/lib/theme`)

**Palette** (`palettes.ts`, read via `useTheme().colors`):
`bg`, `bgElevated`, `surface`, `surfaceRaised`, `overlay`, `scrim`, `overlaySolid`,
`text`, `textMuted`, `textFaint`, `accent` (+`accentMuted`, `accentGlow`),
`info`/`success`/`warning`/`danger` (+`*Muted` variants),
`borderSubtle`/`borderInput`/`borderMuted`/`borderStrong`, `handle`, `neutralMuted`,
`secondaryBorder`.
Dark values: bg `#0A0F14` → surfaceRaised `#1C2733`; accent electric teal `#2BD4C6`.
Deprecated: `colors.secondary` no longer exists — use `textMuted`.

**Typography** (`typography.ts`): `fonts.display` = Fraunces_600SemiBold (hero/page titles
ONLY), `fonts.ui`/`uiMedium`/`uiBold` = Figtree (everything else). Fonts are loaded in
`app/_layout.tsx` via `useFonts`. `typeRoles`: display 40/46, title 28/34, headline 18/24,
body 15/22, label 13/18, caption 12/16.

**Spacing / radii / elevation / motion**:
`space`: 2xs=2, xs=4, sm=8, md=16, lg=24, xl=32, 2xl=48.
`radii`: sm=8, md=12, lg=16, xl=24, full=9999.
`elevation`: none / low / mid / glowAccent (glowAccent = accent halo, CTAs only).
`motion.duration`: instant=100, fast=180, normal=280, slow=420.

## 2. Primitives (`src/ui` barrel)

- **`Screen`** — every page root. `{children, scroll?, header?, bottomInset?,
  horizontalPadding?, style?}`. SafeAreaView + full-width `header` slot (sticky title/actions).
- **`Gradient`** — `{colors, direction?="vertical", locations?, style?, children?}`.
  `heroScrim(colors)` → `["transparent", colors.bg]` (hero art fades into page bg);
  `backdropFade(colors)` → `[bgElevated, bg]` (section backdrop).
- **`Sheet`** — animated bottom sheet: scrim tap-dismiss, drag-dismiss (PanResponder),
  grab handle, `autoDismissMs`, reduce-motion aware.
  `{visible, onRequestDismiss, children, title?, maxHeightPercent?=85, dismissible?=true}`.
  Use for ALL bottom sheets (replaces ad-hoc Modal patterns).
- **`Toast` / `ToastStack`** — transient feedback.
  `ToastTone = "neutral"|"accent"|"success"|"danger"|"warning"|"info"`;
  `ToastStack {items: readonly ToastItem[], onDismiss(id), durationMs?}`.
- **`Icon`** — Ionicons wrapper `{name, tone: default|muted|faint|accent|danger|success|
  warning|info, size, color, accessibilityLabel, style}`. `resolveGlyphIcon(glyph)` maps
  legacy glyph strings; `glyphIconMap` covers 20 known glyphs. Never render raw text glyphs.
- Also available: `Button`, `Chip`, `Divider`, `IconButton`, `Skeleton`, `Surface`, `Text`,
  `TextField`. Motion helpers: `createFadeIn`, `createFadeSlideUp`, `pressScaleStyle`
  (`src/ui/motion/presets`) + `useReduceMotion`.
- `src/ui/**` is owned by the UI-BASE agent: **additive changes only** (new optional props
  with defaults, new files). Never break an exported API — other agents consume it in parallel.

## 3. Page anatomy (every screen)

```
Screen (scroll or not)
  header slot : title (typeRole title; fonts.display for heroes) + actions (44px targets)
  content     :
    loading -> Skeleton family (never blank)
    error   -> ErrorBanner + retry
    empty   -> EmptyState (icon + hint + optional action)
    offline -> offline banner (t("offline.deviceOffline")) when device is offline
    data    -> rows/cards (one consistent family per surface)
  overlays    : Sheet (bottom sheets), ToastStack (transient feedback)
```

- Hero sections (media detail, home hero): `Gradient` + `heroScrim` over poster art, title
  in `fonts.display`, meta in `textMuted`/`textFaint`.
- Section backdrops: `backdropFade` or surface tokens; `elevation.low/mid` for raised cards,
  `glowAccent` only for accent CTAs.
- Motion: appearance fade/slide (presets), `pressScaleStyle` on tappable cards; all gated
  by `useReduceMotion`.
- Icons: Ionicons via `Icon` with semantic tone.
- Movies and series pages must feel like ONE product (same card language, same sheets,
  same state machine).

## 4. i18n fragments (conflict-free key ownership)

`src/i18n/locales/fragments/` is pre-wired for 6 areas: `core`, `quick`, `movies`, `home`,
`settings`, `shell` (each `-en.ts` + `-fr.ts`, currently empty). Pattern:

```ts
export const moviesEn = {
  "movies.continueWatching": "Continue watching",
} as const;
```

Key naming: `<area>.<name>` camelCase, `A11y` suffix for accessibility labels,
`{{param}}` interpolation. Reuse existing keys first (grep `src/i18n/locales/en.ts`,
293 base keys — tabs, filters, actions, offline, units, a11y…).

## 5. Ownership map (exclusive — do not cross)

| Agent | Scope |
|---|---|
| UI-BASE | `src/ui/**` (additive), `src/components/{Screen,EmptyState,ErrorBanner,SkeletonBlock,ArrRemoteImage,IconButton,AppLogo,ArrServiceLogo,ServiceHealthDot,format.ts,StatusChip,ProgressBar,index.ts}` |
| QUICK | `src/components/{MediaQuickPanel,MediaQuickSheet}.tsx`, `src/features/media-quick/**` |
| MOVIES+SERIES | `app/(tabs)/movies/**`, `app/(tabs)/series/**`, `src/components/{PosterGridSkeleton,AudioChoiceSheet,ReleasePickerSheet,DetailImmersiveHeader,CastSection,CrewSection,ExternalLinksRow,RatingsRow,MediaMetaBlock,MediaLanguageChipRows,LookupStatusBadge}.tsx`, `src/offline/LibrarySyncPosterCard.tsx`, `src/features/{movies,series,lookup,library,releases}/**` |
| HOME+UPCOMING+QUEUE | `app/(tabs)/{index,upcoming,queue}.tsx`, `src/components/{HeroBanner,PosterCard,PosterRow,QueueRow,QueueSkeleton,UpcomingRow,UpcomingCalendar}.tsx`, `src/features/{home,upcoming,queue}/**`, `src/notifications/use-queue-notifications.ts` |
| SETTINGS | `app/(tabs)/settings/**`, `src/features/{settings,verrou,app-update}/**` |
| SHELL | `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/index.tsx`, `app/onboarding.tsx`, `app/+not-found.tsx`, `app/+html.tsx` |

- New components: create under `app/(tabs)/<area>/_components/` (underscore dirs are
  excluded from expo-router routing) or `src/features/<area>/`. Never add files to
  `src/components/` — UI-BASE owns that directory and its `index.ts` barrel.
- Feature logic (hooks, pure functions) must keep **public APIs stable** — pages and sheets
  from other areas import them in parallel. If an API must change, report it to the
  orchestrator instead of silently changing it.
- Cross-area need (component variant, missing primitive): report in your final message;
  do not edit outside your scope.

## 6. Checks (run from repo root)

- `npx tsc --noEmit` — full typecheck (pre-commit hook runs it; keep YOUR files green).
- `npx jest <path>` — e.g. `npx jest src/features/movies`.
- Commit style (orchestrator only): conventional commits, English, header <= 100 chars,
  body lines <= 100.

## 7. Windows gotchas

- Route files like `app/(tabs)/movies/[id].tsx`: brackets break PowerShell wildcards —
  use `-LiteralPath` or the read tool, never inline glob patterns.
- Nested quotes in `Select-String` patterns break the parser — avoid complex inline quoting.
- Long-running commands: pass generous timeouts; tsc takes 1–3 minutes on this repo.
/**
 * Cool Modern color palettes.
 *
 * Every screen reads colors from `useTheme()`, never from these literals
 * directly — this file is the single source of raw color values. Dark and
 * light palettes share the exact same shape (`Palette`) so a component can
 * swap between them without knowing which mode is active.
 *
 * Accent is an electric teal (not the old amber): cooler, sharper, more
 * "tech". Text tones lean cool-blue-white / cool-gray instead of cream.
 */

export type Palette = {
  readonly bg: string;
  readonly bgElevated: string;
  readonly surface: string;
  readonly surfaceRaised: string;
  readonly overlay: string;
  readonly scrim: string;
  readonly overlaySolid: string;
  readonly text: string;
  readonly textMuted: string;
  readonly textFaint: string;
  /** @deprecated Use `textMuted`. Kept as an alias during the migration. */
  readonly secondary: string;
  readonly accent: string;
  readonly accentMuted: string;
  readonly accentGlow: string;
  readonly info: string;
  readonly infoMuted: string;
  readonly danger: string;
  readonly dangerMuted: string;
  readonly success: string;
  readonly successMuted: string;
  readonly warning: string;
  readonly warningMuted: string;
  readonly borderSubtle: string;
  readonly borderInput: string;
  readonly borderMuted: string;
  readonly borderStrong: string;
  readonly handle: string;
  readonly neutralMuted: string;
  readonly secondaryBorder: string;
};

export const darkPalette: Palette = {
  bg: "#0A0F14",
  bgElevated: "#0F161D",
  surface: "#141C24",
  surfaceRaised: "#1C2733",
  overlay: "rgba(10, 15, 20, 0.72)",
  scrim: "rgba(10, 15, 20, 0.55)",
  overlaySolid: "rgba(8, 12, 16, 0.96)",
  text: "#EAF1F6",
  textMuted: "#8795A4",
  textFaint: "#5B6A78",
  secondary: "#8795A4",
  accent: "#2BD4C6",
  accentMuted: "rgba(43, 212, 198, 0.2)",
  accentGlow: "rgba(43, 212, 198, 0.34)",
  info: "#7C93BC",
  infoMuted: "rgba(124, 147, 188, 0.2)",
  danger: "#E45563",
  dangerMuted: "rgba(228, 85, 99, 0.2)",
  success: "#41CF87",
  successMuted: "rgba(65, 207, 135, 0.2)",
  warning: "#DFA82E",
  warningMuted: "rgba(223, 168, 46, 0.2)",
  borderSubtle: "rgba(234, 241, 246, 0.08)",
  borderInput: "rgba(234, 241, 246, 0.12)",
  borderMuted: "rgba(234, 241, 246, 0.2)",
  borderStrong: "rgba(234, 241, 246, 0.16)",
  handle: "rgba(234, 241, 246, 0.35)",
  neutralMuted: "rgba(135, 149, 164, 0.18)",
  secondaryBorder: "rgba(135, 149, 164, 0.35)",
};

export const lightPalette: Palette = {
  bg: "#F3F6F8",
  bgElevated: "#F8FAFB",
  surface: "#FFFFFF",
  surfaceRaised: "#EEF2F5",
  overlay: "rgba(13, 22, 30, 0.55)",
  scrim: "rgba(13, 22, 30, 0.4)",
  overlaySolid: "rgba(13, 22, 30, 0.88)",
  text: "#121A22",
  textMuted: "#5A6B7A",
  textFaint: "#7B8995",
  secondary: "#5A6B7A",
  accent: "#0B98A6",
  accentMuted: "rgba(11, 152, 166, 0.14)",
  accentGlow: "rgba(11, 152, 166, 0.26)",
  info: "#41719E",
  infoMuted: "rgba(65, 113, 158, 0.14)",
  danger: "#C43D4C",
  dangerMuted: "rgba(196, 61, 76, 0.14)",
  success: "#1C9A57",
  successMuted: "rgba(28, 154, 87, 0.14)",
  warning: "#B5851F",
  warningMuted: "rgba(181, 133, 31, 0.14)",
  borderSubtle: "rgba(18, 26, 34, 0.06)",
  borderInput: "rgba(18, 26, 34, 0.1)",
  borderMuted: "rgba(18, 26, 34, 0.16)",
  borderStrong: "rgba(18, 26, 34, 0.12)",
  handle: "rgba(18, 26, 34, 0.28)",
  neutralMuted: "rgba(90, 107, 122, 0.12)",
  secondaryBorder: "rgba(90, 107, 122, 0.28)",
};
/**
 * Violet Noir color palettes.
 *
 * Every screen reads colors from `useTheme()`, never from these literals
 * directly — this file is the single source of raw color values. Dark and
 * light palettes share the exact same shape (`Palette`) so a component can
 * swap between them without knowing which mode is active.
 *
 * The accent is a luminous violet (not the old electric teal): richer, more
 * cinematic, more "premium drama". Backgrounds lean deep purple-ink instead
 * of navy-black, and text tones warm toward cream so the whole app reads
 * warm-and-luxe against the cool violet accent.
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
  bg: "#16121E",
  bgElevated: "#1E1828",
  surface: "#282133",
  surfaceRaised: "#332A40",
  overlay: "rgba(22, 18, 30, 0.72)",
  scrim: "rgba(22, 18, 30, 0.55)",
  overlaySolid: "rgba(18, 14, 26, 0.96)",
  text: "#F4F0EA",
  textMuted: "#A49C98",
  textFaint: "#6C6672",
  accent: "#8C7CF6",
  accentMuted: "rgba(140, 124, 246, 0.2)",
  accentGlow: "rgba(140, 124, 246, 0.34)",
  info: "#7C93BC",
  infoMuted: "rgba(124, 147, 188, 0.2)",
  danger: "#E45563",
  dangerMuted: "rgba(228, 85, 99, 0.2)",
  success: "#41CF87",
  successMuted: "rgba(65, 207, 135, 0.2)",
  warning: "#DFA82E",
  warningMuted: "rgba(223, 168, 46, 0.2)",
  borderSubtle: "rgba(244, 240, 234, 0.08)",
  borderInput: "rgba(244, 240, 234, 0.12)",
  borderMuted: "rgba(244, 240, 234, 0.2)",
  borderStrong: "rgba(244, 240, 234, 0.16)",
  handle: "rgba(244, 240, 234, 0.35)",
  neutralMuted: "rgba(164, 156, 152, 0.18)",
  secondaryBorder: "rgba(164, 156, 152, 0.35)",
};

export const lightPalette: Palette = {
  bg: "#F5F3F8",
  bgElevated: "#FAF8FC",
  surface: "#FFFFFF",
  surfaceRaised: "#EFECF4",
  overlay: "rgba(33, 29, 40, 0.55)",
  scrim: "rgba(33, 29, 40, 0.4)",
  overlaySolid: "rgba(33, 29, 40, 0.88)",
  text: "#211D28",
  textMuted: "#666070",
  textFaint: "#8A8594",
  accent: "#6C5BE0",
  accentMuted: "rgba(108, 91, 224, 0.14)",
  accentGlow: "rgba(108, 91, 224, 0.26)",
  info: "#41719E",
  infoMuted: "rgba(65, 113, 158, 0.14)",
  danger: "#C43D4C",
  dangerMuted: "rgba(196, 61, 76, 0.14)",
  success: "#1C9A57",
  successMuted: "rgba(28, 154, 87, 0.14)",
  warning: "#B5851F",
  warningMuted: "rgba(181, 133, 31, 0.14)",
  borderSubtle: "rgba(33, 29, 40, 0.06)",
  borderInput: "rgba(33, 29, 40, 0.1)",
  borderMuted: "rgba(33, 29, 40, 0.16)",
  borderStrong: "rgba(33, 29, 40, 0.12)",
  handle: "rgba(33, 29, 40, 0.28)",
  neutralMuted: "rgba(102, 96, 112, 0.12)",
  secondaryBorder: "rgba(102, 96, 112, 0.28)",
};
import { elevation } from "@/lib/theme/elevation";
import { motion } from "@/lib/theme/motion";
import { radii } from "@/lib/theme/radii";
import { space } from "@/lib/theme/space";
import { fonts, typeRoles } from "@/lib/theme/typography";

export { darkPalette, lightPalette } from "@/lib/theme/palettes";
export type { Palette } from "@/lib/theme/palettes";
export {
  DEFAULT_THEME_MODE,
  THEME_MODE_IDS,
  isThemeMode,
  loadThemeMode,
  saveThemeMode,
} from "@/lib/theme/theme-mode";
export type { ThemeMode } from "@/lib/theme/theme-mode";
export { space } from "@/lib/theme/space";
export { radii } from "@/lib/theme/radii";
export { fonts, typeRoles } from "@/lib/theme/typography";
export type { TypeRole, TypeRoleName } from "@/lib/theme/typography";
export { elevation } from "@/lib/theme/elevation";
export { motion } from "@/lib/theme/motion";

export const minTouchTarget = 44;

export const theme = {
  space,
  radii,
  fonts,
  typeRoles,
  elevation,
  motion,
  minTouchTarget,
} as const;
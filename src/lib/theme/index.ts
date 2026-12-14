import { colors } from "@/lib/theme/colors";
import { elevation } from "@/lib/theme/elevation";
import { motion } from "@/lib/theme/motion";
import { radii } from "@/lib/theme/radii";
import { space } from "@/lib/theme/space";
import { fonts, typeRoles } from "@/lib/theme/typography";

export { colors } from "@/lib/theme/colors";
export { space } from "@/lib/theme/space";
export { radii } from "@/lib/theme/radii";
export { fonts, typeRoles } from "@/lib/theme/typography";
export type { TypeRole, TypeRoleName } from "@/lib/theme/typography";
export { elevation } from "@/lib/theme/elevation";
export { motion } from "@/lib/theme/motion";

export const minTouchTarget = 44;

export const theme = {
  colors,
  space,
  radii,
  fonts,
  typeRoles,
  elevation,
  motion,
  minTouchTarget,
} as const;

import type { Palette } from "@/lib/theme";

/** Gradient axis: vertical (top → bottom) or horizontal (left → right). */
export type GradientDirection = "vertical" | "horizontal";

/**
 * A resolved gradient: at least two color stops plus an axis. Pass a token's
 * result straight into `<Gradient {...token} />`.
 */
export type CinemaGradient = {
  readonly colors: readonly [string, string, ...string[]];
  readonly direction: GradientDirection;
};

/**
 * Hero scrim — transparent at the top, fading to the page background at the
 * bottom. Overlay it on a hero poster/image so the artwork melts into the dark
 * backdrop instead of ending on a hard edge. Palette-driven, so it reads
 * correctly in both dark and light mode.
 */
export const heroScrim = (colors: Palette): CinemaGradient => ({
  colors: ["transparent", colors.bg],
  direction: "vertical",
});

/**
 * Backdrop fade — an elevated surface fading down into the page background.
 * Use behind section wells / list backdrops so they blend into the page rather
 * than sitting as a flat slab.
 */
export const backdropFade = (colors: Palette): CinemaGradient => ({
  colors: [colors.bgElevated, colors.bg],
  direction: "vertical",
});

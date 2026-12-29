import type { IconName } from "@/ui/Icon";

/**
 * Icon migration map.
 *
 * Glyph strings currently rendered as icons across the app — IconButton
 * glyphs, status chips, immersive headers, empty states — mapped to valid
 * Ionicons names so they can migrate from `<Text>{glyph}</Text>` to
 * `<Icon name={resolveGlyphIcon(glyph)} />`.
 *
 * Every value is type-checked against `IconName` (the Ionicons name union),
 * so an invalid target fails `tsc` instead of crashing at runtime.
 */
export const glyphIconMap: Record<string, IconName> = {
  "←": "arrow-back",
  "‹": "chevron-back",
  "›": "chevron-forward",
  "✓": "checkmark",
  "◉": "eye",
  "◎": "eye-outline",
  "⬇": "arrow-down",
  "⚠": "alert-circle",
  "!": "alert-circle",
  "?": "help",
  "↓": "download",
  "◷": "hourglass",
  "❚❚": "pause",
  "▶": "play",
  "▼": "chevron-down",
  "…": "ellipsis-horizontal",
  "✕": "close",
  "+": "add",
  "↻": "refresh",
  "⚙": "cog",
};

/**
 * Resolve a glyph to its Ionicons equivalent, or `undefined` when the glyph
 * is not mapped. Callers should fall back to a sensible default icon.
 */
export const resolveGlyphIcon = (glyph: string): IconName | undefined =>
  glyphIconMap[glyph];

/**
 * Readers for the `--color-*` tokens declared in src/app/globals.css: the `@theme` blocks (light
 * scheme) and the `prefers-color-scheme: dark` block.
 */

const THEME_BLOCK = /@theme\b[^{]*\{([^}]*)\}/g;
const DARK_BLOCK = /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([^}]*)\}/;
const COLOR_DECLARATION = /--color-([a-z0-9-]+)\s*:\s*([^;]+);/gi;

function readColors(declarations: string, into: Record<string, string>) {
  for (const [, name, value] of declarations.matchAll(COLOR_DECLARATION)) {
    if (name && value) {
      into[name] = value.trim();
    }
  }
}

/**
 * Color tokens declared in `@theme` blocks, keyed by name without the `--color-` prefix.
 * The wildcard reset (`--color-*: initial`) doesn't match a token name and is skipped.
 */
export function readThemeColors(css: string): Record<string, string> {
  const colors: Record<string, string> = {};
  for (const [, declarations = ""] of css.matchAll(THEME_BLOCK)) {
    readColors(declarations, colors);
  }
  return colors;
}

/** Color tokens the `@media (prefers-color-scheme: dark) { :root { … } }` block overrides. */
export function readDarkColors(css: string): Record<string, string> {
  const colors: Record<string, string> = {};
  readColors(DARK_BLOCK.exec(css)?.[1] ?? "", colors);
  return colors;
}

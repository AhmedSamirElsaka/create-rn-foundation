// @ts-check

import fs from 'node:fs';
import {
  COLOR_TOKEN_KEYS,
  DEFAULT_COLOR_SCHEME,
} from './config.js';
import { expandUserPath } from './paths.js';

/** @typedef {import('./types.js').ColorScheme} ColorScheme */
/** @typedef {import('./types.js').ThemeColorTokens} ThemeColorTokens */

const HEX = /^#[0-9A-Fa-f]{6}$/;

/** @param {string} value @param {string} label */
export function assertHexColor(value, label) {
  if (!HEX.test(value)) {
    throw new Error(`${label} must use #RRGGBB format.`);
  }
}

/**
 * @param {ThemeColorTokens} base
 * @param {unknown} incoming
 * @param {string} label
 * @returns {ThemeColorTokens}
 */
function mergeTokens(base, incoming, label) {
  if (incoming === undefined) {
    return { ...base };
  }
  if (typeof incoming !== 'object' || incoming === null || Array.isArray(incoming)) {
    throw new Error(`${label} must be an object of #RRGGBB color tokens.`);
  }
  /** @type {ThemeColorTokens} */
  const next = { ...base };
  for (const [key, value] of Object.entries(incoming)) {
    if (!COLOR_TOKEN_KEYS.has(key)) {
      throw new Error(`${label} contains unknown token "${key}".`);
    }
    if (typeof value !== 'string') {
      throw new Error(`${label}.${key} must be a #RRGGBB string.`);
    }
    assertHexColor(value, `${label}.${key}`);
    next[/** @type {keyof ThemeColorTokens} */ (key)] = value.toUpperCase();
  }
  return next;
}

/**
 * @param {unknown} incoming
 * @returns {ColorScheme}
 */
export function mergeColorScheme(incoming) {
  if (incoming === undefined) {
    return structuredClone(DEFAULT_COLOR_SCHEME);
  }
  if (typeof incoming !== 'object' || incoming === null || Array.isArray(incoming)) {
    throw new Error('--colors must be a JSON object or a path to a JSON file.');
  }
  const record = /** @type {Record<string, unknown>} */ (incoming);
  for (const key of Object.keys(record)) {
    if (
      key !== 'light' &&
      key !== 'dark' &&
      key !== 'splashBackground' &&
      key !== 'iconBackground' &&
      key !== '$schema'
    ) {
      throw new Error(`--colors contains unknown property "${key}".`);
    }
  }
  const light = mergeTokens(DEFAULT_COLOR_SCHEME.light, record.light, 'colors.light');
  const dark = mergeTokens(
    {
      ...DEFAULT_COLOR_SCHEME.dark,
      primaryStrong: light.primary,
    },
    record.dark,
    'colors.dark',
  );
  const splashBackground =
    typeof record.splashBackground === 'string'
      ? record.splashBackground
      : DEFAULT_COLOR_SCHEME.splashBackground;
  const iconBackground =
    typeof record.iconBackground === 'string'
      ? record.iconBackground
      : DEFAULT_COLOR_SCHEME.iconBackground;
  assertHexColor(splashBackground, 'colors.splashBackground');
  assertHexColor(iconBackground, 'colors.iconBackground');
  return {
    light,
    dark,
    splashBackground: splashBackground.toUpperCase(),
    iconBackground: iconBackground.toUpperCase(),
  };
}

/**
 * @param {string} value
 * @param {string} cwd
 * @returns {ColorScheme}
 */
export function loadColorScheme(value, cwd) {
  const trimmed = value.trim();
  if (trimmed.startsWith('{')) {
    return mergeColorScheme(JSON.parse(trimmed));
  }
  const filePath = expandUserPath(trimmed, cwd);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Colors file was not found: ${filePath}`);
  }
  return mergeColorScheme(JSON.parse(fs.readFileSync(filePath, 'utf8')));
}

/** @param {ColorScheme} scheme */
export function formatColorsModule(scheme) {
  return `export const lightColors = ${JSON.stringify(scheme.light, null, 2)} as const;

export const darkColors = ${JSON.stringify(scheme.dark, null, 2)} as const;
`;
}

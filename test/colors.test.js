import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { loadColorScheme, mergeColorScheme } from '../src/colors.js';
import { DEFAULT_COLOR_SCHEME } from '../src/config.js';

test('merges a partial scheme onto the standard light/dark tokens', () => {
  const scheme = mergeColorScheme({
    light: { primary: '#0B6E69' },
    iconBackground: '#112233',
  });
  assert.equal(scheme.light.primary, '#0B6E69');
  assert.equal(scheme.light.background, DEFAULT_COLOR_SCHEME.light.background);
  assert.equal(scheme.iconBackground, '#112233');
  assert.equal(scheme.dark.surface, DEFAULT_COLOR_SCHEME.dark.surface);
});

test('allows $schema on a colors JSON file', () => {
  const scheme = mergeColorScheme({
    $schema: './colors.schema.json',
    light: { primary: '#0B6E69' },
  });
  assert.equal(scheme.light.primary, '#0B6E69');
});

test('rejects unknown color tokens', () => {
  assert.throws(
    () => mergeColorScheme({ light: { accent: '#000000' } }),
    /unknown token "accent"/,
  );
});

test('loads a colors JSON file', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'foundation-colors-'));
  const filePath = path.join(directory, 'colors.json');
  fs.writeFileSync(
    filePath,
    JSON.stringify({ splashBackground: '#abcdef', light: { danger: '#aa0000' } }),
  );
  try {
    const scheme = loadColorScheme(filePath, directory);
    assert.equal(scheme.splashBackground, '#ABCDEF');
    assert.equal(scheme.light.danger, '#AA0000');
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

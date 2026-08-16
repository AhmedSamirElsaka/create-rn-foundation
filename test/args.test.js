import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import test from 'node:test';
import path from 'node:path';
import { finalizeOptions, parseArgs } from '../src/args.js';
import { promptMissing } from '../src/prompts.js';

const templateLogo = path.resolve(
  import.meta.dirname,
  '../template/assets/images/splash-logo.svg',
);

test('allows an interactive wizard when name and path are omitted', () => {
  const options = parseArgs([]);
  assert.equal(options.help, false);
  if (options.help) {
    return;
  }
  assert.equal(options.appName, '');
  assert.equal(options.projectPathInput, '');
  assert.equal(options.skipNativeBuild, true);
});

test('requires PascalCase when a name is provided', () => {
  assert.throws(() => parseArgs(['my-app', '/tmp']), /PascalCase/);
});

test('finalize requires name and path', () => {
  const options = parseArgs([]);
  assert.equal(options.help, false);
  if (options.help) {
    return;
  }
  assert.throws(() => finalizeOptions(options), /AppName is required/);
});

test('derives names and accepts customization', () => {
  const options = parseArgs(
    [
      'TravelMate',
      '/tmp/apps',
      '--title-en',
      'Travel Mate',
      '--title-ar',
      'رفيق السفر',
      '--bundle-id',
      'com.acme.travelmate',
      '--primary-color',
      '#123ABC',
      '--version-policy',
      'pinned',
      '--lang',
      'ar',
      '--splash-image',
      templateLogo,
      '--icon',
      templateLogo,
      '--pm',
      'npm',
      '--rounded-icon',
      '--skip-pods',
    ],
    '/unused',
  );

  assert.equal(options.help, false);
  if (options.help) {
    return;
  }
  assert.equal(options.appName, 'TravelMate');
  assert.equal(options.displayName, 'رفيق السفر');
  assert.equal(options.displayNameEn, 'Travel Mate');
  assert.equal(options.displayNameAr, 'رفيق السفر');
  assert.equal(options.bundleId, 'com.acme.travelmate');
  assert.equal(options.primaryColor, '#123ABC');
  assert.equal(options.skipPods, true);
  assert.equal(options.skipNativeBuild, true);
  assert.equal(options.packageManager, 'npm');
  assert.equal(options.roundedIosIcon, true);
  assert.equal(options.splashImagePath, templateLogo);
  assert.equal(options.iconImagePath, templateLogo);
  assert.equal(options.targetDirectory, path.join('/tmp/apps', 'TravelMate'));
});

test('verify-native enables compile verification', () => {
  const options = parseArgs(['TravelMate', '/tmp/apps', '--verify-native']);
  assert.equal(options.help, false);
  if (options.help) {
    return;
  }
  assert.equal(options.skipNativeBuild, false);
});

test('uses a full project folder when the path already ends with AppName', () => {
  const options = parseArgs(['TravelMate', '/tmp/apps/TravelMate'], '/unused');
  assert.equal(options.help, false);
  if (options.help) {
    return;
  }
  assert.equal(options.directory, '/tmp/apps');
  assert.equal(options.targetDirectory, '/tmp/apps/TravelMate');
});

test('rejects conflicting path inputs and invalid options', () => {
  assert.throws(
    () => parseArgs(['App', '/tmp/a', '--path', '/tmp/b']),
    /not both/,
  );
  assert.throws(
    () => parseArgs(['App', '/tmp', '--package-manager', 'pnpm']),
    /yarn or npm/,
  );
  assert.throws(
    () => parseArgs(['App', '/tmp', '--bundle-id', 'Not.Valid']),
    /reverse-domain/,
  );
  assert.throws(
    () => parseArgs(['App', '/tmp', '--primary-color', 'blue']),
    /#RRGGBB/,
  );
  assert.throws(() => parseArgs(['App', '/tmp', '--lang', 'fr']), /ar or en/);
  assert.throws(
    () => parseArgs(['App', '/tmp', '--icon-background', 'blue']),
    /#RRGGBB/,
  );
  assert.throws(
    () => parseArgs(['App', '/tmp', '--icon', '/tmp/missing-logo.png']),
    /was not found/,
  );
  assert.throws(
    () => parseArgs(['App', '/tmp', '--unknown-flag']),
    /Unknown option/,
  );
});

test('shared --image fills splash and icon unless overridden', () => {
  const options = parseArgs([
    'TravelMate',
    '/tmp/apps',
    '--image',
    templateLogo,
    '--icon-background',
    '#010203',
  ]);
  assert.equal(options.help, false);
  if (options.help) {
    return;
  }
  assert.equal(options.splashImagePath, templateLogo);
  assert.equal(options.iconImagePath, templateLogo);
  assert.equal(options.iconBackground, '#010203');
});

test('explicit color flags override --colors', () => {
  const options = parseArgs([
    'TravelMate',
    '/tmp/apps',
    '--colors',
    JSON.stringify({
      light: { primary: '#0b6e69' },
      splashBackground: '#abcdef',
      iconBackground: '#445566',
    }),
    '--primary-color',
    '#111111',
    '--splash-background',
    '#222222',
    '--icon-background',
    '#333333',
  ]);
  assert.equal(options.help, false);
  if (options.help) {
    return;
  }
  assert.equal(options.primaryColor, '#111111');
  assert.equal(options.colorScheme.light.primary, '#111111');
  assert.equal(options.splashBackground, '#222222');
  assert.equal(options.iconBackground, '#333333');
});

test('loads a colors scheme from JSON', () => {
  const options = parseArgs([
    'TravelMate',
    '/tmp/apps',
    '--colors',
    JSON.stringify({ light: { primary: '#0b6e69' }, iconBackground: '#445566' }),
  ]);
  assert.equal(options.help, false);
  if (options.help) {
    return;
  }
  assert.equal(options.colorScheme.light.primary, '#0B6E69');
  assert.equal(options.iconBackground, '#445566');
  assert.equal(options.primaryColor, '#0B6E69');
});

test('prompts for an optional colors JSON path', async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'foundation-prompt-colors-'));
  const colorsPath = path.join(directory, 'brand.json');
  fs.writeFileSync(
    colorsPath,
    JSON.stringify({ light: { primary: '#112233' }, iconBackground: '#445566' }),
  );
  try {
    const answers = [
      'ColorApp',
      '/tmp/color-app',
      'ar',
      '',
      '',
      'yarn',
      colorsPath,
    ];
    const incomplete = parseArgs([]);
    assert.equal(incomplete.help, false);
    if (incomplete.help) {
      return;
    }
    const prompted = await promptMissing(
      incomplete,
      async () => answers.shift() ?? '',
    );
    const options = finalizeOptions(prompted, '/unused');
    assert.equal(options.colorScheme.light.primary, '#112233');
    assert.equal(options.primaryColor, '#112233');
    assert.equal(options.iconBackground, '#445566');
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('prompts fill missing name, path, language, and images', async () => {
  const answers = [
    'PromptApp',
    '/tmp/prompted',
    'en',
    templateLogo,
    templateLogo,
    'npm',
    '',
  ];
  const incomplete = parseArgs([]);
  assert.equal(incomplete.help, false);
  if (incomplete.help) {
    return;
  }
  const prompted = await promptMissing(incomplete, async () => answers.shift() ?? '');
  const options = finalizeOptions(prompted, '/unused');
  assert.equal(options.appName, 'PromptApp');
  assert.equal(options.defaultLanguage, 'en');
  assert.equal(options.packageManager, 'npm');
  assert.equal(options.targetDirectory, path.join('/tmp/prompted', 'PromptApp'));
});

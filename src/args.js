// @ts-check

import fs from 'node:fs';
import path from 'node:path';
import { DEFAULTS, IMAGE_EXTENSIONS } from './config.js';
import { assertHexColor, loadColorScheme, mergeColorScheme } from './colors.js';
import { expandUserPath, resolveProjectDirectories } from './paths.js';

/** @typedef {import('./types.js').CliOptions} CliOptions */
/** @typedef {import('./types.js').HelpOptions} HelpOptions */

export const HELP_TEXT = `
Create a maintainable React Native foundation.

Usage:
  create-rn-foundation
  create-rn-foundation <AppName> <path> [options]

Required unless you run interactively:
  AppName                       PascalCase native project name (for example MyApp)
  path                          Project parent directory, or the full app folder

Options:
  --path, --directory <path>    Same as the required path argument
  --title <name>                English and Arabic display name
  --title-en <name>             English display name
  --title-ar <name>             Arabic display name
  --bundle-id <id>              iOS/Android identifier (default: com.<appname>)
  --lang, --default-language    Default UI language: ar (default) or en
  --image <file>                Sets both splash and icon images
  --splash-image <file>         Splash logo (PNG, JPG, WEBP, or SVG)
  --icon <file>                 Square app icon image
  --rounded-icon                Mask iOS icons with a rounded square
  --package-manager, --pm       yarn (default) or npm
  --colors <json|file>          Color scheme JSON file or inline object
                                (schema: docs/colors.schema.json,
                                 example: docs/colors.example.json)
  --version-policy <mode>       latest (default: live npm latest) or pinned fallback
  --primary-color <#RRGGBB>     Overrides colors.light.primary
  --splash-background <#RRGGBB> Overrides splash background
  --icon-background <#RRGGBB>   Adaptive Android / iOS icon background
  --verify-native               Build Android and iOS after generation
  --skip-native-build           Default. Skip native compile verification
  --skip-pods                   Do not install CocoaPods on macOS
  --skip-git                    Do not initialize the generated Git repository
  --no-interactive              Fail instead of prompting for missing values
  --dry-run                     Print the resolved plan without writing files
  -h, --help                    Show this help

Examples:
  create-rn-foundation
  create-rn-foundation MyApp ~/work --pm yarn --lang ar
  create-rn-foundation MyApp ~/work --splash-image ./splash.png --icon ./icon.png --colors ./colors.json
`.trim();

/** @param {string} appName */
export function splitDisplayName(appName) {
  return appName.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
}

/**
 * @param {string[]} args
 * @param {number} index
 * @param {string} option
 */
function readOptionValue(args, index, option) {
  const value = args[index + 1];
  if (!value || value.startsWith('--')) {
    throw new Error(`${option} requires a value.`);
  }
  return value;
}

/** @param {string} imagePath @param {string} label @param {string} cwd */
function resolveImage(imagePath, label, cwd) {
  const resolved = expandUserPath(imagePath, cwd);
  const extension = path.extname(resolved).toLowerCase();
  if (!IMAGE_EXTENSIONS.has(extension)) {
    throw new Error(`${label} must be a PNG, JPG, WEBP, or SVG file.`);
  }
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    throw new Error(`${label} was not found: ${resolved}`);
  }
  return resolved;
}

/**
 * @param {string[]} args
 * @param {string} [cwd]
 * @returns {CliOptions | HelpOptions}
 */
export function parseArgs(args, cwd = process.cwd()) {
  if (args.includes('-h') || args.includes('--help')) {
    return { help: true };
  }

  /** @type {string} */
  let appName = '';
  /** @type {string | undefined} */
  let positionalPath;
  let index = 0;
  if (args[0] && !args[0].startsWith('-')) {
    appName = args[0];
    index = 1;
    if (args[1] && !args[1].startsWith('-')) {
      positionalPath = args[1];
      index = 2;
    }
  }

  if (appName && !/^[A-Z][A-Za-z0-9]+$/.test(appName)) {
    throw new Error(
      'AppName must be PascalCase and alphanumeric, for example MyApp.',
    );
  }

  const derivedTitle = appName ? splitDisplayName(appName) : '';
  /** @type {CliOptions} */
  const options = {
    appName,
    directory: cwd,
    displayName: derivedTitle,
    displayNameEn: derivedTitle,
    displayNameAr: derivedTitle,
    bundleId: appName
      ? `${DEFAULTS.bundleIdPrefix}.${appName.toLowerCase()}`
      : '',
    packageManager: DEFAULTS.packageManager,
    versionPolicy: DEFAULTS.versionPolicy,
    primaryColor: DEFAULTS.primaryColor,
    splashBackground: DEFAULTS.splashBackground,
    iconBackground: DEFAULTS.splashBackground,
    colorScheme: mergeColorScheme(undefined),
    defaultLanguage: DEFAULTS.defaultLanguage,
    splashImagePath: null,
    iconImagePath: null,
    roundedIosIcon: false,
    splashLogoRelativePath: 'assets/images/splash-logo.svg',
    projectPathInput: positionalPath ?? '',
    langProvided: false,
    colorsProvided: false,
    primaryColorProvided: false,
    splashBackgroundProvided: false,
    iconBackgroundProvided: false,
    skipPods: false,
    skipGit: false,
    skipNativeBuild: DEFAULTS.skipNativeBuild,
    dryRun: false,
    noInteractive: false,
    help: false,
    targetDirectory: '',
    storageId: '',
  };

  /** @type {string | undefined} */
  let flaggedPath;
  /** @type {string | undefined} */
  let colorsValue;
  let sharedImage;

  const valueOptions = new Set([
    '--directory',
    '--path',
    '--title',
    '--title-en',
    '--title-ar',
    '--bundle-id',
    '--package-manager',
    '--pm',
    '--version-policy',
    '--lang',
    '--default-language',
    '--image',
    '--splash-image',
    '--icon',
    '--colors',
    '--primary-color',
    '--splash-background',
    '--icon-background',
  ]);

  for (; index < args.length; index += 1) {
    const argument = args[index];
    if (!argument.startsWith('-')) {
      throw new Error(`Unexpected argument: ${argument}`);
    }

    if (argument === '--skip-pods') {
      options.skipPods = true;
      continue;
    }
    if (argument === '--skip-git') {
      options.skipGit = true;
      continue;
    }
    if (argument === '--skip-native-build') {
      options.skipNativeBuild = true;
      continue;
    }
    if (argument === '--verify-native') {
      options.skipNativeBuild = false;
      continue;
    }
    if (argument === '--rounded-icon') {
      options.roundedIosIcon = true;
      continue;
    }
    if (argument === '--dry-run') {
      options.dryRun = true;
      continue;
    }
    if (argument === '--no-interactive') {
      options.noInteractive = true;
      continue;
    }

    if (!valueOptions.has(argument)) {
      throw new Error(`Unknown option: ${argument}`);
    }

    const value = readOptionValue(args, index, argument);
    switch (argument) {
      case '--directory':
      case '--path':
        flaggedPath = value;
        break;
      case '--title':
        options.displayName = value;
        options.displayNameEn = value;
        options.displayNameAr = value;
        break;
      case '--title-en':
        options.displayNameEn = value;
        break;
      case '--title-ar':
        options.displayNameAr = value;
        break;
      case '--bundle-id':
        options.bundleId = value;
        break;
      case '--package-manager':
      case '--pm':
        if (value !== 'npm' && value !== 'yarn') {
          throw new Error('--package-manager must be yarn or npm.');
        }
        options.packageManager = value;
        break;
      case '--version-policy':
        if (value !== 'latest' && value !== 'pinned') {
          throw new Error('--version-policy must be latest or pinned.');
        }
        options.versionPolicy = value;
        break;
      case '--lang':
      case '--default-language':
        if (value !== 'ar' && value !== 'en') {
          throw new Error('--lang must be ar or en.');
        }
        options.defaultLanguage = value;
        options.langProvided = true;
        break;
      case '--image':
        sharedImage = value;
        break;
      case '--splash-image':
        options.splashImagePath = value;
        break;
      case '--icon':
        options.iconImagePath = value;
        break;
      case '--colors':
        colorsValue = value;
        options.colorsProvided = true;
        break;
      case '--primary-color':
        options.primaryColor = value;
        options.primaryColorProvided = true;
        break;
      case '--splash-background':
        options.splashBackground = value;
        options.splashBackgroundProvided = true;
        break;
      case '--icon-background':
        options.iconBackground = value;
        options.iconBackgroundProvided = true;
        break;
      default:
        throw new Error(`Unknown option: ${argument}`);
    }
    index += 1;
  }

  if (positionalPath && flaggedPath) {
    throw new Error('Pass the project path as an argument or --path, not both.');
  }
  options.projectPathInput = positionalPath ?? flaggedPath ?? options.projectPathInput;

  if (colorsValue) {
    applyColorScheme(options, loadColorScheme(colorsValue, cwd));
  }

  if (sharedImage) {
    options.splashImagePath ??= sharedImage;
    options.iconImagePath ??= sharedImage;
  }

  if (options.appName && options.projectPathInput) {
    return finalizeOptions(options, cwd);
  }
  return options;
}

/**
 * @param {CliOptions} options
 * @param {import('./types.js').ColorScheme} scheme
 */
export function applyColorScheme(options, scheme) {
  options.colorScheme = scheme;
  options.colorsProvided = true;
  if (!options.primaryColorProvided) {
    options.primaryColor = scheme.light.primary;
  }
  if (!options.splashBackgroundProvided) {
    options.splashBackground = scheme.splashBackground;
  }
  if (!options.iconBackgroundProvided) {
    options.iconBackground = scheme.iconBackground;
  }
}

/**
 * @param {CliOptions} options
 * @param {string} [cwd]
 * @returns {CliOptions}
 */
export function finalizeOptions(options, cwd = process.cwd()) {
  if (!options.appName) {
    throw new Error(
      'AppName is required. Pass it as the first argument or run without --no-interactive.',
    );
  }
  if (!/^[A-Z][A-Za-z0-9]+$/.test(options.appName)) {
    throw new Error(
      'AppName must be PascalCase and alphanumeric, for example MyApp.',
    );
  }
  if (!options.projectPathInput) {
    throw new Error(
      'Project path is required. Example: create-rn-foundation MyApp ~/work',
    );
  }
  if (!options.bundleId) {
    options.bundleId = `${DEFAULTS.bundleIdPrefix}.${options.appName.toLowerCase()}`;
  }
  if (!options.displayNameEn) {
    options.displayNameEn = splitDisplayName(options.appName);
  }
  if (!options.displayNameAr) {
    options.displayNameAr = options.displayNameEn;
  }
  options.displayName =
    options.defaultLanguage === 'ar'
      ? options.displayNameAr
      : options.displayNameEn;

  if (!/^[a-z][a-z0-9]*(\.[a-z][a-z0-9_]*)+$/.test(options.bundleId)) {
    throw new Error(
      '--bundle-id must be a lowercase reverse-domain identifier, for example com.company.myapp.',
    );
  }

  options.colorScheme.light.primary = options.primaryColor.toUpperCase();
  options.colorScheme.splashBackground = options.splashBackground.toUpperCase();
  options.iconBackground = (
    options.iconBackground || options.splashBackground
  ).toUpperCase();
  options.colorScheme.iconBackground = options.iconBackground;
  assertHexColor(options.primaryColor, '--primary-color');
  assertHexColor(options.splashBackground, '--splash-background');
  assertHexColor(options.iconBackground, 'icon background');

  const directories = resolveProjectDirectories(
    options.appName,
    options.projectPathInput,
    cwd,
  );
  options.directory = directories.directory;
  options.targetDirectory = directories.targetDirectory;
  options.storageId = `${options.appName.toLowerCase()}-storage`;

  if (options.splashImagePath) {
    options.splashImagePath = resolveImage(
      options.splashImagePath,
      '--splash-image',
      cwd,
    );
  }
  if (options.iconImagePath) {
    options.iconImagePath = resolveImage(options.iconImagePath, '--icon', cwd);
  }

  return options;
}

// @ts-check

import fs from 'node:fs';
import path from 'node:path';
import { runCommand } from './command.js';
import {
  FOUNDATION_VERSION,
  SHARP_VERSION,
  YARN_CLASSIC_VERSION,
} from './config.js';
import { formatColorsModule } from './colors.js';
import {
  copyTemplate,
  packageRoot,
  readJson,
  templateRoot,
  writeJson,
} from './files.js';
import {
  applySplashImage,
  copyIconSource,
  generateAppIcons,
} from './branding.js';
import { patchGeneratedNativeProject } from './native.js';

/** @typedef {import('./types.js').CliOptions} CliOptions */
/** @typedef {import('./types.js').GeneratedPackageJson} GeneratedPackageJson */
/** @typedef {import('./types.js').PackageManager} PackageManager */
/** @typedef {import('./types.js').ResolvedVersions} ResolvedVersions */

/** @param {number} number @param {number} total @param {string} message */
function logStep(number, total, message) {
  console.log(`\n[${number}/${total}] ${message}`);
}

/**
 * @param {PackageManager} packageManager
 * @param {string} script
 * @returns {[string, string[]]}
 */
function packageManagerScript(packageManager, script) {
  return packageManager === 'yarn'
    ? ['yarn', [script]]
    : ['npm', ['run', script]];
}

/** @param {CliOptions} options @param {ResolvedVersions} versions */
function templateTokens(options, versions) {
  return {
    APP_NAME: options.appName,
    DISPLAY_NAME: options.displayName,
    DISPLAY_NAME_EN: options.displayNameEn,
    DISPLAY_NAME_AR: options.displayNameAr,
    STORAGE_ID: options.storageId,
    PRIMARY_COLOR: options.colorScheme.light.primary.toUpperCase(),
    SPLASH_BACKGROUND: options.splashBackground.toUpperCase(),
    SPLASH_BACKGROUND_HEX: options.splashBackground.slice(1).toUpperCase(),
    ICON_BACKGROUND: options.iconBackground.toUpperCase(),
    BUNDLE_ID: options.bundleId,
    FOUNDATION_VERSION,
    REACT_NATIVE_VERSION: versions.reactNative,
    DEFAULT_LANGUAGE: options.defaultLanguage,
  };
}

/** @param {CliOptions} options */
function validateScript(options) {
  return options.packageManager === 'yarn'
    ? 'yarn lint && yarn typecheck && yarn test --runInBand'
    : 'npm run lint && npm run typecheck && npm test -- --runInBand';
}

/** @param {CliOptions} options @param {ResolvedVersions} versions */
function updateGeneratedPackage(options, versions) {
  const packagePath = path.join(options.targetDirectory, 'package.json');
  const packageJson =
    /** @type {GeneratedPackageJson} */ (readJson(packagePath));

  packageJson.name = options.appName.toLowerCase();
  packageJson.scripts = {
    ...packageJson.scripts,
    typecheck: 'tsc --noEmit',
    validate: validateScript(options),
    'generate:splash':
      `react-native-bootsplash generate ${options.splashLogoRelativePath} ` +
      `--platforms=android,ios --background=${options.splashBackground.slice(1)} ` +
      '--logo-width=120 --assets-output=assets/bootsplash',
    'generate:icons': 'node ./scripts/generate-icons.mjs',
    'native:id': 'node ./scripts/set-native-id.mjs',
  };
  if (options.packageManager === 'yarn') {
    packageJson.packageManager = `yarn@${YARN_CLASSIC_VERSION}`;
  } else {
    delete packageJson.packageManager;
  }
  packageJson.dependencies = {
    ...packageJson.dependencies,
    ...versions.dependencies,
  };
  delete packageJson.dependencies['@react-native/new-app-screen'];
  packageJson.devDependencies = {
    ...packageJson.devDependencies,
    sharp: SHARP_VERSION,
  };
  packageJson.engines = { node: '>=22.11.0' };
  packageJson.foundation = {
    generator: 'create-rn-foundation',
    version: FOUNDATION_VERSION,
    reactNative: versions.reactNative,
    versionPolicy: versions.policy,
    resolvedAt: versions.resolvedAt,
    defaultLanguage: options.defaultLanguage,
    packageManager: options.packageManager,
  };

  writeJson(packagePath, packageJson);
}

/** @param {CliOptions} options */
function writeYarnClassicPin(options) {
  const berry = path.join(options.targetDirectory, '.yarnrc.yml');
  if (fs.existsSync(berry)) {
    fs.rmSync(berry);
  }
  if (options.packageManager !== 'yarn') {
    return;
  }
  fs.writeFileSync(
    path.join(options.targetDirectory, '.yarnrc'),
    `# Yarn Classic ${YARN_CLASSIC_VERSION}. Do not add .yarnrc.yml (Berry).\n`,
  );
}

/** @param {CliOptions} options */
function writeBrandingConfig(options) {
  const iconPng = path.join(
    options.targetDirectory,
    'assets',
    'images',
    'app-icon.png',
  );
  const iconSvg = path.join(
    options.targetDirectory,
    'assets',
    'images',
    'app-icon.svg',
  );
  writeJson(path.join(options.targetDirectory, 'assets', 'branding.json'), {
    icon: fs.existsSync(iconPng)
      ? 'assets/images/app-icon.png'
      : fs.existsSync(iconSvg)
        ? 'assets/images/app-icon.svg'
        : null,
    iconBackground: options.iconBackground,
    roundedIosIcon: options.roundedIosIcon,
  });
}

/** @param {CliOptions} options @param {ResolvedVersions} versions */
function writeDependencySnapshot(options, versions) {
  const lockfile =
    options.packageManager === 'yarn' ? 'yarn.lock' : 'package-lock.json';
  const rows = Object.entries(versions.dependencies)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([packageName, version]) => `| \`${packageName}\` | ${version} |`)
    .join('\n');
  const content = `# Resolved dependencies

Generated by create-rn-foundation ${FOUNDATION_VERSION} on ${versions.resolvedAt}.

Version policy: **${versions.policy}**
Package manager: **${options.packageManager}**

The generator resolved npm's stable \`latest\` dist-tags immediately before
creating this app. React and React Native development packages come from the
React Native ${versions.reactNative} template so their versions remain compatible.

| Package | Version |
|---|---:|
| \`react-native\` | ${versions.reactNative} |
| \`@react-native-community/cli\` | ${versions.cli} |
${rows}

Keep exact versions in \`${lockfile}\`. Upgrade in a dedicated change,
then run JavaScript validation and both native builds.
`;
  fs.writeFileSync(
    path.join(options.targetDirectory, 'docs', 'DEPENDENCIES.md'),
    content,
  );
}

/** @param {string} directory @param {string} fileName */
function removeLockfile(directory, fileName) {
  const lockfile = path.join(directory, fileName);
  if (fs.existsSync(lockfile)) {
    fs.rmSync(lockfile);
  }
}

/** @param {CliOptions} options */
async function installDependencies(options) {
  if (options.packageManager === 'yarn') {
    removeLockfile(options.targetDirectory, 'package-lock.json');
  } else {
    removeLockfile(options.targetDirectory, 'yarn.lock');
  }
  await runCommand(options.packageManager, ['install'], {
    cwd: options.targetDirectory,
  });
}

/** @param {CliOptions} options */
async function generateSplash(options) {
  const [command, args] = packageManagerScript(
    options.packageManager,
    'generate:splash',
  );
  await runCommand(command, args, { cwd: options.targetDirectory });
}

/** @param {CliOptions} options */
async function installPods(options) {
  if (process.platform !== 'darwin' || options.skipPods) {
    return;
  }
  try {
    await runCommand('bundle', ['check'], {
      cwd: options.targetDirectory,
      stdio: 'ignore',
    });
  } catch {
    console.log('Ruby gems are missing; running bundle install.');
    await runCommand('bundle', ['install'], {
      cwd: options.targetDirectory,
    });
  }
  await runCommand('bundle', ['exec', 'pod', 'install'], {
    cwd: path.join(options.targetDirectory, 'ios'),
  });
}

/** @param {CliOptions} options */
async function validateGeneratedProject(options) {
  const [command, args] = packageManagerScript(
    options.packageManager,
    'validate',
  );
  await runCommand(command, args, { cwd: options.targetDirectory });
}

/** @param {CliOptions} options */
async function buildNativeProjects(options) {
  if (options.skipNativeBuild) {
    console.log(
      'Native build verification skipped. Pass --verify-native to compile Android and iOS.',
    );
    return;
  }

  const androidCommand =
    process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
  await runCommand(androidCommand, ['assembleDebug'], {
    cwd: path.join(options.targetDirectory, 'android'),
  });

  if (process.platform !== 'darwin') {
    console.log('iOS build skipped: xcodebuild requires macOS.');
    return;
  }
  if (options.skipPods) {
    console.log('iOS build skipped because CocoaPods installation was skipped.');
    return;
  }

  await runCommand(
    'xcodebuild',
    [
      '-workspace',
      `${options.appName}.xcworkspace`,
      '-scheme',
      options.appName,
      '-configuration',
      'Debug',
      '-sdk',
      'iphonesimulator',
      '-destination',
      'generic/platform=iOS Simulator',
      'CODE_SIGNING_ALLOWED=NO',
      'build',
    ],
    { cwd: path.join(options.targetDirectory, 'ios') },
  );
}

/** @param {CliOptions} options */
async function initializeGit(options) {
  if (options.skipGit) {
    return;
  }
  await runCommand('git', ['init', '-b', 'main'], {
    cwd: options.targetDirectory,
  });
}

/** @param {CliOptions} options @param {ResolvedVersions} versions */
export function formatPlan(options, versions) {
  return [
    `App name:          ${options.appName}`,
    `Display name (EN): ${options.displayNameEn}`,
    `Display name (AR): ${options.displayNameAr}`,
    `Bundle ID:         ${options.bundleId}`,
    `Output:            ${options.targetDirectory}`,
    `Default language:  ${options.defaultLanguage}`,
    `Splash image:      ${options.splashImagePath ?? '(template splash logo)'}`,
    `App icon:          ${options.iconImagePath ?? '(none)'}`,
    `Rounded iOS icon:  ${options.roundedIosIcon}`,
    `Package manager:   ${options.packageManager}`,
    `Version policy:    ${versions.policy}`,
    `Resolved at:       ${versions.resolvedAt}`,
    `React Native:      ${versions.reactNative}`,
    `RN CLI:            ${versions.cli}`,
    `Primary color:     ${options.colorScheme.light.primary}`,
    `Splash background: ${options.splashBackground}`,
    `Icon background:   ${options.iconBackground}`,
    `Install pods:      ${process.platform === 'darwin' && !options.skipPods}`,
    `Build native apps: ${!options.skipNativeBuild}`,
    `Initialize Git:    ${!options.skipGit}`,
  ].join('\n');
}

/** @param {CliOptions} options @param {ResolvedVersions} versions */
export async function createProject(options, versions) {
  if (fs.existsSync(options.targetDirectory)) {
    throw new Error(
      `Target already exists: ${options.targetDirectory}. Choose another AppName or directory.`,
    );
  }
  fs.mkdirSync(options.directory, { recursive: true });

  const totalSteps = 9;
  logStep(1, totalSteps, 'Creating fresh React Native native projects');
  await runCommand(
    'npx',
    [
      '--yes',
      `@react-native-community/cli@${versions.cli}`,
      'init',
      options.appName,
      '--version',
      versions.reactNative,
      '--directory',
      options.targetDirectory,
      '--title',
      options.displayName,
      '--package-name',
      options.bundleId,
      '--pm',
      options.packageManager,
      '--skip-install',
      '--install-pods',
      'false',
      '--skip-git-init',
    ],
    { cwd: options.directory },
  );

  logStep(2, totalSteps, 'Adding architecture, rules, and documentation');
  copyTemplate(
    templateRoot,
    options.targetDirectory,
    templateTokens(options, versions),
  );
  const scriptsDirectory = path.join(options.targetDirectory, 'scripts');
  fs.mkdirSync(scriptsDirectory, { recursive: true });
  fs.copyFileSync(
    path.join(packageRoot, 'src', 'icon-assets.js'),
    path.join(scriptsDirectory, 'icon-assets.mjs'),
  );
  fs.writeFileSync(
    path.join(options.targetDirectory, 'src', 'theme', 'colors.ts'),
    formatColorsModule(options.colorScheme),
  );
  const generatedDocs = path.join(options.targetDirectory, 'docs');
  fs.mkdirSync(generatedDocs, { recursive: true });
  fs.copyFileSync(
    path.join(packageRoot, 'docs', 'colors.example.json'),
    path.join(generatedDocs, 'colors.example.json'),
  );
  fs.copyFileSync(
    path.join(packageRoot, 'docs', 'colors.schema.json'),
    path.join(generatedDocs, 'colors.schema.json'),
  );
  options.splashLogoRelativePath = await applySplashImage(options);
  await copyIconSource(options);
  writeBrandingConfig(options);
  writeYarnClassicPin(options);
  updateGeneratedPackage(options, versions);
  writeDependencySnapshot(options, versions);

  logStep(3, totalSteps, 'Installing resolved stable dependencies');
  await installDependencies(options);

  logStep(4, totalSteps, 'Generating native BootSplash and app icons');
  await generateSplash(options);
  await generateAppIcons(options);

  logStep(5, totalSteps, 'Wiring BootSplash, RTL, and Ionicons natively');
  patchGeneratedNativeProject(options.targetDirectory, options.appName);
  writeLocalizedNativeNames(options);

  logStep(6, totalSteps, 'Installing iOS pods when supported');
  await installPods(options);

  logStep(7, totalSteps, 'Validating lint, types, and tests');
  await validateGeneratedProject(options);

  logStep(8, totalSteps, 'Building Android and available iOS targets');
  await buildNativeProjects(options);

  logStep(9, totalSteps, 'Initializing Git repository');
  await initializeGit(options);

  const start =
    options.packageManager === 'yarn' ? 'yarn start' : 'npm start';
  const ios =
    options.packageManager === 'yarn' ? 'yarn ios' : 'npm run ios';
  const android =
    options.packageManager === 'yarn' ? 'yarn android' : 'npm run android';
  const validate =
    options.packageManager === 'yarn' ? 'yarn validate' : 'npm run validate';
  console.log(`
Created ${options.displayName} successfully.

Next:
  cd "${options.targetDirectory}"
  ${start}
  ${ios}
  ${android}

Checklist:
  [ ] Confirm splash hides and Ionicons render
  [ ] Switch language (alert → restart → new direction)
  [ ] Run ${validate}
  [ ] Add product features under src/features/<feature>/

Read docs/ARCHITECTURE.md before inventing new routes.
`);
}

/** @param {CliOptions} options */
function writeLocalizedNativeNames(options) {
  const iosDir = path.join(options.targetDirectory, 'ios', options.appName);
  for (const [language, name] of [
    ['en', options.displayNameEn],
    ['ar', options.displayNameAr],
  ]) {
    const folder = path.join(iosDir, `${language}.lproj`);
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(
      path.join(folder, 'InfoPlist.strings'),
      `CFBundleDisplayName = "${name}";\nCFBundleName = "${name}";\n`,
    );
  }

  const androidRes = path.join(
    options.targetDirectory,
    'android',
    'app',
    'src',
    'main',
    'res',
  );
  writeAndroidAppName(
    path.join(androidRes, 'values', 'strings.xml'),
    options.defaultLanguage === 'ar'
      ? options.displayNameAr
      : options.displayNameEn,
  );
  writeAndroidAppName(
    path.join(androidRes, 'values-en', 'strings.xml'),
    options.displayNameEn,
  );
  writeAndroidAppName(
    path.join(androidRes, 'values-ar', 'strings.xml'),
    options.displayNameAr,
  );
}

/** @param {string} filePath @param {string} name */
function writeAndroidAppName(filePath, name) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  if (fs.existsSync(filePath)) {
    const current = fs.readFileSync(filePath, 'utf8');
    if (current.includes('name="app_name"')) {
      fs.writeFileSync(
        filePath,
        current.replace(
          /<string name="app_name">[^<]*<\/string>/,
          `<string name="app_name">${name}</string>`,
        ),
      );
      return;
    }
  }
  fs.writeFileSync(
    filePath,
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${name}</string>
</resources>
`,
  );
}

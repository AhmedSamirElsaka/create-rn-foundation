import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { applySplashImage, generateAppIcons } from '../src/branding.js';
import { mergeColorScheme } from '../src/colors.js';

/** @param {string} targetDirectory @param {string} imagePath @returns {import('../src/types.d.ts').CliOptions} */
function optionsFor(targetDirectory, imagePath) {
  return {
    appName: 'BrandApp',
    directory: path.dirname(targetDirectory),
    displayName: 'Brand App',
    displayNameEn: 'Brand App',
    displayNameAr: 'Brand App',
    bundleId: 'com.example.brandapp',
    packageManager: 'yarn',
    versionPolicy: 'pinned',
    primaryColor: '#005BB4',
    splashBackground: '#F1F5F9',
    iconBackground: '#112233',
    colorScheme: mergeColorScheme({ iconBackground: '#112233' }),
    defaultLanguage: 'en',
    splashImagePath: imagePath,
    iconImagePath: imagePath,
    roundedIosIcon: true,
    splashLogoRelativePath: 'assets/images/splash-logo.svg',
    projectPathInput: path.dirname(targetDirectory),
    langProvided: true,
    colorsProvided: true,
    primaryColorProvided: true,
    splashBackgroundProvided: true,
    iconBackgroundProvided: true,
    storageId: 'brandapp-storage',
    targetDirectory,
    skipPods: true,
    skipGit: true,
    skipNativeBuild: true,
    dryRun: false,
    noInteractive: true,
    help: false,
  };
}

test('copies a custom splash logo and writes adaptive plus rounded icons', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'foundation-brand-'));
  const imagePath = path.join(root, 'logo.png');
  await sharp({
    create: {
      width: 64,
      height: 64,
      channels: 4,
      background: { r: 0, g: 91, b: 180, alpha: 1 },
    },
  })
    .png()
    .toFile(imagePath);

  const targetDirectory = path.join(root, 'BrandApp');
  fs.mkdirSync(path.join(targetDirectory, 'assets', 'images'), {
    recursive: true,
  });
  fs.writeFileSync(
    path.join(targetDirectory, 'assets', 'images', 'splash-logo.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg"></svg>',
  );
  for (const density of [
    'mipmap-mdpi',
    'mipmap-hdpi',
    'mipmap-xhdpi',
    'mipmap-xxhdpi',
    'mipmap-xxxhdpi',
  ]) {
    fs.mkdirSync(
      path.join(targetDirectory, 'android/app/src/main/res', density),
      { recursive: true },
    );
  }
  const iconSet = path.join(
    targetDirectory,
    'ios/BrandApp/Images.xcassets/AppIcon.appiconset',
  );
  fs.mkdirSync(iconSet, { recursive: true });
  fs.writeFileSync(
    path.join(iconSet, 'Contents.json'),
    JSON.stringify({
      images: [
        { idiom: 'iphone', scale: '2x', size: '20x20' },
        { idiom: 'ios-marketing', scale: '1x', size: '1024x1024' },
      ],
    }),
  );

  try {
    const splash = await applySplashImage(
      optionsFor(targetDirectory, imagePath),
    );
    assert.equal(splash, 'assets/images/splash-logo.png');
    assert.equal(
      fs.existsSync(path.join(targetDirectory, 'assets/images/splash-logo.png')),
      true,
    );
    assert.equal(
      fs.existsSync(path.join(targetDirectory, 'assets/images/splash-logo.svg')),
      false,
    );

    await generateAppIcons(optionsFor(targetDirectory, imagePath));
    assert.equal(
      fs.existsSync(
        path.join(
          targetDirectory,
          'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
        ),
      ),
      true,
    );
    assert.equal(
      fs.existsSync(
        path.join(
          targetDirectory,
          'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_foreground.png',
        ),
      ),
      true,
    );
    const adaptive = fs.readFileSync(
      path.join(
        targetDirectory,
        'android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
      ),
      'utf8',
    );
    assert.match(adaptive, /@color\/iconBackground/);
    assert.match(adaptive, /ic_launcher_foreground/);
    const colors = fs.readFileSync(
      path.join(targetDirectory, 'android/app/src/main/res/values/colors.xml'),
      'utf8',
    );
    assert.match(colors, /#112233/);
    const contents = JSON.parse(
      fs.readFileSync(path.join(iconSet, 'Contents.json'), 'utf8'),
    );
    assert.equal(contents.images[1].filename, 'ios-marketing-1024x1024-1x.png');
    assert.equal(
      fs.existsSync(path.join(iconSet, contents.images[1].filename)),
      true,
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

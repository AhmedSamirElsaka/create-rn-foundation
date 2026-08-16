// @ts-check

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { assertBrandImage, generateAppIconsForProject } from './icon-assets.js';

/** @typedef {import('./types.js').CliOptions} CliOptions */

const DEFAULT_SPLASH_RELATIVE_PATH = 'assets/images/splash-logo.svg';

/**
 * @param {CliOptions} options
 * @returns {Promise<string>}
 */
export async function applySplashImage(options) {
  const imagesDirectory = path.join(
    options.targetDirectory,
    'assets',
    'images',
  );
  fs.mkdirSync(imagesDirectory, { recursive: true });

  const imagePath = options.splashImagePath;
  if (!imagePath) {
    return DEFAULT_SPLASH_RELATIVE_PATH;
  }

  assertBrandImage(imagePath, 'Splash image');
  const extension = path.extname(imagePath).toLowerCase();
  const destinationName =
    extension === '.svg' ? 'splash-logo.svg' : 'splash-logo.png';
  const destination = path.join(imagesDirectory, destinationName);

  for (const stale of ['splash-logo.svg', 'splash-logo.png']) {
    const stalePath = path.join(imagesDirectory, stale);
    if (stalePath !== destination && fs.existsSync(stalePath)) {
      fs.rmSync(stalePath);
    }
  }

  if (extension === '.svg') {
    fs.copyFileSync(imagePath, destination);
  } else {
    await sharp(imagePath).png().toFile(destination);
  }

  return `assets/images/${destinationName}`;
}

/** @param {CliOptions} options */
export async function copyIconSource(options) {
  const iconPath = options.iconImagePath;
  if (!iconPath) {
    return;
  }
  assertBrandImage(iconPath, 'App icon');
  const imagesDirectory = path.join(
    options.targetDirectory,
    'assets',
    'images',
  );
  fs.mkdirSync(imagesDirectory, { recursive: true });
  const extension = path.extname(iconPath).toLowerCase() === '.svg' ? '.svg' : '.png';
  const destination = path.join(imagesDirectory, `app-icon${extension}`);
  if (extension === '.svg') {
    fs.copyFileSync(iconPath, destination);
  } else {
    await sharp(iconPath).png().toFile(destination);
  }
}

/** @param {CliOptions} options */
export async function generateAppIcons(options) {
  const iconPath =
    options.iconImagePath ??
    (fs.existsSync(
      path.join(options.targetDirectory, 'assets', 'images', 'app-icon.png'),
    )
      ? path.join(options.targetDirectory, 'assets', 'images', 'app-icon.png')
      : fs.existsSync(
            path.join(
              options.targetDirectory,
              'assets',
              'images',
              'app-icon.svg',
            ),
          )
        ? path.join(options.targetDirectory, 'assets', 'images', 'app-icon.svg')
        : null);
  if (!iconPath) {
    return;
  }

  await generateAppIconsForProject({
    targetDirectory: options.targetDirectory,
    iconPath,
    iconBackground: options.iconBackground,
    roundedIosIcon: options.roundedIosIcon,
  });
}

export { DEFAULT_SPLASH_RELATIVE_PATH };

// @ts-check

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg']);

const ANDROID_ICON_SIZES = [
  { folder: 'mipmap-mdpi', launcher: 48, foreground: 108 },
  { folder: 'mipmap-hdpi', launcher: 72, foreground: 162 },
  { folder: 'mipmap-xhdpi', launcher: 96, foreground: 216 },
  { folder: 'mipmap-xxhdpi', launcher: 144, foreground: 324 },
  { folder: 'mipmap-xxxhdpi', launcher: 192, foreground: 432 },
];

/** @param {string} hex */
export function parseHexColor(hex) {
  const value = hex.replace('#', '');
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
    alpha: 1,
  };
}

/** @param {string} imagePath @param {string} [label] */
export function assertBrandImage(imagePath, label = 'Brand image') {
  const extension = path.extname(imagePath).toLowerCase();
  if (!IMAGE_EXTENSIONS.has(extension)) {
    throw new Error(
      `${label} must be a PNG, JPG, WEBP, or SVG file. Received: ${extension || 'no extension'}`,
    );
  }
  if (!fs.existsSync(imagePath) || !fs.statSync(imagePath).isFile()) {
    throw new Error(`${label} was not found: ${imagePath}`);
  }
}

/**
 * @param {string} source
 * @param {number} size
 * @param {{ backgroundHex?: string, paddingRatio: number, circle?: boolean, rounded?: boolean }} options
 */
export async function renderIcon(source, size, options) {
  const padded = Math.max(1, Math.round(size * (1 - options.paddingRatio * 2)));
  const logo = await sharp(source)
    .resize(padded, padded, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  const background = options.backgroundHex
    ? parseHexColor(options.backgroundHex)
    : { r: 0, g: 0, b: 0, alpha: 0 };

  let image = sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background,
    },
  }).composite([{ input: logo, gravity: 'centre' }]);

  if (options.circle || options.rounded) {
    const radius = options.circle ? size / 2 : Math.round(size * 0.2237);
    const mask = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
        <rect width="${size}" height="${size}" rx="${radius}" ry="${radius}" fill="white"/>
      </svg>`,
    );
    image = sharp(await image.png().toBuffer()).composite([
      { input: mask, blend: 'dest-in' },
    ]);
  }

  return image.png().toBuffer();
}

/** @param {string} folder */
function removeExistingLauncherIcons(folder) {
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
    return;
  }
  for (const file of fs.readdirSync(folder)) {
    if (/^ic_launcher(?:_round|_foreground)?\.(png|webp)$/.test(file)) {
      fs.rmSync(path.join(folder, file));
    }
  }
}

/** @param {string} androidRes @param {string} iconBackground */
function writeAdaptiveIconResources(androidRes, iconBackground) {
  const anyDpi = path.join(androidRes, 'mipmap-anydpi-v26');
  fs.mkdirSync(anyDpi, { recursive: true });
  const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/iconBackground"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;
  fs.writeFileSync(path.join(anyDpi, 'ic_launcher.xml'), adaptive);
  fs.writeFileSync(path.join(anyDpi, 'ic_launcher_round.xml'), adaptive);

  const valuesDir = path.join(androidRes, 'values');
  fs.mkdirSync(valuesDir, { recursive: true });
  const colorsPath = path.join(valuesDir, 'colors.xml');
  const colorTag = `    <color name="iconBackground">${iconBackground}</color>`;
  if (fs.existsSync(colorsPath)) {
    const current = fs.readFileSync(colorsPath, 'utf8');
    if (current.includes('name="iconBackground"')) {
      fs.writeFileSync(
        colorsPath,
        current.replace(
          /<color name="iconBackground">[^<]+<\/color>/,
          `<color name="iconBackground">${iconBackground}</color>`,
        ),
      );
    } else {
      fs.writeFileSync(
        colorsPath,
        current.replace('</resources>', `${colorTag}\n</resources>`),
      );
    }
  } else {
    fs.writeFileSync(
      colorsPath,
      `<?xml version="1.0" encoding="utf-8"?>
<resources>
${colorTag}
</resources>
`,
    );
  }
}

/**
 * @param {{
 *   targetDirectory: string,
 *   iconPath: string,
 *   iconBackground: string,
 *   roundedIosIcon?: boolean,
 * }} config
 */
export async function generateAppIconsForProject(config) {
  assertBrandImage(config.iconPath, 'App icon');
  const androidRes = path.join(
    config.targetDirectory,
    'android',
    'app',
    'src',
    'main',
    'res',
  );
  if (!fs.existsSync(androidRes)) {
    throw new Error('Cannot generate app icons: Android res directory is missing.');
  }

  writeAdaptiveIconResources(androidRes, config.iconBackground);

  for (const size of ANDROID_ICON_SIZES) {
    const folder = path.join(androidRes, size.folder);
    removeExistingLauncherIcons(folder);
    const launcher = await renderIcon(config.iconPath, size.launcher, {
      backgroundHex: config.iconBackground,
      paddingRatio: 0.12,
    });
    const round = await renderIcon(config.iconPath, size.launcher, {
      backgroundHex: config.iconBackground,
      paddingRatio: 0.12,
      circle: true,
    });
    const foreground = await renderIcon(config.iconPath, size.foreground, {
      paddingRatio: 0.18,
    });
    fs.writeFileSync(path.join(folder, 'ic_launcher.png'), launcher);
    fs.writeFileSync(path.join(folder, 'ic_launcher_round.png'), round);
    fs.writeFileSync(path.join(folder, 'ic_launcher_foreground.png'), foreground);
  }

  const iosRoot = path.join(config.targetDirectory, 'ios');
  if (!fs.existsSync(iosRoot)) {
    throw new Error('Cannot generate app icons: iOS directory is missing.');
  }
  const iosIconSets = fs
    .readdirSync(iosRoot, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry =>
      path.join(iosRoot, entry.name, 'Images.xcassets', 'AppIcon.appiconset'),
    )
    .filter(folder => fs.existsSync(folder));
  const iconSet = iosIconSets[0];
  if (!iconSet) {
    throw new Error('Cannot generate app icons: iOS AppIcon.appiconset is missing.');
  }

  /** @type {{images?: Array<Record<string, string>>, info?: Record<string, unknown>}} */
  const contents = JSON.parse(
    fs.readFileSync(path.join(iconSet, 'Contents.json'), 'utf8'),
  );
  const nextImages = [];
  for (const image of contents.images ?? []) {
    const size = Number.parseFloat(String(image.size).split('x')[0] ?? '');
    const scale = Number.parseInt(String(image.scale).replace('x', ''), 10);
    if (!Number.isFinite(size) || !Number.isFinite(scale)) {
      nextImages.push(image);
      continue;
    }
    const pixelSize = Math.round(size * scale);
    const filename = `${image.idiom}-${image.size}-${image.scale}.png`;
    const buffer = await renderIcon(config.iconPath, pixelSize, {
      backgroundHex: config.iconBackground,
      paddingRatio: 0.12,
      rounded: Boolean(config.roundedIosIcon),
    });
    fs.writeFileSync(path.join(iconSet, filename), buffer);
    nextImages.push({ ...image, filename });
  }
  fs.writeFileSync(
    path.join(iconSet, 'Contents.json'),
    `${JSON.stringify({ ...contents, images: nextImages }, null, 2)}\n`,
  );
}

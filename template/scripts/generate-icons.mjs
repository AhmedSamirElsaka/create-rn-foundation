import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateAppIconsForProject } from './icon-assets.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const brandingPath = path.join(root, 'assets', 'branding.json');

if (!fs.existsSync(brandingPath)) {
  throw new Error('assets/branding.json is missing. Add an icon path and rerun yarn generate:icons.');
}

const branding = JSON.parse(fs.readFileSync(brandingPath, 'utf8'));
if (!branding.icon) {
  throw new Error('assets/branding.json has no icon. Set "icon" to assets/images/app-icon.png');
}

await generateAppIconsForProject({
  targetDirectory: root,
  iconPath: path.resolve(root, branding.icon),
  iconBackground: branding.iconBackground ?? '#F1F5F9',
  roundedIosIcon: Boolean(branding.roundedIosIcon),
});

console.log('App icons updated from', branding.icon);

// @ts-check

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TEXT_EXTENSIONS = new Set([
  '.js',
  '.json',
  '.kt',
  '.md',
  '.mdc',
  '.mjs',
  '.plist',
  '.svg',
  '.swift',
  '.ts',
  '.tsx',
  '.xml',
  '.yml',
]);

const sourceDirectory = path.dirname(fileURLToPath(import.meta.url));
export const packageRoot = path.resolve(sourceDirectory, '..');
export const templateRoot = path.join(packageRoot, 'template');

/** @param {string} name */
function outputName(name) {
  if (name === '_cursor') {
    return '.cursor';
  }
  if (name === '_github') {
    return '.github';
  }
  if (name === '_gitignore') {
    return '.gitignore';
  }
  return name;
}

/** @param {string} value @param {import('./types.js').TemplateTokens} tokens */
function replaceTokens(value, tokens) {
  return Object.entries(tokens).reduce(
    (result, [token, replacement]) =>
      result.replaceAll(`__${token}__`, replacement),
    value,
  );
}

/**
 * @param {string} source
 * @param {string} destination
 * @param {import('./types.js').TemplateTokens} tokens
 */
export function copyTemplate(source, destination, tokens) {
  fs.mkdirSync(destination, { recursive: true });

  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name);
    const destinationPath = path.join(destination, outputName(entry.name));

    if (entry.isDirectory()) {
      copyTemplate(sourcePath, destinationPath, tokens);
      continue;
    }
    if (!entry.isFile()) {
      throw new Error(`Unsupported template entry: ${sourcePath}`);
    }

    if (TEXT_EXTENSIONS.has(path.extname(entry.name))) {
      const content = fs.readFileSync(sourcePath, 'utf8');
      fs.writeFileSync(destinationPath, replaceTokens(content, tokens));
    } else {
      fs.copyFileSync(sourcePath, destinationPath);
    }
  }
}

/** @template T @param {string} filePath @returns {T} */
export function readJson(filePath) {
  return /** @type {T} */ (JSON.parse(fs.readFileSync(filePath, 'utf8')));
}

/** @param {string} filePath @param {unknown} value */
export function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

/** @param {string} filePath @param {(content: string) => string} transform */
export function updateTextFile(filePath, transform) {
  const current = fs.readFileSync(filePath, 'utf8');
  const next = transform(current);
  if (current !== next) {
    fs.writeFileSync(filePath, next);
  }
}

/**
 * @param {string} content
 * @param {string} anchor
 * @param {string} addition
 * @param {string} label
 */
export function insertOnce(content, anchor, addition, label) {
  if (content.includes(addition.trim())) {
    return content;
  }
  if (!content.includes(anchor)) {
    throw new Error(`Could not patch ${label}: anchor was not found.`);
  }
  return content.replace(anchor, `${anchor}${addition}`);
}

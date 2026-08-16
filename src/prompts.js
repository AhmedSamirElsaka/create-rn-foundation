// @ts-check

import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { applyColorScheme } from './args.js';
import { loadColorScheme } from './colors.js';

/** @typedef {import('./types.js').CliOptions} CliOptions */
/** @typedef {(question: string, fallback?: string) => Promise<string>} AskFn */

/** @returns {boolean} */
export function canPrompt() {
  return Boolean(stdin.isTTY && stdout.isTTY);
}

/** @param {string} question @param {string} [fallback] */
async function defaultAsk(question, fallback = '') {
  const rl = readline.createInterface({ input: stdin, output: stdout });
  try {
    const suffix = fallback ? ` [${fallback}]` : '';
    const answer = (await rl.question(`${question}${suffix}: `)).trim();
    return answer || fallback;
  } finally {
    rl.close();
  }
}

/**
 * @param {CliOptions} options
 * @param {AskFn} [ask]
 * @returns {Promise<CliOptions>}
 */
export async function promptMissing(options, ask = defaultAsk) {
  if (options.noInteractive || options.dryRun) {
    return options;
  }
  if (!canPrompt() && ask === defaultAsk) {
    return options;
  }

  const missingCore = !options.appName || !options.projectPathInput;
  if (missingCore) {
    console.log(
      'Create a React Native foundation. Press Enter to accept defaults.\n',
    );

    if (!options.appName) {
      options.appName = await ask(
        'App name (PascalCase, for example TravelMate)',
      );
    }
    if (!options.projectPathInput) {
      options.projectPathInput = await ask('Project path', process.cwd());
    }
    if (!options.langProvided) {
      const language = (
        await ask('Default language (ar|en)', options.defaultLanguage)
      ).toLowerCase();
      if (language === 'ar' || language === 'en') {
        options.defaultLanguage = language;
      }
    }
    if (!options.splashImagePath) {
      const splash = await ask('Splash image path (optional)');
      options.splashImagePath = splash || null;
    }
    if (!options.iconImagePath) {
      const icon = await ask(
        'App icon path (optional, square PNG recommended)',
      );
      options.iconImagePath = icon || null;
    }
    const packageManager = (
      await ask('Package manager (yarn|npm)', options.packageManager)
    ).toLowerCase();
    if (packageManager === 'yarn' || packageManager === 'npm') {
      options.packageManager = packageManager;
    }
  }

  if (!options.colorsProvided) {
    if (!missingCore) {
      console.log(
        'Optional branding. Press Enter to keep the default color scheme.\n',
      );
    }
    const colorsPath = await ask(
      'Colors JSON path (optional; schema docs/colors.schema.json)',
    );
    if (colorsPath) {
      applyColorScheme(options, loadColorScheme(colorsPath, process.cwd()));
    }
  }

  return options;
}

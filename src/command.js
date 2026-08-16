// @ts-check

import { spawn } from 'node:child_process';

/** @typedef {{cwd?: string, env?: NodeJS.ProcessEnv, stdio?: import('node:child_process').SpawnOptions['stdio']}} CommandOptions */

/** @param {string} command */
function executable(command) {
  const windowsShimCommands = new Set(['npm', 'npx', 'yarn']);
  return process.platform === 'win32' && windowsShimCommands.has(command)
    ? `${command}.cmd`
    : command;
}

/**
 * @param {string} command
 * @param {string[]} args
 * @param {CommandOptions} [options]
 * @returns {Promise<void>}
 */
export function runCommand(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(executable(command), args, {
      cwd: options.cwd,
      env: { ...process.env, ...options.env },
      stdio: options.stdio ?? 'inherit',
    });

    child.once('error', error => {
      if (
        (command === 'yarn' || command === 'npm') &&
        error &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        reject(
          new Error(
            `${command} is required. Install ${command === 'yarn' ? 'Yarn Classic 1.22.22' : 'npm'} and retry.`,
          ),
        );
        return;
      }
      reject(error);
    });
    child.once('exit', (code, signal) => {
      if (code === 0) {
        resolve();
        return;
      }
      const reason = signal ? `signal ${signal}` : `exit code ${code}`;
      reject(new Error(`${command} ${args.join(' ')} failed with ${reason}.`));
    });
  });
}

/** @param {import('./types.js').PackageManager} packageManager */
export async function ensurePackageManager(packageManager) {
  await runCommand(packageManager, ['--version'], { stdio: 'ignore' });
}

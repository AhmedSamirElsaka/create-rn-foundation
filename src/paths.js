// @ts-check

import path from 'node:path';

/**
 * @param {string} value
 * @param {string} [cwd]
 */
export function expandUserPath(value, cwd = process.cwd()) {
  const withHome = value.replace(/^~(?=$|[/\\])/, process.env.HOME ?? '~');
  return path.resolve(cwd, withHome);
}

/**
 * @param {string} appName
 * @param {string} projectPath
 * @param {string} [cwd]
 */
export function resolveProjectDirectories(appName, projectPath, cwd = process.cwd()) {
  const resolved = expandUserPath(projectPath, cwd);
  if (path.basename(resolved) === appName) {
    return {
      directory: path.dirname(resolved),
      targetDirectory: resolved,
    };
  }
  return {
    directory: resolved,
    targetDirectory: path.join(resolved, appName),
  };
}

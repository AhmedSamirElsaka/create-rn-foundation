// @ts-check

import {
  BASELINE_DEPENDENCIES,
  BASELINE_REACT_NATIVE_CLI_VERSION,
  BASELINE_REACT_NATIVE_VERSION,
} from './config.js';

/** @typedef {import('./types.js').ResolvedVersions} ResolvedVersions */
/** @typedef {import('./types.js').VersionPolicy} VersionPolicy */

const registryUrl = 'https://registry.npmjs.org';
const stableVersionPattern = /^\d+\.\d+\.\d+(?:\+\S+)?$/;

/** @param {unknown} value @returns {value is Record<string, unknown>} */
function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Resolve npm's stable `latest` dist-tag. Pre-release versions are rejected
 * even if a package accidentally publishes one under `latest`.
 *
 * @param {string} packageName
 * @param {typeof fetch} [fetchImplementation]
 */
export async function resolveLatestStableVersion(
  packageName,
  fetchImplementation = fetch,
) {
  /** @type {Error | undefined} */
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetchImplementation(
        `${registryUrl}/${encodeURIComponent(packageName)}`,
        {
          headers: {
            Accept: 'application/vnd.npm.install-v1+json',
            'User-Agent': 'create-rn-foundation',
          },
          signal: AbortSignal.timeout(15_000),
        },
      );
      if (!response.ok) {
        throw new Error(
          `npm registry returned ${response.status} for ${packageName}.`,
        );
      }

      const metadata = await response.json();
      if (!isRecord(metadata) || !isRecord(metadata['dist-tags'])) {
        throw new Error(`npm metadata for ${packageName} has no dist-tags.`);
      }
      const latest = metadata['dist-tags'].latest;
      if (typeof latest !== 'string' || !stableVersionPattern.test(latest)) {
        throw new Error(
          `${packageName} latest tag is not a stable semantic version: ${String(latest)}.`,
        );
      }
      console.log(`  ${packageName}@${latest}`);
      return latest;
    } catch (error) {
      lastError =
        error instanceof Error ? error : new Error(String(error));
      if (attempt < 3) {
        await new Promise(resolve => setTimeout(resolve, attempt * 300));
      }
    }
  }
  throw new Error(
    `Failed to resolve ${packageName} after 3 attempts: ${lastError?.message ?? 'unknown error'}`,
  );
}

/**
 * @param {VersionPolicy} policy
 * @param {typeof fetch} [fetchImplementation]
 * @returns {Promise<ResolvedVersions>}
 */
export async function resolveVersions(policy, fetchImplementation = fetch) {
  const resolvedAt = new Date().toISOString();
  if (policy === 'pinned') {
    return {
      policy,
      resolvedAt,
      reactNative: BASELINE_REACT_NATIVE_VERSION,
      cli: BASELINE_REACT_NATIVE_CLI_VERSION,
      dependencies: { ...BASELINE_DEPENDENCIES },
    };
  }

  const packageNames = [
    'react-native',
    '@react-native-community/cli',
    ...Object.keys(BASELINE_DEPENDENCIES),
  ];
  console.log(
    `Fetching ${packageNames.length} latest stable versions from ${registryUrl}…`,
  );
  const entries = await Promise.all(
    packageNames.map(async packageName => [
      packageName,
      await resolveLatestStableVersion(packageName, fetchImplementation),
    ]),
  );
  const versions = Object.fromEntries(entries);
  const reactNative = versions['react-native'];
  const cli = versions['@react-native-community/cli'];
  if (!reactNative || !cli) {
    throw new Error('Could not resolve the React Native toolchain versions.');
  }

  return {
    policy,
    resolvedAt,
    reactNative,
    cli,
    dependencies: Object.fromEntries(
      Object.keys(BASELINE_DEPENDENCIES).map(packageName => [
        packageName,
        versions[packageName],
      ]),
    ),
  };
}

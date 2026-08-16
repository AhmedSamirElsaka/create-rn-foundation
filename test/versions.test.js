import assert from 'node:assert/strict';
import test from 'node:test';
import {
  resolveLatestStableVersion,
  resolveVersions,
} from '../src/versions.js';

test('resolves a stable npm latest dist-tag', async () => {
  /** @type {typeof fetch} */
  const fakeFetch = async () =>
    new Response(JSON.stringify({ 'dist-tags': { latest: '3.4.5' } }), {
      status: 200,
    });

  assert.equal(
    await resolveLatestStableVersion('example-package', fakeFetch),
    '3.4.5',
  );
});

test('rejects prereleases published under latest', async () => {
  /** @type {typeof fetch} */
  const fakeFetch = async () =>
    new Response(JSON.stringify({ 'dist-tags': { latest: '4.0.0-rc.1' } }), {
      status: 200,
    });

  await assert.rejects(
    resolveLatestStableVersion('unsafe-package', fakeFetch),
    /not a stable semantic version/,
  );
});

test('latest policy resolves the entire runtime stack', async () => {
  /** @type {typeof fetch} */
  const fakeFetch = async input => {
    const url = String(input);
    const packageName = decodeURIComponent(url.slice(url.lastIndexOf('/') + 1));
    const version =
      packageName === 'react-native'
        ? '1.2.3'
        : packageName === '@react-native-community/cli'
          ? '4.5.6'
          : '9.9.9';
    return new Response(
      JSON.stringify({ 'dist-tags': { latest: version } }),
      { status: 200 },
    );
  };

  const versions = await resolveVersions('latest', fakeFetch);
  assert.equal(versions.reactNative, '1.2.3');
  assert.equal(versions.cli, '4.5.6');
  assert.equal(versions.dependencies.axios, '9.9.9');
});

test('pinned policy works without registry access', async () => {
  /** @type {typeof fetch} */
  const failingFetch = async () => {
    throw new Error('should not be called');
  };
  const versions = await resolveVersions('pinned', failingFetch);
  assert.equal(versions.policy, 'pinned');
  assert.match(versions.reactNative, /^\d+\.\d+\.\d+$/);
});

test('queries the public npm registry for a live stable latest tag', async () => {
  const version = await resolveLatestStableVersion('react-native');
  assert.match(version, /^\d+\.\d+\.\d+$/);
});

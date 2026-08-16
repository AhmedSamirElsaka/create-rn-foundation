import assert from 'node:assert/strict';
import test from 'node:test';
import path from 'node:path';
import { expandUserPath, resolveProjectDirectories } from '../src/paths.js';

test('expands home and resolves relative paths', () => {
  assert.equal(
    expandUserPath('/absolute/app', '/cwd'),
    '/absolute/app',
  );
  assert.equal(expandUserPath('nested', '/cwd'), path.join('/cwd', 'nested'));
});

test('treats a path ending with AppName as the project folder', () => {
  const nested = resolveProjectDirectories('MyApp', '/tmp/work/MyApp');
  assert.equal(nested.directory, '/tmp/work');
  assert.equal(nested.targetDirectory, '/tmp/work/MyApp');

  const parent = resolveProjectDirectories('MyApp', '/tmp/work');
  assert.equal(parent.directory, '/tmp/work');
  assert.equal(parent.targetDirectory, path.join('/tmp/work', 'MyApp'));
});

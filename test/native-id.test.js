import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const scriptSource = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../template/scripts/set-native-id.mjs',
);

test('native:id updates Android namespace and iOS bundle identifier', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'foundation-native-id-'));
  const scripts = path.join(root, 'scripts');
  fs.mkdirSync(scripts, { recursive: true });
  fs.copyFileSync(scriptSource, path.join(scripts, 'set-native-id.mjs'));

  const oldId = 'com.example.oldapp';
  const newId = 'com.acme.newapp';
  fs.mkdirSync(path.join(root, 'android/app/src/main/java/com/example/oldapp'), {
    recursive: true,
  });
  fs.writeFileSync(
    path.join(root, 'android/app/build.gradle'),
    `android {\n    namespace "${oldId}"\n    defaultConfig {\n        applicationId "${oldId}"\n    }\n}\n`,
  );
  fs.writeFileSync(
    path.join(root, 'android/app/src/main/java/com/example/oldapp/MainActivity.kt'),
    `package ${oldId}\n`,
  );
  fs.mkdirSync(path.join(root, 'ios/NewApp.xcodeproj'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'ios/NewApp.xcodeproj/project.pbxproj'),
    `PRODUCT_BUNDLE_IDENTIFIER = ${oldId};\n`,
  );
  fs.mkdirSync(path.join(root, 'src/shared/config'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'src/shared/config/appIdentity.ts'),
    `export const appIdentity = {\n  androidPackage: '${oldId}',\n  iosBundleId: '${oldId}',\n};\n`,
  );

  try {
    const result = spawnSync(
      process.execPath,
      [path.join(scripts, 'set-native-id.mjs'), newId],
      { encoding: 'utf8' },
    );
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const gradle = fs.readFileSync(
      path.join(root, 'android/app/build.gradle'),
      'utf8',
    );
    assert.match(gradle, /namespace "com\.acme\.newapp"/);
    assert.match(gradle, /applicationId "com\.acme\.newapp"/);
    assert.equal(
      fs.existsSync(
        path.join(root, 'android/app/src/main/java/com/acme/newapp/MainActivity.kt'),
      ),
      true,
    );
    assert.match(
      fs.readFileSync(
        path.join(root, 'ios/NewApp.xcodeproj/project.pbxproj'),
        'utf8',
      ),
      /PRODUCT_BUNDLE_IDENTIFIER = com\.acme\.newapp;/,
    );
    const identity = fs.readFileSync(
      path.join(root, 'src/shared/config/appIdentity.ts'),
      'utf8',
    );
    assert.match(identity, /androidPackage: 'com\.acme\.newapp'/);
    assert.match(identity, /iosBundleId: 'com\.acme\.newapp'/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { copyTemplate, templateRoot } from '../src/files.js';

test('copies hidden GitHub/Cursor folders and replaces tokens', () => {
  const output = fs.mkdtempSync(
    path.join(os.tmpdir(), 'create-rn-foundation-'),
  );
  const tokens = {
    APP_NAME: 'SampleApp',
    DISPLAY_NAME: 'Sample App',
    DISPLAY_NAME_EN: 'Sample App',
    DISPLAY_NAME_AR: 'تطبيق العينة',
    STORAGE_ID: 'sampleapp-storage',
    PRIMARY_COLOR: '#123ABC',
    SPLASH_BACKGROUND: '#F1F5F9',
    SPLASH_BACKGROUND_HEX: 'F1F5F9',
    BUNDLE_ID: 'com.example.sampleapp',
    FOUNDATION_VERSION: '1.0.0',
    REACT_NATIVE_VERSION: '0.87.0',
    DEFAULT_LANGUAGE: 'en',
  };

  try {
    copyTemplate(templateRoot, output, tokens);

    assert.equal(
      fs.existsSync(
        path.join(output, '.cursor', 'rules', 'design-system.mdc'),
      ),
      true,
    );
    assert.equal(
      fs.existsSync(
        path.join(output, '.github', 'workflows', 'validate.yml'),
      ),
      true,
    );
    assert.equal(
      fs.existsSync(
        path.join(output, 'src', 'app', 'navigation', 'MainTabNavigator.tsx'),
      ),
      true,
    );
    assert.match(
      fs.readFileSync(
        path.join(output, 'src', 'shared', 'storage', 'mmkv.ts'),
        'utf8',
      ),
      /sampleapp-storage/,
    );
    assert.match(
      fs.readFileSync(
        path.join(output, 'src', 'shared', 'i18n', 'index.ts'),
        'utf8',
      ),
      /const configuredDefaultLanguage = 'en';/,
    );
    assert.match(
      fs.readFileSync(
        path.join(output, 'src', 'shared', 'i18n', 'locales', 'en.ts'),
        'utf8',
      ),
      /appName: 'Sample App'/,
    );
    assert.match(
      fs.readFileSync(
        path.join(output, 'src', 'shared', 'i18n', 'locales', 'ar.ts'),
        'utf8',
      ),
      /appName: 'تطبيق العينة'/,
    );
  } finally {
    fs.rmSync(output, { recursive: true, force: true });
  }
});

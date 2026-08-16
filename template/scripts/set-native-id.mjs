#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(args) {
  /** @type {{android?: string, ios?: string, shared?: string}} */
  const options = {};
  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === '--android') {
      options.android = args[index + 1];
      index += 1;
    } else if (argument === '--ios') {
      options.ios = args[index + 1];
      index += 1;
    } else if (!argument.startsWith('-')) {
      options.shared = argument;
    } else {
      throw new Error(`Unknown option: ${argument}`);
    }
  }
  const android = options.android ?? options.shared;
  const ios = options.ios ?? options.shared;
  if (!android && !ios) {
    throw new Error(
      'Usage: yarn native:id com.company.app\n   or: yarn native:id --android com.company.app --ios com.company.app',
    );
  }
  return { android, ios };
}

function assertBundleId(value, label) {
  if (!value || !/^[a-z][a-z0-9]*(\.[a-z][a-z0-9_]*)+$/.test(value)) {
    throw new Error(`${label} must be a lowercase reverse-domain id.`);
  }
}

function replaceAllInFile(filePath, search, replacement) {
  if (!fs.existsSync(filePath)) {
    return;
  }
  const current = fs.readFileSync(filePath, 'utf8');
  if (!current.includes(search)) {
    return;
  }
  fs.writeFileSync(filePath, current.split(search).join(replacement));
}

function walk(directory, onFile) {
  if (!fs.existsSync(directory)) {
    return;
  }
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, onFile);
    } else {
      onFile(fullPath);
    }
  }
}

function updateIdentityFile(androidId, iosId) {
  const identityPath = path.join(root, 'src/shared/config/appIdentity.ts');
  if (!fs.existsSync(identityPath)) {
    return;
  }
  let next = fs.readFileSync(identityPath, 'utf8');
  if (androidId) {
    next = next.replace(
      /androidPackage: '[^']+'/,
      `androidPackage: '${androidId}'`,
    );
  }
  if (iosId) {
    next = next.replace(/iosBundleId: '[^']+'/, `iosBundleId: '${iosId}'`);
  }
  fs.writeFileSync(identityPath, next);
}

function currentAndroidNamespace() {
  const gradlePath = [
    path.join(root, 'android/app/build.gradle'),
    path.join(root, 'android/app/build.gradle.kts'),
  ].find(filePath => fs.existsSync(filePath));
  if (!gradlePath) {
    throw new Error('android/app/build.gradle was not found.');
  }
  const gradle = fs.readFileSync(gradlePath, 'utf8');
  const namespace = gradle.match(/namespace\s*[= ]\s*["']([^"']+)["']/)?.[1];
  if (!namespace) {
    throw new Error('Could not read the Android namespace.');
  }
  return { gradlePath, namespace };
}

function replaceGradleId(content, key, from, to) {
  const pattern = new RegExp(
    `(${key}\\s*=?\\s*["'])${from.replaceAll('.', '\\.')}(["'])`,
    'g',
  );
  return content.replace(pattern, `$1${to}$2`);
}

function updateAndroid(newId) {
  const { gradlePath, namespace } = currentAndroidNamespace();
  let gradle = fs.readFileSync(gradlePath, 'utf8');
  gradle = replaceGradleId(gradle, 'namespace', namespace, newId);
  gradle = replaceGradleId(gradle, 'applicationId', namespace, newId);
  fs.writeFileSync(gradlePath, gradle);
  const javaRoot = path.join(root, 'android/app/src/main/java');
  const oldDir = path.join(javaRoot, ...namespace.split('.'));
  const newDir = path.join(javaRoot, ...newId.split('.'));
  if (fs.existsSync(oldDir)) {
    fs.mkdirSync(path.dirname(newDir), { recursive: true });
    fs.renameSync(oldDir, newDir);
  }
  walk(path.join(root, 'android'), filePath => {
    if (filePath.endsWith('.kt') || filePath.endsWith('.java')) {
      replaceAllInFile(filePath, `package ${namespace}`, `package ${newId}`);
      replaceAllInFile(filePath, `import ${namespace}`, `import ${newId}`);
    }
  });
}

function currentIosBundleId() {
  const iosRoot = path.join(root, 'ios');
  const pbxproj = fs
    .readdirSync(iosRoot)
    .filter(name => name.endsWith('.xcodeproj'))
    .map(name => path.join(iosRoot, name, 'project.pbxproj'))[0];
  if (!pbxproj || !fs.existsSync(pbxproj)) {
    throw new Error('iOS project.pbxproj was not found.');
  }
  const content = fs.readFileSync(pbxproj, 'utf8');
  const match = content.match(/PRODUCT_BUNDLE_IDENTIFIER = ([^;]+);/);
  if (!match?.[1]) {
    throw new Error('Could not read PRODUCT_BUNDLE_IDENTIFIER.');
  }
  return { pbxproj, current: match[1].replaceAll('"', '').trim() };
}

function updateIos(newId) {
  const { pbxproj, current } = currentIosBundleId();
  let next = fs.readFileSync(pbxproj, 'utf8');
  next = next.replaceAll(
    `PRODUCT_BUNDLE_IDENTIFIER = ${current};`,
    `PRODUCT_BUNDLE_IDENTIFIER = ${newId};`,
  );
  next = next.replaceAll(
    `PRODUCT_BUNDLE_IDENTIFIER = "${current}";`,
    `PRODUCT_BUNDLE_IDENTIFIER = "${newId}";`,
  );
  fs.writeFileSync(pbxproj, next);
}

const parsed = parseArgs(process.argv.slice(2));
if (parsed.android) {
  assertBundleId(parsed.android, 'Android package');
  updateAndroid(parsed.android);
}
if (parsed.ios) {
  assertBundleId(parsed.ios, 'iOS bundle id');
  updateIos(parsed.ios);
}
updateIdentityFile(parsed.android, parsed.ios);
console.log('Updated native identifiers.');
console.log('Reinstall iOS pods if the iOS bundle id changed.');

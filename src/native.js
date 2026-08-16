// @ts-check

import fs from 'node:fs';
import path from 'node:path';
import { insertOnce, updateTextFile } from './files.js';

/** @param {string} content */
function patchAppDelegate(content) {
  let next = insertOnce(
    content,
    'import UIKit\n',
    'import CoreText\n',
    'iOS AppDelegate CoreText import',
  );
  next = insertOnce(
    next,
    'import ReactAppDependencyProvider\n',
    'import RNBootSplash\n',
    'iOS AppDelegate BootSplash import',
  );
  next = insertOnce(
    next,
    '  ) -> Bool {\n',
    '    registerIconFonts()\n\n',
    'iOS AppDelegate launch function',
  );
  if (!next.includes('RCTI18nUtil.sharedInstance().allowRTL(true)')) {
    if (!next.includes('    registerIconFonts()\n')) {
      throw new Error(
        'Could not patch iOS AppDelegate: registerIconFonts call was not found.',
      );
    }
    next = next.replace(
      '    registerIconFonts()\n',
      '    RCTI18nUtil.sharedInstance().allowRTL(true)\n    registerIconFonts()\n',
    );
  }

  const fontMethod = `
  private func registerIconFonts() {
    guard let fontURL = Bundle.main.url(forResource: "Ionicons", withExtension: "ttf") else {
      return
    }

    CTFontManagerRegisterFontsForURL(fontURL as CFURL, .process, nil)
  }
`;
  if (!next.includes('private func registerIconFonts()')) {
    const classBoundary = '}\n\nclass ReactNativeDelegate';
    if (!next.includes(classBoundary)) {
      throw new Error(
        'Could not patch iOS AppDelegate: delegate class boundary was not found.',
      );
    }
    next = next.replace(
      classBoundary,
      `${fontMethod}}\n\nclass ReactNativeDelegate`,
    );
  }

  if (!next.includes('RNBootSplash.initWithStoryboard')) {
    const finalBrace = next.lastIndexOf('}');
    if (finalBrace === -1) {
      throw new Error('Could not patch iOS AppDelegate: final brace missing.');
    }
    const customize = `
  override func customize(_ rootView: RCTRootView) {
    super.customize(rootView)
    RNBootSplash.initWithStoryboard("BootSplash", rootView: rootView)
  }
`;
    next = `${next.slice(0, finalBrace)}${customize}${next.slice(finalBrace)}`;
  }

  return next;
}

/** @param {string} content */
function patchMainApplication(content) {
  let next = content;
  if (!next.includes('import com.facebook.react.modules.i18nmanager.I18nUtil')) {
    next = next.replace(
      /^package ([^\n]+)\n/m,
      /** @param {string} match */
      match =>
        `${match}\nimport com.facebook.react.modules.i18nmanager.I18nUtil\n`,
    );
  }
  if (!next.includes('I18nUtil.getInstance().allowRTL')) {
    const onCreate = next.match(
      /override fun onCreate\(\) \{\n(?: {4}super\.onCreate\(\)\n)?/,
    )?.[0];
    if (!onCreate) {
      throw new Error(
        'Could not patch Android MainApplication: onCreate was not found.',
      );
    }
    if (onCreate.includes('super.onCreate()')) {
      next = next.replace(
        onCreate,
        `${onCreate}    I18nUtil.getInstance().allowRTL(this, true)\n`,
      );
    } else {
      next = next.replace(
        onCreate,
        `override fun onCreate() {\n    super.onCreate()\n    I18nUtil.getInstance().allowRTL(this, true)\n`,
      );
    }
  }
  return next;
}

/** @param {string} content */
function patchMainActivity(content) {
  let next = content;
  if (!next.includes('import android.os.Bundle')) {
    next = next.replace(
      /^package ([^\n]+)\n/m,
      /** @param {string} match */
      match => `${match}\nimport android.os.Bundle\n`,
    );
  }
  if (!next.includes('import com.zoontek.rnbootsplash.RNBootSplash')) {
    next = next.replace(
      'import com.facebook.react.defaults.DefaultReactActivityDelegate\n',
      'import com.facebook.react.defaults.DefaultReactActivityDelegate\nimport com.zoontek.rnbootsplash.RNBootSplash\n',
    );
  }
  if (!next.includes('RNBootSplash.init(this, R.style.BootTheme)')) {
    const mainComponent = next.match(
      / {2}override fun getMainComponentName\(\): String = "[^"]+"\n/,
    )?.[0];
    if (!mainComponent) {
      throw new Error(
        'Could not patch Android MainActivity: component name was not found.',
      );
    }
    const onCreate = `

  override fun onCreate(savedInstanceState: Bundle?) {
    RNBootSplash.init(this, R.style.BootTheme)
    super.onCreate(savedInstanceState)
  }
`;
    next = next.replace(mainComponent, `${mainComponent}${onCreate}`);
  }
  return next;
}

/** @param {string} content */
function patchInfoPlist(content) {
  if (content.includes('<key>UIAppFonts</key>')) {
    return content;
  }
  const fonts = `\t<key>UIAppFonts</key>
\t<array>
\t\t<string>Ionicons.ttf</string>
\t</array>
`;
  const anchor = '\t<key>UILaunchStoryboardName</key>\n';
  if (!content.includes(anchor)) {
    throw new Error(
      'Could not patch iOS Info.plist: launch storyboard key was not found.',
    );
  }
  return content.replace(anchor, `${fonts}${anchor}`);
}

/** @param {string} content */
function patchAndroidManifest(content) {
  if (content.includes('android:theme="@style/BootTheme"')) {
    return content;
  }
  const activityExport = 'android:exported="true"';
  const activityExportIndex = content.indexOf(activityExport);
  if (activityExportIndex === -1) {
    throw new Error(
      'Could not patch Android manifest: main activity was not found.',
    );
  }
  const closeIndex = content.indexOf('>', activityExportIndex);
  if (closeIndex === -1) {
    throw new Error(
      'Could not patch Android manifest: activity closing bracket missing.',
    );
  }
  return `${content.slice(0, closeIndex)}\n      android:theme="@style/BootTheme"${content.slice(closeIndex)}`;
}

/** @param {string} content */
function patchPodfile(content) {
  if (content.includes('CLANG_ALLOW_NON_MODULAR_INCLUDES_IN_FRAMEWORK_MODULES')) {
    return content;
  }
  const nitroFix = `    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |config|
        config.build_settings['CLANG_ALLOW_NON_MODULAR_INCLUDES_IN_FRAMEWORK_MODULES'] = 'YES'
        config.build_settings['CLANG_WARN_NON_MODULAR_INCLUDE_IN_FRAMEWORK_MODULE'] = 'NO'
      end
    end
`;
  const closing = `    )
  end
end
`;
  if (!content.includes('react_native_post_install') || !content.includes(closing)) {
    throw new Error('Could not patch iOS Podfile: post_install hook was not found.');
  }
  return content.replace(
    closing,
    `    )
${nitroFix}  end
end
`,
  );
}

/** @param {string} targetDirectory @param {string} appName */
export function patchGeneratedNativeProject(targetDirectory, appName) {
  const appDelegate = path.join(
    targetDirectory,
    'ios',
    appName,
    'AppDelegate.swift',
  );
  const infoPlist = path.join(
    targetDirectory,
    'ios',
    appName,
    'Info.plist',
  );
  const packagePath = path.join(
    targetDirectory,
    'android',
    'app',
    'src',
    'main',
    'java',
    ...readAndroidPackage(targetDirectory).split('.'),
  );
  const mainActivity = path.join(packagePath, 'MainActivity.kt');
  const mainApplication = path.join(packagePath, 'MainApplication.kt');
  const manifest = path.join(
    targetDirectory,
    'android',
    'app',
    'src',
    'main',
    'AndroidManifest.xml',
  );
  const podfile = path.join(targetDirectory, 'ios', 'Podfile');

  updateTextFile(appDelegate, patchAppDelegate);
  updateTextFile(infoPlist, patchInfoPlist);
  updateTextFile(mainActivity, patchMainActivity);
  if (fs.existsSync(mainApplication)) {
    updateTextFile(mainApplication, patchMainApplication);
  }
  updateTextFile(manifest, patchAndroidManifest);
  updateTextFile(podfile, patchPodfile);

  const sourceFont = path.join(
    targetDirectory,
    'node_modules',
    '@react-native-vector-icons',
    'ionicons',
    'fonts',
    'Ionicons.ttf',
  );
  if (!fs.existsSync(sourceFont)) {
    throw new Error(`Ionicons font was not installed at ${sourceFont}.`);
  }
  const fontDirectory = path.join(
    targetDirectory,
    'android',
    'app',
    'src',
    'main',
    'assets',
    'fonts',
  );
  fs.mkdirSync(fontDirectory, { recursive: true });
  fs.copyFileSync(sourceFont, path.join(fontDirectory, 'Ionicons.ttf'));
}

/** @param {string} targetDirectory */
function readAndroidPackage(targetDirectory) {
  const manifestPath = path.join(
    targetDirectory,
    'android',
    'app',
    'build.gradle',
  );
  const kotlinManifestPath = `${manifestPath}.kts`;
  const gradlePath = fs.existsSync(kotlinManifestPath)
    ? kotlinManifestPath
    : manifestPath;
  const gradle = fs.readFileSync(gradlePath, 'utf8');
  const namespace = gradle.match(/namespace\s*[= ]\s*["']([^"']+)["']/)?.[1];
  if (!namespace) {
    throw new Error('Could not determine the Android package namespace.');
  }
  return namespace;
}

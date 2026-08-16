import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { copyTemplate, templateRoot } from '../src/files.js';
import { patchGeneratedNativeProject } from '../src/native.js';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rn-foundation-smoke-'));
const appName = 'SmokeApp';
const namespace = 'com.example.smokeapp';

/** @param {string} relativePath @param {string} content */
function write(relativePath, content) {
  const filePath = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
}

try {
  copyTemplate(templateRoot, root, {
    APP_NAME: appName,
    DISPLAY_NAME: 'Smoke App',
    DISPLAY_NAME_EN: 'Smoke App',
    DISPLAY_NAME_AR: 'تطبيق التجربة',
    STORAGE_ID: 'smokeapp-storage',
    PRIMARY_COLOR: '#005BB4',
    SPLASH_BACKGROUND: '#F1F5F9',
    SPLASH_BACKGROUND_HEX: 'F1F5F9',
    BUNDLE_ID: namespace,
    FOUNDATION_VERSION: '1.0.0',
    REACT_NATIVE_VERSION: '0.87.0',
    DEFAULT_LANGUAGE: 'ar',
  });

  write(
    `ios/${appName}/AppDelegate.swift`,
    `import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    let delegate = ReactNativeDelegate()
    return true
  }
}

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    nil
  }
}
`,
  );
  write(
    `ios/${appName}/Info.plist`,
    `<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0">
<dict>
\t<key>UILaunchStoryboardName</key>
\t<string>BootSplash</string>
</dict>
</plist>
`,
  );
  write(
    'android/app/build.gradle',
    `android {\n    namespace "${namespace}"\n}\n`,
  );
  write(
    `android/app/src/main/java/${namespace.replaceAll('.', '/')}/MainActivity.kt`,
    `package ${namespace}

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {
  override fun getMainComponentName(): String = "${appName}"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, false)
}
`,
  );
  write(
    `android/app/src/main/java/${namespace.replaceAll('.', '/')}/MainApplication.kt`,
    `package ${namespace}

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost

class MainApplication : Application(), ReactApplication {
  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    loadReactNative(this)
  }
}
`,
  );
  write(
    'android/app/src/main/AndroidManifest.xml',
    `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <application android:theme="@style/AppTheme">
    <activity
      android:name=".MainActivity"
      android:exported="true">
    </activity>
  </application>
</manifest>
`,
  );
  write(
    'ios/Podfile',
    `# Resolve react_native_pods.rb with node to allow for hoisting
require Pod::Executable.execute_command('node', ['-p',
  'require.resolve(
    "react-native/scripts/react_native_pods.rb",
    {paths: [process.argv[1]]},
  )', __dir__]).strip

platform :ios, min_ios_version_supported
prepare_react_native_project!

target '${appName}' do
  config = use_native_modules!

  use_react_native!(
    :path => config[:reactNativePath],
    :app_path => "#{Pod::Config.instance.installation_root}/.."
  )

  post_install do |installer|
    react_native_post_install(
      installer,
      config[:reactNativePath],
      :mac_catalyst_enabled => false,
      # :ccache_enabled => true
    )
  end
end
`,
  );
  write(
    'node_modules/@react-native-vector-icons/ionicons/fonts/Ionicons.ttf',
    'font-fixture',
  );

  patchGeneratedNativeProject(root, appName);

  const appDelegate = fs.readFileSync(
    path.join(root, `ios/${appName}/AppDelegate.swift`),
    'utf8',
  );
  const mainActivity = fs.readFileSync(
    path.join(
      root,
      `android/app/src/main/java/${namespace.replaceAll('.', '/')}/MainActivity.kt`,
    ),
    'utf8',
  );
  const manifest = fs.readFileSync(
    path.join(root, 'android/app/src/main/AndroidManifest.xml'),
    'utf8',
  );

  assert.match(appDelegate, /RNBootSplash\.initWithStoryboard/);
  assert.match(appDelegate, /registerIconFonts/);
  assert.match(appDelegate, /RCTI18nUtil\.sharedInstance\(\)\.allowRTL\(true\)/);
  assert.match(mainActivity, /RNBootSplash\.init/);
  assert.match(
    fs.readFileSync(
      path.join(
        root,
        `android/app/src/main/java/${namespace.replaceAll('.', '/')}/MainApplication.kt`,
      ),
      'utf8',
    ),
    /I18nUtil\.getInstance\(\)\.allowRTL\(this, true\)/,
  );
  assert.match(manifest, /@style\/BootTheme/);
  assert.match(
    fs.readFileSync(path.join(root, 'ios/Podfile'), 'utf8'),
    /CLANG_ALLOW_NON_MODULAR_INCLUDES_IN_FRAMEWORK_MODULES/,
  );
  assert.equal(
    fs.existsSync(
      path.join(
        root,
        'android/app/src/main/assets/fonts/Ionicons.ttf',
      ),
    ),
    true,
  );
  assert.equal(
    fs.existsSync(path.join(root, '.cursor/rules/design-system.mdc')),
    true,
  );

  console.log('Smoke test passed.');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

# Changelog

All notable changes to this project will be documented here.

## 1.6.4 - 2026-08-17

- Confirm language changes with an alert, then persist and restart so the new language applies only after relaunch (no mid-session language flash).

## 1.6.3 - 2026-08-16

- Document and ship a JSON Schema for `--colors` (`docs/colors.schema.json`); prompt for a colors file interactively when omitted.
- Copy the colors example and schema into generated `docs/`.
- Align language/RTL with the Milango pattern: persist `isRTL`, restart only when that persisted direction changes, delay restart after flush, bootstrap from `react-native-localize` when unset, and call native `allowRTL(true)` on iOS and Android.

## 1.6.2 - 2026-08-15

- Patch the generated Podfile so NitroModules/MMKV builds on Xcode 16+/26 (non-modular includes).

## 1.6.1 - 2026-08-15

- Keep `--primary-color`, `--splash-background`, and `--icon-background` when `--colors` is also passed.
- Report unknown CLI flags as unknown instead of “requires a value”.
- Use stable tab bar icon components so generated lint is clean.
- Remove the unused React Native `@react-native/new-app-screen` starter dependency.

## 1.6.0 - 2026-08-15

- Initialize navigation as a root native stack plus bottom tabs.
- Nest a stack inside each tab so product screens can push without replacing the tab bar.
- Ship Home and Settings tabs only; language and appearance live in Settings.
- Theme the navigation container from the app color tokens.

## 1.5.0 - 2026-08-15

- Prompt for name, path, language, splash, icon, and package manager when they are missing.
- Separate `--splash-image` and `--icon`; `--image` still sets both.
- Generate adaptive Android icons with a background color and foreground safe zone, plus optional `--rounded-icon` for iOS.
- Accept `--title-en` and `--title-ar` (and `--title` for both).
- Skip native compile verification by default; pass `--verify-native` to run the long Android/iOS gate.
- Choose `--pm yarn` (default, Yarn Classic 1.22.22 + `.yarnrc`) or `--pm npm`.
- Accept `--colors` JSON with a standard light/dark token scheme.
- Add generated `generate:icons` and `native:id` scripts so logos and bundle identifiers can change after scaffold.
- Pin `sharp` to an exact version.

## 1.4.0 - 2026-08-15

- Add secure credential storage, an error boundary, Formik field wrapper, loading buttons, keyboard-aware screens, and a persisted appearance preference.
- Keep authentication and home screens out of the generated app; attach tokens only through `createHttpClient({ getAccessToken })`.

## 1.3.0 - 2026-08-15

- Require both the PascalCase app name and the project path.
- Accept an optional logo image for the splash screen and generated app icons.
- Accept `--lang ar|en` for the generated default language.
- Keep `--path` / `--directory` as flag aliases for the project path.

## 1.2.0 - 2026-08-15

- Fetch npm's live `latest` stable dist-tags on every generation and print each resolved package.
- Generate and maintain apps with Yarn Classic only; reject `--package-manager`.
- Record exact versions in `yarn.lock` and remove leftover `package-lock.json` files.

## 1.1.0 - 2026-08-15

- Resolve latest stable React Native, CLI, and runtime package versions from npm before every generation.
- Reject prerelease versions even when incorrectly published under `latest`.
- Record a timestamped dependency snapshot in generated projects.
- Build Android and available iOS targets by default after JavaScript validation.
- Keep a pinned, explicit fallback policy for offline/reproducible generation.

## 1.0.0 - 2026-08-15

- Create fresh React Native 0.87 projects from a required app name.
- Add strict feature-first source architecture and shared UI primitives.
- Add onboarding, Arabic/English RTL handling, MMKV persistence, and state providers.
- Generate and wire BootSplash and Ionicons for iOS and Android.
- Add Cursor rules, `CLAUDE.md`, GitHub validation, tests, and documentation.

# Changelog

All notable changes to this project will be documented here.

## 1.0.0 - 2026-08-17

First public release.

- Scaffold a fresh React Native app with a typed feature architecture, shared UI, and Cursor/Claude rules.
- Resolve npm `latest` stable packages (or `--version-policy pinned` fallback).
- Ship onboarding plus a Home/Settings tab shell with nested stacks (no fake product screens).
- Support Arabic/English with a confirmation alert, MMKV persistence, native `allowRTL`, and restart so language applies after relaunch.
- Accept `--colors` JSON (`docs/colors.schema.json`) for light/dark tokens, splash, and icon backgrounds.
- Generate BootSplash, adaptive Android icons, optional rounded iOS icons, and `generate:icons` / `native:id` scripts.
- Default to Yarn Classic; support `--pm npm`.
- Patch CocoaPods for NitroModules/MMKV on newer Xcode toolchains.

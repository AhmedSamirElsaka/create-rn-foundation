# Version policy

## Default policy: latest stable

Before creating a project, the CLI queries npm for each package's `latest`
dist-tag. It accepts only plain stable semantic versions and rejects prerelease
tags. Resolution is concurrent and fails closed when npm cannot return valid
metadata.

The selected versions are written exactly to the generated `package.json`,
locked in `yarn.lock` or `package-lock.json`, and recorded with a timestamp in
`docs/DEPENDENCIES.md`. Default generation uses Yarn Classic 1.22.22; pass
`--pm npm` for npm.

React and the React Native Babel/Metro/Jest/TypeScript packages remain those
selected by the resolved React Native template. They are a coordinated
toolchain and must not be upgraded independently merely to satisfy “latest.”

## Pinned fallback baseline

- React Native: `0.87.0`
- React Native Community CLI: `20.2.0`
- Node.js: `>=22.11.0`
- Generator: `1.0.0`

Use `--version-policy pinned` for offline/reproducible fallback generation.
Fallback versions are defined in `src/config.js`.

## Why generated versions remain exact

React Native dependencies frequently include Gradle plugins, Kotlin, Swift, CocoaPods, codegen, or New Architecture integrations. Floating ranges can produce different native projects on two machines on the same day. The generator therefore writes exact versions.

## Upgrade process

1. Generate a disposable app with the default latest policy.
2. Confirm the resolved version snapshot.
3. Run generated JavaScript validation.
4. Build iOS and Android with `--verify-native` when you need the compile gate.
5. Launch both apps and verify splash, icons, Arabic first launch, English
   direction restart, onboarding persistence, offline banner, and dark mode.
6. If new native templates break a patch anchor, update the generator and its
   native fixtures before releasing.
7. Update `src/config.js` fallback versions only after the same verification.

Do not silently change dependency versions in an existing generator release.

## Selection principles

- Prefer actively maintained New Architecture-compatible packages.
- Keep the baseline small; omit product integrations until needed.
- Use platform APIs where they are clear and sufficient.
- Require a demonstrated use case before adding another state, UI, analytics, or utility dependency.

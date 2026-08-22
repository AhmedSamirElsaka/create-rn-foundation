# Releasing

## Full verification

Use a disposable parent directory and a unique PascalCase app name:

```bash
node ./bin/create-rn-foundation.js FoundationReleaseTest /tmp \
  --bundle-id com.example.foundationreleasetest \
  --skip-git \
  --verify-native
```

Then:

```bash
cd /tmp/FoundationReleaseTest
yarn validate
yarn ios
yarn android
```

Verify:

- Native splash appears and fades.
- Ionicons render, never `?`.
- First launch is Arabic and RTL.
- Changing language shows a confirmation alert, then restarts once; the new language applies after relaunch.
- Onboarding completion survives process restart.
- Reset onboarding works.
- Light and dark schemes remain readable.
- Disconnecting the network shows the localized banner.

## Package verification

```bash
yarn validate
yarn smoke
yarn pack
```

Inspect the pack list: it must include `bin`, `src`, `template`, `docs`, `README.md`, and `LICENSE`; it must exclude `node_modules` and local test outputs.

## Publish (GitHub + npm)

1. Update `CHANGELOG.md`, `package.json`, and `src/config.js` version.
2. `yarn validate && yarn smoke`
3. `yarn pack` and inspect the tarball: must include `bin`, `src`, `template`, public docs, and README; must **exclude** `node_modules`, `docs/demo/.venv`, `docs/demo/frames`, `.env*`, tokens, and local tooling.
4. Commit and push `main`.
5. Tag and push: `git tag vX.Y.Z && git push origin vX.Y.Z`
6. Confirm [Actions](https://github.com/AhmedSamirElsaka/create-rn-foundation/actions) is green.
7. Publish with a **local/env** npm token only (never commit tokens or `.npmrc` auth):

```bash
NPM_TOKEN=… npm publish --access public --userconfig /tmp/npm-publish.npmrc
```

Where `/tmp/npm-publish.npmrc` contains only:

```text
//registry.npmjs.org/:_authToken=${NPM_TOKEN}
```

Delete the temp npmrc after publish. Rotate the token if it was ever pasted into chat or a ticket.

## LinkedIn / announcement

See [`LAUNCH.md`](LAUNCH.md) for a ready-to-paste post and checklist.

# Contributing

## Before coding

1. Read `CLAUDE.md` and matching `.cursor/rules/*.mdc`.
2. Keep the change inside the owning feature.
3. Add a dependency only when the platform or current stack cannot solve the requirement clearly.

## Quality gate

```bash
yarn validate
```

For native dependency or configuration changes, also build both supported platforms:

```bash
yarn ios
yarn android
```

## Pull requests

- Keep one coherent purpose per pull request.
- Explain user-visible behavior and meaningful implementation trade-offs.
- Add behavior tests for state transitions, business rules, and regressions.
- Do not commit secrets, `.env` values, signing files, build output, or local IDE state.
- Regenerate BootSplash assets with `yarn generate:splash`; do not edit generated images manually.
- After changing the logo, run `yarn generate:icons` (or `npm run generate:icons`).
- After changing Android package or iOS bundle id, run `yarn native:id` (or `npm run native:id`).

## Dependency updates

Use Yarn Classic so `yarn.lock` is the source of truth, or npm with
`package-lock.json` if the app was generated with `--pm npm`. Review native
release notes, run validation, install pods, and perform iOS/Android smoke
builds.

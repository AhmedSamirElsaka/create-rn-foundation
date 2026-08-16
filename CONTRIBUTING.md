# Contributing

## Setup

```bash
yarn install
yarn validate
```

## Change principles

- Keep generation deterministic and refuse destructive overwrites.
- Add dependencies only when Node's standard library cannot solve the need clearly.
- Keep dependency versions in `src/config.js`.
- Keep generated product rules generic; never add NewClass/Ejar domain copy.
- Update docs and tests with behavior changes.
- Test native patches against the pinned React Native template.

## Pull request checks

```bash
yarn validate
yarn smoke
yarn pack
```

Native changes require a full generated iOS and Android smoke build using `docs/RELEASING.md`.

## Security

Do not put signing keys, npm tokens, credentials, `.env` files, or generated product secrets in this repository.

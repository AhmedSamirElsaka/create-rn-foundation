# __DISPLAY_NAME__ Engineering Guide

Build __DISPLAY_NAME__ as a typed, maintainable React Native product—not as a generated demo.

## Structure

- `src/app`: startup, providers, navigation (root stack + tabs with nested stacks), store, and root composition.
- `src/features/<feature>`: feature screens, local components, models, services, validation, and types.
- `src/shared`: genuinely reusable UI, hooks, infrastructure, and demo data.
- `src/theme/theme.ts`: the only source for colors, spacing, radii, and typography.
- Keep code feature-local until it has a real second consumer. Do not create speculative folders or abstractions.

## UI and localization

- Use `useAppTheme()` and shared `AppText`, `Button`, `Input`, `FormikInput`, `AppImage`, `Icon`, `AppHeader`, and `ScreenWrapper`.
- Keep user-facing copy in `src/shared/i18n/locales/`.
- Arabic is the default. Use logical layout properties and `useTextInputAlign`; direction changes use the existing restart flow.
- Build accessible controls with useful labels, dynamic text support, and adequate touch targets.

## State and data

- Prefer local state. Redux persists onboarding and only future state that must survive app restarts.
- Store secrets in `secureCredentials`, not Redux or MMKV.
- Use React Query for server state and typed feature services for API access.
- Configure real API URLs at the app boundary. Pass `getAccessToken` into `createHttpClient` when the backend requires a bearer token.
- Validate external data at boundaries and expose user-safe errors.

## Performance

- Keep render functions pure and state close to consumers.
- Derive values instead of synchronizing duplicate state with effects.
- Use virtualized lists for unbounded content and stable item keys.
- Add memoization only for measured cost or required stable identity.
- Measure before and after meaningful optimization.

## Quality

- Use strict TypeScript; avoid `any`, unsafe casts, non-null assertions, dead code, and silent failures.
- Add behavioral tests for state transitions, business rules, and regressions.
- Run `yarn validate` after substantive changes.
- Do not edit generated dependencies or native resources by hand; regenerate BootSplash with `yarn generate:splash`.

The scoped rules in `.cursor/rules/` are authoritative for matching files.

# Architecture

## Dependency direction

```text
features ──────> shared
   │              │
   └──────> app <─┘
                │
              theme
```

- `app` composes providers, navigation, and global client state.
- `features` own product behavior and feature-local UI.
- `shared` owns reusable UI and infrastructure; it never imports features.
- `theme` owns semantic design tokens.

## Generated structure

```text
__APP_NAME__/
├── .cursor/rules/
│   ├── 00-project-foundations.mdc
│   ├── component-placement.mdc
│   ├── demo-data.mdc
│   ├── design-system.mdc
│   ├── icons.mdc
│   ├── react-native-architecture.mdc
│   ├── react-performance.mdc
│   └── state-and-testing.mdc
├── .github/workflows/validate.yml
├── __tests__/
│   ├── App.test.tsx
│   ├── appSlice.test.ts
│   ├── errorBoundary.test.tsx
│   ├── httpClient.test.ts
│   ├── secureCredentials.test.ts
│   └── storage.test.ts
├── android/                         # Fresh RN native project
├── ios/                             # Fresh RN native project
├── assets/
│   ├── bootsplash/                  # Generated
│   ├── branding.json
│   └── images/splash-logo.svg
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPENDENCIES.md
├── scripts/
│   ├── generate-icons.mjs
│   ├── icon-assets.mjs
│   └── set-native-id.mjs
├── src/
│   ├── app/
│   │   ├── navigation/
│   │   │   ├── RootNavigator.tsx
│   │   │   ├── MainTabNavigator.tsx
│   │   │   ├── HomeStackNavigator.tsx
│   │   │   ├── SettingsStackNavigator.tsx
│   │   │   └── types.ts
│   │   ├── providers/AppProviders.tsx
│   │   ├── store/
│   │   │   ├── hooks.ts
│   │   │   ├── persistStorage.ts
│   │   │   └── store.ts
│   │   └── App.tsx
│   ├── features/
│   │   ├── app/
│   │   │   ├── model/{appSlice,selectors}.ts
│   │   │   ├── ReadyScreen.tsx
│   │   │   └── SettingsScreen.tsx
│   │   └── onboarding/
│   │       ├── components/OnboardingSlide.tsx
│   │       └── OnboardingScreen.tsx
│   ├── shared/
│   │   ├── api/{httpClient,queryClient}.ts
│   │   ├── components/
│   │   │   ├── AppHeader.tsx
│   │   │   ├── AppImage.tsx
│   │   │   ├── AppText.tsx
│   │   │   ├── AppearanceSwitcher.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   ├── FormikInput.tsx
│   │   │   ├── Icon.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── LanguageSwitcher.tsx
│   │   │   ├── NetworkBanner.tsx
│   │   │   └── ScreenWrapper.tsx
│   │   ├── demo-data/onboarding/slides.ts
│   │   ├── hooks/
│   │   ├── i18n/
│   │   │   ├── locales/{ar,en}.ts
│   │   │   ├── index.ts
│   │   │   └── layoutDirection.ts
│   │   ├── config/appIdentity.ts
│   │   ├── services/appRestart.ts
│   │   ├── storage/{mmkv,secureCredentials,storageKeys}.ts
│   │   ├── types/icon.ts
│   │   └── utils/scheduleIdleTask.ts
│   └── theme/
│       ├── colors.ts
│       ├── theme.ts
│       └── ThemeProvider.tsx
├── App.tsx
├── CLAUDE.md
├── index.js
├── jest.config.js
├── jest.setup.js
├── package.json
└── react-native.config.js
```

## Navigation

After onboarding, `RootNavigator` shows `Main` (bottom tabs). Each tab owns a
native stack so a pushed screen keeps the tab bar.

- Home tab: `ReadyScreen` — replace or push product screens on `HomeStackNavigator`.
- Settings tab: language, appearance, and reset-onboarding until product settings exist.
- Add a tab only when it is a real destination. Register the route in
  `src/app/navigation/types.ts` first.

Tab screens use `screenEdgePresets.tab` so the bottom inset is owned by the tab bar.

## State ownership

- Local UI state stays in its component or feature hook.
- Redux persists onboarding only. Add persisted fields only when restoring them after process death is a product requirement.
- React Query owns remote data, retries, freshness, and invalidation.
- Formik owns multi-field form state; Yup validates at the form boundary.
- MMKV stores infrastructure preferences such as language, appearance, and Redux Persist payloads.
- The OS keychain stores secrets. Do not persist access tokens in Redux.

## Feature shape

Create only folders the feature uses:

```text
src/features/orders/
├── OrdersScreen.tsx
├── components/
├── hooks/
├── model/
├── services/
├── validation/
└── types.ts
```

Do not create every subfolder preemptively.

## Performance defaults

- Selector-based Redux subscriptions
- Query caching outside component state
- Pure renders and minimal persisted state
- Virtualized lists for unbounded collections
- FastImage wrapper for remotely cached images
- BootSplash hidden after app providers mount and the JS thread reaches idle time
- Memoization only when identity or computation justifies it

## RTL

Arabic is the default when `--lang` is omitted. Language preference and `isRTL`
are stored in MMKV. Switching EN↔AR shows a confirmation alert, then calls
`I18nManager.allowRTL` / `forceRTL` and restarts with `react-native-restart`.
The new language is **not** applied in the current session — boot reads MMKV
so copy and layout appear together after relaunch. Restart compares against the
**persisted** `isRTL` flag (not `I18nManager.isRTL`) so Android cannot loop.

Native hosts also call `allowRTL(true)` from `AppDelegate` and
`MainApplication`. First launch uses `react-native-localize` when no language
is stored yet. Components use logical start/end properties; inputs use
`useTextInputAlign()`.

## Color scheme

Pass `--colors ./colors.json` (or an inline JSON object). The file must follow
`docs/colors.schema.json` (see `docs/colors.example.json`). Tokens are written
to `src/theme/colors.ts` at generate time. `--primary-color`,
`--splash-background`, and `--icon-background` override matching fields when
set.

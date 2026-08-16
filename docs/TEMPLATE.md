# Generated template

## Included

- Fresh React Native iOS/Android projects
- Latest stable npm versions resolved and recorded at generation time
- Feature-first TypeScript source tree
- Root providers: gestures, Redux, persist gate, React Query, safe area, theme, navigation
- Redux app slice with `isOnboarded`
- MMKV-backed persistence and language preference
- Arabic/English i18n with native RTL synchronization
- Three onboarding slides, then a Home/Settings tab shell with nested stacks
- Shared UI primitives and semantic light/dark themes
- Axios client factory with no fake API URL
- BootSplash native resources and setup
- Typed Ionicons with native font setup
- Network status banner
- Jest tests and GitHub validation
- Product-agnostic Cursor and Claude rules
- `generate:icons` and `native:id` maintenance scripts

## Excluded deliberately

- Auth and social providers
- Home, search, profile, settings, cart, messaging, or domain screens
- Bottom tabs before an information architecture exists
- Product demo catalogs
- Analytics, crash reporting, push notifications, maps, payments, and permissions
- Fake backend URLs
- Speculative Redux slices

## Complete source tree

```text
src/
├── app/
│   ├── App.tsx
│   ├── navigation/
│   │   ├── RootNavigator.tsx
│   │   ├── MainTabNavigator.tsx
│   │   ├── HomeStackNavigator.tsx
│   │   ├── SettingsStackNavigator.tsx
│   │   └── types.ts
│   ├── providers/AppProviders.tsx
│   └── store/
│       ├── hooks.ts
│       ├── persistStorage.ts
│       └── store.ts
├── features/
│   ├── app/
│   │   ├── ReadyScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── model/
│   │       ├── appSlice.ts
│   │       └── selectors.ts
│   └── onboarding/
│       ├── OnboardingScreen.tsx
│       └── components/OnboardingSlide.tsx
├── shared/
│   ├── api/
│   │   ├── httpClient.ts
│   │   └── queryClient.ts
│   ├── components/
│   │   ├── AppHeader.tsx
│   │   ├── AppImage.tsx
│   │   ├── AppText.tsx
│   │   ├── Button.tsx
│   │   ├── Icon.tsx
│   │   ├── Input.tsx
│   │   ├── LanguageSwitcher.tsx
│   │   ├── NetworkBanner.tsx
│   │   └── ScreenWrapper.tsx
│   ├── config/appIdentity.ts
│   ├── demo-data/onboarding/slides.ts
│   ├── hooks/
│   │   ├── useBootSplash.ts
│   │   ├── useDirectionalIcons.ts
│   │   ├── useIsRtl.ts
│   │   ├── useNetworkStatus.ts
│   │   ├── useScreenInsets.ts
│   │   └── useTextInputAlign.ts
│   ├── i18n/
│   │   ├── index.ts
│   │   ├── layoutDirection.ts
│   │   └── locales/
│   │       ├── ar.ts
│   │       └── en.ts
│   ├── services/appRestart.ts
│   ├── storage/
│   │   ├── mmkv.ts
│   │   └── storageKeys.ts
│   ├── types/icon.ts
│   └── utils/scheduleIdleTask.ts
└── theme/
    ├── colors.ts
    ├── theme.ts
    └── ThemeProvider.tsx
```

## Template substitutions

The CLI replaces:

- `__APP_NAME__`
- `__DISPLAY_NAME__`
- `__DISPLAY_NAME_EN__`
- `__DISPLAY_NAME_AR__`
- `__BUNDLE_ID__`
- `__STORAGE_ID__`
- `__PRIMARY_COLOR__`
- `__SPLASH_BACKGROUND__`
- `__FOUNDATION_VERSION__`
- `__REACT_NATIVE_VERSION__`
- `__DEFAULT_LANGUAGE__`

Template directories `_cursor` and `_github` become `.cursor` and `.github` in generated apps so the published package can include those folders.

# Dependencies

Versions are pinned by `create-rn-foundation` __FOUNDATION_VERSION__ for reproducible generation. Upgrade them in a dedicated change and validate JavaScript, iOS, and Android.

## Runtime

| Package | Version | Purpose |
|---|---:|---|
| React Native | __REACT_NATIVE_VERSION__ | Native application runtime |
| React | 19.2.x (RN template) | UI runtime |
| `@react-navigation/native` | 7.3.16 | Navigation container |
| `@react-navigation/native-stack` | 7.18.8 | Native screen stack |
| `@react-navigation/bottom-tabs` | 7.18.14 | Bottom tab navigator |
| `@reduxjs/toolkit` | 2.12.0 | Predictable client state |
| `react-redux` | 9.3.0 | Typed React bindings |
| `redux-persist` | 6.0.0 | Restart persistence |
| `react-native-mmkv` | 4.3.2 | Fast native key-value storage |
| `react-native-nitro-modules` | 0.36.5 | MMKV native runtime dependency |
| `@tanstack/react-query` | 5.101.4 | Server state and caching |
| `axios` | 1.19.0 | HTTP transport |
| `formik` | 2.4.9 | Form state |
| `yup` | 1.7.1 | Form validation |
| `i18next` | 26.3.6 | Localization engine |
| `react-i18next` | 17.0.11 | React localization bindings |
| `react-native-localize` | 3.7.0 | Native locale utilities |
| `react-native-restart` | 0.0.29 | Native direction restart |
| `react-native-bootsplash` | 7.3.2 | Native splash screen |
| `react-native-gesture-handler` | 3.2.1 | Native gestures |
| `react-native-safe-area-context` | 5.9.0 | Safe-area primitives |
| `react-native-screens` | 4.27.0 | Native navigation screens |
| `@react-native-vector-icons/ionicons` | 13.1.2 | Standard icon font |
| `react-native-svg` | 15.15.5 | Custom vector assets |
| `@d11/react-native-fast-image` | 8.13.0 | Cached remote images |
| `@react-native-community/netinfo` | 12.0.1 | Connectivity status |
| `react-native-keychain` | 10.0.0 | OS-backed secret storage |
| `redux` | 5.0.1 | Redux runtime |

## Why versions are exact

Native packages can introduce Gradle, Kotlin, CocoaPods, Swift, or New Architecture requirements in minor releases. Exact versions make local machines and CI start from the same dependency graph. Dependabot or Renovate can propose updates; merge only after `yarn validate` and native smoke builds pass.

## Deliberately omitted

- Authentication screens and SDKs: add a feature after the backend contract exists.
- Analytics, crash reporting, notifications, maps, and payments: these require product and privacy decisions.
- Large utility libraries: use platform and language APIs until a demonstrated need exists.

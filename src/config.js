export const FOUNDATION_VERSION = '1.6.4';
export const BASELINE_REACT_NATIVE_VERSION = '0.87.0';
export const BASELINE_REACT_NATIVE_CLI_VERSION = '20.2.0';
export const YARN_CLASSIC_VERSION = '1.22.22';
export const SHARP_VERSION = '0.35.3';

/**
 * Exact versions make generated projects reproducible. Upgrade these through a
 * reviewed CLI release and verify the generated iOS and Android projects.
 */
export const BASELINE_DEPENDENCIES = Object.freeze({
  '@d11/react-native-fast-image': '8.13.0',
  '@react-native-community/netinfo': '12.0.1',
  '@react-native-vector-icons/ionicons': '13.1.2',
  '@react-navigation/bottom-tabs': '7.18.14',
  '@react-navigation/native': '7.3.16',
  '@react-navigation/native-stack': '7.18.8',
  '@reduxjs/toolkit': '2.12.0',
  '@tanstack/react-query': '5.101.4',
  axios: '1.19.0',
  formik: '2.4.9',
  i18next: '26.3.6',
  'react-i18next': '17.0.11',
  'react-native-bootsplash': '7.3.2',
  'react-native-gesture-handler': '3.2.1',
  'react-native-keychain': '10.0.0',
  'react-native-localize': '3.7.0',
  'react-native-mmkv': '4.3.2',
  'react-native-nitro-modules': '0.36.5',
  'react-native-restart': '0.0.29',
  'react-native-safe-area-context': '5.9.0',
  'react-native-screens': '4.27.0',
  'react-native-svg': '15.15.5',
  'react-redux': '9.3.0',
  redux: '5.0.1',
  'redux-persist': '6.0.0',
  yup: '1.7.1',
});

export const COLOR_TOKEN_KEYS = new Set([
  'background',
  'surface',
  'surfaceMuted',
  'surfaceRaised',
  'text',
  'textMuted',
  'primary',
  'primaryStrong',
  'primarySoft',
  'onPrimary',
  'border',
  'inputBackground',
  'danger',
  'success',
]);

export const DEFAULT_COLOR_SCHEME = Object.freeze({
  light: {
    background: '#F9F9FF',
    surface: '#FFFFFF',
    surfaceMuted: '#EFF3F9',
    surfaceRaised: '#FFFFFF',
    text: '#07111F',
    textMuted: '#526070',
    primary: '#005BB4',
    primaryStrong: '#003B73',
    primarySoft: '#D7E9FF',
    onPrimary: '#FFFFFF',
    border: '#DCE3EC',
    inputBackground: '#FFFFFF',
    danger: '#DC2626',
    success: '#16865C',
  },
  dark: {
    background: '#07111F',
    surface: '#101C2C',
    surfaceMuted: '#1A293A',
    surfaceRaised: '#152437',
    text: '#F9F9FF',
    textMuted: '#9AA7B6',
    primary: '#7AB8FF',
    primaryStrong: '#005BB4',
    primarySoft: '#173B61',
    onPrimary: '#FFFFFF',
    border: '#1A293A',
    inputBackground: '#101C2C',
    danger: '#F87171',
    success: '#51C692',
  },
  splashBackground: '#F1F5F9',
  iconBackground: '#F1F5F9',
});

export const DEFAULTS = Object.freeze({
  packageManager: 'yarn',
  versionPolicy: 'latest',
  primaryColor: DEFAULT_COLOR_SCHEME.light.primary,
  splashBackground: DEFAULT_COLOR_SCHEME.splashBackground,
  defaultLanguage: 'ar',
  bundleIdPrefix: 'com',
  skipNativeBuild: true,
});

export const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg']);

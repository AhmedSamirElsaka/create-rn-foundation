/* eslint-env jest */

jest.mock('react-native-gesture-handler', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    GestureHandlerRootView: ({ children }) =>
      React.createElement(View, null, children),
  };
});

jest.mock('react-native-bootsplash', () => ({
  hide: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('react-native-restart', () => ({
  __esModule: true,
  default: { restart: jest.fn() },
}));

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
  fetch: jest.fn().mockResolvedValue({
    isConnected: true,
    isInternetReachable: true,
  }),
}));

jest.mock('react-native-mmkv', () => ({
  createMMKV: jest.fn(() => {
    const storage = new Map();
    return {
      set: (key, value) => storage.set(key, value),
      getString: key => storage.get(key),
      getBoolean: key => {
        const value = storage.get(key);
        return typeof value === 'boolean' ? value : undefined;
      },
      remove: key => storage.delete(key),
    };
  }),
}));

jest.mock('react-native-localize', () => ({
  findBestLanguageTag: jest.fn(() => undefined),
}));

jest.mock('react-native-keychain', () => {
  const secrets = new Map();
  return {
    ACCESSIBLE: {
      WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
    },
    setGenericPassword: jest.fn(async (_username, password, options) => {
      secrets.set(options.service, password);
      return true;
    }),
    getGenericPassword: jest.fn(async options => {
      const password = secrets.get(options.service);
      return password ? { username: 'secret', password } : false;
    }),
    resetGenericPassword: jest.fn(async options => {
      secrets.delete(options.service);
      return true;
    }),
  };
});

jest.mock('redux-persist', () => {
  const actual = jest.requireActual('redux-persist');
  return {
    ...actual,
    persistStore: jest.fn(() => ({
      dispatch: jest.fn(),
      flush: jest.fn().mockResolvedValue(undefined),
      getState: jest.fn(() => ({ bootstrapped: true })),
      pause: jest.fn(),
      persist: jest.fn(),
      purge: jest.fn().mockResolvedValue(undefined),
      subscribe: jest.fn(() => jest.fn()),
    })),
  };
});

jest.mock('@react-native-vector-icons/ionicons/glyphmaps/Ionicons.json', () => ({
  'arrow-back': 0,
  'arrow-forward': 0,
  'checkmark-circle': 0,
  'chevron-back': 0,
  'chevron-forward': 0,
  globe: 0,
  home: 0,
  'home-outline': 0,
  'language-outline': 0,
  'layers-outline': 0,
  'rocket-outline': 0,
  settings: 0,
  'settings-outline': 0,
}));

jest.mock('@d11/react-native-fast-image', () => 'FastImage');

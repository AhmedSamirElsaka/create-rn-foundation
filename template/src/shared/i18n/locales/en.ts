export const en = {
  common: {
    appName: '__DISPLAY_NAME_EN__',
    offline: 'You are offline. Some content may be unavailable.',
    back: 'Back',
    next: 'Next',
    skip: 'Skip',
    getStarted: 'Get started',
    resetOnboarding: 'Preview onboarding again',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    appearance: 'Appearance',
    appearanceSystem: 'System',
    appearanceLight: 'Light',
    appearanceDark: 'Dark',
    cancel: 'Cancel',
  },
  tabs: {
    home: 'Home',
    settings: 'Settings',
  },
  onboarding: {
    language: 'Language',
    slide1: {
      title: 'A strong foundation',
      description:
        'Typed architecture and shared components keep product work focused.',
    },
    slide2: {
      title: 'Fast by default',
      description:
        'Focused state, native navigation, and practical performance rules are ready.',
    },
    slide3: {
      title: 'Ready to build',
      description:
        'Add product features without replacing your app infrastructure.',
    },
  },
  ready: {
    title: '__DISPLAY_NAME_EN__ is ready',
    description:
      'Add the first product feature under src/features, then register it on a stack or tab in src/app/navigation.',
  },
  settings: {
    title: 'Settings',
    description: 'Language, appearance, and foundation utilities live here until product settings exist.',
    languageConfirmTitle: 'Change language?',
    languageConfirmMessage:
      'The app will restart to apply {{language}}. Your place in the app is kept where possible.',
    languageConfirmAction: 'Change and restart',
  },
  errors: {
    unexpectedTitle: 'Something went wrong',
    unexpectedDescription: 'Try again. If this continues, restart the app.',
    retry: 'Try again',
  },
} as const;

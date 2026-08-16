import RNRestart from 'react-native-restart';

const RESTART_DELAY_MS = 800;

export function restartApp(): void {
  RNRestart.restart();
}

/**
 * Flush language/direction preferences to disk, then restart after a short
 * delay so MMKV writes and I18nManager.forceRTL settle before the JS reload.
 */
export function restartAppAfterDelay(delayMs = RESTART_DELAY_MS): void {
  setTimeout(() => {
    RNRestart.restart();
  }, delayMs);
}

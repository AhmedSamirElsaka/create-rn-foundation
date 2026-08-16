import { useEffect } from 'react';
import RNBootSplash from 'react-native-bootsplash';
import { scheduleIdleTask } from '../utils/scheduleIdleTask';

export function useBootSplash(): void {
  useEffect(() => {
    const task = scheduleIdleTask(() => {
      RNBootSplash.hide({ fade: true }).catch(() => undefined);
    });
    return task.cancel;
  }, []);
}

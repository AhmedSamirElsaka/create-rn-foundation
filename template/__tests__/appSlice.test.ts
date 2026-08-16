import {
  appReducer,
  setOnboarded,
} from '../src/features/app/model/appSlice';

describe('appSlice', () => {
  it('persists the onboarding completion state', () => {
    const initial = appReducer(undefined, { type: 'init' });
    const onboarded = appReducer(initial, setOnboarded(true));

    expect(initial.isOnboarded).toBe(false);
    expect(onboarded.isOnboarded).toBe(true);
  });
});

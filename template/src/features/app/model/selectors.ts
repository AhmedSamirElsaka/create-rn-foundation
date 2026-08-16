import type { RootState } from '../../../app/store/store';

export const selectIsOnboarded = (state: RootState) =>
  state.app.isOnboarded;

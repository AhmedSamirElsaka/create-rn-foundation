import { useIsRtl } from './useIsRtl';

export function getTextInputAlign(isRtl: boolean): 'left' | 'right' {
  return isRtl ? 'right' : 'left';
}

export function useTextInputAlign(): 'left' | 'right' {
  return getTextInputAlign(useIsRtl());
}

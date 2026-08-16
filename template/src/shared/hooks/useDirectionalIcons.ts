import { useIsRtl } from './useIsRtl';

export function useDirectionalIcons() {
  const isRtl = useIsRtl();
  return {
    backChevron: isRtl ? 'chevron-forward' : 'chevron-back',
    forwardChevron: isRtl ? 'chevron-back' : 'chevron-forward',
  } as const;
}

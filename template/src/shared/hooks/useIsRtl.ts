import { useTranslation } from 'react-i18next';
import { isRtlLanguage } from '../i18n/layoutDirection';

export function useIsRtl(): boolean {
  const { i18n } = useTranslation();
  return isRtlLanguage(i18n.language);
}

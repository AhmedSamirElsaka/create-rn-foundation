import type { IconName } from '../../types/icon';

export type OnboardingSlideConfig = {
  id: string;
  titleKey: string;
  descriptionKey: string;
  icon: IconName;
};

export const onboardingSlides: readonly OnboardingSlideConfig[] = [
  {
    id: 'foundation',
    titleKey: 'onboarding.slide1.title',
    descriptionKey: 'onboarding.slide1.description',
    icon: 'layers-outline',
  },
  {
    id: 'performance',
    titleKey: 'onboarding.slide2.title',
    descriptionKey: 'onboarding.slide2.description',
    icon: 'rocket-outline',
  },
  {
    id: 'ready',
    titleKey: 'onboarding.slide3.title',
    descriptionKey: 'onboarding.slide3.description',
    icon: 'checkmark-circle',
  },
];

import { useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAppTheme } from '../../../theme/ThemeProvider';
import type { AppTheme } from '../../../theme/theme';
import { AppText } from '../../../shared/components/AppText';
import { Icon } from '../../../shared/components/Icon';
import type { OnboardingSlideConfig } from '../../../shared/demo-data/onboarding/slides';

type OnboardingSlideProps = {
  slide: OnboardingSlideConfig;
};

export function OnboardingSlide({ slide }: OnboardingSlideProps) {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const widthStyle = useMemo(() => ({ width }), [width]);

  return (
    <View style={[styles.root, widthStyle]}>
      <View style={styles.illustration}>
        <Icon
          name={slide.icon}
          size={72}
          color={theme.colors.primary}
        />
      </View>
      <AppText variant="title" style={styles.center}>
        {t(slide.titleKey)}
      </AppText>
      <AppText color="textMuted" style={styles.description}>
        {t(slide.descriptionKey)}
      </AppText>
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    root: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.xl,
      gap: theme.spacing.lg,
    },
    illustration: {
      width: 160,
      height: 160,
      borderRadius: theme.radii.xl,
      backgroundColor: theme.colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    center: { textAlign: 'center' },
    description: {
      maxWidth: 340,
      textAlign: 'center',
    },
  });
}

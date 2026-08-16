import { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  type ListRenderItemInfo,
  type ListViewToken,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAppDispatch } from '../../app/store/hooks';
import { setOnboarded } from '../app/model/appSlice';
import { Button } from '../../shared/components/Button';
import { LanguageSwitcher } from '../../shared/components/LanguageSwitcher';
import { ScreenWrapper } from '../../shared/components/ScreenWrapper';
import {
  onboardingSlides,
  type OnboardingSlideConfig,
} from '../../shared/demo-data/onboarding/slides';
import { useIsRtl } from '../../shared/hooks/useIsRtl';
import { useAppTheme } from '../../theme/ThemeProvider';
import type { AppTheme } from '../../theme/theme';
import { OnboardingSlide } from './components/OnboardingSlide';

export function OnboardingScreen() {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const isRtl = useIsRtl();
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<OnboardingSlideConfig>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isLastSlide = activeIndex === onboardingSlides.length - 1;
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
  }).current;

  const finish = useCallback(() => {
    dispatch(setOnboarded(true));
  }, [dispatch]);

  const next = useCallback(() => {
    if (isLastSlide) {
      finish();
      return;
    }
    listRef.current?.scrollToIndex({
      index: activeIndex + 1,
      animated: true,
    });
  }, [activeIndex, finish, isLastSlide]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ListViewToken[] }) => {
      const index = viewableItems[0]?.index;
      if (index != null) {
        setActiveIndex(index);
      }
    },
  ).current;

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<OnboardingSlideConfig>) => (
      <OnboardingSlide slide={item} />
    ),
    [],
  );

  return (
    <ScreenWrapper>
      <View style={styles.topActions}>
        <LanguageSwitcher />
        {!isLastSlide ? (
          <Button label={t('common.skip')} variant="ghost" onPress={finish} />
        ) : (
          <View style={styles.skipPlaceholder} />
        )}
      </View>
      <FlatList
        key={`${i18n.language}-${width}`}
        ref={listRef}
        horizontal
        inverted={isRtl}
        pagingEnabled
        bounces={false}
        data={onboardingSlides}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        style={styles.slides}
        showsHorizontalScrollIndicator={false}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
        onScrollToIndexFailed={({ index }) => {
          listRef.current?.scrollToOffset({
            offset: index * width,
            animated: false,
          });
        }}
      />
      <View style={styles.footer}>
        <View style={styles.dots} accessible={false}>
          {onboardingSlides.map((slide, index) => (
            <View
              key={slide.id}
              style={[
                styles.dot,
                index === activeIndex ? styles.activeDot : undefined,
              ]}
            />
          ))}
        </View>
        <Button
          fullWidth
          label={t(isLastSlide ? 'common.getStarted' : 'common.next')}
          onPress={next}
        />
      </View>
    </ScreenWrapper>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    topActions: {
      minHeight: 76,
      paddingTop: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.sm,
    },
    skipPlaceholder: { height: 52, minWidth: 72 },
    slides: { flex: 1 },
    footer: {
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.xl,
      gap: theme.spacing.lg,
    },
    dots: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: theme.spacing.sm,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: theme.radii.full,
      backgroundColor: theme.colors.border,
    },
    activeDot: {
      width: 24,
      backgroundColor: theme.colors.primary,
    },
  });
}

import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Image } from 'expo-image';
import { makeStyles, radii, spacing } from '@/theme';
import { imageSource } from '@/utils/imageSource';

/** Programs can show up to this many highlight photos (decision 22). */
export const MAX_PROGRAM_IMAGES = 5;

/**
 * Swipeable photo gallery (program highlights, decision 22): one photo per page, white
 * dots at the bottom. A single photo renders as a plain image. `children` are drawn on
 * top (e.g. status badges on program cards).
 */
export function ImageGallery({
  images,
  height,
  radius = radii.sm,
  onPressImage,
  children,
  accessibilityLabel = 'Program photos',
}: {
  images: (string | undefined)[];
  height: number;
  radius?: number;
  /** Tap on a photo (e.g. open the full-screen viewer). */
  onPressImage?: (index: number) => void;
  children?: ReactNode;
  accessibilityLabel?: string;
}) {
  const styles = useStyles();
  const photos = images.filter(Boolean).slice(0, MAX_PROGRAM_IMAGES) as string[];
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width) setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const frame = [styles.frame, { height, borderRadius: radius }];
  const photo = (uri: string | undefined, i: number) => {
    const img = <Image source={imageSource(uri)} style={{ width: width || '100%', height }} contentFit="cover" transition={200} />;
    return onPressImage ? (
      <Pressable key={i} onPress={() => onPressImage(i)} accessibilityRole="imagebutton" accessibilityLabel={`Photo ${i + 1} of ${photos.length}`}>
        {img}
      </Pressable>
    ) : (
      <View key={i}>{img}</View>
    );
  };

  return (
    <View style={frame} onLayout={onLayout} accessibilityLabel={`${accessibilityLabel}, ${Math.max(photos.length, 1)} photos`}>
      {photos.length <= 1 ? (
        photo(photos[0], 0)
      ) : (
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onScrollEnd}
          // Don't let the inner swipe fight the page's vertical scroll on Android.
          nestedScrollEnabled
        >
          {photos.map(photo)}
        </ScrollView>
      )}

      {photos.length > 1 && (
        <View style={styles.dots} pointerEvents="none">
          {photos.map((_, i) => (
            <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      )}
      {children}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  frame: { width: '100%', overflow: 'hidden', backgroundColor: colors.imagePlaceholder },
  dots: {
    position: 'absolute',
    bottom: spacing.sm,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    backgroundColor: colors.overlay,
  },
  dot: { width: 6, height: 6, borderRadius: radii.full, backgroundColor: colors.white, opacity: 0.5 },
  dotActive: { opacity: 1, width: 14 },
}));

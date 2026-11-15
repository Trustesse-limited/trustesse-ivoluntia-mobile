import { useState } from 'react';
import { Modal, Pressable, ScrollView, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { makeStyles, spacing } from '@/theme';
import { imageSource } from '@/utils/imageSource';
import { Icon } from './icons/Icon';
import { Text } from './Text';

/** Full-screen photo viewer: swipe between photos, "2 / 5", close. Opened from Program details. */
export function PhotoViewer({
  images,
  startIndex = 0,
  visible,
  onClose,
}: {
  images: string[];
  startIndex?: number;
  visible: boolean;
  onClose: () => void;
}) {
  const styles = useStyles();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(startIndex);
  // Reset the counter to the tapped photo each time the viewer opens ("adjust state during render").
  const [open, setOpen] = useState(false);
  if (visible !== open) {
    setOpen(visible);
    if (visible) setIndex(startIndex);
  }

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  return (
    <Modal visible={visible} onRequestClose={onClose} animationType="fade" statusBarTranslucent>
      <View style={styles.root}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: startIndex * width, y: 0 }}
          onMomentumScrollEnd={onScrollEnd}
        >
          {images.map((uri, i) => (
            <Image key={i} source={imageSource(uri)} style={{ width, height }} contentFit="contain" accessibilityLabel={`Photo ${i + 1} of ${images.length}`} />
          ))}
        </ScrollView>
        <View style={[styles.top, { paddingTop: insets.top + spacing.sm }]}>
          <Text variant="label" color="white">
            {index + 1} / {images.length}
          </Text>
          <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close photos">
            <Icon name="close" size={26} color="white" />
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((colors) => ({
  root: { flex: 1, backgroundColor: colors.photoBackdrop },
  top: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
}));

/**
 * Intro carousel (Flow 1.2–1.4). Figma: 2619:17536, 3023:7245, 3023:7284.
 * Copy replaces the Figma lorem ipsum (improvised; edit freely in SLIDES).
 */
import { useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, PagerDots, Text } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { makeStyles, gutter, radii, spacing } from '@/theme';

const SLIDES = [
  {
    key: 'discover',
    image: require('@assets/images/onboarding/intro-1.png'),
    title: 'Find causes that matter to you',
    body: 'Discover volunteering programs from trusted foundations near you, matched to your interests and skills.',
  },
  {
    key: 'give',
    image: require('@assets/images/onboarding/intro-2.png'),
    title: 'Give your time or support',
    body: 'Join programs as a volunteer, or donate securely to the communities and projects you care about.',
  },
  {
    key: 'impact',
    image: require('@assets/images/onboarding/intro-3.png'),
    title: 'Track the impact you make',
    body: 'Follow your programs, earn certificates and badges, and see the difference you are making grow.',
  },
] as const;

export default function Intro() {
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const { markIntroSeen } = useAuth();
  const listRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);
  const isLast = index === SLIDES.length - 1;

  const finish = () => {
    markIntroSeen();
    router.replace('/choose-role');
  };

  const next = () => {
    if (isLast) return finish();
    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
  };

  // After a swipe (or programmatic scroll) settles, work out which slide is showing.
  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        {!isLast && (
          <Pressable onPress={finish} hitSlop={12} style={styles.skip} accessibilityRole="button">
            <Text variant="labelSmall" color="textSecondary">
              Skip
            </Text>
          </Pressable>
        )}
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <Image
              source={item.image}
              style={{ width: width * 0.78, height: width * 0.78, maxHeight: 340, maxWidth: 340 }}
              contentFit="contain"
              accessibilityIgnoresInvertColors
            />
            <View style={styles.copy}>
              <Text variant="titleLarge" color="textAuthHeading">
                {item.title}
              </Text>
              <Text variant="bodyLong" color="textAuthSubtitle">
                {item.body}
              </Text>
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        <PagerDots count={SLIDES.length} index={index} />
        <Button title={isLast ? 'Get Started' : 'Continue'} onPress={next} />
      </View>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.surface },
  topBar: { height: 44, paddingHorizontal: gutter.auth, alignItems: 'flex-end', justifyContent: 'center' },
  skip: { paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radii.lg, backgroundColor: colors.background },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: gutter.auth, gap: spacing.xxl },
  copy: { alignSelf: 'stretch', gap: spacing.sm },
  footer: { paddingHorizontal: gutter.auth, paddingBottom: spacing.lg, gap: spacing.xl, alignItems: 'center' },
}));

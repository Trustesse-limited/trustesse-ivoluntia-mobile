import { View } from 'react-native';
import { Image } from 'expo-image';
import { makeStyles, sizes } from '@/theme';
import { imageSource } from '@/utils/imageSource';
import { Text } from './Text';

export function Avatar({ uri, size = sizes.avatarSm, name }: { uri?: string; size?: number; name?: string }) {
  const styles = useStyles();
  const style = { width: size, height: size, borderRadius: size / 2 };
  if (!uri) {
    const initials = (name ?? '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
    return (
      <View style={[style, styles.fallback]}>
        <Text variant="labelSmall" color="primaryText" style={{ fontSize: size * 0.38, lineHeight: size * 0.5 }}>
          {initials}
        </Text>
      </View>
    );
  }
  return <Image source={imageSource(uri)} style={[style, styles.image]} contentFit="cover" transition={150} accessibilityIgnoresInvertColors />;
}

/** Overlapping avatars + "10+ already joined" (Program details, 1942:207). */
export function AvatarStack({ uris, size = sizes.avatarXs, overlap = 12, label }: { uris: string[]; size?: number; overlap?: number; label?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.stackRow}>
      <View style={{ height: size, width: size + Math.max(Math.min(uris.length, 4) - 1, 0) * (size - overlap) }}>
        {uris.slice(0, 4).map((u, i) => (
          <View key={i} style={[styles.stackItem, { left: i * (size - overlap), width: size, height: size, borderRadius: size / 2 }]}>
            <Avatar uri={u} size={size} />
          </View>
        ))}
      </View>
      {label && (
        <Text variant="caption" color="textSecondary">
          {label}
        </Text>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  fallback: { backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  image: { backgroundColor: colors.imagePlaceholder },
  stackRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stackItem: { position: 'absolute', top: 0, overflow: 'hidden' },
}));

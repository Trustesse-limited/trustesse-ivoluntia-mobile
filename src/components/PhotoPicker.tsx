import { useRef, useState } from 'react';
import { Alert, Linking, Platform, Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { makeStyles, radii, spacing } from '@/theme';
import { imageSource } from '@/utils/imageSource';
import { BottomSheet } from './BottomSheet';
import { MenuRow } from './Menu';
import { Icon } from './icons/Icon';
import { Text } from './Text';

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.7, // keeps uploads small
};

/**
 * Profile photo picker (Setup profile 2619:17410, Edit profile later).
 * Tap the circle → sheet with "Take photo" / "Choose from library" / "Remove".
 * The library needs no permission prompt; the camera asks the first time.
 */
export function PhotoPicker({ uri, onChange, size = 120 }: { uri?: string; onChange: (uri?: string) => void; size?: number }) {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  // iOS can't present the picker while the sheet is still sliding away (it fails
  // silently), so we remember the chosen action and run it once the sheet is gone.
  const pendingAction = useRef<(() => void) | null>(null);

  const closeThen = (action: () => void) => {
    setOpen(false);
    if (Platform.OS === 'ios') pendingAction.current = action;
    else action();
  };

  const onSheetDismissed = () => {
    const action = pendingAction.current;
    pendingAction.current = null;
    action?.();
  };

  const handleResult = (result: ImagePicker.ImagePickerResult) => {
    if (!result.canceled && result.assets[0]) onChange(result.assets[0].uri);
  };

  const fromLibrary = async () => {
    handleResult(await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS));
  };

  const fromCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Camera access needed', 'Allow camera access in Settings to take a profile photo.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    handleResult(await ImagePicker.launchCameraAsync(PICKER_OPTIONS));
  };

  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={uri ? 'Change profile photo' : 'Upload profile photo'}
        style={({ pressed }) => [
          styles.circle,
          { width: size, height: size, borderRadius: size / 2 },
          !uri && styles.empty,
          pressed && styles.pressed,
        ]}
      >
        {uri ? (
          <Image source={imageSource(uri)} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" transition={150} />
        ) : (
          <View style={styles.emptyContent}>
            <Icon name="upload" size={28} color="primaryText" />
            <Text variant="labelSmall" color="primaryText">
              Upload
            </Text>
          </View>
        )}
        <View style={styles.badge}>
          <Icon name={uri ? 'edit' : 'camera'} size={16} color="textOnPrimary" />
        </View>
      </Pressable>

      <BottomSheet visible={open} onClose={() => setOpen(false)} onDismiss={onSheetDismissed} title="Profile photo">
        <View style={styles.sheetRows}>
          <MenuRow icon="camera" label="Take photo" onPress={() => closeThen(fromCamera)} />
          <MenuRow icon="photo" label="Choose from library" onPress={() => closeThen(fromLibrary)} />
          {uri && <MenuRow icon="trash" label="Remove photo" color="error" onPress={() => closeThen(() => onChange(undefined))} />}
        </View>
      </BottomSheet>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  wrapper: { alignItems: 'center' },
  circle: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  empty: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.primary, backgroundColor: colors.primaryTint },
  emptyContent: { alignItems: 'center', gap: spacing.xs },
  pressed: { opacity: 0.8 },
  badge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 32,
    height: 32,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetRows: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, gap: spacing.xl },
}));

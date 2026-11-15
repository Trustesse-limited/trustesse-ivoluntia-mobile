import { View } from 'react-native';
import { Icon, Text } from '@/components';
import { makeStyles, radii, spacing } from '@/theme';
import type { UploadedFile } from '@/types';
import { formatDate, formatFileSize } from '@/utils/format';

const kind = (mime: string) => (mime === 'application/pdf' ? 'PDF' : mime.startsWith('image/') ? 'Image' : 'File');

/** File icon + name + "PDF · 182 KB · Oct 2, 2026". Used on the join screen and in Profile → Qualifications. */
export function FileInfo({ file, title, uploadedAt }: { file: UploadedFile; title?: string; uploadedAt?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <View style={styles.icon}>
        <Icon name={file.mimeType.startsWith('image/') ? 'photo' : 'file-document'} size={20} color="primaryText" />
      </View>
      <View style={styles.text}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {title ?? file.name}
        </Text>
        <Text variant="caption" color="textTertiary" numberOfLines={1}>
          {[title ? file.name : kind(file.mimeType), file.sizeBytes ? formatFileSize(file.sizeBytes) : null, uploadedAt ? formatDate(uploadedAt) : null]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  icon: { width: 40, height: 40, borderRadius: radii.md, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
}));

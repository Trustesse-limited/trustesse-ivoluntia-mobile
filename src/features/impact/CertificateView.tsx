import { View } from 'react-native';
import { Image } from 'expo-image';
import { Icon, Text } from '@/components';
import { makeStyles, radii, shadows, spacing, ThemeScope } from '@/theme';
import type { Certificate } from '@/types';
import { formatDateLong } from '@/utils/format';

const LOGO = require('@assets/images/onboarding/logo.png');

/**
 * The certificate itself, drawn in the app (Figma 10.4 shows a placeholder drawing).
 * The real PDF comes from the API (`downloadUrl`); this is the on-screen version.
 */
export function CertificateView(props: { certificate: Certificate; compact?: boolean }) {
  // Paper stays white with dark ink, in light and dark mode.
  return (
    <ThemeScope scheme="light">
      <CertificatePaper {...props} />
    </ThemeScope>
  );
}

function CertificatePaper({ certificate: c, compact }: { certificate: Certificate; compact?: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.paper, compact && styles.compact]} accessible accessibilityLabel={`Certificate of Completion for ${c.recipientName}, ${c.program.title}`}>
      <View style={styles.inner}>
        <View style={styles.brand}>
          <Image source={LOGO} style={styles.logo} contentFit="contain" />
          <Text variant="labelSmall" color="primaryText">
            iVoluntia
          </Text>
        </View>
        <Text variant={compact ? 'title' : 'titleLarge'} align="center">
          Certificate of Completion
        </Text>
        <Text variant="caption" color="textTertiary" align="center">
          This certifies that
        </Text>
        <Text variant={compact ? 'title' : 'headline'} color="primaryText" align="center">
          {c.recipientName}
        </Text>
        <Text variant="caption" color="textSecondary" align="center">
          volunteered {c.hours} hours and completed
        </Text>
        <Text variant="bodyStrong" align="center" numberOfLines={2}>
          {c.program.title}
        </Text>
        <Text variant="caption" color="textSecondary" align="center">
          with {c.program.organization.name}
        </Text>
        <View style={styles.footer}>
          <Text variant="overline" color="textTertiary">
            {formatDateLong(c.issuedAt)}
          </Text>
          <Icon name="badge" size={compact ? 28 : 36} color="primaryText" />
          <Text variant="overline" color="textTertiary">
            No. {c.id.toUpperCase()}
          </Text>
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  paper: { backgroundColor: colors.surface, padding: spacing.sm, borderRadius: radii.sm, ...shadows.modal },
  compact: { padding: spacing.xs },
  inner: { borderWidth: 2, borderColor: colors.primary, borderRadius: radii.xs, padding: spacing.md, gap: spacing.xs, alignItems: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.xs },
  logo: { width: 20, height: 20 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch', marginTop: spacing.sm },
}));

/**
 * Certificate Preview (Flow 10.4). The certificate, "Download Certification", "Share"
 * (LinkedIn or the phone's share menu, decision 19). Download opens the PDF for now.
 */
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Button, Icon, QueryState, Screen, ScreenHeader, Skeleton } from '@/components';
import { CertificateView } from '@/features/impact/CertificateView';
import { ShareSheet } from '@/features/sharing/ShareSheet';
import { impactService, queryKeys } from '@/services';
import { spacing } from '@/theme';
import { openUrl } from '@/utils/openUrl';

export default function CertificatePreview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: queryKeys.certificate(id), queryFn: () => impactService.getCertificate(id) });
  const [shareOpen, setShareOpen] = useState(false);
  const c = query.data;

  return (
    <Screen
      header={
        <ScreenHeader
          title="Certificate Preview"
          back
          right={
            c && (
              <Pressable onPress={() => setShareOpen(true)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Share certificate">
                <Icon name="share" color="black" />
              </Pressable>
            )
          }
        />
      }
      footer={
        c && (
          <View style={styles.actions}>
            <Button title="Download Certification" leftIcon="download" onPress={() => c.downloadUrl && openUrl(c.downloadUrl)} />
            <Button title="Share" variant="outline" leftIcon="share" onPress={() => setShareOpen(true)} />
          </View>
        )
      }
    >
      <QueryState query={query} loading={<Skeleton height={280} />}>
        {(cert) => (
          <View style={styles.body}>
            <CertificateView certificate={cert} />
            <ShareSheet
              visible={shareOpen}
              onClose={() => setShareOpen(false)}
              target={{ type: 'certificate', id: cert.id }}
              title="Share certificate"
              message={`I completed “${cert.program.title}” with ${cert.program.organization.name} on iVoluntia. 🎉`}
            />
          </View>
        )}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingTop: spacing.xl },
  actions: { gap: spacing.md },
});

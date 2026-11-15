import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Card, Dialog, EmptyState, Icon, ListCardSkeleton, QueryState, Text } from '@/components';
import { ShareSheet } from '@/features/sharing/ShareSheet';
import { impactService, queryKeys } from '@/services';
import { makeStyles, radii, sizes, spacing } from '@/theme';
import type { Certificate } from '@/types';
import { formatDate } from '@/utils/format';
import { openUrl } from '@/utils/openUrl';
import { CertificateView } from './CertificateView';

/**
 * My certificates (Figma 10.2) + "Your Completion Certificate" popup (10.3): Preview /
 * Download Now / Share. Used on its own screen and in My Impact → Certification.
 * Download opens the PDF with the phone for now (saving files needs expo-file-system /
 * expo-sharing, not approved yet).
 */
export function CertificateList() {
  const styles = useStyles();
  const query = useQuery({ queryKey: queryKeys.certificates, queryFn: impactService.getMyCertificates });
  const [selected, setSelected] = useState<Certificate>();
  const [shown, setShown] = useState<Certificate>();
  if (selected && selected !== shown) setShown(selected);
  const [shareFor, setShareFor] = useState<Certificate>();

  // Close the popup first; the share sheet opens once it has faded out (iOS shows one modal at a time).
  const [pendingShare, setPendingShare] = useState<Certificate>();
  useEffect(() => {
    if (!pendingShare || selected) return;
    const t = setTimeout(() => {
      setShareFor(pendingShare);
      setPendingShare(undefined);
    }, 350);
    return () => clearTimeout(t);
  }, [pendingShare, selected]);

  return (
    <>
      <QueryState
        query={query}
        loading={
          <View style={styles.list}>
            <ListCardSkeleton />
            <ListCardSkeleton />
          </View>
        }
        empty={<EmptyState icon="badge" title="No certificates yet" message="When a program you completed ends, its certificate appears here." />}
      >
        {(items) => (
          <View style={styles.list}>
            {items.map((c) => (
              <Card key={c.id} onPress={() => setSelected(c)} accessibilityLabel={`Certificate for ${c.program.title}`} style={styles.card}>
                <Text variant="title">{c.program.title}</Text>
                <Text variant="body" color="textSecondary">
                  {c.program.organization.name}
                </Text>
                <View style={styles.row}>
                  <View style={styles.meta}>
                    <Icon name="calendar" size={sizes.iconXs} color="primaryText" />
                    <Text variant="body">{formatDate(c.issuedAt)}</Text>
                  </View>
                  <View style={styles.meta}>
                    <Text variant="label" color="primaryText">
                      View
                    </Text>
                    <Icon name="arrow-forward" color="primaryText" />
                  </View>
                </View>
              </Card>
            ))}
          </View>
        )}
      </QueryState>

      <Dialog
        visible={!!selected}
        onClose={() => setSelected(undefined)}
        title="Your Completion Certificate"
        message={
          shown && (
            <View style={styles.popup}>
              <Text variant="body" align="center">
                Congratulations! You’ve successfully completed this program.
              </Text>
              <Pressable
                onPress={() => {
                  setSelected(undefined);
                  router.push({ pathname: '/certificates/[id]', params: { id: shown.id } });
                }}
                accessibilityRole="button"
                accessibilityLabel="Preview certificate"
              >
                <CertificateView certificate={shown} compact />
              </Pressable>
              <Pressable
                onPress={() => {
                  setPendingShare(shown);
                  setSelected(undefined);
                }}
                style={styles.shareChip}
                accessibilityRole="button"
              >
                <Text variant="labelSmall" color="success">
                  Share
                </Text>
                <Icon name="share" size={14} color="success" />
              </Pressable>
            </View>
          )
        }
        actions={[
          {
            label: 'Preview',
            variant: 'outline',
            onPress: () => {
              const id = shown!.id;
              setSelected(undefined);
              router.push({ pathname: '/certificates/[id]', params: { id } });
            },
          },
          { label: 'Download Now', onPress: () => shown?.downloadUrl && openUrl(shown.downloadUrl) },
        ]}
      />

      {shareFor && (
        <ShareSheet
          visible={!!shareFor}
          onClose={() => setShareFor(undefined)}
          target={{ type: 'certificate', id: shareFor.id }}
          title="Share certificate"
          message={`I completed “${shareFor.program.title}” with ${shareFor.program.organization.name} on iVoluntia. 🎉`}
        />
      )}
    </>
  );
}

const useStyles = makeStyles((colors) => ({
  list: { gap: spacing.sm },
  card: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xs },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  popup: { gap: spacing.md },
  shareChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.full,
    backgroundColor: colors.successTint,
  },
}));

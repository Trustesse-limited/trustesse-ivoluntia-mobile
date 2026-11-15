/**
 * Security & Privacy (Flow 9.6). Figma: 4686:1220 (+ Profile Visibility sheet 4785:1335).
 * Change password, 2FA, profile visibility, joined programs / activity sharing,
 * "Download My Data", "Delete Account" (confirm improvised; Figma 4994:8270 not exported).
 */
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { Dialog, Icon, MenuRow, MenuSection, QueryState, Screen, ScreenHeader, Skeleton, Text } from '@/components';
import { ChoiceField } from '@/features/account/ChoiceSheet';
import { usePrivacy } from '@/features/account/useSettings';
import { useAuth } from '@/providers/AuthProvider';
import { settingsService } from '@/services';
import { spacing } from '@/theme';
import type { PrivacySettings } from '@/types';

const VISIBILITY: { value: PrivacySettings['profileVisibility']; label: string }[] = [
  { value: 'public', label: 'Public' },
  { value: 'volunteers', label: 'Volunteer only' },
  { value: 'private', label: 'Private' },
];

type DialogKind = 'export' | 'exported' | 'delete' | null;

export default function Security() {
  const { user, signOut } = useAuth();
  const { query, set } = usePrivacy();
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [shown, setShown] = useState<Exclude<DialogKind, null>>('export');
  if (dialog && dialog !== shown) setShown(dialog);

  const exportData = useMutation({ mutationFn: settingsService.requestDataExport, onSuccess: () => setDialog('exported') });
  const remove = useMutation({
    mutationFn: settingsService.deleteAccount,
    onSuccess: async () => {
      setDialog(null);
      await signOut(); // back to the welcome screens
    },
  });

  const content = {
    export: {
      title: 'Download My Data?',
      message: `We’ll prepare a copy of your profile, programs, donations and certificates and email a download link to ${user?.email}.`,
      actions: [
        { label: 'Cancel', variant: 'outline' as const, onPress: () => setDialog(null) },
        { label: 'Send', onPress: () => exportData.mutate(), loading: exportData.isPending },
      ],
    },
    exported: {
      title: 'Request Received',
      message: 'You’ll get an email within 48 hours with a link to download your data.',
      success: true,
      actions: [{ label: 'Ok', onPress: () => setDialog(null) }],
    },
    delete: {
      title: 'Delete Account?',
      message: 'This permanently deletes your profile, program history, certificates and saved documents. Donation receipts are kept as required by law. This can’t be undone.',
      actions: [
        { label: 'Cancel', variant: 'outline' as const, onPress: () => setDialog(null) },
        { label: 'Delete', variant: 'danger' as const, onPress: () => remove.mutate(), loading: remove.isPending },
      ],
    },
  }[shown];

  return (
    <Screen header={<ScreenHeader title="Security & Privacy" back />}>
      <QueryState query={query} loading={<Skeleton height={300} />}>
        {(p) => (
          <View style={styles.sections}>
            <MenuSection title="Account Security">
              <MenuRow label="Change Password" onPress={() => router.push('/settings/change-password')} />
              <MenuRow label="Two-Factor Authentication (2FA)" toggle={{ value: p.twoFactorEnabled, onChange: (v) => set({ twoFactorEnabled: v }) }} />
            </MenuSection>

            <MenuSection title="Privacy Settings">
              <ChoiceField label="Profile Visibility" value={p.profileVisibility} options={VISIBILITY} onChange={(v) => set({ profileVisibility: v })} />
              <MenuRow label="Show My Joined Programs" toggle={{ value: p.showJoinedPrograms, onChange: (v) => set({ showJoinedPrograms: v }) }} />
              <MenuRow label="Share Activity Progress" toggle={{ value: p.shareActivityProgress, onChange: (v) => set({ shareActivityProgress: v }) }} />
              <MenuRow label="Let Organizations Invite Me" toggle={{ value: p.allowInvites, onChange: (v) => set({ allowInvites: v }) }} />
            </MenuSection>

            <MenuSection title="Data & Permissions">
              <Pressable onPress={() => setDialog('export')} accessibilityRole="button" style={styles.row}>
                <Icon name="download" size={20} color="black" />
                <Text variant="body">Download My Data</Text>
              </Pressable>
            </MenuSection>

            <Pressable onPress={() => setDialog('delete')} accessibilityRole="button" style={styles.delete} hitSlop={8}>
              <Text variant="bodyStrong" color="danger">
                Delete Account
              </Text>
            </Pressable>
          </View>
        )}
      </QueryState>

      <Dialog
        visible={dialog !== null}
        onClose={() => !exportData.isPending && !remove.isPending && setDialog(null)}
        title={content.title}
        message={content.message}
        success={'success' in content ? content.success : undefined}
        actions={content.actions}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sections: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  delete: { alignSelf: 'center', marginTop: spacing.xxl },
});

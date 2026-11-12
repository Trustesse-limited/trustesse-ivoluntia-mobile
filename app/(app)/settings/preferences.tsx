/**
 * Preference (Flow 9.5). Figma: 4610:8279 (+ Location Preference sheet 4791:1364).
 * Every switch saves straight away. Dark mode is saved but not applied yet (decision 27).
 * The content preference changes which programs appear on Home.
 */
import { StyleSheet, View } from 'react-native';
import { MenuRow, MenuSection, QueryState, Screen, ScreenHeader, Skeleton, Text } from '@/components';
import { ChoiceField } from '@/features/account/ChoiceSheet';
import { usePreferences } from '@/features/account/useSettings';
import { spacing } from '@/theme';
import type { UserPreferences } from '@/types';

const LOCATION: { value: UserPreferences['locationPreference']; label: string }[] = [
  { value: 'nearby', label: 'Nearby only' },
  { value: 'any', label: 'Any location' },
  { value: 'remote', label: 'Remote opportunities' },
];

export default function Preferences() {
  const { query, set } = usePreferences();
  return (
    <Screen header={<ScreenHeader title="Preference" back />}>
      <QueryState query={query} loading={<Skeleton height={300} />}>
        {(p) => (
          <View style={styles.sections}>
            <MenuSection title="App Theme">
              <MenuRow label="Dark Mode" toggle={{ value: p.darkMode, onChange: (v) => set({ darkMode: v }) }} />
            </MenuSection>
            {p.darkMode && (
              <Text variant="caption" color="textTertiary" style={styles.note}>
                Dark mode is coming in a later update. We’ve saved your choice.
              </Text>
            )}

            <MenuSection title="Notification Preference">
              <MenuRow label="Receive email notifications" toggle={{ value: p.emailNotifications, onChange: (v) => set({ emailNotifications: v }) }} />
              <MenuRow label="Receive push notifications" toggle={{ value: p.pushNotifications, onChange: (v) => set({ pushNotifications: v }) }} />
              <MenuRow label="Receive SMS notifications" toggle={{ value: p.smsNotifications, onChange: (v) => set({ smsNotifications: v }) }} />
            </MenuSection>

            <MenuSection title="Location Preference">
              <ChoiceField label="Location Preference" value={p.locationPreference} options={LOCATION} onChange={(v) => set({ locationPreference: v })} />
            </MenuSection>

            <MenuSection title="Content Preference">
              <MenuRow
                label="Show donation programs"
                toggle={{
                  value: p.showDonationPrograms,
                  // Keep at least one kind visible, or Home would be empty.
                  onChange: (v) => set(v || p.showVolunteerPrograms ? { showDonationPrograms: v } : { showDonationPrograms: false, showVolunteerPrograms: true }),
                }}
              />
              <MenuRow
                label="Show volunteering programs"
                toggle={{
                  value: p.showVolunteerPrograms,
                  onChange: (v) => set(v || p.showDonationPrograms ? { showVolunteerPrograms: v } : { showVolunteerPrograms: false, showDonationPrograms: true }),
                }}
              />
            </MenuSection>
          </View>
        )}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sections: { gap: spacing.md },
  note: { marginTop: -spacing.xs, paddingHorizontal: spacing.xs },
});

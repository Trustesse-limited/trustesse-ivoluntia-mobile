/**
 * Preference (Flow 9.5). Figma: 4610:8279 (+ Location Preference sheet 4791:1364).
 * Every switch saves straight away. Appearance (decision 32) applies instantly: it's saved on the
 * phone (works before login and at launch) and in the account preferences.
 * The content preference changes which programs appear on Home.
 */
import { StyleSheet, View } from 'react-native';
import { MenuRow, MenuSection, QueryState, Screen, ScreenHeader, Skeleton } from '@/components';
import { ChoiceField } from '@/features/account/ChoiceSheet';
import { usePreferences } from '@/features/account/useSettings';
import { spacing, useTheme, type ThemePreference } from '@/theme';
import type { UserPreferences } from '@/types';

const LOCATION: { value: UserPreferences['locationPreference']; label: string }[] = [
  { value: 'nearby', label: 'Nearby only' },
  { value: 'any', label: 'Any location' },
  { value: 'remote', label: 'Remote opportunities' },
];

const THEMES: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Same as phone' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function Preferences() {
  const { query, set } = usePreferences();
  const theme = useTheme();
  return (
    <Screen header={<ScreenHeader title="Preference" back />}>
      <QueryState query={query} loading={<Skeleton height={300} />}>
        {(p) => (
          <View style={styles.sections}>
            <MenuSection title="App Theme">
              <ChoiceField
                label="Appearance"
                value={theme.preference}
                options={THEMES}
                onChange={(v) => {
                  theme.setPreference(v); // on screen now + saved on the phone
                  set({ theme: v }); // account copy
                }}
              />
            </MenuSection>

            <MenuSection title="Notification Preference">
              <MenuRow label="Receive email notifications" toggle={{ value: p.emailNotifications, onChange: (v) => set({ emailNotifications: v }) }} />
              <MenuRow label="Receive push notifications" toggle={{ value: p.pushNotifications, onChange: (v) => set({ pushNotifications: v }) }} />
              <MenuRow label="Receive SMS notifications" toggle={{ value: p.smsNotifications, onChange: (v) => set({ smsNotifications: v }) }} />
              <MenuRow label="New programs matching my interests" toggle={{ value: p.matchNotifications, onChange: (v) => set({ matchNotifications: v }) }} />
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
});

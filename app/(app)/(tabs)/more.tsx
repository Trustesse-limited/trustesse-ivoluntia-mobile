/**
 * More (Flow 9.1). Figma: 2640:929. Grouped cards + red "Log Out" (confirm 4987:8272).
 * Changes vs Figma: "Favourites" is "My Programs" (decision 10, favourites are a chip there);
 * "Qualifications" added (decision 8, BRD).
 */
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Dialog, Icon, MenuRow, MenuSection, Screen, ScreenHeader, Text } from '@/components';
import { NotificationBell } from '@/features/notifications/NotificationBell';
import { useAuth } from '@/providers/AuthProvider';
import { expireSessionOnNextRequest, getMockFailureRate, isForcedOffline, queryClient, setForcedOffline, setMockFailureRate } from '@/services';
import { spacing } from '@/theme';

export default function More() {
  const { signOut } = useAuth();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const logOut = async () => {
    setSigningOut(true);
    await signOut(); // the root layout sends us to the auth screens
  };

  return (
    <Screen edges={[]} header={<ScreenHeader title="More" align="left" right={<NotificationBell />} />}>
      <View style={styles.sections}>
        <MenuSection title="Profile and Account">
          <MenuRow icon="user" label="Profile & Identity" onPress={() => router.push('/profile')} />
          <MenuRow icon="hand-heart" label="My Programs" onPress={() => router.push('/my-programs')} />
          <MenuRow icon="file-document" label="Qualifications" onPress={() => router.push('/qualifications')} />
        </MenuSection>
        <MenuSection title="Impact">
          <MenuRow icon="trophy" label="Impact & Achievements" onPress={() => router.push('/impact')} />
          <MenuRow icon="user-star" label="My Volunteer Profile" onPress={() => router.push('/profile/volunteer')} />
        </MenuSection>
        <MenuSection title="Community">
          <MenuRow icon="bell" label="Program Alerts" onPress={() => router.push('/alerts')} />
          <MenuRow icon="users" label="Invite an Organization" onPress={() => router.push('/suggest-organization')} />
        </MenuSection>
        <MenuSection title="Preference">
          <MenuRow icon="settings" label="Preferences" onPress={() => router.push('/settings/preferences')} />
        </MenuSection>
        <MenuSection title="Security">
          <MenuRow icon="shield" label="Security & Privacy" onPress={() => router.push('/settings/security')} />
        </MenuSection>
        <MenuSection title="Help & Legal">
          <MenuRow icon="file-document" label="Support & Legal" onPress={() => router.push('/support')} />
        </MenuSection>

        {__DEV__ && <DevTools />}

        <Pressable onPress={() => setLogoutOpen(true)} accessibilityRole="button" style={styles.logout} hitSlop={8}>
          <Icon name="logout" color="danger" />
          <Text variant="body" color="danger">
            Log Out
          </Text>
        </Pressable>
      </View>

      <Dialog
        visible={logoutOpen}
        onClose={() => !signingOut && setLogoutOpen(false)}
        icon={{ name: 'logout', color: 'danger' }}
        title="Log Out?"
        message="Are you sure you want to log out from iVoluntia?"
        actions={[
          { label: 'Cancel', variant: 'outline', onPress: () => setLogoutOpen(false) },
          { label: 'Log Out', onPress: logOut, loading: signingOut },
        ]}
      />
    </Screen>
  );
}

/**
 * DEV ONLY (never in store builds: __DEV__ is false there). Tries the global states
 * without changing phone settings: offline, failing requests, expired session.
 */
function DevTools() {
  const [offline, setOffline] = useState(isForcedOffline);
  const [failing, setFailing] = useState(() => getMockFailureRate() > 0);
  return (
    <MenuSection title="Developer tools">
      <MenuRow
        icon="wifi-off"
        label="Simulate offline"
        toggle={{
          value: offline,
          onChange: (v) => {
            setOffline(v);
            setForcedOffline(v);
          },
        }}
      />
      <MenuRow
        icon="alert"
        label="Make 30% of requests fail"
        toggle={{
          value: failing,
          onChange: (v) => {
            setFailing(v);
            setMockFailureRate(v ? 0.3 : 0);
          },
        }}
      />
      <MenuRow
        icon="lock"
        label="Expire my session"
        onPress={() => {
          expireSessionOnNextRequest();
          void queryClient.invalidateQueries(); // the refetch gets the 401
        }}
      />
      <MenuRow icon="more-grid" label="Component gallery" onPress={() => router.push('/dev/gallery')} />
    </MenuSection>
  );
}

const styles = StyleSheet.create({
  sections: { gap: spacing.md },
  logout: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xxl, alignSelf: 'flex-start' },
});

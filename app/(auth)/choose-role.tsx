/**
 * Choose role (Flow 1.5). Figma: 2619:17055, redesigned at the product owner's request:
 * richer animated role cards instead of plain radio rows.
 * - Volunteer: the only selectable role (selected by default).
 * - Organization: shown but not selectable; links to the web dashboard (decision #3).
 */
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AuthHeading, Button, Icon, PromptLink, RoleCard, Screen, ScreenHeader, Text } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { spacing } from '@/theme';

const WEB_DASHBOARD_URL = 'https://ivoluntia.com';

export default function ChooseRole() {
  const { setPendingRole } = useAuth();

  const onContinue = () => {
    setPendingRole('volunteer');
    router.push('/sign-up');
  };

  return (
    <Screen
      background="surface"
      padding="auth"
      header={<ScreenHeader transparent />}
      footer={
        <View style={styles.footer}>
          <Button title="Continue as Volunteer" onPress={onContinue} />
          <PromptLink prompt="Already have an account?" action="Log in" onPress={() => router.push('/login')} />
        </View>
      }
    >
      <View style={styles.body}>
        <AuthHeading title="You are Welcome" subtitle="Please select the category that aligns with your goals" />

        <View style={styles.cards} accessibilityRole="radiogroup">
          <RoleCard
            title="Volunteer"
            description="Discover programs near you, give your time or donate, and track the impact you make."
            icon="hand-heart"
            selected
            delay={100}
          />
          <RoleCard
            title="Organization"
            description="Create programs, manage volunteers and receive donations from the iVoluntia web dashboard."
            icon="globe"
            disabled
            badge="Web only"
            delay={250}
            footer={
              <Pressable
                onPress={() => Linking.openURL(WEB_DASHBOARD_URL)}
                accessibilityRole="link"
                hitSlop={8}
                style={({ pressed }) => [styles.webLink, pressed && styles.pressed]}
              >
                <Text variant="label" color="primaryText">
                  Go to web dashboard
                </Text>
                <Icon name="arrow-forward" size={20} color="primaryText" />
              </Pressable>
            }
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.xxl, paddingTop: spacing.xl },
  cards: { gap: spacing.lg },
  footer: { gap: spacing.sm },
  webLink: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, alignSelf: 'flex-start' },
  pressed: { opacity: 0.6 },
});

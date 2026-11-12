/** Support & Legal (Flow 9.8). Figma: 4695:1329. Links to help, contact, problem reports and legal pages. */
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { MenuRow, MenuSection, Screen, ScreenHeader } from '@/components';
import { spacing } from '@/theme';

export default function Support() {
  return (
    <Screen header={<ScreenHeader title="Support & Legal" back />}>
      <View style={styles.sections}>
        <MenuSection title="Support">
          <MenuRow icon="info" label="Help Center / FAQs" onPress={() => router.push('/support/faq')} />
          <MenuRow icon="mail" label="Contact Support" onPress={() => router.push('/support/contact')} />
          <MenuRow icon="alert" label="Report a Problem" onPress={() => router.push('/support/report-problem')} />
        </MenuSection>
        <MenuSection title="Legal">
          <MenuRow icon="file-document" label="Terms & Conditions" onPress={() => router.push({ pathname: '/legal/[slug]', params: { slug: 'terms' } })} />
          <MenuRow icon="shield" label="Privacy Policy" onPress={() => router.push({ pathname: '/legal/[slug]', params: { slug: 'privacy' } })} />
          <MenuRow icon="file-document" label="Community Guidelines" onPress={() => router.push({ pathname: '/legal/[slug]', params: { slug: 'guidelines' } })} />
        </MenuSection>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ sections: { gap: spacing.md } });

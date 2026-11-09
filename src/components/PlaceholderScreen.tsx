import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '@/theme';
import { Icon, type IconName } from './icons/Icon';
import { Screen } from './Screen';
import { ScreenHeader } from './ScreenHeader';
import { Text } from './Text';

/** TEMPORARY scaffold for routes whose flow isn't built yet. Remove once all flows exist. */
export function PlaceholderScreen({
  title,
  icon = 'info',
  heading,
  message,
  children,
  back,
}: {
  back?: boolean;
  title: string;
  icon?: IconName;
  heading: string;
  message: string;
  children?: ReactNode;
}) {
  return (
    <Screen header={<ScreenHeader title={title} back={back} />}>
      <View style={styles.body}>
        <View style={styles.iconWrap}>
          <Icon name={icon} size={32} color="primary" />
        </View>
        <Text variant="titleLarge" align="center">
          {heading}
        </Text>
        <Text variant="body" color="textTertiary" align="center">
          {message}
        </Text>
        <View style={styles.actions}>{children}</View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, paddingHorizontal: spacing.lg },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: radii.full,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.lg },
});

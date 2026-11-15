/**
 * DEV ONLY: component gallery (route /dev/gallery), reachable from More → Developer tools (dev builds only).
 * Open it in Expo Go to check every shared component against Figma.
 */
import { useState } from 'react';
import { View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  AvatarStack,
  Button,
  Dialog,
  Divider,
  EmptyState,
  FilterChip,
  Icon,
  MenuRow,
  MenuSection,
  Pill,
  ProgramCard,
  ProgramCardSkeleton,
  QueryState,
  RadioOption,
  Screen,
  ScreenHeader,
  SegmentedControl,
  Tag,
  Text,
  TextField,
} from '@/components';
import { icons, type IconName } from '@/components/icons/registry';
import { getPrograms, queryKeys, setMockFailureRate } from '@/services';
import { makeStyles, spacing } from '@/theme';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text variant="labelSmall" color="textTertiary">
        {title.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

export default function Gallery() {
  const styles = useStyles();
  const [dialog, setDialog] = useState<'confirm' | 'success' | null>(null);
  const [role, setRole] = useState<'volunteer' | 'organization'>('volunteer');
  const [tab, setTab] = useState<'active' | 'history'>('active');
  const [push, setPush] = useState(true);
  const [failing, setFailing] = useState(false);

  // useQuery: TanStack Query calls the service, caches the result under the key,
  // and exposes isPending / isError / data. Screens never import mock data directly.
  const programs = useQuery({
    queryKey: queryKeys.programs({ gallery: true }),
    queryFn: () => getPrograms({}, { pageSize: 2 }),
  });

  return (
    <Screen header={<ScreenHeader title="Component Gallery" back />}>
      <Section title="Typography">
        <Text variant="titleLarge">Login (titleLarge 20)</Text>
        <Text variant="title">Program Details (title 16)</Text>
        <Text variant="body" color="textSecondary">The Gates Foundation (body 14)</Text>
        <Text variant="label" color="primaryText">View details (label 14)</Text>
        <Text variant="caption" color="textTertiary">Search Programs... (caption 12)</Text>
      </Section>

      <Section title="Buttons">
        <Button title="Join Now" onPress={() => setDialog('confirm')} />
        <Button title="Cancel" variant="outline" />
        <Button title="Continue" disabled />
        <Button title="Saving" loading />
        <View style={styles.row}>
          <Button title="Donate" size="sm" />
          <Button title="Program ended" size="md" disabled fullWidth={false} />
        </View>
      </Section>

      <Section title="Inputs">
        <TextField label="Email" placeholder="layiademolagvt2@gmail.com" keyboardType="email-address" autoCapitalize="none" />
        <TextField label="Password" placeholder="Minimum of 8 characters..." password />
        <TextField label="Full Name" placeholder="Enter First Name" error="This field is required" />
        <TextField placeholder="Search Programs..." leftIcon="search" />
        <TextField label="Message" placeholder="Message" multiline />
      </Section>

      <Section title="Chips & pills">
        <View style={styles.wrap}>
          <FilterChip label="Date" icon="calendar" />
          <FilterChip label="Location" icon="location" active />
          <FilterChip label="Interest" icon="user-star" />
        </View>
        <View style={styles.wrap}>
          <Tag label="Campaign Support" />
          <Tag label="Blogging" selected onPress={() => {}} />
          <Tag label="Mentoring" tone="onWhite" onRemove={() => {}} />
        </View>
        <View style={styles.wrap}>
          <Pill label="Active" />
          <Pill label="Pending" tone="warning" />
          <Pill label="Completed" tone="success" />
        </View>
        <AvatarStack uris={['mock:avatar1', 'mock:avatar1', 'mock:avatar2', 'mock:avatar3']} label="10+ already joined" />
      </Section>

      <Section title="Selection">
        <RadioOption card label="Volunteer" selected={role === 'volunteer'} onPress={() => setRole('volunteer')} />
        <RadioOption card label="Organization" selected={role === 'organization'} onPress={() => setRole('organization')} />
        <SegmentedControl
          value={tab}
          onChange={setTab}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'history', label: 'History' },
          ]}
        />
      </Section>

      <Section title="Menu (More screen)">
        <MenuSection title="Profile and Account">
          <MenuRow icon="user" label="Profile & Identity" onPress={() => {}} />
          <MenuRow icon="heart" label="Favourites" onPress={() => {}} />
          <MenuRow label="Receive push notifications" toggle={{ value: push, onChange: setPush }} />
        </MenuSection>
        <MenuRow icon="logout" label="Log Out" color="danger" onPress={() => setDialog('success')} />
      </Section>

      <Section title="Program cards (services + TanStack Query)">
        <Button
          title={failing ? 'Mock API: failing, tap to fix' : 'Mock API: OK, tap to simulate errors'}
          variant="outline"
          size="md"
          onPress={() => {
            setMockFailureRate(failing ? 0 : 1);
            setFailing(!failing);
            programs.refetch();
          }}
        />
        <QueryState
          query={programs}
          loading={<ProgramCardSkeleton />}
          isEmpty={(d) => d.items.length === 0}
          empty={<EmptyState title="No programs yet" message="Check back soon." />}
        >
          {(data) => (
            <View style={styles.list}>
              {data.items.map((p) => (
                <ProgramCard key={p.id} program={p} onPress={() => {}} onToggleFavourite={() => {}} />
              ))}
            </View>
          )}
        </QueryState>
      </Section>

      <Section title={`Icons (${Object.keys(icons).length})`}>
        <View style={styles.wrap}>
          {(Object.keys(icons) as IconName[]).map((n) => (
            <View key={n} style={styles.iconCell}>
              <Icon name={n} />
              <Text variant="overline" color="textTertiary" numberOfLines={1}>
                {n}
              </Text>
            </View>
          ))}
        </View>
      </Section>

      <Divider />
      <EmptyState title="No notifications" message="You're all caught up." icon="bell" />

      <Dialog
        visible={dialog === 'confirm'}
        onClose={() => setDialog(null)}
        title="Join Program?"
        message="Are you sure you want to join “Global Health: Accelerating Vaccine Equity Initiative”? Once you join, your participation will be recorded."
        actions={[
          { label: 'Cancel', variant: 'outline', onPress: () => setDialog(null) },
          { label: 'Confirm', onPress: () => setDialog('success') },
        ]}
      />
      <Dialog
        visible={dialog === 'success'}
        onClose={() => setDialog(null)}
        success
        title="Donation Successful"
        message="Thank you for supporting Clean Water for Rural Communities"
        actions={[{ label: 'Close', onPress: () => setDialog(null) }]}
      />
    </Screen>
  );
}

const useStyles = makeStyles((colors) => ({
  section: { gap: spacing.md, marginBottom: spacing.xl },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  list: { gap: spacing.sm },
  iconCell: {
    width: 76,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    backgroundColor: colors.surface,
    borderRadius: 8,
  },
}));

/**
 * Edit Profile (Flow 9.3). Figma: 4339:1130. Photo, full name, email (read-only: changing
 * it needs re-verification), phone, location (country → state → city), bio, interests,
 * skills, "Save Changes". Saving updates the signed-in user everywhere (AuthProvider).
 */
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button, Card, ChipSelector, FormError, PhotoPicker, Screen, ScreenHeader, SelectField, Text, TextField } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { lookupService, profileService, queryKeys } from '@/services';
import { spacing } from '@/theme';
import type { User } from '@/types';
import { validators } from '@/utils/validation';

const toOptions = (list: string[] = []) => list.map((v) => ({ value: v, label: v }));

export default function EditProfile() {
  const { user } = useAuth();
  if (!user) return null;
  return <EditProfileForm user={user} />;
}

function EditProfileForm({ user }: { user: User }) {
  const { updateUser } = useAuth();
  const [fullName, setFullName] = useState(`${user.firstName} ${user.lastName}`.trim());
  const [phone, setPhone] = useState(user.phone ?? '');
  const [avatar, setAvatar] = useState(user.avatarUrl);
  const [countryCode, setCountryCode] = useState(user.location?.countryCode ?? 'NG');
  const [state, setState] = useState(user.location?.state ?? '');
  const [city, setCity] = useState(user.location?.city ?? '');
  const [bio, setBio] = useState(user.bio ?? '');
  const [interestIds, setInterestIds] = useState(user.interests.map((i) => i.id));
  const [skillIds, setSkillIds] = useState(user.skills.map((s) => s.id));
  const [submitted, setSubmitted] = useState(false);

  const countries = useQuery({ queryKey: queryKeys.countries, queryFn: lookupService.getCountries, staleTime: Infinity });
  const states = useQuery({ queryKey: queryKeys.states(countryCode), queryFn: () => lookupService.getStates(countryCode), enabled: !!countryCode, staleTime: Infinity });
  const cities = useQuery({
    queryKey: queryKeys.cities(countryCode, state),
    queryFn: () => lookupService.getCities(countryCode, state),
    enabled: !!countryCode && !!state,
    staleTime: Infinity,
  });
  const interests = useQuery({ queryKey: queryKeys.interests, queryFn: lookupService.getInterests, staleTime: Infinity });
  const skills = useQuery({ queryKey: queryKeys.skills, queryFn: lookupService.getSkills, staleTime: Infinity });

  const errors = {
    name: fullName.trim() ? undefined : 'Please enter your name',
    phone: phone.trim() ? validators.phone(phone) : undefined,
    city: city ? undefined : 'Please select your city',
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const save = useMutation({
    mutationFn: () => {
      // Figma has one "Full Name" field: the first word is the first name, the rest the last name.
      const [firstName, ...rest] = fullName.trim().split(/\s+/);
      const country = countries.data?.find((c) => c.code === countryCode)?.name ?? user.location?.country ?? countryCode;
      return profileService.updateProfile(user, {
        firstName,
        lastName: rest.join(' '),
        phone,
        location: { ...user.location, countryCode, country, state, city },
        bio,
        avatarUri: avatar,
        interestIds,
        skillIds,
      });
    },
    onSuccess: (updated) => {
      updateUser(updated);
      router.back();
    },
  });

  const submit = () => {
    setSubmitted(true);
    if (!hasErrors) save.mutate();
  };
  const show = (e?: string) => (submitted ? e : undefined);

  return (
    <Screen keyboard header={<ScreenHeader title="Edit Profile" back />} footer={<Button title="Save Changes" onPress={submit} loading={save.isPending} />}>
      <View style={styles.body}>
        <View style={styles.photo}>
          <PhotoPicker uri={avatar} onChange={setAvatar} size={96} />
        </View>

        <Card style={styles.card}>
          <TextField label="Full Name" value={fullName} onChangeText={setFullName} autoComplete="name" error={show(errors.name)} />
          <TextField label="Email Address" value={user.email} editable={false} helper="Contact support to change your email." />
          <TextField label="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" error={show(errors.phone)} />
          <SelectField
            label="Country"
            options={(countries.data ?? []).map((c) => ({ value: c.code, label: c.name }))}
            value={countryCode || undefined}
            loading={countries.isPending}
            onChange={(code) => {
              setCountryCode(code);
              setState('');
              setCity('');
            }}
          />
          <SelectField
            label="State / Region"
            options={toOptions(states.data)}
            value={state || undefined}
            loading={!!countryCode && states.isPending}
            onChange={(s) => {
              setState(s);
              setCity('');
            }}
          />
          <SelectField
            label="City"
            options={toOptions(cities.data)}
            value={city || undefined}
            loading={!!state && cities.isPending}
            disabled={!state}
            onChange={setCity}
            error={show(errors.city)}
          />
          <TextField label="Bio" value={bio} onChangeText={setBio} multiline maxLength={300} placeholder="Tell organizations a little about yourself" />
        </Card>

        <Card style={styles.card}>
          <Text variant="title">Interest</Text>
          <ChipSelector options={interests.data ?? []} selected={interestIds} onChange={setInterestIds} searchPlaceholder="Search interests" />
        </Card>

        <Card style={styles.card}>
          <Text variant="title">Skills</Text>
          <ChipSelector options={skills.data ?? []} selected={skillIds} onChange={setSkillIds} searchPlaceholder="Search skills" />
        </Card>

        {countries.isError && <FormError message="Couldn’t load the list of countries. Check your connection and try again." />}
        {save.isError && <FormError message={save.error.message} />}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.lg },
  photo: { alignItems: 'center' },
  card: { gap: spacing.md },
});

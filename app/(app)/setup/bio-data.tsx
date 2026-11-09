/**
 * Step 1: Bio data (Flow 2.1). Figma: 2619:17175.
 * First name, last name, gender, date of birth, phone. Prefilled if the user comes back.
 */
import { useRef } from 'react';
import { SelectField, SetupStep, TextField, DateField, type SelectOption, type TextInputRef } from '@/components';
import { useForm } from '@/hooks/useForm';
import { useSaveStep } from '@/hooks/useSaveStep';
import { useAuth } from '@/providers/AuthProvider';
import { profileService } from '@/services';
import type { BioDataRequest, Gender } from '@/types';
import { validators } from '@/utils/validation';

const GENDERS: SelectOption<Gender>[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

/** Volunteers must be at least 13. */
const MIN_AGE = 13;
const maxBirthDate = () => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - MIN_AGE);
  return d;
};

export default function BioData() {
  const { user } = useAuth();
  const lastNameRef = useRef<TextInputRef>(null);
  const phoneRef = useRef<TextInputRef>(null);

  const form = useForm(
    {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      gender: (user?.gender ?? '') as Gender | '',
      dateOfBirth: user?.dateOfBirth ?? '',
      phone: user?.phone ?? '',
    },
    {
      firstName: validators.required('First name'),
      lastName: validators.required('Last name'),
      gender: (v) => (v ? undefined : 'Please select your gender'),
      dateOfBirth: (v) => (v ? undefined : 'Please select your date of birth'),
      phone: validators.phone,
    },
  );

  const save = useSaveStep((u, data: BioDataRequest) => profileService.saveBioData(u, data), '/setup/location');
  const submit = form.submit((v) =>
    save.mutate({
      firstName: v.firstName.trim(),
      lastName: v.lastName.trim(),
      gender: v.gender || undefined,
      dateOfBirth: v.dateOfBirth,
      phone: v.phone.trim(),
    }),
  );

  return (
    <SetupStep
      step={1}
      title="Bio Data"
      subtitle="Kindly, fill in your details."
      onContinue={submit}
      loading={save.isPending}
      error={save.error?.message}
    >
      <TextField
        label="First Name"
        placeholder="Enter First Name"
        autoComplete="given-name"
        textContentType="givenName"
        returnKeyType="next"
        onSubmitEditing={() => lastNameRef.current?.focus()}
        {...form.field('firstName')}
      />
      <TextField
        ref={lastNameRef}
        label="Last Name"
        placeholder="Enter Last Name"
        autoComplete="family-name"
        textContentType="familyName"
        returnKeyType="next"
        {...form.field('lastName')}
      />
      <SelectField
        label="Gender"
        placeholder="Choose"
        options={GENDERS}
        value={form.values.gender || undefined}
        onChange={(g) => form.setValue('gender', g)}
        error={form.errorAfterSubmit('gender')}
      />
      <DateField
        label="Date of Birth"
        placeholder="DD / MM / YYYY"
        value={form.values.dateOfBirth || undefined}
        onChange={(d) => form.setValue('dateOfBirth', d)}
        maximumDate={maxBirthDate()}
        minimumDate={new Date(1920, 0, 1)}
        initialDate={new Date(2000, 0, 1)}
        error={form.errorAfterSubmit('dateOfBirth')}
      />
      <TextField
        ref={phoneRef}
        label="Phone Number"
        placeholder="0801 234 5678"
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        returnKeyType="done"
        {...form.field('phone')}
      />
    </SetupStep>
  );
}

/**
 * Step 2: Location (Flow 2.2). Figma: 2619:17227.
 * Country → State → City cascade; each list loads from the lookups service.
 * Changing the country clears state/city; changing the state clears city.
 */
import { useQuery } from '@tanstack/react-query';
import { SelectField, SetupStep, TextField } from '@/components';
import { useForm } from '@/hooks/useForm';
import { useSaveStep } from '@/hooks/useSaveStep';
import { useAuth } from '@/providers/AuthProvider';
import { lookupService, profileService, queryKeys } from '@/services';
import type { Location } from '@/types';

const toOptions = (list: string[] = []) => list.map((v) => ({ value: v, label: v }));

export default function LocationStep() {
  const { user } = useAuth();
  const form = useForm(
    {
      countryCode: user?.location?.countryCode ?? 'NG',
      state: user?.location?.state ?? '',
      city: user?.location?.city ?? '',
      address: user?.location?.address ?? '',
    },
    {
      countryCode: (v) => (v ? undefined : 'Please select your country'),
      state: (v) => (v ? undefined : 'Please select your state'),
      city: (v) => (v ? undefined : 'Please select your city'),
    },
  );
  const { countryCode, state } = form.values;

  // `enabled` makes a query wait until its input exists, so the cascade loads step by step.
  const countries = useQuery({ queryKey: queryKeys.countries, queryFn: lookupService.getCountries, staleTime: Infinity });
  const states = useQuery({
    queryKey: queryKeys.states(countryCode),
    queryFn: () => lookupService.getStates(countryCode),
    enabled: !!countryCode,
    staleTime: Infinity,
  });
  const cities = useQuery({
    queryKey: queryKeys.cities(countryCode, state),
    queryFn: () => lookupService.getCities(countryCode, state),
    enabled: !!countryCode && !!state,
    staleTime: Infinity,
  });

  const save = useSaveStep((u, loc: Location) => profileService.saveLocation(u, loc), '/setup/interests');
  const submit = form.submit((v) => {
    const country = countries.data?.find((c) => c.code === v.countryCode)?.name ?? v.countryCode;
    save.mutate({ countryCode: v.countryCode, country, state: v.state, city: v.city, address: v.address.trim() || undefined });
  });

  const lookupError = countries.error ?? states.error ?? cities.error;

  return (
    <SetupStep
      step={2}
      title="Location"
      subtitle="Kindly, fill in your details."
      onContinue={submit}
      loading={save.isPending}
      error={save.error?.message ?? (lookupError ? 'Couldn’t load locations. Check your connection and try again.' : null)}
    >
      <SelectField
        label="Country"
        options={(countries.data ?? []).map((c) => ({ value: c.code, label: c.name }))}
        value={countryCode || undefined}
        loading={countries.isPending}
        onChange={(code) => {
          form.setValue('countryCode', code);
          form.setValue('state', '');
          form.setValue('city', '');
        }}
        error={form.errorAfterSubmit('countryCode')}
      />
      <SelectField
        label="State / Region"
        options={toOptions(states.data)}
        value={state || undefined}
        loading={!!countryCode && states.isPending}
        disabled={!countryCode}
        onChange={(s) => {
          form.setValue('state', s);
          form.setValue('city', '');
        }}
        error={form.errorAfterSubmit('state')}
      />
      <SelectField
        label="City"
        options={toOptions(cities.data)}
        value={form.values.city || undefined}
        loading={!!state && cities.isPending}
        disabled={!state}
        helper={!state ? 'Select a state first' : undefined}
        onChange={(c) => form.setValue('city', c)}
        error={form.errorAfterSubmit('city')}
      />
      <TextField
        label="Home Address (optional)"
        placeholder="Street, area"
        autoComplete="street-address"
        textContentType="fullStreetAddress"
        {...form.field('address')}
      />
    </SetupStep>
  );
}

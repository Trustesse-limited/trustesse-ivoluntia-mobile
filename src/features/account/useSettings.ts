import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert } from 'react-native';
import { queryKeys, settingsService } from '@/services';
import type { PrivacySettings, UserPreferences } from '@/types';

/**
 * Preferences / privacy with instant saving: a toggle flips straight away (optimistic
 * update), saves in the background, and flips back with an alert if the save fails.
 * Like an Angular form that auto-saves on valueChanges.
 */
function useSettingsResource<T extends object>(key: readonly string[], get: () => Promise<T>, update: (p: Partial<T>) => Promise<T>, onSaved?: () => void) {
  const qc = useQueryClient();
  const query = useQuery({ queryKey: key, queryFn: get });
  const mutation = useMutation({
    mutationFn: update,
    onMutate: async (patch) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<T>(key);
      qc.setQueryData<T>(key, (old) => (old ? { ...old, ...patch } : old));
      return { previous };
    },
    onError: (e, _patch, ctx) => {
      qc.setQueryData(key, ctx?.previous);
      Alert.alert('Couldn’t save', e instanceof Error ? e.message : 'Please try again.');
    },
    onSuccess: onSaved,
  });
  return { query, set: (patch: Partial<T>) => mutation.mutate(patch) };
}

export function usePreferences() {
  const qc = useQueryClient();
  // The Home feed depends on the content preference, so refresh program lists after a save.
  return useSettingsResource<UserPreferences>(queryKeys.preferences, settingsService.getPreferences, settingsService.updatePreferences, () =>
    qc.invalidateQueries({ queryKey: ['programs'] }),
  );
}

export function usePrivacy() {
  return useSettingsResource<PrivacySettings>(queryKeys.privacy, settingsService.getPrivacy, settingsService.updatePrivacy);
}

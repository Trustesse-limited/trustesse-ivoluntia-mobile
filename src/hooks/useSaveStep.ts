import { useMutation } from '@tanstack/react-query';
import { router, type Href } from 'expo-router';
import { useAuth } from '@/providers/AuthProvider';
import type { User } from '@/types';

/**
 * Saves one profile-setup step through the services layer, stores the updated user in
 * AuthProvider, then moves to the next step.
 *
 * Usage: const save = useSaveStep((user, data) => profileService.saveLocation(user, data), '/setup/interests');
 *        save.mutate(formData)
 */
export function useSaveStep<TData>(saveFn: (user: User, data: TData) => Promise<User>, next: Href) {
  const { user, updateUser } = useAuth();
  return useMutation({
    mutationFn: (data: TData) => {
      if (!user) throw new Error('You are signed out. Please log in again.');
      return saveFn(user, data);
    },
    onSuccess: (updated) => {
      updateUser(updated);
      router.push(next);
    },
  });
}

/** Step 3: Interests (Flow 2.3). Figma: 2619:17290 (+ dropdown 2619:17452). */
import { TagStep } from '@/components/TagStep';
import { useAuth } from '@/providers/AuthProvider';
import { lookupService, profileService, queryKeys } from '@/services';

export default function Interests() {
  const { user } = useAuth();
  return (
    <TagStep
      step={3}
      title="Interests"
      subtitle="Choose opportunities that align with your passions and values."
      label="Area of Interest(s)"
      queryKey={queryKeys.interests}
      load={lookupService.getInterests}
      initial={user?.interests ?? []}
      save={profileService.saveInterests}
      next="/setup/skills"
    />
  );
}

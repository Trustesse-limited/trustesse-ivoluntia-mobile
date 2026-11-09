/** Step 4: Skills and Strength (Flow 2.4). Figma: 2619:17350 (+ dropdown 2619:17475). */
import { TagStep } from '@/components/TagStep';
import { useAuth } from '@/providers/AuthProvider';
import { lookupService, profileService, queryKeys } from '@/services';

export default function Skills() {
  const { user } = useAuth();
  return (
    <TagStep
      step={4}
      title="Skills and Strength"
      subtitle="We will help you find the right place to use it for good."
      label="Area of Skill(s)"
      queryKey={queryKeys.skills}
      load={lookupService.getSkills}
      initial={user?.skills ?? []}
      save={profileService.saveSkills}
      next="/setup/photo"
    />
  );
}

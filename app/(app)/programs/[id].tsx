/**
 * TEMPORARY: Program details arrives in Flow 4.
 * `[id]` in the file name is a route parameter: /programs/prg-vaccine → id = "prg-vaccine".
 */
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { getProgram, queryKeys } from '@/services';

export default function ProgramDetailsPlaceholder() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const program = useQuery({ queryKey: queryKeys.program(id), queryFn: () => getProgram(id) });
  return (
    <PlaceholderScreen
      title="Program Details"
      back
      icon="hand-heart"
      heading={program.data?.title ?? 'Loading…'}
      message="Full details, joining, withdrawing and donating are built in Flow 4."
    />
  );
}

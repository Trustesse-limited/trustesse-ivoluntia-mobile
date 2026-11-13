import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Href } from 'expo-router';
import { useSaveStep } from '@/hooks/useSaveStep';
import type { ID, Tag, User } from '@/types';
import { ChipSelector } from './ChipSelector';
import { ProgramCardSkeleton } from './Skeleton';
import { SetupStep } from './SetupStep';
import { ErrorState } from './StateView';

/**
 * Shared screen for the Interests (2.3) and Skills (2.4) steps:
 * loads the options, lets the user pick 1–max chips, saves, continues.
 */
export function TagStep({
  step,
  title,
  subtitle,
  label,
  queryKey,
  load,
  initial,
  save: saveFn,
  next,
  max = 8,
}: {
  step: number;
  title: string;
  subtitle: string;
  label: string;
  queryKey: readonly unknown[];
  load: () => Promise<Tag[]>;
  initial: Tag[];
  save: (user: User, ids: ID[]) => Promise<User>;
  next: Href;
  max?: number;
}) {
  const [selected, setSelected] = useState<ID[]>(initial.map((t) => t.id));
  const [submitted, setSubmitted] = useState(false);
  const options = useQuery({ queryKey, queryFn: load, staleTime: Infinity });
  const save = useSaveStep(saveFn, next);

  const onContinue = () => {
    setSubmitted(true);
    if (selected.length > 0) save.mutate(selected);
  };

  return (
    <SetupStep step={step} title={title} subtitle={subtitle} onContinue={onContinue} loading={save.isPending} error={save.error?.message}>
      {options.isPending ? (
        <ProgramCardSkeleton />
      ) : options.isError ? (
        <ErrorState error={options.error} onRetry={() => options.refetch()} />
      ) : (
        <ChipSelector
          label={label}
          options={options.data}
          selected={selected}
          onChange={setSelected}
          max={max}
          error={submitted && selected.length === 0 ? 'Pick at least one to continue' : undefined}
        />
      )}
    </SetupStep>
  );
}

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { participationService, queryKeys } from '@/services';
import { ApiError, type ID, type Program, type WithdrawRequest } from '@/types';

/**
 * Join / withdraw mutations. Both return the updated program, which we write straight
 * into the details cache, so the screen updates without another request.
 */
export function useJoinProgram(programId: ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (qualificationIds: ID[]) => participationService.joinProgram(programId, { qualificationIds }),
    onSuccess: (program) => qc.setQueryData<Program>(queryKeys.program(programId), program),
    onError: (e) => {
      // Our copy was stale (joined on another device?): reload the real state.
      if (e instanceof ApiError && e.code === 'already_joined') qc.invalidateQueries({ queryKey: queryKeys.program(programId) });
    },
  });
}

export function useWithdraw(programId: ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (request?: WithdrawRequest) => participationService.withdraw(programId, request),
    onSuccess: (program) => qc.setQueryData<Program>(queryKeys.program(programId), program),
  });
}

export const isAlreadyJoined = (e: unknown) => e instanceof ApiError && e.code === 'already_joined';

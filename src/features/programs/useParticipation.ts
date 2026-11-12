import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { participationService, queryKeys } from '@/services';
import { ApiError, type ID, type JoinProgramRequest, type Program, type WithdrawRequest } from '@/types';

/**
 * Join / withdraw mutations. Both return the updated program, which we write straight
 * into the details cache, so the screen updates without another request. Program lists
 * are marked stale so their "Joined" / "Under review" badges refresh.
 */
function updateCaches(qc: QueryClient, program: Program) {
  qc.setQueryData<Program>(queryKeys.program(program.id), program);
  qc.invalidateQueries({ queryKey: ['programs'] });
}

export function useJoinProgram(programId: ID) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (request: JoinProgramRequest) => participationService.joinProgram(programId, request),
    onSuccess: (program) => updateCaches(qc, program),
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
    onSuccess: (program) => updateCaches(qc, program),
  });
}

export const isAlreadyJoined = (e: unknown) => e instanceof ApiError && e.code === 'already_joined';

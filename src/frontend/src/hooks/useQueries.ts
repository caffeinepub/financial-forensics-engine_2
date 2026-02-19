import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { AnalysisResult } from '../backend';

export function useAnalyzeTransactions() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<AnalysisResult, Error, string>({
    mutationFn: async (csvData: string) => {
      if (!actor) {
        throw new Error('Backend actor not initialized');
      }
      return await actor.analyzeTransactions(csvData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['analysis'] });
    },
  });
}

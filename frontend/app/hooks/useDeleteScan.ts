import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteScan } from '../api/scanApi';
import type { Scan } from '../types/scan.types';

export const useDeleteScan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (scanId: string) => deleteScan(scanId),

    onMutate: async (scanId) => {
      await queryClient.cancelQueries({ queryKey: ['scans'] });
      const previousScans = queryClient.getQueryData<Scan[]>(['scans']);

      queryClient.setQueryData<Scan[]>(['scans'], (old) =>
        old?.filter((scan) => scan.scanId !== scanId)
      );

      return { previousScans };
    },

    onError: (_, __, context) => {
      if (context?.previousScans) {
        queryClient.setQueryData(['scans'], context.previousScans);
      }
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scans'] });
    },
  });
};

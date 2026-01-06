import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createScan } from '../api/scanApi';

export const useCreateScan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (urls: string[]) => createScan(urls),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scans'] });
    },
  });
};

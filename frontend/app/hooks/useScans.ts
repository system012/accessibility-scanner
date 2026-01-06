import { useQuery } from '@tanstack/react-query';
import { getAllScans } from '../api/scanApi';
import type { Scan } from '../types/scan.types';

interface UseScansResult {
  scans: Scan[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useScans(): UseScansResult {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['scans'],
    queryFn: getAllScans,
    refetchOnWindowFocus: true,
  });

  return {
    scans: data,
    isLoading,
    isError,
    error: error as Error | null,
    refetch,
  };
}

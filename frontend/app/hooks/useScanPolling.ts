import { useQuery } from "@tanstack/react-query";
import { getScanById } from "../api/scanApi";
import { areAllResultsTerminal } from "../utils/scanHelpers";
import type { Scan } from "../types/scan.types";

interface UseScanPollingResult {
  scan: Scan | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
}

export function useScanPolling(
  scanId: string | undefined
): UseScanPollingResult {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["scan", scanId],
    queryFn: () => getScanById(scanId!),
    enabled: !!scanId,
    refetchInterval: (query) => {
      if (query.state.error) {
        return false;
      }

      const scan = query.state.data;
      return areAllResultsTerminal(scan) ? false : 1000;
    },
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    retry: false,
  });

  return {
    scan: data,
    isLoading,
    isError,
    error: error as Error | null,
  };
}

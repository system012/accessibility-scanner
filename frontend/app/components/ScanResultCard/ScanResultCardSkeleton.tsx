import { Box, Skeleton, SkeletonText, Badge, VStack, HStack } from '@chakra-ui/react';
import { AppCard } from '../AppCard';

interface ScanResultCardSkeletonProps {
  url: string;
  status?: 'pending' | 'running';
}

export const ScanResultCardSkeleton = ({ url, status }: ScanResultCardSkeletonProps) => {
  return (
    <AppCard role="status" aria-label={`Loading scan results for ${url}`}>
      <VStack align="stretch" gap={4}>
        <HStack justify="space-between" align="center">
          <Box flex="1" fontWeight="medium" fontSize="lg">
            {url}
          </Box>
          {status && (
            <Badge colorPalette={status === 'running' ? 'yellow' : 'blue'}>
              {status}
            </Badge>
          )}
        </HStack>

        <HStack gap={6}>
          <Box>
            <SkeletonText noOfLines={1} width="80px" mb={1} />
            <Skeleton height="24px" width="40px" />
          </Box>
          <Box>
            <SkeletonText noOfLines={1} width="60px" mb={1} />
            <Skeleton height="24px" width="40px" />
          </Box>
        </HStack>

        <VStack align="stretch" gap={2} mt={2}>
          <Skeleton height="20px" width="80%" />
          <Skeleton height="20px" width="80%" />
          <Skeleton height="20px" width="80%" />
          <Skeleton height="20px" width="80%" />
        </VStack>
      </VStack>
    </AppCard>
  );
};

import { Box, VStack, Heading, Text, HStack, Separator } from '@chakra-ui/react';
import type { ScanResult } from '../../types/scan.types';
import { ScanResultCardSkeleton } from './ScanResultCardSkeleton';
import { ViolationGroup } from '../ViolationGroup';
import { AppCard } from '../AppCard';
import { Alert } from '../Alert/Alert';

interface ScanResultCardProps {
  result: ScanResult;
}

export const ScanResultCard = ({ result }: ScanResultCardProps) => {
  if (result.status === 'pending' || result.status === 'running') {
    return <ScanResultCardSkeleton url={result.url} status={result.status} />;
  }

  if (result.status === 'failed') {
    return (
      <AppCard>
        <VStack gap={4}>
          <Heading as="h3" size="md">
            {result.url}
          </Heading>

          <Alert
            status="error"
            title="Scan Failed"
            description={result.error || 'An error occurred while scanning this URL'}
          />
        </VStack>
      </AppCard>
    );
  }

  const hasViolations = result.violations && result.violations.length > 0;

  return (
    <AppCard>
      <VStack align="stretch" gap={4}>
        <Heading as="h3" size="md">
          {result.url}
        </Heading>

        <HStack gap={6}>
          <Box>
            <Text fontSize="sm" color="gray.600" mb={1}>
              Violations
            </Text>
            <Text
              fontSize="2xl"
              fontWeight="bold"
              color={hasViolations ? 'red.600' : 'gray.800'}
              data-testid="violation-count"
            >
              {result.violations.length}
            </Text>
          </Box>
          <Box>
            <Text fontSize="sm" color="gray.600" mb={1}>
              Passes
            </Text>
            <Text fontSize="2xl" fontWeight="bold" color="green.600" data-testid="pass-count">
              {result.passes}
            </Text>
          </Box>
        </HStack>

        <Separator />

        {hasViolations ? (
          <ViolationGroup violations={result.violations} />
        ) : (
          <Alert
            status="success"
            title="No Violations Found!"
            description="This page passed all accessibility checks."
            testId="no-violations-alert"
          />
        )}
      </VStack>
    </AppCard>
  );
};

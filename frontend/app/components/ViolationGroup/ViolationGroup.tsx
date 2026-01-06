import { Box, VStack, HStack, Text, Badge, Accordion } from '@chakra-ui/react';
import { ViolationDetails } from '../ViolationDetails';
import { groupBySeverity, getSeverityColor, getSeverityOrder } from '../../utils/violationHelpers';
import type { AccessibilityViolation } from '../../types/scan.types';

interface ViolationGroupProps {
  violations: AccessibilityViolation[];
}

export const ViolationGroup = ({ violations }: ViolationGroupProps) => {
  const grouped = groupBySeverity(violations);

  const severityOrder = getSeverityOrder();

  return (
    <VStack align="stretch" gap={4}>
      {severityOrder.map((severity) => {
        const severityViolations = grouped[severity];
        if (severityViolations.length === 0) return null;

        return (
          <Box key={severity}>
            <HStack mb={3} gap={2}>
              <Text
                fontWeight="bold"
                fontSize="lg"
                textTransform="capitalize"
                data-testid={`severity-${severity}`}
              >
                {severity}
              </Text>
              <Badge colorPalette={getSeverityColor(severity)}>
                {severityViolations.length} {severityViolations.length === 1 ? 'violation' : 'violations'}
              </Badge>
            </HStack>
            <Accordion.Root
              multiple
              collapsible
              display="flex"
              flexDirection="column"
              gap={2}
            >
              {severityViolations.map((violation) => (
                <ViolationDetails key={violation.id} violation={violation} />
              ))}
            </Accordion.Root>
          </Box>
        );
      })}
    </VStack>
  );
};

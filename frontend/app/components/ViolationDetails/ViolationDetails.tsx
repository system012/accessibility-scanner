import { Box, VStack, Text, Code, Link, Accordion } from '@chakra-ui/react';
import type { AccessibilityViolation } from '../../types/scan.types';

interface ViolationDetailsProps {
  violation: AccessibilityViolation;
}

export const ViolationDetails = ({ violation }: ViolationDetailsProps) => {
  return (
    <Accordion.Item
      value={violation.id}
      borderWidth="1px"
      borderRadius="md"
      overflow="hidden"
    >
      <Accordion.ItemTrigger
        width="100%"
        justifyContent="space-between"
        py={3}
        px={4}
        fontWeight="medium"
        borderBottomWidth="0"
        borderColor="gray.200"
        cursor="pointer"
        _hover={{ bg: 'blue.50', color: 'gray.700' }}
        _open={{ borderBottomWidth: '1px' }}
      >
        <Text>{violation.id}</Text>
        <Accordion.ItemIndicator />
      </Accordion.ItemTrigger>
      <Accordion.ItemContent px={4} pb={4} border="none" bg="gray.50">
        <Accordion.ItemBody>
          <VStack align="stretch" gap={3}>
            <Box>
              <Text fontWeight="semibold" mb={1}>
                Description
              </Text>
              <Text color="gray.700">{violation.description}</Text>
            </Box>

            {violation.helpUrl && (
              <Box>
                <Text fontWeight="semibold" mb={1}>
                  Learn More
                </Text>
                <Link
                  href={violation.helpUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  color="blue.600"
                  textDecoration="underline"
                >
                  {violation.helpUrl}
                </Link>
              </Box>
            )}

            {violation.nodes && violation.nodes.length > 0 && (
              <Box>
                <Text fontWeight="semibold" mb={2}>
                  Affected Elements ({violation.nodes.length})
                </Text>
                <VStack align="stretch" gap={2}>
                  {violation.nodes.map((node, index) => (
                    <Box
                      key={index}
                      bg="gray.200"
                      p={3}
                      borderRadius="md"
                      borderWidth="1px"
                      borderColor="gray.300"
                    >
                      <Code
                        display="block"
                        whiteSpace="pre-wrap"
                        wordBreak="break-all"
                        fontSize="sm"
                        bg="transparent"
                        p={0}
                      >
                        {node.html}
                      </Code>
                    </Box>
                  ))}
                </VStack>
              </Box>
            )}
          </VStack>
        </Accordion.ItemBody>
      </Accordion.ItemContent>
    </Accordion.Item>
  );
};

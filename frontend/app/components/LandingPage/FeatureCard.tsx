import { Box, VStack, Heading, Text } from "@chakra-ui/react";
import { AppCard } from "~/components/AppCard";

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export const FeatureCard = ({ icon, title, description }: FeatureCardProps) => (
  <AppCard
    borderRadius="xl"
    boxShadow="md"
    _hover={{ boxShadow: "xl", transform: "translateY(-4px)" }}
    transition="all 0.3s"
  >
    <VStack align="start" gap={4}>
      <Box fontSize="3xl" color="blue.500">
        {icon}
      </Box>
      <Heading as="h3" size="md" color="gray.800">
        {title}
      </Heading>
      <Text color="gray.600" lineHeight="tall">
        {description}
      </Text>
    </VStack>
  </AppCard>
);
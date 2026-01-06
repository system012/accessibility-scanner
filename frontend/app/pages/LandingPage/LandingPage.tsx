import {
  Box,
  Container,
  Heading,
  Text,
  Button,
  VStack,
  SimpleGrid,
  HStack,
} from "@chakra-ui/react";
import { useNavigate } from "react-router";
import { FiSearch, FiZap, FiBarChart2, FiHeart } from "react-icons/fi";
import { Hero } from "~/components/LandingPage/Hero";
import { FeatureCard } from "~/components/LandingPage/FeatureCard";

export const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <FiSearch />,
      title: "Comprehensive Testing",
      description:
        "Powered by axe-core, the industry-standard accessibility testing engine used by developers worldwide.",
    },
    {
      icon: <FiZap />,
      title: "Real-time Results",
      description:
        "See accessibility violations as they're discovered. Watch your scan progress in real-time.",
    },
    {
      icon: <FiBarChart2 />,
      title: "Detailed Reports",
      description:
        "Understand issues with clear explanations, affected elements, and actionable solutions.",
    },
    {
      icon: <FiHeart />,
      title: "Free & Open Source",
      description:
        "No signup required. No credit card needed. Start making the web accessible for everyone.",
    },
  ];

  return (
    <Box as="main">
      <Hero />

      <Box data-testid="features-section" py={20} bg="gray.50">
        <Container maxW="6xl">
          <VStack gap={16}>
            <VStack gap={4} textAlign="center" maxW="3xl" mx="auto">
              <Heading
                as="h2"
                fontSize={{ base: "3xl", md: "4xl" }}
                fontWeight="bold"
                color="gray.800"
              >
                Why Choose Our Scanner?
              </Heading>
              <Text fontSize="lg" color="gray.600">
                Built with modern technology and best practices to help you
                create accessible web experiences.
              </Text>
            </VStack>

            <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} gap={8} w="full">
              {features.map((feature) => (
                <FeatureCard key={feature.title} {...feature} />
              ))}
            </SimpleGrid>
          </VStack>
        </Container>
      </Box>

      <Box data-testid="cta-section" py={20} bg="white">
        <Container maxW="6xl">
          <VStack gap={8} textAlign="center" maxW="2xl" mx="auto">
            <Heading
              as="h2"
              fontSize={{ base: "2xl", md: "3xl" }}
              fontWeight="bold"
              color="gray.800"
            >
              Ready to Make Your Website Accessible?
            </Heading>
            <Text fontSize="lg" color="gray.600">
              Start scanning your website in seconds. No account required.
            </Text>
            <HStack gap={4}>
              <Button
                size="lg"
                colorPalette="blue"
                onClick={() => navigate("/scan")}
                px={8}
                fontSize="md"
                fontWeight="semibold"
              >
                Get Started
              </Button>
              <Button
                size="lg"
                variant="outline"
                colorPalette="blue"
                onClick={() => navigate("/scan/list")}
                px={8}
                fontSize="md"
                fontWeight="semibold"
              >
                View History
              </Button>
            </HStack>
          </VStack>
        </Container>
      </Box>
    </Box>
  );
};

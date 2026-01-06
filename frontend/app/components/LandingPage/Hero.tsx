import {
  Box,
  Container,
  Heading,
  Text,
  Button,
  VStack,
} from "@chakra-ui/react";
import { useNavigate } from "react-router";

export const Hero = () => {
  const navigate = useNavigate();

  return (
    <Box
      bgGradient="to-br"
      gradientFrom="blue.500"
      gradientTo="blue.700"
      color="white"
      py={{ base: 20, md: 32 }}
      position="relative"
      overflow="hidden"
      data-testid="hero-section"
    >
      <Box
        position="absolute"
        top="-10%"
        right="-5%"
        width="1000px"
        height="1000px"
        borderRadius="full"
        bg="whiteAlpha.200"
        filter="blur(100px)"
      />
      <Box
        position="absolute"
        bottom="-20%"
        left="-10%"
        width="600px"
        height="600px"
        borderRadius="full"
        bg="whiteAlpha.200"
        filter="blur(100px)"
      />

      <Container maxW="6xl" position="relative" zIndex={1}>
        <VStack gap={8} textAlign="center" maxW="3xl" mx="auto">
          <Heading
            as="h1"
            fontSize={{ base: "4xl", md: "6xl" }}
            fontWeight="extrabold"
            lineHeight="shorter"
            color="white"
          >
            Accessibility Scanner
          </Heading>
          <Text
            fontSize={{ base: "xl", md: "2xl" }}
            fontWeight="medium"
            color="white"
            maxW="2xl"
          >
            Ensure your websites are accessible to everyone
          </Text>
          <Button
            size="xl"
            colorPalette="blue"
            variant="solid"
            onClick={() => navigate("/scan")}
            px={12}
            py={8}
            fontSize="lg"
            fontWeight="semibold"
            bg="blue.100"
            color="blue.900"
            shadow="xl"
            _hover={{
              transform: "translateY(-2px)",
              shadow: "2xl",
              bg: "blue.200",
            }}
            transition="all 0.3s"
          >
            Start Scanning Now
          </Button>
        </VStack>
      </Container>
    </Box>
  );
};
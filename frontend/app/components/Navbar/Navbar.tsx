import {
  Box,
  Container,
  HStack,
  Flex,
  IconButton,
  Text,
  Link as ChakraLink,
  Dialog,
  VStack,
} from "@chakra-ui/react";
import { Link, useLocation } from "react-router";
import { useState } from "react";
import { HiMenu, HiX } from "react-icons/hi";

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navLinks = [
    { label: "New Scan", path: "/scan" },
    { label: "Scan History", path: "/scan/list" },
  ];

  const NavLink = ({
    to,
    children,
  }: {
    to: string;
    children: React.ReactNode;
  }) => (
    <ChakraLink
      asChild
      px={3}
      py={2}
      rounded="md"
      fontWeight={isActive(to) ? "semibold" : "medium"}
      color={isActive(to) ? "blue.600" : "gray.700"}
      bg={isActive(to) ? "blue.50" : "transparent"}
      _hover={{
        bg: "blue.50",
        color: "blue.600",
        textDecoration: "none",
      }}
      transition="all 0.2s"
    >
      <Link to={to}>{children}</Link>
    </ChakraLink>
  );

  return (
    <Box
      as="nav"
      position="sticky"
      top={0}
      zIndex={10}
      bg="white"
      borderBottomWidth="1px"
      borderColor="gray.200"
      shadow="sm"
    >
      <Container py={4}>
        <Flex justify="space-between" align="center">
          <ChakraLink asChild _hover={{ textDecoration: "none" }}>
            <Link to="/">
              <Text fontSize="2xl" fontWeight="bold" color="blue.600">
                A11y Scanner
              </Text>
            </Link>
          </ChakraLink>

          <HStack gap={2} display={{ base: "none", md: "flex" }}>
            {navLinks.map((link) => (
              <NavLink key={link.path} to={link.path}>
                {link.label}
              </NavLink>
            ))}
          </HStack>

          <IconButton
            display={{ base: "flex", md: "none" }}
            onClick={() => setIsOpen(!isOpen)}
            variant="ghost"
            aria-label={isOpen ? "Close menu" : "Open menu"}
          >
            {isOpen ? <HiX /> : <HiMenu />}
          </IconButton>
        </Flex>
      </Container>

      <Dialog.Root open={isOpen} onOpenChange={(e) => setIsOpen(e.open)}>
        <Dialog.Backdrop bg="blackAlpha.600" backdropFilter="blur(4px)" />
        <Dialog.Content
          width="full"
          height="full"
          maxWidth="full"
          maxHeight="full"
          bg="white"
          position="fixed"
          top={0}
          left={0}
          right={0}
          bottom={0}
        >
          <Dialog.Header borderBottomWidth="1px" borderColor="gray.200" py={6}>
            <Flex justify="space-between" align="center" width="full">
              <Dialog.Title
                fontSize="xl"
                fontWeight="semibold"
                color="gray.900"
              >
                Navigation
              </Dialog.Title>
              <IconButton
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                aria-label="Close menu"
                _hover={{ bg: "gray.100" }}
              >
                <HiX />
              </IconButton>
            </Flex>
          </Dialog.Header>
          <Dialog.Body p={6}>
            <VStack align="stretch" gap={4} width="full">
              {navLinks.map((link) => (
                <ChakraLink
                  asChild
                  key={link.path}
                  px={4}
                  py={3}
                  rounded="lg"
                  fontWeight={isActive(link.path) ? "semibold" : "medium"}
                  fontSize="lg"
                  color={isActive(link.path) ? "blue.600" : "gray.700"}
                  bg={isActive(link.path) ? "blue.50" : "transparent"}
                  _hover={{
                    bg: isActive(link.path) ? "blue.50" : "gray.50",
                    textDecoration: "none",
                    transform: "translateX(4px)",
                  }}
                  transition="all 0.2s ease-in-out"
                  onClick={() => setIsOpen(false)}
                  width="full"
                  textAlign="left"
                >
                  <Link to={link.path}>
                    <Text>{link.label}</Text>
                  </Link>
                </ChakraLink>
              ))}
            </VStack>
          </Dialog.Body>
        </Dialog.Content>
      </Dialog.Root>
    </Box>
  );
};

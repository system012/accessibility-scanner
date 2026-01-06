import { Box, Heading, VStack, Text, Button, Spinner } from "@chakra-ui/react";
import { useNavigate } from "react-router";
import { useState } from "react";
import { useScans } from "../../hooks/useScans";
import { useDeleteScan } from "../../hooks/useDeleteScan";
import { ScanListItem } from "../../components/ScanListItem";
import { Alert } from "../../components/Alert/Alert";

export const ScanHistoryPage = () => {
  const navigate = useNavigate();
  const { scans, isLoading, isError, error, refetch } = useScans();
  const { mutate: deleteScan } = useDeleteScan();
  const [deletingScanId, setDeletingScanId] = useState<string | null>(null);

  const handleDelete = (scanId: string) => {
    setDeletingScanId(scanId);
    deleteScan(scanId, {
      onSettled: () => setDeletingScanId(null),
    });
  };

  if (isLoading && !scans?.length) {
    return (
      <Box as="main" data-testid="scan-history-page" p={6} maxW="4xl" mx="auto" textAlign="center">
        <Spinner size="xl" colorPalette="blue" />
        <Text mt={4} color="gray.600">
          Loading scan history...
        </Text>
      </Box>
    );
  }

  if (isError) {
    return (
      <Box as="main" data-testid="scan-history-page" p={6} maxW="4xl" mx="auto">
        <Alert
          status="error"
          title="Error Loading Scans"
          description={error?.message || 'Failed to load scan history. Please try again.'}
        />
        <Button mt={4} onClick={() => refetch()} colorPalette="blue" width={{ base: 'full', md: 'auto' }}>
          Retry
        </Button>
      </Box>
    );
  }

  if (!scans?.length) {
    return (
      <Box as="main" data-testid="scan-history-page" p={8} maxW="4xl" mx="auto" textAlign="center">
        <Heading as="h1" size="4xl" mb={4}>
          Scan History
        </Heading>
        <Text color="gray.600" mb={6}>
          No scans yet. Start your first accessibility scan!
        </Text>
        <Button onClick={() => navigate('/scan')} colorPalette="blue" width={{ base: 'full', md: 'auto' }}>
          New Scan
        </Button>
      </Box>
    );
  }

  return (
    <Box as="main" data-testid="scan-history-page" p={6} maxW="4xl" mx="auto">
      <Heading as="h1" size="4xl" mb={6}>
        Scan History
      </Heading>
      <Heading as="h2" size="lg" mb={4}>
        Your Scans
      </Heading>
      <VStack align="stretch" gap={4}>
        {scans.map((scan) => (
          <ScanListItem
            key={scan.scanId}
            scan={scan}
            onDelete={handleDelete}
            isDeleting={deletingScanId === scan.scanId}
          />
        ))}
      </VStack>
    </Box>
  );
}

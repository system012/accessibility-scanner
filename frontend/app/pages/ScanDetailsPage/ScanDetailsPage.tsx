import { Box, Heading, Text, VStack, Spinner, Button, HStack } from "@chakra-ui/react";
import { Progress } from "@chakra-ui/react";
import { useNavigate, useParams } from "react-router";
import { useScanPolling } from "../../hooks/useScanPolling";
import { getCompletedCount, getProgressText, getProgressPercentage } from "../../utils/scanHelpers";
import { ScanResultCard } from "../../components/ScanResultCard";
import { Alert } from "../../components/Alert/Alert";

export const ScanDetailsPage = () => {
  const { id: scanId } = useParams();
  const navigate = useNavigate();

  if (!scanId) {
    return (
      <Box as="main" data-testid="scan-results-page" p={6} maxW="4xl" mx="auto">
        <Alert
          status="error"
          title="Invalid Scan ID"
          description="No scan ID was provided. Please check the URL and try again."
        />
        <HStack mt={4}>
          <Button onClick={() => navigate('/scan')} colorPalette="blue">
            Create New Scan
          </Button>
          <Button onClick={() => navigate('/scan/list')} variant="outline">
            View All Scans
          </Button>
        </HStack>
      </Box>
    );
  }

  const { scan, isLoading, isError, error } = useScanPolling(scanId);
  const isAtleastOneInProgress = scan?.results.some(r => ['pending', 'running'].includes(r.status));

  if (isLoading && !scan) {
    return (
      <Box as="main" data-testid="scan-results-page" p={6} maxW="4xl" mx="auto">
        <VStack gap={4} py={12}>
          <Spinner size="xl" colorPalette="blue" />
          <Text color="gray.600">Loading scan results...</Text>
        </VStack>
      </Box>
    );
  }

  if (isError) {
    return (
      <Box as="main" data-testid="scan-results-page" p={6} maxW="4xl" mx="auto">
        <Alert
          status="error"
          title="Error Loading Scan"
          description={error instanceof Error ? error.message : 'Failed to load scan results'}
        />
        <HStack mt={4}>
          <Button onClick={() => navigate('/scan')} colorPalette="blue">
            Create New Scan
          </Button>
          <Button onClick={() => navigate('/scan/list')} variant="outline">
            View All Scans
          </Button>
        </HStack>
      </Box>
    );
  }

  if (!scan) {
    return (
      <Box as="main" data-testid="scan-results-page" p={6} maxW="4xl" mx="auto">
        <Alert
          status="warning"
          title="Scan Not Found"
          description="The requested scan could not be found."
        />
        <HStack mt={4}>
          <Button onClick={() => navigate('/scan')} colorPalette="blue">
            Create New Scan
          </Button>
          <Button onClick={() => navigate('/scan/list')} variant="outline">
            View All Scans
          </Button>
        </HStack>
      </Box>
    );
  }

  const completed = getCompletedCount(scan.results);
  const total = scan.results.length;
  const progressPercentage = getProgressPercentage(completed, total);
  const progressText = getProgressText(completed, total);

  return (
    <Box as="main" data-testid="scan-results-page" p={6} maxW="4xl" mx="auto">
      <VStack align="stretch" gap={8}>
        <Heading as="h1" size="4xl">
          Scan Results
        </Heading>

        { isAtleastOneInProgress &&
          <Box>
            <HStack justify="space-between" mb={2}>
              <Text fontWeight="medium">{progressText}</Text>
              <Text fontSize="sm" color="gray.600">
                {progressPercentage}%
              </Text>
            </HStack>
            <Progress.Root value={progressPercentage} colorPalette="blue">
              <Progress.Track>
                <Progress.Range />
              </Progress.Track>
            </Progress.Root>
          </Box>
        }

        <Heading as="h2" size="lg">
          Details
        </Heading>

        {scan.results.length === 0 ? (
          <Alert
            status="info"
            title="No Results"
            description="This scan has no URLs to display."
          />
        ) : (
          <VStack align="stretch" gap={8}>
            {scan.results.map((result, index) => (
              <ScanResultCard key={`${result.url}-${index}`} result={result} />
            ))}
          </VStack>
        )}

        <HStack flex={1} justifyContent={{base: "center", md: "flex-start"}} width={{base: "100%", md: "auto"}} gap={4} flexWrap="wrap">
          <Button onClick={() => navigate('/scan')} colorPalette="blue" width={{base: "100%", md: "auto"}}>
            Create New Scan
          </Button>
          <Button onClick={() => navigate('/scan/list')} variant="outline" width={{base: "100%", md: "auto"}}>
            View All Scans
          </Button>
        </HStack>
      </VStack>
    </Box>
  );
}

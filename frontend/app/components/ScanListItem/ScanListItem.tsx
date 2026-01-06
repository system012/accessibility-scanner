import { VStack, HStack, Heading, Text, Button, Badge } from '@chakra-ui/react';
import { useNavigate } from 'react-router';
import type { Scan } from '../../types/scan.types';
import { formatDate } from '../../utils/dateHelpers';
import { AppCard } from '../AppCard';

interface ScanListItemProps {
  scan: Scan;
  onDelete: (scanId: string) => void;
  isDeleting: boolean;
}

const statusColors = {
  pending: 'blue',
  running: 'yellow',
  done: 'green',
  error: 'red',
} as const;

export const ScanListItem = ({ scan, onDelete, isDeleting }: ScanListItemProps) => {
  const navigate = useNavigate();

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this scan?')) {
      onDelete(scan.scanId);
    }
  };

  const handleViewDetails = () => {
    navigate(`/scan/${scan.scanId}`);
  };

  return (
    <AppCard as="article">
      <VStack align="stretch" gap={4}>
        <HStack justify="space-between" align="start">
          <VStack align="start" gap={2} flex="1">
            <Heading as="h3" size="md">
              {scan.urls.length} {scan.urls.length === 1 ? 'URL' : 'URLs'} scanned
            </Heading>
            <Text fontSize="sm" color="gray.600">
              {scan.urls.join(', ')}
            </Text>
          </VStack>
          <Badge colorPalette={statusColors[scan.status]} size="lg">
            {scan.status}
          </Badge>
        </HStack>

        <Text fontSize="sm" color="gray.500">
          {formatDate(scan.createdAt)}
        </Text>

        <HStack gap={3}>
          <Button
            onClick={handleViewDetails}
            colorPalette="blue"
            size="sm"
          >
            View Details
          </Button>
          <Button
            onClick={handleDelete}
            colorPalette="red"
            variant="outline"
            size="sm"
            loading={isDeleting}
            disabled={isDeleting}
          >
            Delete
          </Button>
        </HStack>
      </VStack>
    </AppCard>
  );
};

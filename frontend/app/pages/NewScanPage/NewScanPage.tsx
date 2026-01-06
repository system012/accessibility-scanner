import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useForm, useFieldArray } from 'react-hook-form';
import { Box, Button, VStack, Heading, Container, Text } from '@chakra-ui/react';
import { URLInput } from '../../components/URLInput';
import { isValidUrl, findDuplicateUrls } from '../../utils/validation';
import { useCreateScan } from '../../hooks/useCreateScan';
import { AppCard } from '../../components/AppCard';
import { Alert } from '../../components/Alert/Alert';

interface FormData {
  urls: Array<{ value: string }>;
}

export const NewScanPage = () => {
  const navigate = useNavigate();
  const {
    control,
    handleSubmit,
    formState,
    watch,
  } = useForm<FormData>({
    defaultValues: {
      urls: [{ value: '' }],
    },
    mode: 'onChange',
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'urls',
  });

  const watchedUrls = watch('urls');
  const { mutate, isPending, isSuccess, isError, error, data } = useCreateScan();

  const handleAddUrl = () => {
    if (fields.length < 5) {
      append({ value: '' });
    }
  };

  const handleRemoveUrl = (index: number) => {
    remove(index);
  };

  const onSubmit = (data: FormData) => {
    const urls = data.urls.map((u) => u.value).filter(Boolean);
    mutate(urls);
  };

  useEffect(() => {
    if (isSuccess || isError) {

      if (isSuccess && data) {
        const timer = setTimeout(() => {
          navigate(`/scan/${data.scanId}`);
        }, 1000);

        return () => clearTimeout(timer);
      }
    }
  }, [isSuccess, isError, data, navigate]);

  const getUrlValidation = () => {
    return {
      required: 'URL is required',
      validate: {
        validUrl: (value: string) => {
          if (!isValidUrl(value)) {
            return 'Please enter a valid URL with http:// or https://';
          }
          return true;
        },
        noDuplicates: (value: string) => {
          const urls = watchedUrls.map((u) => u.value);
          const duplicates = findDuplicateUrls(urls);
          if (duplicates.includes(value.toLowerCase().trim())) {
            return 'This URL is already in the list';
          }
          return true;
        },
      },
    };
  };

  return (
    <Box as="main" data-testid="new-scan-page" bg="gray.50" minH="100vh" py={{ base: 12, md: 20 }}>
      <Container maxW="4xl">
        <VStack gap={4} textAlign="center" mb={{ base: 8, md: 12 }}>
          <Heading
            as="h1"
            fontSize={{ base: "3xl", md: "5xl" }}
            fontWeight="bold"
            color="gray.800"
            letterSpacing="tight"
          >
            Start a New Scan
          </Heading>
          <Text
            fontSize={{ base: "md", md: "lg" }}
            color="gray.600"
            maxW="2xl"
            lineHeight="tall"
          >
            Enter up to 5 URLs to scan for accessibility violations. We'll
            analyze each page and provide detailed reports on any issues found.
          </Text>
        </VStack>

        {isSuccess && (
          <Box maxW="4xl" mx="auto" mb={6}>
            <Alert
              status="success"
              title="Success!"
              description="Scan created successfully. Redirecting to results..."
              variant="boxed"
            />
          </Box>
        )}

        {isError && (
          <Box maxW="4xl" mx="auto" mb={6}>
            <Alert
              status="error"
              title="Error"
              description={error instanceof Error ? error.message : 'Failed to create scan. Please try again.'}
              variant="boxed"
            />
          </Box>
        )}

        <AppCard
          maxW="4xl"
          mx="auto"
          boxShadow="lg"
          borderRadius="xl"
          bg="white"
          _hover={{ boxShadow: 'xl' }}
          transition="all 0.3s"
        >
          <form onSubmit={handleSubmit(onSubmit)}>
            <VStack gap={6} align="stretch">
              <Box>
                <Heading
                  as="h2"
                  fontSize="lg"
                  fontWeight="semibold"
                  color="gray.800"
                  mb={4}
                >
                  URLs to Scan
                </Heading>
                <VStack gap={4} align="stretch">
                  {fields.map((field, index) => (
                    <URLInput
                      key={field.id}
                      name={`urls.${index}.value`}
                      control={control}
                      onRemove={() => handleRemoveUrl(index)}
                      showRemove={fields.length > 1}
                      placeholder="https://example.com"
                      rules={getUrlValidation()}
                    />
                  ))}
                </VStack>
              </Box>

              {fields.length < 5 && (
                <Button
                  onClick={handleAddUrl}
                  disabled={fields.length >= 5}
                  variant="outline"
                  colorPalette="blue"
                  size="lg"
                  width={{ base: '100%', md: 'auto' }}
                  alignSelf={{ base: 'stretch', md: 'flex-start' }}
                  borderRadius="md"
                  fontWeight="semibold"
                  _hover={{
                    transform: 'translateY(-2px)',
                    boxShadow: 'md',
                  }}
                  transition="all 0.2s"
                >
                  Add Another URL ({fields.length}/5)
                </Button>
              )}

              <Box pt={4} borderTopWidth="1px" borderColor="gray.200">
                <Button
                  type="submit"
                  colorPalette="blue"
                  size="xl"
                  width="100%"
                  fontSize="md"
                  fontWeight="semibold"
                  borderRadius="md"
                  py={6}
                  disabled={!formState.isValid || isPending}
                  loading={isPending}
                  _hover={{
                    transform: !formState.isValid || isPending ? 'none' : 'translateY(-2px)',
                    boxShadow: !formState.isValid || isPending ? 'none' : 'xl',
                  }}
                  transition="all 0.2s"
                >
                  {isPending ? 'Creating Scan...' : 'Start Accessibility Scan'}
                </Button>
              </Box>
            </VStack>
          </form>
        </AppCard>

        <Text
          textAlign="center"
          fontSize="sm"
          color="gray.500"
          mt={6}
          maxW="4xl"
          mx="auto"
        >
          Scans typically take 5-10 seconds per URL depending on page
          complexity. You'll be redirected to view results as they become
          available.
        </Text>
      </Container>
    </Box>
  );
};

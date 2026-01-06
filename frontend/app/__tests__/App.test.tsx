import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { system } from '../theme';
import { queryClient } from '../api/queryClient';
import Home from '../routes/home';
import NewScan from '../routes/scan';
import ScanResults from '../routes/scan.$id';
import ScanHistory from '../routes/scan.list';

const createTestRouter = (initialEntries: string[]) => {
  return createMemoryRouter(
    [
      {
        path: '/',
        element: <Home />,
      },
      {
        path: '/scan',
        element: <NewScan />,
      },
      {
        path: '/scan/:id',
        element: <ScanResults />,
      },
      {
        path: '/scan/list',
        element: <ScanHistory />,
      },
    ],
    {
      initialEntries,
    }
  );
};

const renderWithProviders = (router: ReturnType<typeof createTestRouter>) => {
  return render(
    <ChakraProvider value={system}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ChakraProvider>
  );
};

describe('App Setup', () => {
  it('renders home page without crashing', () => {
    const router = createTestRouter(['/']);
    renderWithProviders(router);
    expect(screen.getByRole('heading', { name: 'Accessibility Scanner' })).toBeInTheDocument();
  });

  it('renders /scan route', () => {
    const router = createTestRouter(['/scan']);
    renderWithProviders(router);
    expect(screen.getByTestId('new-scan-page')).toBeInTheDocument();
  });

  it('renders /scan/:id route', () => {
    const router = createTestRouter(['/scan/test-id-123']);
    renderWithProviders(router);
    expect(screen.getByTestId('scan-results-page')).toBeInTheDocument();
  });

  it('renders /scan/list route', () => {
    const router = createTestRouter(['/scan/list']);
    renderWithProviders(router);
    expect(screen.getByTestId('scan-history-page')).toBeInTheDocument();
  });
});

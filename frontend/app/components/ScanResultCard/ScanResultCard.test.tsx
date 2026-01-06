import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { system } from '../../theme';
import { ScanResultCard } from './ScanResultCard';
import type { ScanResult } from '../../types/scan.types';

const renderWithChakra = (ui: React.ReactElement) => {
  return render(<ChakraProvider value={system}>{ui}</ChakraProvider>);
};

describe('ScanResultCard', () => {
  it('renders skeleton for pending status', () => {
    const status = 'pending';
    const result: ScanResult = {
      url: 'http://example.com',
      status,
      violations: [],
      passes: 0,
      timestamp: new Date().toISOString(),
    };

    renderWithChakra(<ScanResultCard result={result} />);

    expect(screen.getByText('http://example.com')).toBeInTheDocument();
    expect(screen.getByText(status)).toBeInTheDocument();
  });

  it('renders skeleton for running status', () => {
    const status = 'running';
    const result: ScanResult = {
      url: 'http://example.com',
      status,
      violations: [],
      passes: 0,
      timestamp: new Date().toISOString(),
    };

    renderWithChakra(<ScanResultCard result={result} />);

    expect(screen.getByText('http://example.com')).toBeInTheDocument();
    expect(screen.getByText(status)).toBeInTheDocument();
  });

  it('renders error state with error message', () => {
    const errorMessage = 'Failed to load page';
    const result: ScanResult = {
      url: 'http://example.com',
      status: 'failed',
      violations: [],
      passes: 0,
      timestamp: new Date().toISOString(),
      error: errorMessage,
    };

    renderWithChakra(<ScanResultCard result={result} />);

    expect(screen.getByText('http://example.com')).toBeInTheDocument();
    expect(screen.getByText(errorMessage)).toBeInTheDocument();
  });

  it('renders done state with violations', () => {
    const result: ScanResult = {
      url: 'http://example.com',
      status: 'completed',
      violations: [
        {
          id: 'color-contrast',
          impact: 'serious',
          description: 'Elements must have sufficient color contrast',
          help: 'Ensure text has sufficient contrast',
          helpUrl: 'https://dequeuniversity.com/rules/axe/4.0/color-contrast',
          nodes: [],
        },
      ],
      passes: 10,
      timestamp: new Date().toISOString(),
    };

    renderWithChakra(<ScanResultCard result={result} />);

    expect(screen.getByText('http://example.com')).toBeInTheDocument();
    expect(screen.getByText('color-contrast')).toBeInTheDocument();
    expect(screen.getByTestId('violation-count')).toHaveTextContent('1');
    expect(screen.getByTestId('pass-count')).toHaveTextContent('10');
  });

  it('displays summary statistics correctly', () => {
    const result: ScanResult = {
      url: 'http://example.com',
      status: 'completed',
      violations: [
        {
          id: 'v1',
          impact: 'critical',
          description: 'Critical issue',
          help: 'Fix',
          helpUrl: 'http://example.com',
          nodes: [],
        },
        {
          id: 'v2',
          impact: 'moderate',
          description: 'Moderate issue',
          help: 'Fix',
          helpUrl: 'http://example.com',
          nodes: [],
        },
      ],
      passes: 25,
      timestamp: new Date().toISOString(),
    };

    renderWithChakra(<ScanResultCard result={result} />);

    expect(screen.getByText('Violations')).toBeInTheDocument();
    expect(screen.getByText('Passes')).toBeInTheDocument();
    expect(screen.getByTestId('violation-count')).toHaveTextContent('2');
    expect(screen.getByTestId('pass-count')).toHaveTextContent('25');
  });

  it('shows success message when no violations found', () => {
    const result: ScanResult = {
      url: 'http://example.com',
      status: 'completed',
      violations: [],
      passes: 20,
      timestamp: new Date().toISOString(),
    };

    renderWithChakra(<ScanResultCard result={result} />);

    expect(screen.getByTestId('no-violations-alert')).toBeInTheDocument();
  });

  it('displays URL in all states', () => {
    const states: ScanResult['status'][] = ['pending', 'running', 'completed', 'failed'];

    states.forEach((status) => {
      const result: ScanResult = {
        url: `http://${status}.com`,
        status,
        violations: [],
        passes: 0,
        timestamp: new Date().toISOString(),
      };

      const { unmount } = renderWithChakra(<ScanResultCard result={result} />);
      expect(screen.getByText(`http://${status}.com`)).toBeInTheDocument();
      unmount();
    });
  });
});

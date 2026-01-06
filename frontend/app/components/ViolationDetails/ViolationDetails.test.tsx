import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Accordion, ChakraProvider } from '@chakra-ui/react';
import { system } from '../../theme';
import { ViolationDetails } from './ViolationDetails';
import type { AccessibilityViolation } from '../../types/scan.types';
import { mock } from 'node:test';

const renderWithChakra = (ui: React.ReactElement) => {
  return render(<ChakraProvider value={system}>{ui}</ChakraProvider>);
};

describe('ViolationDetails', () => {
  const mockViolation: AccessibilityViolation = {
    id: 'color-contrast',
    impact: 'serious',
    description: 'Elements must have sufficient color contrast',
    help: 'Ensure text has sufficient contrast',
    helpUrl: 'https://dequeuniversity.com/rules/axe/4.0/color-contrast',
    nodes: [
      {
        html: '<button class="btn">Click me</button>',
        target: ['.btn'],
      },
      {
        html: '<a href="#">Link text</a>',
        target: ['a'],
      },
    ],
  };

  const renderComponent = () =>
    renderWithChakra(
      <Accordion.Root multiple collapsible>
        <ViolationDetails violation={mockViolation} />
      </Accordion.Root>
    );

  it('renders violation ID', () => {
    renderComponent();

    expect(screen.getByText(mockViolation.id)).toBeInTheDocument();
  });

  it('is collapsed by default', () => {
    renderComponent();

    const description = screen.getByText(mockViolation.description);
    expect(description).not.toBeVisible();
  });

  it('toggles content when header is clicked', async () => {
    const user = userEvent.setup();
    renderComponent();

    const trigger = screen.getByRole('button', { name: 'color-contrast' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    const description = screen.getByText(mockViolation.description);
    expect(description).not.toBeVisible();

    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(description).toBeVisible());

    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(description).not.toBeVisible());
  });

  it('displays help URL and affected nodes when expanded', async () => {
    const user = userEvent.setup();
    renderComponent();

    const trigger = screen.getByRole('button', { name: 'color-contrast' });
    await user.click(trigger);

    const link = screen.getByRole('link', { name: /dequeuniversity/i });
    expect(link).toHaveAttribute(
      'href',
      mockViolation.helpUrl
    );
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    expect(screen.getByText(`Affected Elements (${mockViolation.nodes.length})`)).toBeInTheDocument();
    mockViolation.nodes.forEach((node) => {
      expect(screen.getByText(node.html)).toBeInTheDocument();
    });
  });

  it('supports keyboard interaction', async () => {
    const user = userEvent.setup();
    renderComponent();

    const trigger = screen.getByRole('button', { name: 'color-contrast' });
    trigger.focus();

    await user.keyboard('{Enter}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });
});

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LeadsPage } from '../pages/LeadsPage';
import { createMockApi, createMockAuthValue, mockLead, TestProviders } from './testUtils';

describe('LeadsPage', () => {
  it('renders lead rows and passes search and filter selections to the API', async () => {
    const user = userEvent.setup();
    const listLeads = vi.fn().mockResolvedValue({
      items: [mockLead],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });

    const api = createMockApi({ listLeads });
    const authValue = createMockAuthValue({ api });

    render(
      <TestProviders authValue={authValue}>
        <LeadsPage />
      </TestProviders>
    );

    await waitFor(() => {
      expect(screen.getAllByText('Sarah Jenkins').length).toBeGreaterThanOrEqual(1);
    });

    await user.selectOptions(screen.getByLabelText(/filter by status/i), 'Qualified');
    await user.selectOptions(screen.getByLabelText(/filter by source/i), 'LinkedIn');
    await user.type(screen.getByLabelText(/search leads/i), 'Acme');

    await waitFor(() => {
      expect(listLeads).toHaveBeenLastCalledWith(
        expect.objectContaining({
          search: 'Acme',
          status: 'Qualified',
          source: 'LinkedIn',
        })
      );
    });
  });

  it('shows empty state when no leads match and supports delete confirmation', async () => {
    const user = userEvent.setup();
    const deleteLead = vi.fn().mockResolvedValue(undefined);
    const listLeads = vi
      .fn()
      .mockResolvedValueOnce({
        items: [mockLead],
        pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
      })
      .mockResolvedValueOnce({
        items: [],
        pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
      });

    const api = createMockApi({ listLeads, deleteLead });
    const authValue = createMockAuthValue({ api });

    render(
      <TestProviders authValue={authValue}>
        <LeadsPage />
      </TestProviders>
    );

    await waitFor(() => {
      expect(screen.getAllByText('Sarah Jenkins').length).toBeGreaterThanOrEqual(1);
    });

    await user.click(screen.getByRole('button', { name: /delete sarah jenkins/i }));
    expect(screen.getByRole('dialog')).toHaveTextContent(/delete lead/i);

    await user.click(screen.getByRole('button', { name: /^delete lead$/i }));

    await waitFor(() => {
      expect(deleteLead).toHaveBeenCalledWith('lead-1');
    });

    await waitFor(() => {
      expect(screen.getByText(/no leads in your pipeline yet/i)).toBeInTheDocument();
    });
  });
});

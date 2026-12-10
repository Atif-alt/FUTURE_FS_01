import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DashboardPage } from '../pages/DashboardPage';
import { createMockApi, createMockAuthValue, TestProviders } from './testUtils';

describe('DashboardPage', () => {
  it('renders loading state, KPI cards, charts, recent leads, and follow-ups from API', async () => {
    const api = createMockApi();
    const authValue = createMockAuthValue({ api });

    render(
      <TestProviders authValue={authValue}>
        <DashboardPage />
      </TestProviders>
    );

    expect(screen.getByText(/loading dashboard metrics/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Total Leads')).toBeInTheDocument();
    });

    expect(screen.getByText('New Leads')).toBeInTheDocument();
    expect(screen.getByText('Contacted Leads')).toBeInTheDocument();
    expect(screen.getByText('Qualified Leads')).toBeInTheDocument();
    expect(screen.getByText('Converted Leads')).toBeInTheDocument();
    expect(screen.getByText('Conversion Rate')).toBeInTheDocument();
    expect(screen.getByText('25%')).toBeInTheDocument();
    expect(screen.getByText('Leads by Status')).toBeInTheDocument();
    expect(screen.getByText('Leads by Source')).toBeInTheDocument();
    expect(screen.getAllByText('Sarah Jenkins').length).toBeGreaterThanOrEqual(1);
  });

  it('displays error state and allows retrying when dashboard fetch fails', async () => {
    const user = userEvent.setup();
    const getDashboardStats = vi
      .fn()
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce((await import('./testUtils')).mockStats);

    const api = createMockApi({ getDashboardStats });
    const authValue = createMockAuthValue({ api });

    render(
      <TestProviders authValue={authValue}>
        <DashboardPage />
      </TestProviders>
    );

    await waitFor(() => {
      expect(screen.getByText(/unable to load dashboard/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/network unavailable/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /retry/i }));

    await waitFor(() => {
      expect(screen.getByText('Total Leads')).toBeInTheDocument();
    });
  });
});

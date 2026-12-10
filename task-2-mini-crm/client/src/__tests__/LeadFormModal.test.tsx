import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LeadFormModal } from '../components/LeadFormModal';

describe('LeadFormModal', () => {
  it('validates required fullName and email fields before submission', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(<LeadFormModal isOpen={true} onClose={onClose} onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: /create lead/i }));

    expect(screen.getByText(/full name must be at least 2 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits valid lead payload and closes modal', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <LeadFormModal
        isOpen={true}
        onClose={onClose}
        onSubmit={onSubmit}
        defaultAssignedUser="Alex Rivera"
      />
    );

    await user.type(screen.getByLabelText(/full name/i), 'Jordan Blake');
    await user.type(screen.getByLabelText(/email address/i), 'Jordan@Blake.io');
    await user.type(screen.getByLabelText(/company/i), 'Blake Ventures');
    await user.selectOptions(screen.getByLabelText(/status/i), 'Qualified');
    await user.selectOptions(screen.getByLabelText(/lead source/i), 'Referral');

    await user.click(screen.getByRole('button', { name: /create lead/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          fullName: 'Jordan Blake',
          email: 'jordan@blake.io',
          company: 'Blake Ventures',
          status: 'Qualified',
          source: 'Referral',
          assignedUser: 'Alex Rivera',
        })
      );
    });
    expect(onClose).toHaveBeenCalled();
  });
});

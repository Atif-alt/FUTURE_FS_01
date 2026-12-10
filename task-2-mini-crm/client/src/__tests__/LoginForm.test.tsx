import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LoginPage } from '../pages/LoginPage';
import { createMockAuthValue, TestProviders } from './testUtils';

describe('LoginPage', () => {
  it('validates email and password before submitting', async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn();
    const authValue = createMockAuthValue({ user: null, login: loginMock });

    render(
      <TestProviders authValue={authValue}>
        <LoginPage />
      </TestProviders>
    );

    await user.type(screen.getByLabelText(/email address/i), 'invalid-email');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/valid email address/i);
    expect(loginMock).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText(/email address/i));
    await user.type(screen.getByLabelText(/email address/i), 'alex@leadflow.dev');
    await user.type(screen.getByLabelText(/password/i), '123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/at least 6 characters/i);
    expect(loginMock).not.toHaveBeenCalled();
  });

  it('calls login with credentials and displays server errors cleanly', async () => {
    const user = userEvent.setup();
    const loginMock = vi
      .fn()
      .mockRejectedValueOnce({ code: 'auth/invalid-credential' })
      .mockResolvedValueOnce(undefined);

    const authValue = createMockAuthValue({ user: null, login: loginMock });

    render(
      <TestProviders authValue={authValue}>
        <LoginPage />
      </TestProviders>
    );

    await user.type(screen.getByLabelText(/email address/i), 'alex@leadflow.dev');
    await user.type(screen.getByLabelText(/password/i), 'secret123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/invalid email or password/i);
    });
    expect(loginMock).toHaveBeenCalledWith('alex@leadflow.dev', 'secret123');
  });
});

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { authApi } from '@/api';
import { AuthPage } from './AuthPage';

const authMock = {
  user: null,
  loading: false,
  login: vi.fn(),
  register: vi.fn(),
  verifyEmail: vi.fn(),
  resetPassword: vi.fn(),
  loginWithGoogle: vi.fn(),
  logout: vi.fn(),
  setUser: vi.fn()
};

vi.mock('@/api', () => ({
  authApi: {
    providers: vi.fn(),
    forgotPassword: vi.fn(),
    resendCode: vi.fn()
  }
}));
vi.mock('@/context/AuthContext', () => ({
  useAuth: () => authMock
}));
vi.mock('@/context/StatusContext', () => ({
  useStatus: () => ({
    status: {
      notice: '',
      services: {
        database: { ok: true, notice: '' }
      }
    }
  })
}));
vi.mock('@/components/auth/GoogleButton', () => ({ GoogleButton: () => null }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(authApi.providers).mockResolvedValue({
    google: { enabled: false, clientId: '' },
    email: { verificationRequired: true, passwordResetEnabled: true }
  });
  vi.mocked(authApi.forgotPassword).mockResolvedValue({
    ok: true,
    message: 'If an account exists for that email, we sent a 6-digit reset code.',
    expiresInMinutes: 10,
    resendAfterSeconds: 60
  });
  vi.mocked(authApi.resendCode).mockResolvedValue({
    ok: true,
    message: 'Fresh code sent.',
    expiresInMinutes: 10,
    resendAfterSeconds: 60
  });
  authMock.register.mockResolvedValue({
    requiresVerification: true,
    email: 'maya@example.test',
    expiresInMinutes: 10,
    resendAfterSeconds: 60
  });
  authMock.verifyEmail.mockResolvedValue(undefined);
  authMock.resetPassword.mockResolvedValue(undefined);
});
afterEach(cleanup);

it('transitions registration into 6-digit email verification and verifies the code', async () => {
  render(
    <MemoryRouter initialEntries={['/register']}>
      <AuthPage mode="register" />
    </MemoryRouter>
  );

  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Maya' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'maya@example.test' } });
  const passwordInput = screen.getByLabelText('Password');
  expect(passwordInput.className).toContain('input-custom-reveal');
  fireEvent.change(passwordInput, { target: { value: 'secretpass123' } });

  fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

  await waitFor(() =>
    expect(authMock.register).toHaveBeenCalledWith('Maya', 'maya@example.test', 'secretpass123', true)
  );
  expect(await screen.findByText('Check your email')).toBeTruthy();

  const codeInput = screen.getByLabelText('6-digit verification code');
  fireEvent.change(codeInput, { target: { value: '48-29 10' } });
  expect((codeInput as HTMLInputElement).value).toBe('482910');

  fireEvent.click(screen.getByRole('button', { name: 'Verify and continue' }));
  await waitFor(() => expect(authMock.verifyEmail).toHaveBeenCalledWith('maya@example.test', '482910'));
});

it('supports Forgot password flow with 6-digit code and new password', async () => {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthPage mode="login" />
    </MemoryRouter>
  );

  const forgotBtn = await screen.findByRole('button', { name: 'Forgot password?' });
  fireEvent.click(forgotBtn);

  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'maya@example.test' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send reset code' }));

  await waitFor(() =>
    expect(authApi.forgotPassword).toHaveBeenCalledWith({ email: 'maya@example.test' })
  );
  expect(await screen.findByText('Enter your reset code')).toBeTruthy();

  fireEvent.change(screen.getByLabelText('6-digit reset code'), { target: { value: '731044' } });
  fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'newpassword123' } });
  fireEvent.click(screen.getByRole('button', { name: 'Reset password' }));

  await waitFor(() =>
    expect(authMock.resetPassword).toHaveBeenCalledWith(
      'maya@example.test',
      '731044',
      'newpassword123'
    )
  );
});

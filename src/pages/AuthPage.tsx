/** Sign in, sign up, 6-digit email verification and password reset share one calm, centred layout. */
import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/api';
import { errorMessage } from '@/api/http';
import { useFetch } from '@/hooks/useFetch';
import { useStatus } from '@/context/StatusContext';
import { GoogleButton } from '@/components/auth/GoogleButton';
import { EyeIcon, EyeOffIcon } from '@/components/ui/Icons';
import { Spinner } from '@/components/ui/States';
import { isNativeApp } from '@/lib/native';

type AuthStep = 'credentials' | 'verify' | 'forgot_request' | 'forgot_reset';

const digitsOnly = (value: string) => value.replace(/\D+/g, '').slice(0, 6);

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, login, register, verifyEmail, resetPassword, loginWithGoogle } = useAuth();
  const location = useLocation();
  const wantsReset =
    mode === 'login' && new URLSearchParams(location.search).get('reset') === '1';

  const [step, setStep] = useState<AuthStep>(() => (wantsReset ? 'forgot_request' : 'credentials'));
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [code, setCode] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [expiresMinutes, setExpiresMinutes] = useState(10);
  const [cooldown, setCooldown] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const { data: providers, error: providersError } = useFetch(() => authApi.providers(), []);
  const { status } = useStatus();
  const isRegister = mode === 'register';
  const google = providers?.google;
  const passwordResetEnabled = Boolean(providers?.email?.passwordResetEnabled);

  useEffect(() => {
    setStep(wantsReset ? 'forgot_request' : 'credentials');
    setCode('');
    setError(null);
    setNotice(null);
    setCooldown(0);
  }, [mode, wantsReset]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setInterval(() => {
      setCooldown((s) => (s > 1 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  if (user) return <Navigate to={location.state?.from ?? '/'} replace />;

  const submitCredentials = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const challenge = isRegister
        ? await register(name.trim(), email.trim(), password, emailUpdates)
        : await login(email.trim(), password);
      if (challenge) {
        setPendingEmail(challenge.email);
        setExpiresMinutes(challenge.expiresInMinutes || 10);
        setCooldown(challenge.resendAfterSeconds || 0);
        setCode('');
        setNotice(
          isRegister
            ? `We sent a 6-digit verification code to ${challenge.email}.`
            : `Please verify your email to finish signing in. Check ${challenge.email} for your 6-digit code.`
        );
        setStep('verify');
      }
    } catch (err) {
      setError(errorMessage(err, 'Could not sign you in.'));
    } finally {
      setBusy(false);
    }
  };

  const submitVerify = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await verifyEmail(pendingEmail, digitsOnly(code));
    } catch (err) {
      setError(errorMessage(err, 'Could not verify that code.'));
    } finally {
      setBusy(false);
    }
  };

  const submitForgotRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const trimmed = email.trim();
      const res = await authApi.forgotPassword({ email: trimmed });
      setPendingEmail(trimmed);
      setExpiresMinutes(res.expiresInMinutes || 10);
      setCooldown(res.resendAfterSeconds || 60);
      setCode('');
      setNewPassword('');
      setNotice(res.message);
      setStep('forgot_reset');
    } catch (err) {
      setError(errorMessage(err, 'Could not send a reset code right now.'));
    } finally {
      setBusy(false);
    }
  };

  const submitResetPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await resetPassword(pendingEmail, digitsOnly(code), newPassword);
    } catch (err) {
      setError(errorMessage(err, 'Could not reset your password.'));
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async (purpose: 'verify_email' | 'reset_password') => {
    if (cooldown > 0 || busy || !pendingEmail) return;
    setBusy(true);
    setError(null);
    try {
      const res = await authApi.resendCode({ email: pendingEmail, purpose });
      setExpiresMinutes(res.expiresInMinutes || 10);
      setCooldown(res.resendAfterSeconds || 60);
      setNotice(res.message);
    } catch (err) {
      setError(errorMessage(err, 'Could not resend the code right now.'));
    } finally {
      setBusy(false);
    }
  };

  const submitGoogle = async (credential: string) => {
    setBusy(true);
    setError(null);
    try {
      await loginWithGoogle(credential);
    } catch (err) {
      setError(errorMessage(err, 'Could not sign you in with Google.'));
    } finally {
      setBusy(false);
    }
  };

  const heading =
    step === 'verify'
      ? 'Check your email'
      : step === 'forgot_request'
        ? 'Reset your password'
        : step === 'forgot_reset'
          ? 'Enter your reset code'
          : isRegister
            ? 'Create your space'
            : 'Welcome back';

  const subtitle =
    step === 'verify'
      ? `Enter the 6-digit code sent to ${pendingEmail}.`
      : step === 'forgot_request'
        ? 'We will email you a 6-digit code to set a new password.'
        : step === 'forgot_reset'
          ? `Use the 6-digit code sent to ${pendingEmail}.`
          : isRegister
            ? 'One quiet place for your money, meals and investments.'
            : 'Sign in to your private space.';

  const native = isNativeApp();

  return (
    <div className="app-prism-canvas safe-top safe-bottom flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="mb-8 text-center">
          {native ? (
            <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-lg text-xl font-semibold text-brand-900">
              <BrandLogo className="w-48" />
            </div>
          ) : (
            <Link
              reloadDocument
              to="/"
              aria-label="MeSarva home"
              className="mx-auto mb-4 inline-flex items-center gap-2 rounded-lg text-xl font-semibold text-brand-900"
            >
              <BrandLogo className="w-48" />
            </Link>
          )}
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">{heading}</h1>
          <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
        </div>

        <div className="card space-y-4 p-6">
          {/* Signing in is exactly when someone needs to be told the service is
              having trouble, so these notices matter more here than anywhere. */}
          {(status.notice || status.services.database.notice) && (
            <p className="rounded-xl border border-invest/25 bg-invest/5 px-3 py-2 text-sm text-ink">
              {status.services.database.notice || status.notice}
            </p>
          )}

          {/* Without this the page just quietly loses its Google button when the
              API is down, which looks like a bug rather than an outage. */}
          {providersError && step === 'credentials' && (
            <p className="rounded-xl border border-expense/25 bg-expense/5 px-3 py-2 text-sm text-ink">
              Cannot reach the server, so sign-in options may be missing. Check that the API is
              running, then reload.
            </p>
          )}

          {notice && (
            <p className="rounded-xl border border-health/25 bg-health/5 px-3 py-2 text-sm text-ink">
              {notice}
            </p>
          )}

          {step === 'credentials' && (
            <>
              {/* Outside the <form>: Google's rendered markup must never submit it. */}
              {google?.enabled && (
                <>
                  <GoogleButton
                    clientId={google.clientId}
                    onCredential={(credential) => void submitGoogle(credential)}
                    onError={setError}
                    disabled={busy}
                  />
                  <div className="flex items-center gap-3">
                    <span className="h-px flex-1 bg-line" />
                    <span className="text-xs text-muted">or</span>
                    <span className="h-px flex-1 bg-line" />
                  </div>
                </>
              )}

              <form onSubmit={submitCredentials} className="space-y-4">
                {isRegister && (
                  <div>
                    <label className="label" htmlFor="name">
                      Name
                    </label>
                    <input
                      id="name"
                      className="input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      required
                      minLength={2}
                    />
                  </div>
                )}

                <div>
                  <label className="label" htmlFor="email">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label className="label mb-0" htmlFor="password">
                      Password
                    </label>
                    {!isRegister && passwordResetEnabled && (
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setNotice(null);
                          setStep('forgot_request');
                        }}
                        className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      className="input input-custom-reveal pr-11"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={isRegister ? 'new-password' : 'current-password'}
                      required
                      minLength={isRegister ? 8 : undefined}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      // Not focusable: tabbing from the field should reach the submit
                      // button, and the toggle is still reachable by pointer.
                      tabIndex={-1}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-muted transition hover:text-ink"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOffIcon className="h-4 w-4" />
                      ) : (
                        <EyeIcon className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {isRegister && (
                    <p className="mt-1.5 text-xs text-muted">At least 8 characters.</p>
                  )}
                </div>

                {isRegister && (
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs text-muted">
                    <input
                      type="checkbox"
                      checked={emailUpdates}
                      onChange={(e) => setEmailUpdates(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-line accent-brand-600"
                    />
                    <span>Send me occasional product updates from MeSarva. You can opt out anytime.</span>
                  </label>
                )}

                <button type="submit" className="btn-primary w-full" disabled={busy}>
                  {busy && <Spinner className="h-4 w-4" />}
                  {isRegister ? 'Create account' : 'Sign in'}
                </button>
              </form>
            </>
          )}

          {step === 'verify' && (
            <form onSubmit={submitVerify} className="space-y-4">
              <div>
                <label className="label" htmlFor="verify-code">
                  6-digit verification code
                </label>
                <input
                  id="verify-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  className="input text-center font-mono text-xl font-semibold tracking-[0.35em]"
                  value={code}
                  onChange={(e) => setCode(digitsOnly(e.target.value))}
                  placeholder="000000"
                  maxLength={6}
                  required
                  autoFocus
                />
                <p className="mt-1.5 text-xs text-muted">
                  Expires in {expiresMinutes} minutes. Check Spam or Promotions if you do not see it.
                </p>
              </div>

              <button
                type="submit"
                className="btn-primary w-full"
                disabled={busy || digitsOnly(code).length !== 6}
              >
                {busy && <Spinner className="h-4 w-4" />}
                Verify and continue
              </button>

              <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                <button
                  type="button"
                  disabled={busy || cooldown > 0}
                  onClick={() => void handleResend('verify_email')}
                  className="font-medium text-brand-600 transition hover:text-brand-700 disabled:text-muted"
                >
                  {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setStep('credentials');
                    setCode('');
                    setError(null);
                    setNotice(null);
                  }}
                  className="text-muted transition hover:text-ink"
                >
                  Use a different email
                </button>
              </div>
            </form>
          )}

          {step === 'forgot_request' && (
            <form onSubmit={submitForgotRequest} className="space-y-4">
              <div>
                <label className="label" htmlFor="reset-email">
                  Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                  autoFocus
                />
              </div>

              <button type="submit" className="btn-primary w-full" disabled={busy}>
                {busy && <Spinner className="h-4 w-4" />}
                Send reset code
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setStep('credentials');
                  setError(null);
                  setNotice(null);
                }}
                className="btn-quiet w-full text-xs"
              >
                Back to sign in
              </button>
            </form>
          )}

          {step === 'forgot_reset' && (
            <form onSubmit={submitResetPassword} className="space-y-4">
              <div>
                <label className="label" htmlFor="reset-code">
                  6-digit reset code
                </label>
                <input
                  id="reset-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  className="input text-center font-mono text-xl font-semibold tracking-[0.35em]"
                  value={code}
                  onChange={(e) => setCode(digitsOnly(e.target.value))}
                  placeholder="000000"
                  maxLength={6}
                  required
                  autoFocus
                />
                <p className="mt-1.5 text-xs text-muted">Expires in {expiresMinutes} minutes.</p>
              </div>

              <div>
                <label className="label" htmlFor="new-password">
                  New password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input input-custom-reveal pr-11"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    tabIndex={-1}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted transition hover:text-ink"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-4 w-4" />
                    ) : (
                      <EyeIcon className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-muted">At least 8 characters.</p>
              </div>

              <button
                type="submit"
                className="btn-primary w-full"
                disabled={busy || digitsOnly(code).length !== 6 || newPassword.length < 8}
              >
                {busy && <Spinner className="h-4 w-4" />}
                Reset password
              </button>

              <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                <button
                  type="button"
                  disabled={busy || cooldown > 0}
                  onClick={() => void handleResend('reset_password')}
                  className="font-medium text-brand-600 transition hover:text-brand-700 disabled:text-muted"
                >
                  {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setStep('credentials');
                    setCode('');
                    setError(null);
                    setNotice(null);
                  }}
                  className="text-muted transition hover:text-ink"
                >
                  Back to sign in
                </button>
              </div>
            </form>
          )}

          {error && (
            <p className="rounded-xl border border-expense/25 bg-expense/5 px-3 py-2 text-sm text-ink">
              {error}
            </p>
          )}
        </div>

        <p className="mt-5 text-center text-sm text-muted">
          {isRegister ? 'Already have an account?' : 'New here?'}{' '}
          <Link
            to={isRegister ? '/login' : '/register'}
            state={location.state}
            className="font-medium text-brand-600 hover:text-brand-700"
          >
            {isRegister ? 'Sign in' : 'Create one'}
          </Link>
        </p>
        {!native && (
          <p className="mt-2 text-center text-sm">
            <Link reloadDocument to="/" className="text-muted hover:text-ink">
              See what MeSarva does
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

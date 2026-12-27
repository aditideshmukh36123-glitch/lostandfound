import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { authService } from '../services/authService';
import type { StudentUser } from '../types';

interface LoginPageProps {
  notice?: string | null;
  onSuccess: (user: StudentUser) => void;
  onGoToSignup: () => void;
  onBackHome: () => void;
}

export function LoginPage({
  notice,
  onSuccess,
  onGoToSignup,
  onBackHome,
}: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [resetMode, setResetMode] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const result = await authService.signIn({ email, password });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onSuccess(result.data);
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetMessage('');
    const result = await authService.requestPasswordReset(email);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setResetMessage(result.data);
  };

  return (
    <section className="border-b border-[#20231D] bg-[#EAE9DF] py-12 sm:py-20">
      <div className="mx-auto max-w-md px-5 sm:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#56594F] transition-colors hover:text-[#20231D]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <div className="swiss-enter mt-7 border border-[#20231D] bg-[#F2F1E9] p-6 sm:p-8">
          <h1 className="font-display text-3xl font-black tracking-[-0.03em] text-[#20231D]">
            Welcome back.
          </h1>
          <p className="mt-2 text-sm text-[#56594F]">
            Sign in to reconnect with what matters.
          </p>

          {notice && (
            <div className="mt-5 border border-[#20231D] bg-[#B8D957] px-3.5 py-2.5 text-xs font-semibold text-[#20231D]">
              {notice}
            </div>
          )}

          {resetMode ? (
            <form onSubmit={handleReset} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="reset-email"
                  className="block text-sm font-semibold text-[#20231D]"
                >
                  College email address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="you@university.edu"
                  className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-[#20231D] underline decoration-2">
                  {error}
                </p>
              )}

              {resetMessage && (
                <div className="border border-[#C6C5BA] bg-[#EAE9DF] p-3 text-xs leading-relaxed text-[#20231D]">
                  {resetMessage}
                </div>
              )}

              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center border border-[#20231D] bg-[#B8D957] text-sm font-bold text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF]"
              >
                Send Reset Link
              </button>

              <button
                type="button"
                onClick={() => {
                  setResetMode(false);
                  setError('');
                  setResetMessage('');
                }}
                className="block w-full pt-1 text-center text-xs font-semibold text-[#56594F] underline underline-offset-4 hover:text-[#20231D]"
              >
                Back to Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignIn} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-semibold text-[#20231D]"
                >
                  College email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="you@university.edu"
                  className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-semibold text-[#20231D]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetMode(true);
                      setError('');
                      setResetMessage('');
                    }}
                    className="text-xs font-medium text-[#56594F] underline underline-offset-4 hover:text-[#20231D]"
                  >
                    Forgot Password?
                  </button>
                </div>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your password"
                  className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-[#20231D] underline decoration-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 w-full items-center justify-center border border-[#20231D] bg-[#B8D957] text-sm font-bold text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF] disabled:opacity-60"
              >
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[#C6C5BA] pt-5 text-center">
            <p className="text-xs text-[#56594F]">New to FOUND.?</p>
            <button
              type="button"
              onClick={onGoToSignup}
              className="mt-2 inline-flex h-11 w-full items-center justify-center border border-[#20231D] bg-[#EAE9DF] text-sm font-semibold text-[#20231D] transition-colors hover:bg-[#E0DFD4]"
            >
              Create an Account
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

interface SignupPageProps {
  onSuccess: (user: StudentUser) => void;
  onGoToLogin: () => void;
  onBackHome: () => void;
}

interface SignupErrors {
  fullName?: string;
  email?: string;
  collegeName?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
}

export function SignupPage({
  onSuccess,
  onGoToLogin,
  onBackHome,
}: SignupPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<SignupErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const clearError = (field: keyof SignupErrors) => {
    if (errors[field] || errors.form) {
      setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: SignupErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!email.trim()) {
      nextErrors.email = 'Please enter your college email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!collegeName.trim()) {
      nextErrors.collegeName = 'Please enter your college name.';
    }
    if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    const result = await authService.signUp({
      fullName,
      email,
      collegeName,
      password,
    });
    setSubmitting(false);

    if (!result.ok) {
      setErrors({ form: result.error });
      return;
    }

    onSuccess(result.data);
  };

  return (
    <section className="border-b border-[#20231D] bg-[#EAE9DF] py-12 sm:py-20">
      <div className="mx-auto max-w-md px-5 sm:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#56594F] transition-colors hover:text-[#20231D]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <div className="swiss-enter mt-7 border border-[#20231D] bg-[#F2F1E9] p-6 sm:p-8">
          <h1 className="font-display text-3xl font-black leading-tight tracking-[-0.03em] text-[#20231D]">
            Join your campus community.
          </h1>
          <p className="mt-2 text-sm text-[#56594F]">
            Create a student account to report and claim items.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="signup-name"
                className="block text-sm font-semibold text-[#20231D]"
              >
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  clearError('fullName');
                }}
                placeholder="e.g. Jordan Patel"
                className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
              />
              {errors.fullName && (
                <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="block text-sm font-semibold text-[#20231D]"
              >
                College Email
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError('email');
                }}
                placeholder="you@university.edu"
                className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="signup-college"
                className="block text-sm font-semibold text-[#20231D]"
              >
                College Name
              </label>
              <input
                id="signup-college"
                type="text"
                autoComplete="organization"
                value={collegeName}
                onChange={(e) => {
                  setCollegeName(e.target.value);
                  clearError('collegeName');
                }}
                placeholder="e.g. Northbridge University"
                className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
              />
              {errors.collegeName && (
                <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                  {errors.collegeName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="block text-sm font-semibold text-[#20231D]"
              >
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearError('password');
                }}
                placeholder="At least 8 characters"
                className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
              />
              {errors.password && (
                <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="signup-confirm-password"
                className="block text-sm font-semibold text-[#20231D]"
              >
                Confirm Password
              </label>
              <input
                id="signup-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearError('confirmPassword');
                }}
                placeholder="Re-enter your password"
                className="mt-1.5 h-12 w-full border border-[#20231D] bg-[#EAE9DF] px-3.5 text-sm text-[#20231D] placeholder:text-[#6A6D62] focus:bg-[#F7F6F0] focus:outline-none"
              />
              {errors.confirmPassword && (
                <p className="mt-1.5 text-xs font-semibold text-[#20231D] underline decoration-2">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {errors.form && (
              <p className="text-xs font-semibold text-[#20231D] underline decoration-2">
                {errors.form}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-12 w-full items-center justify-center border border-[#20231D] bg-[#B8D957] text-sm font-bold text-[#20231D] transition-colors hover:bg-[#20231D] hover:text-[#EAE9DF] disabled:opacity-60"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 border-t border-[#C6C5BA] pt-5 text-center">
            <button
              type="button"
              onClick={onGoToLogin}
              className="text-xs font-semibold text-[#56594F] underline underline-offset-4 hover:text-[#20231D]"
            >
              Already have an account? Sign In
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Monitor, Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { formatFirebaseAuthError } from '../lib/firebaseConfig';
import {
  deriveDisplayNameFromEmail,
  findLocalAccountByEmail,
  registerLocalAccount,
  validateAuthFields,
  verifyLocalAccount,
} from '../lib/authHelpers';
import { ThemeMode } from '../types/kanban';

interface LoginPageProps {
  themeMode: ThemeMode;
  onChangeTheme: (mode: ThemeMode) => void;
  onLoginSuccess: (user: { email: string; name?: string; workspaceName?: string }) => void;
}

const THEME_OPTIONS: {
  id: ThemeMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'auto', label: 'Auto', icon: Monitor },
];

const TaskVibeLogoMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="60" height="60" rx="16" fill="#4F46E5" />
    <rect x="11" y="13" width="12" height="38" rx="2.5" fill="#FFFFFF" />
    <rect x="13" y="16" width="8" height="3" rx="1" fill="#4F46E5" />
    <rect x="13" y="21" width="5" height="3" rx="1" fill="#4F46E5" />
    <path
      d="M13.5 43.5 L16 46 L20.5 41"
      fill="none"
      stroke="#4F46E5"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="26" y="13" width="12" height="38" rx="2.5" fill="#FFFFFF" />
    <rect x="28" y="16" width="8" height="3" rx="1" fill="#4F46E5" />
    <rect x="28" y="21" width="5" height="3" rx="1" fill="#4F46E5" />
    <rect x="28" y="26" width="8" height="3" rx="1" fill="#4F46E5" />
    <rect x="28" y="31" width="8" height="3" rx="1" fill="#4F46E5" />
    <rect x="41" y="13" width="12" height="38" rx="2.5" fill="#FFFFFF" />
    <rect x="43" y="16" width="8" height="3" rx="1" fill="#4F46E5" />
    <rect x="43" y="21" width="5" height="3" rx="1" fill="#4F46E5" />
  </svg>
);

export const LoginPage: React.FC<LoginPageProps> = ({
  themeMode,
  onChangeTheme,
  onLoginSuccess,
}) => {
  const [authView, setAuthView] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [workspaceName, setWorkspaceName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validation = validateAuthFields({
      mode: authView,
      email,
      password,
      workspaceName,
    });

    if (!validation.valid) {
      setErrorMessage(validation.error);
      return;
    }

    const normalizedEmail = validation.normalizedEmail;
    setErrorMessage('');

    if (authView === 'forgot') {
      if (isFirebaseConfigured && auth) {
        setIsSubmitting(true);
        try {
          await sendPasswordResetEmail(auth, normalizedEmail);
          setResetSent(true);
        } catch (err) {
          setErrorMessage(formatFirebaseAuthError(err));
        } finally {
          setIsSubmitting(false);
        }
      } else {
        const existing = findLocalAccountByEmail(normalizedEmail);
        if (!existing) {
          setErrorMessage(
            'No account found for this email address. Create a workspace first or configure Firebase Auth.'
          );
          return;
        }
        setResetSent(true);
      }
      return;
    }

    if (isFirebaseConfigured && auth) {
      setIsSubmitting(true);
      try {
        if (authView === 'signup') {
          const cred = await createUserWithEmailAndPassword(
            auth,
            normalizedEmail,
            password
          );
          const derivedName = deriveDisplayNameFromEmail(normalizedEmail);
          try {
            await updateProfile(cred.user, { displayName: derivedName });
          } catch {
            // Non-blocking profile update
          }
          onLoginSuccess({
            email: cred.user.email || normalizedEmail,
            name: derivedName,
            workspaceName: workspaceName.trim(),
          });
        } else {
          const cred = await signInWithEmailAndPassword(
            auth,
            normalizedEmail,
            password
          );
          onLoginSuccess({
            email: cred.user.email || normalizedEmail,
            name: cred.user.displayName || undefined,
          });
        }
      } catch (err) {
        setErrorMessage(formatFirebaseAuthError(err));
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (authView === 'signup') {
      const registration = registerLocalAccount({
        email: normalizedEmail,
        password,
        workspaceName: workspaceName.trim(),
      });
      if (!registration.ok || !registration.account) {
        setErrorMessage(registration.error || 'Could not create workspace account.');
        return;
      }
      onLoginSuccess({
        email: registration.account.email,
        name: registration.account.name,
        workspaceName: registration.account.workspaceName,
      });
      return;
    }

    const verification = verifyLocalAccount(normalizedEmail, password);
    if (!verification.ok || !verification.account) {
      setErrorMessage(
        verification.error || 'Invalid email address or password.'
      );
      return;
    }

    onLoginSuccess({
      email: verification.account.email,
      name: verification.account.name,
      workspaceName: verification.account.workspaceName,
    });
  };

  const handleGoogleLogin = async () => {
    if (isSubmitting) return;
    setErrorMessage('');

    if (isFirebaseConfigured && auth && googleProvider) {
      setIsSubmitting(true);
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        if (!cred.user.email) {
          setErrorMessage(
            'Google account did not return a verified email address.'
          );
          return;
        }
        onLoginSuccess({
          email: cred.user.email,
          name: cred.user.displayName || undefined,
        });
      } catch (err) {
        setErrorMessage(formatFirebaseAuthError(err));
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setErrorMessage(
      'Google Sign-In requires Firebase configuration. Add your VITE_FIREBASE_* keys to enable Google login, or create an account with email below.'
    );
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F4F6F9] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-150">
      {/* Minimal Auth Header (Logo + Animated Theme Switcher only) */}
      <header className="h-14 px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2 shrink-0">
          <TaskVibeLogoMark className="w-7 h-7 rounded-lg" />
          <span className="font-display font-bold text-[18px] tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            TaskVibe
          </span>
        </div>

        {/* Animated Light / Dark / Auto Switcher */}
        <div
          role="radiogroup"
          aria-label="Theme mode"
          className="inline-flex items-center p-0.5 rounded-full bg-[#EBEEF4] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#273549]"
        >
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isActive = themeMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                aria-label={`${opt.label} theme`}
                onClick={() => onChangeTheme(opt.id)}
                className={`relative z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-medium transition-colors ${
                  isActive
                    ? 'text-[#0F172A] dark:text-[#F1F5F9]'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="login-theme-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-white dark:bg-[#273549] shadow-xs -z-10"
                  />
                )}
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Centered Auth Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-6">
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          aria-labelledby="auth-heading"
          className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#273549] shadow-xl p-6 flex flex-col gap-6"
        >
          {/* Card Header */}
          <div className="flex flex-col items-center text-center gap-2">
            <TaskVibeLogoMark className="w-11 h-11 rounded-xl shadow-sm" />
            <div className="flex flex-col gap-1">
              <h1
                id="auth-heading"
                className="font-display font-bold text-[22px] leading-7 tracking-tight text-[#0F172A] dark:text-[#F1F5F9]"
              >
                {authView === 'signup'
                  ? 'Create your workspace'
                  : authView === 'forgot'
                  ? 'Reset your password'
                  : 'Sign in to TaskVibe'}
              </h1>
              <p className="text-[13px] leading-5 text-[#475569] dark:text-[#94A3B8]">
                {authView === 'forgot'
                  ? 'We will send a secure sign-in link to your work email'
                  : 'Continue to your team boards on tasks.webvi.be'}
              </p>
            </div>
          </div>

          {authView !== 'forgot' && (
            <>
              {/* Google Sign-In Only (Slack removed per request) */}
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleGoogleLogin}
                className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg bg-[#F4F6F9] dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] hover:bg-[#EBEEF4] dark:hover:bg-[#1E293B] disabled:opacity-60 disabled:cursor-not-allowed text-[#0F172A] dark:text-[#F1F5F9] font-semibold text-[13px] transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <span
                  className="flex-1 h-px bg-[#E2E8F0] dark:bg-[#273549]"
                  aria-hidden="true"
                />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                  or sign in with email
                </span>
                <span
                  className="flex-1 h-px bg-[#E2E8F0] dark:bg-[#273549]"
                  aria-hidden="true"
                />
              </div>
            </>
          )}

          {/* Email & Password Form */}
          <form onSubmit={handleEmailSubmit} noValidate className="flex flex-col gap-4">
            {errorMessage && (
              <div
                role="alert"
                className="px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-[12.5px] font-medium text-rose-700 dark:text-rose-300"
              >
                {errorMessage}
              </div>
            )}

            {resetSent && authView === 'forgot' && (
              <div
                role="status"
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-[12.5px] font-medium text-emerald-700 dark:text-emerald-300"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Reset link sent to {email}. Check your inbox.</span>
              </div>
            )}

            {authView === 'signup' && (
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  Workspace Name
                </span>
                <input
                  type="text"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="Enter workspace name"
                  className="w-full px-3 py-2.5 rounded-lg bg-[#F4F6F9] dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#475569]/70 dark:placeholder:text-[#94A3B8]/70 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#4F46E5] dark:focus:ring-[#818CF8]"
                />
              </label>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                Work Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                autoComplete="email"
                required
                className="w-full px-3 py-2.5 rounded-lg bg-[#F4F6F9] dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#475569]/70 dark:placeholder:text-[#94A3B8]/70 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#4F46E5] dark:focus:ring-[#818CF8]"
              />
            </label>

            {authView !== 'forgot' && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="login-password-input"
                    className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                  >
                    Password
                  </label>
                  {authView === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthView('forgot');
                        setErrorMessage('');
                        setResetSent(false);
                      }}
                      className="text-[12px] font-medium text-[#4F46E5] dark:text-[#818CF8] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative flex items-center">
                  <input
                    id="login-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    autoComplete={authView === 'signup' ? 'new-password' : 'current-password'}
                    minLength={6}
                    required
                    className="w-full pl-3 pr-10 py-2.5 rounded-lg bg-[#F4F6F9] dark:bg-[#161F30] border border-[#E2E8F0] dark:border-[#273549] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#475569]/70 dark:placeholder:text-[#94A3B8]/70 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#4F46E5] dark:focus:ring-[#818CF8]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 w-7 h-7 inline-flex items-center justify-center rounded-md text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {authView === 'signup' && (
                  <p className="text-[11.5px] text-[#475569] dark:text-[#94A3B8]">
                    Use at least 6 characters for your workspace password.
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] dark:bg-[#818CF8] dark:hover:bg-[#A5B4FC] disabled:opacity-60 disabled:cursor-not-allowed text-white dark:text-[#0F172A] font-semibold text-[13px] transition-colors"
            >
              {isSubmitting
                ? authView === 'signup'
                  ? 'Creating workspace...'
                  : authView === 'forgot'
                  ? 'Sending reset link...'
                  : 'Signing in...'
                : authView === 'signup'
                ? 'Create workspace'
                : authView === 'forgot'
                ? 'Send reset link'
                : 'Sign in'}
            </button>

            {authView === 'forgot' && (
              <button
                type="button"
                onClick={() => {
                  setAuthView('signin');
                  setErrorMessage('');
                  setResetSent(false);
                }}
                className="inline-flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to sign in</span>
              </button>
            )}
          </form>

          {/* Sign-Up / Sign-In Toggle */}
          {authView !== 'forgot' && (
            <p className="text-center text-[13px] text-[#475569] dark:text-[#94A3B8]">
              {authView === 'signin' ? (
                <>
                  New to TaskVibe?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthView('signup');
                      setErrorMessage('');
                    }}
                    className="font-semibold text-[#4F46E5] dark:text-[#818CF8] hover:underline"
                  >
                    Create a workspace
                  </button>
                </>
              ) : (
                <>
                  Already have a workspace?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthView('signin');
                      setErrorMessage('');
                    }}
                    className="font-semibold text-[#4F46E5] dark:text-[#818CF8] hover:underline"
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          )}
        </motion.section>
      </main>

      {/* Minimal Footer */}
      <footer className="px-4 sm:px-6 py-3 bg-white dark:bg-[#111827] border-t border-[#E2E8F0] dark:border-[#273549] flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13px] text-[#475569] dark:text-[#94A3B8]">
          tasks.webvi.be <span aria-hidden="true">•</span> Secure SSO
        </span>
        <div className="flex items-center gap-1.5 shrink-0 text-[#475569] dark:text-[#94A3B8]">
          <span className="text-[12px] font-medium whitespace-nowrap">
            Powered by
          </span>
          <a
            href="https://webvi.be"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit WebVibe website (opens in a new tab)"
            className="inline-flex items-center hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] rounded-xs"
          >
            <img
              src="./assets/aistudio/exec-6b6f185a-5fff-4c94-8447-84a591aa78a3-Square-transparent_dffba87a.png"
              alt="WebVibe"
              className="h-6 sm:h-7 w-auto object-contain block dark:hidden select-none"
            />
            <img
              src="./assets/aistudio/exec-d9059ba5-a3ce-429b-ab22-eef05f2ac084-square-transparent_753df4cd.png"
              alt="WebVibe"
              className="h-6 sm:h-7 w-auto object-contain hidden dark:block select-none"
            />
          </a>
        </div>
      </footer>
    </div>
  );
};

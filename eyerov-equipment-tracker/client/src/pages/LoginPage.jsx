import { useState } from 'react';
import {
  AlertCircle,
  Anchor,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getErrorMessage, validateLoginForm } from '../utils/validation';

const REMEMBER_EMAIL_KEY = 'eyerov_remembered_email';

export const LoginPage = () => {
  const { isAuthenticated, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const savedEmail =
    typeof window !== 'undefined'
      ? window.localStorage.getItem(REMEMBER_EMAIL_KEY) || ''
      : '';

  const [form, setForm] = useState({ email: savedEmail, password: '' });
  const [rememberMe, setRememberMe] = useState(Boolean(savedEmail));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/';

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (serverError) setServerError('');
  };

  const handleForgotPassword = () => {
    toast.info(
      'Contact your EyeROV system administrator to reset operator access credentials.',
      'Password Reset'
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateLoginForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setServerError('');

    const normalizedEmail = form.email.trim().toLowerCase();

    try {
      await login({
        email: normalizedEmail,
        password: form.password,
      });

      if (rememberMe) {
        window.localStorage.setItem(REMEMBER_EMAIL_KEY, normalizedEmail);
      } else {
        window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }

      toast.success('Signed in to EyeROV Equipment Tracker.', 'Welcome Back');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#F5F8FE] via-[#EEF4FE] to-[#E6EFFC] px-4 py-8 sm:py-10">
      {/* Subtle ocean wave layers across bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="h-40 w-full sm:h-52 md:h-60"
        >
          <path
            fill="#C7DCFC"
            fillOpacity="0.45"
            d="M0,128 C180,56 360,36 560,92 C780,154 960,180 1160,118 C1280,82 1370,68 1440,78 L1440,240 L0,240 Z"
          />
          <path
            fill="#A9C8FA"
            fillOpacity="0.38"
            d="M0,168 C220,118 420,112 640,156 C860,200 1080,192 1260,136 C1340,112 1398,104 1440,110 L1440,240 L0,240 Z"
          />
        </svg>
      </div>

      {/* Main Centered Stack */}
      <div className="relative z-10 flex w-full max-w-[404px] flex-col items-center">
        {/* Top Brand Identity */}
        <div className="mb-3.5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1B57C6] to-[#1140A0] text-white shadow-md shadow-blue-900/15">
            <Anchor className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <p className="text-[17px] font-bold tracking-tight text-slate-900">
              EyeROV
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              Marine Robotics Fleet
            </p>
          </div>
        </div>

        {/* Status Pill */}
        <div className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3.5 py-1 text-[11px] font-medium text-slate-600 shadow-sm">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          Operations Portal Online
        </div>

        {/* Floating Sign-In Card */}
        <div className="w-full rounded-2xl border border-slate-200/70 bg-white p-7 shadow-[0_18px_50px_-15px_rgba(30,64,175,0.12)] sm:p-8">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
            <ShieldCheck className="h-5 w-5" />
          </div>

          <h1 className="mt-4 text-[22px] font-bold tracking-tight text-slate-900">
            Welcome back
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-500">
            Sign in to manage EyeROV equipment and live status updates.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {serverError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="block text-[10px] font-bold uppercase tracking-wider text-slate-500"
              >
                Operator Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  autoFocus={!savedEmail}
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="name@eyerov.com"
                  className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 ${
                    errors.email
                      ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-[#F8FAFD] focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[10px] font-bold uppercase tracking-wider text-slate-500"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  autoFocus={Boolean(savedEmail)}
                  value={form.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  placeholder="Enter your password"
                  className={`w-full rounded-xl border py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 ${
                    errors.password
                      ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                      : 'border-slate-200 bg-[#F8FAFD] focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 transition hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-0.5 text-xs">
              <label className="flex cursor-pointer select-none items-center gap-2 text-slate-500">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500/30"
                />
                <span>Keep me signed in</span>
              </label>

              <button
                type="button"
                onClick={handleForgotPassword}
                className="font-semibold text-blue-700 transition hover:text-blue-800"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="group mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1146A6] to-[#1A58C9] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-800/20 transition hover:from-[#0E3B8D] hover:to-[#154BB0] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Access Dashboard</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 border-t border-slate-100 pt-4 text-center text-[11px] font-medium text-slate-400">
            Authorized EyeROV personnel only
          </p>
        </div>

        {/* Footer Feature Labels */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-medium text-slate-600">
          <span>Instant Sync</span>
          <span>Visual Inventory</span>
          <span>Authorized Access</span>
        </div>
      </div>
    </div>
  );
};

import {Eye, EyeOff, Lock, X} from 'lucide-react';
import {FormEvent, useState} from 'react';

interface AdminLoginModalProps {
  adminEmail: string;
  needsSetup: boolean;
  backendAvailable?: boolean;
  onClose: () => void;
  onAuthenticated: (token: string, email: string) => void;
}

export function AdminLoginModal({
  adminEmail,
  needsSetup,
  backendAvailable = true,
  onClose,
  onAuthenticated,
}: AdminLoginModalProps) {
  const [email, setEmail] = useState(adminEmail);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(
    backendAvailable
      ? null
      : 'Static hosting detected. Admin link management requires running the Node server (npm start).'
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!backendAvailable) {
      setError(
        'Static hosting detected. Admin link management requires running the Node server (npm start).'
      );
      return;
    }

    if (needsSetup) {
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/auth/setup' : '/api/auth/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email: email.trim(), password}),
      });
      const isJson = (response.headers.get('content-type') || '').includes(
        'application/json'
      );
      if (!isJson) {
        setError(
          'Authentication server is not active on static hosting. Run the Node backend (npm start) for admin access.'
        );
        setIsSubmitting(false);
        return;
      }
      const data = (await response.json()) as {
        token?: string;
        email?: string;
        error?: string;
      };

      if (!response.ok || !data.token || !data.email) {
        setError(data.error || 'Authentication failed.');
        setIsSubmitting(false);
        return;
      }

      onAuthenticated(data.token, data.email);
      onClose();
    } catch {
      setError('Unable to reach authentication server.');
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1220]/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
    >
      <div className="w-full max-w-md bg-[#FBFDFF] dark:bg-[#111B2E] border border-[#DFE6F2] dark:border-[#1D2B46] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DFE6F2] dark:border-[#1D2B46]">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-vertex-700 dark:text-[#9EB8F5]" />
            <h2
              id="admin-auth-title"
              className="font-display text-lg font-semibold text-[#172033] dark:text-[#EFF4FC]"
            >
              {needsSetup ? 'Set Admin Password' : 'Admin Sign In'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 -mr-2 text-slate-500 hover:text-vertex-700 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-vertex-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {needsSetup
              ? 'First-time setup: claim your admin password for managing tool links.'
              : 'Sign in with the designated admin account to add or remove tool links.'}
          </p>

          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B1220] text-[#172033] dark:text-[#EFF4FC] border border-[#D4DCEB] dark:border-[#243658] rounded-lg focus:outline-none focus:ring-2 focus:ring-vertex-700 dark:focus:ring-[#6C8EDB]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                placeholder="Enter admin password"
                className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-white dark:bg-[#0B1220] text-[#172033] dark:text-[#EFF4FC] border border-[#D4DCEB] dark:border-[#243658] rounded-lg focus:outline-none focus:ring-2 focus:ring-vertex-700 dark:focus:ring-[#6C8EDB]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-vertex-700 dark:hover:text-slate-200 rounded"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {needsSetup && (
            <div>
              <label
                htmlFor="admin-confirm-password"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Confirm Password
              </label>
              <input
                id="admin-confirm-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError(null);
                }}
                placeholder="Re-enter password"
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#0B1220] text-[#172033] dark:text-[#EFF4FC] border border-[#D4DCEB] dark:border-[#243658] rounded-lg focus:outline-none focus:ring-2 focus:ring-vertex-700 dark:focus:ring-[#6C8EDB]"
              />
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-vertex-100 dark:hover:bg-[#192846] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-vertex-700 hover:bg-vertex-800 disabled:opacity-60 dark:bg-[#324E96] dark:hover:bg-[#3E5FB3] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {isSubmitting
                ? 'Verifying...'
                : needsSetup
                  ? 'Save Password & Sign In'
                  : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
